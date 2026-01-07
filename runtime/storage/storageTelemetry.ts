/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Storage Telemetry Module
 * Tracks storage metrics, GC runs, and usage patterns
 */

import {
    StorageStatus,
    StorageTelemetryEntry,
    StorageMetrics,
    GCResult,
    StorageError,
} from './storage.types';
import { getStorageStatus } from './storageEstimate';
import { getRecentErrors } from './storageErrors';
import { logger } from '../../utils/logger';

// ============================================
// Constants
// ============================================

const MAX_TELEMETRY_ENTRIES = 100;
const MAX_GC_HISTORY = 20;

// ============================================
// State
// ============================================

const telemetryEntries: StorageTelemetryEntry[] = [];
const gcHistory: GCResult[] = [];
let totalBytesFreed = 0;

// ============================================
// Recording Functions
// ============================================

/**
 * Record a storage status check
 */
export function recordStatusCheck(status: StorageStatus): void {
    addEntry({
        type: 'status_check',
        timestamp: Date.now(),
        data: {
            usageBytes: status.usageBytes,
            quotaBytes: status.quotaBytes,
            usageRatio: status.usageRatio,
            isPersisted: status.isPersisted,
        },
    });
}

/**
 * Record a GC run result
 */
export function recordGCRun(result: GCResult): void {
    gcHistory.unshift(result);
    if (gcHistory.length > MAX_GC_HISTORY) {
        gcHistory.pop();
    }

    totalBytesFreed += result.freedBytes;

    addEntry({
        type: 'gc_run',
        timestamp: Date.now(),
        data: {
            mode: result.mode,
            deletedCount: result.deletedCount,
            freedBytes: result.freedBytes,
            success: result.success,
            durationMs: result.durationMs,
        },
    });

    logger.storage?.info(
        `GC completed: freed ${formatBytes(result.freedBytes)}, deleted ${result.deletedCount} assets`
    );
}

/**
 * Record a write failure
 */
export function recordWriteFailure(
    error: StorageError,
    attemptedBytes?: number
): void {
    addEntry({
        type: 'write_failure',
        timestamp: Date.now(),
        data: {
            errorCode: error.code,
            assetId: error.assetId,
            operation: error.operation,
            attemptedBytes,
        },
    });
}

/**
 * Record a persistence request
 */
export function recordPersistenceRequest(
    granted: boolean,
    wasAlreadyPersisted: boolean
): void {
    addEntry({
        type: 'persistence_request',
        timestamp: Date.now(),
        data: {
            granted,
            wasAlreadyPersisted,
        },
    });
}

/**
 * Add a telemetry entry
 */
function addEntry(entry: StorageTelemetryEntry): void {
    telemetryEntries.unshift(entry);
    if (telemetryEntries.length > MAX_TELEMETRY_ENTRIES) {
        telemetryEntries.pop();
    }
}

// ============================================
// Metrics Access
// ============================================

/**
 * Get comprehensive storage metrics
 */
export async function getStorageMetrics(): Promise<StorageMetrics> {
    const currentStatus = await getStorageStatus();

    return {
        currentStatus,
        lastGCRun: gcHistory[0],
        recentErrors: getRecentErrors(),
        gcRunCount: gcHistory.length,
        totalBytesFreed,
    };
}

/**
 * Get GC run history
 */
export function getGCHistory(): GCResult[] {
    return [...gcHistory];
}

/**
 * Get recent telemetry entries
 */
export function getTelemetryEntries(
    type?: StorageTelemetryEntry['type'],
    limit = 20
): StorageTelemetryEntry[] {
    const filtered = type
        ? telemetryEntries.filter(e => e.type === type)
        : telemetryEntries;

    return filtered.slice(0, limit);
}

// ============================================
// Analytics
// ============================================

/**
 * Calculate average storage growth rate (bytes per day)
 */
export function calculateGrowthRate(): number | null {
    const statusChecks = telemetryEntries.filter(e => e.type === 'status_check');

    if (statusChecks.length < 2) {
        return null;
    }

    const oldest = statusChecks[statusChecks.length - 1];
    const newest = statusChecks[0];

    const timeDiffMs = newest.timestamp - oldest.timestamp;
    const timeDiffDays = timeDiffMs / (24 * 60 * 60 * 1000);

    if (timeDiffDays < 0.1) {
        return null; // Not enough time elapsed
    }

    const byteDiff = (newest.data.usageBytes as number) - (oldest.data.usageBytes as number);
    return byteDiff / timeDiffDays;
}

/**
 * Get GC effectiveness summary
 */
export function getGCEffectiveness(): {
    avgBytesFreed: number;
    avgAssetsDeleted: number;
    successRate: number;
    totalRuns: number;
} {
    if (gcHistory.length === 0) {
        return {
            avgBytesFreed: 0,
            avgAssetsDeleted: 0,
            successRate: 1,
            totalRuns: 0,
        };
    }

    const totalRuns = gcHistory.length;
    const successfulRuns = gcHistory.filter(r => r.success).length;
    const totalBytes = gcHistory.reduce((sum, r) => sum + r.freedBytes, 0);
    const totalDeleted = gcHistory.reduce((sum, r) => sum + r.deletedCount, 0);

    return {
        avgBytesFreed: totalBytes / totalRuns,
        avgAssetsDeleted: totalDeleted / totalRuns,
        successRate: successfulRuns / totalRuns,
        totalRuns,
    };
}

/**
 * Get write failure frequency
 */
export function getWriteFailureRate(timeWindowMs = 24 * 60 * 60 * 1000): {
    failureCount: number;
    quotaExceededCount: number;
} {
    const cutoff = Date.now() - timeWindowMs;
    const failures = telemetryEntries.filter(
        e => e.type === 'write_failure' && e.timestamp > cutoff
    );

    const quotaExceeded = failures.filter(
        e => e.data.errorCode === 'STORAGE_QUOTA_EXCEEDED'
    );

    return {
        failureCount: failures.length,
        quotaExceededCount: quotaExceeded.length,
    };
}

// ============================================
// Utilities
// ============================================

/**
 * Format bytes for display
 */
function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${units[i]}`;
}

/**
 * Clear all telemetry data
 */
export function clearTelemetry(): void {
    telemetryEntries.length = 0;
    gcHistory.length = 0;
    totalBytesFreed = 0;
}

/**
 * Export telemetry data for debugging
 */
export function exportTelemetry(): {
    entries: StorageTelemetryEntry[];
    gcHistory: GCResult[];
    totalBytesFreed: number;
} {
    return {
        entries: [...telemetryEntries],
        gcHistory: [...gcHistory],
        totalBytesFreed,
    };
}
