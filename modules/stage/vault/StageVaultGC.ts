/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * StageVault GC Module
 * Garbage collection and retention policy implementation for Stage assets
 */

import { vault } from './StageVault';
import { StageAsset, AssetLifecycleStatus } from '../core/types';
import {
    GCVaultInterface,
    AssetGCMetadata,
    AssetStatus,
    GCOptions,
    GCPreview,
    GCResult,
    RetentionConfig,
    DEFAULT_RETENTION_CONFIG,
    runGC as runStorageGC,
    getGCPreview as getStorageGCPreview,
    scheduleGC,
    stopScheduledGC,
    checkAndRunEmergencyGC,
    getStorageStatus,
    requestPersistence,
    formatBytes,
    wrapStorageError,
    recordError,
    isQuotaExceeded,
} from '../../../runtime/storage';
import { logger } from '../../../utils/logger';

// ============================================
// GC Vault Interface Implementation
// ============================================

/**
 * Adapter to make StageVault compatible with GC system
 */
class StageVaultGCAdapter implements GCVaultInterface {
    private activeAssetIds: Set<string> = new Set();

    /**
     * Get all assets with GC metadata
     */
    async getAllAssetsForGC(): Promise<AssetGCMetadata[]> {
        const assets = await vault.assets.toArray();

        return assets.map(asset => this.toGCMetadata(asset));
    }

    /**
     * Delete an asset and its blob
     */
    async deleteAssetWithBlob(assetId: string): Promise<void> {
        await vault.deleteAsset(assetId);
    }

    /**
     * Get currently active asset IDs
     */
    getActiveAssetIds(): Set<string> {
        return this.activeAssetIds;
    }

    /**
     * Mark an asset as currently in use
     */
    markActive(assetId: string): void {
        this.activeAssetIds.add(assetId);
    }

    /**
     * Mark an asset as no longer in use
     */
    markInactive(assetId: string): void {
        this.activeAssetIds.delete(assetId);
    }

    /**
     * Clear all active markers
     */
    clearActiveMarkers(): void {
        this.activeAssetIds.clear();
    }

    /**
     * Convert StageAsset to GC metadata
     */
    private toGCMetadata(asset: StageAsset): AssetGCMetadata {
        return {
            id: asset.id,
            status: (asset.status ?? 'draft') as AssetStatus,
            sizeBytes: asset.size,
            createdAt: asset.createdAt,
            updatedAt: asset.updatedAt,
            lastAccessedAt: asset.lastAccessedAt,
            pinnedAt: asset.pinnedAt,
            exportedAt: asset.exportedAt,
            toolId: asset.toolId,
            kind: asset.kind,
        };
    }
}

// Create singleton adapter
const gcAdapter = new StageVaultGCAdapter();

// ============================================
// Asset Status Management
// ============================================

/**
 * Mark an asset as pinned (protected from GC)
 */
export async function markPinned(assetId: string): Promise<void> {
    const asset = await vault.assets.get(assetId);
    if (!asset) {
        logger.storage?.warn(`Cannot pin asset ${assetId}: not found`);
        return;
    }

    const now = Date.now();
    await vault.assets.update(assetId, {
        status: 'pinned' as AssetLifecycleStatus,
        pinnedAt: now,
        updatedAt: now,
    });

    logger.storage?.info(`Asset ${assetId} marked as pinned`);
}

/**
 * Unpin an asset (returns to draft status)
 */
export async function unpin(assetId: string): Promise<void> {
    const asset = await vault.assets.get(assetId);
    if (!asset) {
        logger.storage?.warn(`Cannot unpin asset ${assetId}: not found`);
        return;
    }

    await vault.assets.update(assetId, {
        status: 'draft' as AssetLifecycleStatus,
        pinnedAt: undefined,
        updatedAt: Date.now(),
    });

    logger.storage?.info(`Asset ${assetId} unpinned`);
}

/**
 * Mark an asset as exported (protected from GC)
 */
export async function markExported(assetId: string): Promise<void> {
    const asset = await vault.assets.get(assetId);
    if (!asset) {
        logger.storage?.warn(`Cannot mark exported asset ${assetId}: not found`);
        return;
    }

    const now = Date.now();
    await vault.assets.update(assetId, {
        status: 'exported' as AssetLifecycleStatus,
        exportedAt: now,
        updatedAt: now,
    });

    logger.storage?.info(`Asset ${assetId} marked as exported`);
}

/**
 * Update lastAccessedAt timestamp
 */
export async function touchAsset(assetId: string): Promise<void> {
    try {
        await vault.assets.update(assetId, {
            lastAccessedAt: Date.now(),
        });
    } catch (error) {
        // Non-critical, just log
        logger.storage?.debug(`Failed to touch asset ${assetId}`, error);
    }
}

/**
 * Archive an asset (keeps metadata, can delete blob)
 */
export async function archiveAsset(assetId: string): Promise<void> {
    const asset = await vault.assets.get(assetId);
    if (!asset) {
        logger.storage?.warn(`Cannot archive asset ${assetId}: not found`);
        return;
    }

    await vault.assets.update(assetId, {
        status: 'archived' as AssetLifecycleStatus,
        updatedAt: Date.now(),
    });

    logger.storage?.info(`Asset ${assetId} archived`);
}

// ============================================
// GC Operations
// ============================================

/**
 * Get preview of what would be deleted by GC
 */
export async function getGCPreview(
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): Promise<GCPreview> {
    return getStorageGCPreview(gcAdapter, config);
}

/**
 * Run garbage collection
 */
export async function runGC(
    options: GCOptions,
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): Promise<GCResult> {
    return runStorageGC(gcAdapter, options, config);
}

/**
 * Start scheduled GC (call on app startup)
 */
export function startScheduledGC(
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): void {
    scheduleGC(gcAdapter, config);
}

/**
 * Stop scheduled GC
 */
export { stopScheduledGC };

/**
 * Check and run emergency GC if needed
 */
export async function checkEmergencyGC(
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): Promise<GCResult | null> {
    return checkAndRunEmergencyGC(gcAdapter, config);
}

// ============================================
// Storage Status Helpers
// ============================================

/**
 * Get total storage used by Stage vault
 */
export async function getVaultStorageStats(): Promise<{
    assetCount: number;
    totalBytes: number;
    byStatus: Record<AssetLifecycleStatus, { count: number; bytes: number }>;
    byKind: Record<string, { count: number; bytes: number }>;
}> {
    const assets = await vault.assets.toArray();

    const byStatus: Record<AssetLifecycleStatus, { count: number; bytes: number }> = {
        draft: { count: 0, bytes: 0 },
        pinned: { count: 0, bytes: 0 },
        exported: { count: 0, bytes: 0 },
        archived: { count: 0, bytes: 0 },
    };

    const byKind: Record<string, { count: number; bytes: number }> = {};

    let totalBytes = 0;

    for (const asset of assets) {
        const status = (asset.status ?? 'draft') as AssetLifecycleStatus;
        byStatus[status].count += 1;
        byStatus[status].bytes += asset.size;

        if (!byKind[asset.kind]) {
            byKind[asset.kind] = { count: 0, bytes: 0 };
        }
        byKind[asset.kind].count += 1;
        byKind[asset.kind].bytes += asset.size;

        totalBytes += asset.size;
    }

    return {
        assetCount: assets.length,
        totalBytes,
        byStatus,
        byKind,
    };
}

/**
 * Get formatted storage stats for display
 */
export async function getFormattedStorageStats(): Promise<{
    total: string;
    assetCount: number;
    breakdown: string[];
}> {
    const stats = await getVaultStorageStats();
    const status = await getStorageStatus();

    const breakdown: string[] = [];

    for (const [statusKey, data] of Object.entries(stats.byStatus)) {
        if (data.count > 0) {
            breakdown.push(`${statusKey}: ${data.count} items (${formatBytes(data.bytes)})`);
        }
    }

    return {
        total: formatBytes(stats.totalBytes),
        assetCount: stats.assetCount,
        breakdown,
    };
}

// ============================================
// Safe Write Wrapper
// ============================================

/**
 * Safe wrapper for asset saves that handles quota errors
 */
export async function safeAssetSave(
    asset: StageAsset,
    blob: Blob,
    options?: { onQuotaError?: () => Promise<void> }
): Promise<{ success: boolean; error?: string }> {
    try {
        // Ensure size is set
        const assetWithSize: StageAsset = {
            ...asset,
            size: blob.size,
            status: asset.status ?? 'draft',
            updatedAt: Date.now(),
        };

        await vault.saveAsset(assetWithSize, blob);
        return { success: true };
    } catch (error) {
        const storageError = wrapStorageError(error, 'save_asset', asset.id);
        recordError(storageError);

        if (isQuotaExceeded(error)) {
            logger.storage?.warn('Quota exceeded during asset save', { assetId: asset.id });

            // Try emergency GC
            const gcResult = await checkEmergencyGC();

            if (gcResult?.success && gcResult.freedBytes > blob.size) {
                // Retry save after GC
                try {
                    await vault.saveAsset(asset, blob);
                    return { success: true };
                } catch (retryError) {
                    return { success: false, error: 'Failed after cleanup' };
                }
            }

            // Callback for UI handling
            if (options?.onQuotaError) {
                await options.onQuotaError();
            }

            return { success: false, error: storageError.message };
        }

        return { success: false, error: storageError.message };
    }
}

// ============================================
// Persistence Management
// ============================================

/**
 * Request persistent storage for the vault
 */
export async function requestVaultPersistence(): Promise<{
    granted: boolean;
    message: string;
}> {
    const result = await requestPersistence();
    return {
        granted: result.granted,
        message: result.message,
    };
}

// ============================================
// Active Asset Tracking
// ============================================

export { gcAdapter };

/**
 * Mark asset as currently active (prevents GC during use)
 */
export function markAssetActive(assetId: string): void {
    gcAdapter.markActive(assetId);
}

/**
 * Mark asset as no longer active
 */
export function markAssetInactive(assetId: string): void {
    gcAdapter.markInactive(assetId);
}
