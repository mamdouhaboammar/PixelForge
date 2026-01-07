/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Storage Estimate Module
 * Provides quota awareness using navigator.storage API with Safari fallback
 */

import { StorageStatus, DEFAULT_THRESHOLDS, StorageThresholds } from './storage.types';
import { logger } from '../../utils/logger';

// ============================================
// Constants
// ============================================

const ESTIMATE_CACHE_TTL_MS = 30_000; // Cache estimate for 30 seconds
const SAFARI_FALLBACK_QUOTA = 1024 * 1024 * 1024; // 1GB assumed for Safari

// ============================================
// State
// ============================================

let cachedStatus: StorageStatus | null = null;
let lastEstimateTime = 0;

// ============================================
// Feature Detection
// ============================================

/**
 * Check if navigator.storage.estimate() is supported
 */
export function isEstimateSupported(): boolean {
    return typeof navigator !== 'undefined' &&
        'storage' in navigator &&
        typeof navigator.storage.estimate === 'function';
}

/**
 * Check if navigator.storage.persist() is supported
 */
export function isPersistSupported(): boolean {
    return typeof navigator !== 'undefined' &&
        'storage' in navigator &&
        typeof navigator.storage.persist === 'function';
}

/**
 * Check if we're in an incognito/private browsing mode
 * Uses heuristics as there's no direct API
 */
export async function isIncognitoMode(): Promise<boolean> {
    try {
        // Try to use IndexedDB - in some browsers incognito has different behavior
        const testDb = indexedDB.open('__storage_test__');
        return new Promise((resolve) => {
            testDb.onsuccess = () => {
                testDb.result.close();
                indexedDB.deleteDatabase('__storage_test__');
                resolve(false);
            };
            testDb.onerror = () => {
                resolve(true);
            };
        });
    } catch {
        return false;
    }
}

// ============================================
// Persistence Management
// ============================================

/**
 * Check if persistent storage is currently granted
 */
export async function isPersisted(): Promise<boolean> {
    if (!isPersistSupported()) {
        return false;
    }

    try {
        return await navigator.storage.persisted();
    } catch (error) {
        logger.storage?.warn('Failed to check persistence status', error);
        return false;
    }
}

/**
 * Request persistent storage from the browser
 * @returns true if persistence was granted
 */
export async function requestPersistence(): Promise<{
    granted: boolean;
    wasAlreadyPersisted: boolean;
    message: string;
}> {
    if (!isPersistSupported()) {
        return {
            granted: false,
            wasAlreadyPersisted: false,
            message: 'Persistent storage not supported in this browser',
        };
    }

    try {
        // Check if already persisted
        const alreadyPersisted = await navigator.storage.persisted();
        if (alreadyPersisted) {
            return {
                granted: true,
                wasAlreadyPersisted: true,
                message: 'Storage persistence already enabled',
            };
        }

        // Request persistence
        const granted = await navigator.storage.persist();

        if (granted) {
            logger.storage?.info('Persistent storage granted');
            return {
                granted: true,
                wasAlreadyPersisted: false,
                message: 'Storage persistence enabled successfully',
            };
        } else {
            logger.storage?.warn('Persistent storage request denied');
            return {
                granted: false,
                wasAlreadyPersisted: false,
                message: 'Could not enable persistence (browser limitation)',
            };
        }
    } catch (error) {
        logger.storage?.error('Failed to request persistence', error);
        return {
            granted: false,
            wasAlreadyPersisted: false,
            message: 'Failed to request persistence',
        };
    }
}

// ============================================
// Storage Estimation
// ============================================

/**
 * Get current storage status using navigator.storage.estimate()
 * With caching to prevent excessive API calls
 */
export async function getStorageStatus(
    thresholds: StorageThresholds = DEFAULT_THRESHOLDS,
    forceRefresh = false
): Promise<StorageStatus> {
    const now = Date.now();

    // Return cached status if still valid
    if (!forceRefresh && cachedStatus && (now - lastEstimateTime) < ESTIMATE_CACHE_TTL_MS) {
        return cachedStatus;
    }

    const status = await fetchStorageStatus(thresholds);
    cachedStatus = status;
    lastEstimateTime = now;

    return status;
}

/**
 * Fetch fresh storage status from browser API
 */
async function fetchStorageStatus(thresholds: StorageThresholds): Promise<StorageStatus> {
    const timestamp = Date.now();
    const isPersistenceGranted = await isPersisted();

    // Check if estimate API is supported
    if (!isEstimateSupported()) {
        // Safari fallback - use assumed quota
        logger.storage?.debug('Storage estimate not supported, using fallback');
        return createFallbackStatus(thresholds, isPersistenceGranted, timestamp);
    }

    try {
        const estimate = await navigator.storage.estimate();

        const usageBytes = estimate.usage ?? 0;
        const quotaBytes = estimate.quota ?? SAFARI_FALLBACK_QUOTA;
        const usageRatio = quotaBytes > 0 ? usageBytes / quotaBytes : 0;

        const status: StorageStatus = {
            usageBytes,
            quotaBytes,
            usageRatio,
            isLowSpace: usageRatio >= thresholds.warningRatio,
            isCriticalSpace: usageRatio >= thresholds.criticalRatio,
            isPersisted: isPersistenceGranted,
            isEstimateSupported: true,
            timestamp,
        };

        logger.storage?.debug(
            `Storage status: ${formatBytes(usageBytes)} / ${formatBytes(quotaBytes)} (${(usageRatio * 100).toFixed(1)}%)`
        );

        return status;
    } catch (error) {
        logger.storage?.error('Failed to get storage estimate', error);
        return createFallbackStatus(thresholds, isPersistenceGranted, timestamp);
    }
}

/**
 * Create fallback status when estimate API is not available
 */
function createFallbackStatus(
    thresholds: StorageThresholds,
    isPersistenceGranted: boolean,
    timestamp: number
): StorageStatus {
    return {
        usageBytes: 0,
        quotaBytes: SAFARI_FALLBACK_QUOTA,
        usageRatio: 0,
        isLowSpace: false,
        isCriticalSpace: false,
        isPersisted: isPersistenceGranted,
        isEstimateSupported: false,
        timestamp,
    };
}

/**
 * Get storage status with manually tracked usage (for Safari fallback)
 * @param trackedUsageBytes - Usage tracked by our own metadata
 */
export async function getStorageStatusWithFallback(
    trackedUsageBytes: number,
    thresholds: StorageThresholds = DEFAULT_THRESHOLDS
): Promise<StorageStatus> {
    const baseStatus = await getStorageStatus(thresholds, true);

    // If estimate is not supported, use our tracked value
    if (!baseStatus.isEstimateSupported) {
        const usageRatio = SAFARI_FALLBACK_QUOTA > 0
            ? trackedUsageBytes / SAFARI_FALLBACK_QUOTA
            : 0;

        return {
            ...baseStatus,
            usageBytes: trackedUsageBytes,
            usageRatio,
            isLowSpace: usageRatio >= thresholds.warningRatio,
            isCriticalSpace: usageRatio >= thresholds.criticalRatio,
        };
    }

    return baseStatus;
}

/**
 * Check if emergency GC should be triggered based on current status
 */
export async function shouldTriggerEmergencyGC(
    thresholds: StorageThresholds = DEFAULT_THRESHOLDS
): Promise<boolean> {
    const status = await getStorageStatus(thresholds);
    return status.usageRatio >= thresholds.emergencyGCRatio;
}

/**
 * Invalidate cached storage status
 */
export function invalidateStorageCache(): void {
    cachedStatus = null;
    lastEstimateTime = 0;
}

// ============================================
// Utility Functions
// ============================================

/**
 * Format bytes to human-readable string
 */
export function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${units[i]}`;
}

/**
 * Parse bytes from size string (e.g., "1.5 MB" -> 1572864)
 */
export function parseBytes(sizeStr: string): number {
    const match = sizeStr.match(/^([\d.]+)\s*(B|KB|MB|GB|TB)$/i);
    if (!match) return 0;

    const value = parseFloat(match[1]);
    const unit = match[2].toUpperCase();

    const multipliers: Record<string, number> = {
        'B': 1,
        'KB': 1024,
        'MB': 1024 * 1024,
        'GB': 1024 * 1024 * 1024,
        'TB': 1024 * 1024 * 1024 * 1024,
    };

    return Math.round(value * (multipliers[unit] || 1));
}

/**
 * Calculate estimated time to fill quota based on current usage rate
 */
export function estimateTimeToFull(
    currentUsageBytes: number,
    quotaBytes: number,
    recentGrowthBytesPerDay: number
): { days: number; isEstimable: boolean } {
    if (recentGrowthBytesPerDay <= 0) {
        return { days: Infinity, isEstimable: false };
    }

    const remainingBytes = quotaBytes - currentUsageBytes;
    const daysToFull = remainingBytes / recentGrowthBytesPerDay;

    return { days: Math.round(daysToFull), isEstimable: true };
}
