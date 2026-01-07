/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Storage Garbage Collection Module
 * Deterministic GC with scheduled, emergency, and manual modes
 */

import {
    GCMode,
    GCOptions,
    GCPreview,
    GCResult,
    GCCandidate,
    GCError,
    AssetGCMetadata,
    RetentionConfig,
    DEFAULT_RETENTION_CONFIG,
    DEFAULT_THRESHOLDS,
} from './storage.types';
import { isEligibleForGC, sortAssetsForGC, canSafelyDelete } from './storagePolicies';
import { getStorageStatus, invalidateStorageCache } from './storageEstimate';
import { recordGCRun } from './storageTelemetry';
import { wrapStorageError, recordError } from './storageErrors';
import { logger } from '../../utils/logger';

// ============================================
// Types
// ============================================

/**
 * Vault interface that GC operates on
 * Must be implemented by StageVault
 */
export interface GCVaultInterface {
    /** Get all assets with GC metadata */
    getAllAssetsForGC(): Promise<AssetGCMetadata[]>;
    /** Delete an asset and its blob */
    deleteAssetWithBlob(assetId: string): Promise<void>;
    /** Get currently active asset IDs (in use) */
    getActiveAssetIds?(): Set<string>;
}

// ============================================
// State
// ============================================

let isGCRunning = false;
let lastScheduledGCTime = 0;
let gcScheduleTimer: ReturnType<typeof setTimeout> | null = null;

const SCHEDULED_GC_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours
const STARTUP_GC_DELAY_MS = 5000; // 5 seconds after startup
const MAX_DELETIONS_PER_RUN = 100;

// ============================================
// GC Preview
// ============================================

/**
 * Get a preview of what GC would delete
 */
export async function getGCPreview(
    vault: GCVaultInterface,
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): Promise<GCPreview> {
    const allAssets = await vault.getAllAssetsForGC();
    const activeIds = vault.getActiveAssetIds?.() ?? new Set<string>();
    const now = Date.now();

    const candidates: GCCandidate[] = [];

    for (const asset of allAssets) {
        const eligibility = isEligibleForGC(asset, config, now);

        if (eligibility.eligible) {
            const safeToDelete = canSafelyDelete(asset, activeIds);

            if (safeToDelete.canDelete) {
                candidates.push({
                    id: asset.id,
                    sizeBytes: asset.sizeBytes,
                    status: asset.status,
                    createdAt: asset.createdAt,
                    lastAccessedAt: asset.lastAccessedAt,
                    reason: eligibility.reason,
                });
            }
        }
    }

    // Sort candidates by GC priority
    const sortedCandidates = sortAssetsForGC(
        candidates.map(c => ({
            id: c.id,
            status: c.status,
            sizeBytes: c.sizeBytes,
            createdAt: c.createdAt,
            lastAccessedAt: c.lastAccessedAt,
        })) as AssetGCMetadata[],
        'scheduled',
        config
    );

    // Re-map to candidates with reasons
    const orderedCandidates = sortedCandidates.map(sorted => {
        return candidates.find(c => c.id === sorted.id)!;
    }).filter(Boolean);

    const totalBytesToFree = orderedCandidates.reduce((sum, c) => sum + c.sizeBytes, 0);

    // Estimate new usage ratio
    const currentStatus = await getStorageStatus();
    const newUsageBytes = Math.max(0, currentStatus.usageBytes - totalBytesToFree);
    const estimatedNewUsageRatio = currentStatus.quotaBytes > 0
        ? newUsageBytes / currentStatus.quotaBytes
        : 0;

    return {
        candidates: orderedCandidates,
        totalBytesToFree,
        totalAssetsToDelete: orderedCandidates.length,
        estimatedNewUsageRatio,
    };
}

// ============================================
// GC Execution
// ============================================

/**
 * Run garbage collection
 */
export async function runGC(
    vault: GCVaultInterface,
    options: GCOptions,
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): Promise<GCResult> {
    // Prevent concurrent GC runs
    if (isGCRunning) {
        logger.storage?.warn('GC already running, skipping');
        return createEmptyResult(options.mode, 'GC already running');
    }

    isGCRunning = true;
    const startTime = Date.now();
    const errors: GCError[] = [];
    let deletedCount = 0;
    let freedBytes = 0;

    try {
        logger.storage?.info(`Starting GC in ${options.mode} mode`);

        // Get candidates
        let candidates: GCCandidate[];

        if (options.targetAssetIds) {
            // Manual mode with specific targets
            const allAssets = await vault.getAllAssetsForGC();
            candidates = allAssets
                .filter(a => options.targetAssetIds!.includes(a.id))
                .map(a => ({
                    id: a.id,
                    sizeBytes: a.sizeBytes,
                    status: a.status,
                    createdAt: a.createdAt,
                    lastAccessedAt: a.lastAccessedAt,
                    reason: 'Manual selection',
                }));
        } else {
            const preview = await getGCPreview(vault, config);
            candidates = preview.candidates;
        }

        // Limit deletions
        const maxDeletions = options.maxDeletions ?? MAX_DELETIONS_PER_RUN;
        const toDelete = candidates.slice(0, maxDeletions);

        // In emergency mode, prioritize by size
        if (options.mode === 'emergency' && config.preferLargeAssetsInEmergency) {
            toDelete.sort((a, b) => b.sizeBytes - a.sizeBytes);
        }

        // Dry run - just return what would be deleted
        if (options.dryRun) {
            logger.storage?.info(`GC dry run: would delete ${toDelete.length} assets`);
            return {
                mode: options.mode,
                success: true,
                deletedCount: toDelete.length,
                freedBytes: toDelete.reduce((sum, c) => sum + c.sizeBytes, 0),
                failedCount: 0,
                errors: [],
                durationMs: Date.now() - startTime,
                timestamp: Date.now(),
            };
        }

        // Execute deletions
        for (const candidate of toDelete) {
            try {
                await vault.deleteAssetWithBlob(candidate.id);
                deletedCount += 1;
                freedBytes += candidate.sizeBytes;
            } catch (error) {
                const storageError = wrapStorageError(error, 'gc_delete', candidate.id);
                recordError(storageError);
                errors.push({
                    assetId: candidate.id,
                    errorCode: storageError.code,
                    message: storageError.message,
                });
            }
        }

        // Invalidate cache after GC
        invalidateStorageCache();

        const result: GCResult = {
            mode: options.mode,
            success: errors.length === 0,
            deletedCount,
            freedBytes,
            failedCount: errors.length,
            errors,
            durationMs: Date.now() - startTime,
            timestamp: Date.now(),
        };

        recordGCRun(result);

        logger.storage?.info(
            `GC completed: deleted ${deletedCount}, freed ${formatBytes(freedBytes)}, errors: ${errors.length}`
        );

        return result;
    } catch (error) {
        logger.storage?.error('GC failed', error);

        return {
            mode: options.mode,
            success: false,
            deletedCount,
            freedBytes,
            failedCount: 1,
            errors: [{
                assetId: '',
                errorCode: 'STORAGE_UNKNOWN_ERROR',
                message: String(error),
            }],
            durationMs: Date.now() - startTime,
            timestamp: Date.now(),
        };
    } finally {
        isGCRunning = false;
    }
}

/**
 * Create empty result for skipped GC
 */
function createEmptyResult(mode: GCMode, reason: string): GCResult {
    return {
        mode,
        success: false,
        deletedCount: 0,
        freedBytes: 0,
        failedCount: 0,
        errors: [{
            assetId: '',
            errorCode: 'STORAGE_UNKNOWN_ERROR',
            message: reason,
        }],
        durationMs: 0,
        timestamp: Date.now(),
    };
}

// ============================================
// Scheduled GC
// ============================================

/**
 * Schedule periodic GC
 */
export function scheduleGC(
    vault: GCVaultInterface,
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): void {
    // Run initial GC after delay
    setTimeout(async () => {
        await runScheduledGC(vault, config);
    }, STARTUP_GC_DELAY_MS);

    // Schedule recurring GC
    gcScheduleTimer = setInterval(async () => {
        await runScheduledGC(vault, config);
    }, SCHEDULED_GC_INTERVAL_MS);

    logger.storage?.info('GC scheduler started');
}

/**
 * Stop scheduled GC
 */
export function stopScheduledGC(): void {
    if (gcScheduleTimer) {
        clearInterval(gcScheduleTimer);
        gcScheduleTimer = null;
        logger.storage?.info('GC scheduler stopped');
    }
}

/**
 * Run scheduled GC with threshold check
 */
async function runScheduledGC(
    vault: GCVaultInterface,
    config: RetentionConfig
): Promise<void> {
    // Check if we need to run GC
    const status = await getStorageStatus();

    // In scheduled mode, always run to clean old drafts
    // But also check for emergency threshold
    const mode: GCMode = status.usageRatio >= DEFAULT_THRESHOLDS.emergencyGCRatio
        ? 'emergency'
        : 'scheduled';

    await runGC(vault, { mode }, config);
    lastScheduledGCTime = Date.now();
}

/**
 * Check if emergency GC should run and execute if needed
 */
export async function checkAndRunEmergencyGC(
    vault: GCVaultInterface,
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): Promise<GCResult | null> {
    const status = await getStorageStatus();

    if (status.usageRatio >= DEFAULT_THRESHOLDS.emergencyGCRatio) {
        logger.storage?.warn('Emergency GC triggered due to high usage');
        return runGC(vault, { mode: 'emergency' }, config);
    }

    return null;
}

// ============================================
// GC Status
// ============================================

/**
 * Check if GC is currently running
 */
export function isGCInProgress(): boolean {
    return isGCRunning;
}

/**
 * Get last scheduled GC time
 */
export function getLastScheduledGCTime(): number {
    return lastScheduledGCTime;
}

/**
 * Get time until next scheduled GC
 */
export function getTimeUntilNextGC(): number {
    if (lastScheduledGCTime === 0) {
        return STARTUP_GC_DELAY_MS;
    }
    const elapsed = Date.now() - lastScheduledGCTime;
    return Math.max(0, SCHEDULED_GC_INTERVAL_MS - elapsed);
}

// ============================================
// Utilities
// ============================================

function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${units[i]}`;
}
