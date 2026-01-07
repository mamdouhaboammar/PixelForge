/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Storage Governance Layer - Type Definitions
 * Core types for quota monitoring, retention policies, and garbage collection
 */

// ============================================
// Storage Status Types
// ============================================

/**
 * Current storage status from navigator.storage.estimate()
 */
export interface StorageStatus {
    /** Used storage in bytes */
    usageBytes: number;
    /** Total quota in bytes */
    quotaBytes: number;
    /** Usage ratio (0-1) */
    usageRatio: number;
    /** Whether storage is running low (> WARNING_THRESHOLD) */
    isLowSpace: boolean;
    /** Whether storage is critical (> CRITICAL_THRESHOLD) */
    isCriticalSpace: boolean;
    /** Whether persistent storage is granted */
    isPersisted: boolean;
    /** Whether estimate API is supported */
    isEstimateSupported: boolean;
    /** Timestamp of this reading */
    timestamp: number;
}

/**
 * Storage thresholds for warnings and actions
 */
export interface StorageThresholds {
    /** Ratio at which to show warning (default 0.8) */
    warningRatio: number;
    /** Ratio at which to show critical modal (default 0.9) */
    criticalRatio: number;
    /** Ratio at which to trigger emergency GC (default 0.85) */
    emergencyGCRatio: number;
}

export const DEFAULT_THRESHOLDS: StorageThresholds = {
    warningRatio: 0.8,
    criticalRatio: 0.9,
    emergencyGCRatio: 0.85,
};

// ============================================
// Asset Lifecycle Types
// ============================================

/**
 * Asset lifecycle status for retention policy
 */
export type AssetStatus = 'draft' | 'pinned' | 'exported' | 'archived';

/**
 * Extended asset metadata for GC eligibility
 */
export interface AssetGCMetadata {
    id: string;
    status: AssetStatus;
    sizeBytes: number;
    createdAt: number;
    updatedAt?: number;
    lastAccessedAt?: number;
    pinnedAt?: number;
    exportedAt?: number;
    toolId?: string;
    kind?: string;
}

// ============================================
// Retention Policy Types
// ============================================

/**
 * Retention policy configuration per asset status
 */
export interface RetentionPolicy {
    /** Status this policy applies to */
    status: AssetStatus;
    /** Days of inactivity before eligible for deletion (null = never) */
    maxInactiveDays: number | null;
    /** Whether this status can be auto-deleted */
    canAutoDelete: boolean;
    /** Priority in GC (lower = deleted first) */
    gcPriority: number;
    /** Human-readable description */
    description: string;
}

/**
 * Complete retention configuration
 */
export interface RetentionConfig {
    policies: Record<AssetStatus, RetentionPolicy>;
    /** Whether to prefer deleting large assets first in emergency */
    preferLargeAssetsInEmergency: boolean;
    /** Whether to keep metadata when deleting exported assets */
    keepExportedMetadata: boolean;
}

export const DEFAULT_RETENTION_CONFIG: RetentionConfig = {
    policies: {
        draft: {
            status: 'draft',
            maxInactiveDays: 7,
            canAutoDelete: true,
            gcPriority: 1,
            description: 'Auto-delete after 7 days of inactivity',
        },
        pinned: {
            status: 'pinned',
            maxInactiveDays: null,
            canAutoDelete: false,
            gcPriority: 100,
            description: 'Never auto-delete (user protected)',
        },
        exported: {
            status: 'exported',
            maxInactiveDays: null,
            canAutoDelete: false,
            gcPriority: 90,
            description: 'Never auto-delete by default',
        },
        archived: {
            status: 'archived',
            maxInactiveDays: null,
            canAutoDelete: false,
            gcPriority: 50,
            description: 'Manual cleanup only',
        },
    },
    preferLargeAssetsInEmergency: true,
    keepExportedMetadata: true,
};

// ============================================
// Garbage Collection Types
// ============================================

/**
 * GC execution mode
 */
export type GCMode = 'scheduled' | 'emergency' | 'manual';

/**
 * GC execution options
 */
export interface GCOptions {
    mode: GCMode;
    /** For manual mode: specific asset IDs to delete */
    targetAssetIds?: string[];
    /** Max assets to delete in one run (prevents long blocking) */
    maxDeletions?: number;
    /** Whether to run in dry-run mode (preview only) */
    dryRun?: boolean;
}

/**
 * Single asset deletion candidate
 */
export interface GCCandidate {
    id: string;
    sizeBytes: number;
    status: AssetStatus;
    createdAt: number;
    lastAccessedAt?: number;
    reason: string;
}

/**
 * GC preview result (before execution)
 */
export interface GCPreview {
    candidates: GCCandidate[];
    totalBytesToFree: number;
    totalAssetsToDelete: number;
    estimatedNewUsageRatio: number;
}

/**
 * GC execution result
 */
export interface GCResult {
    mode: GCMode;
    success: boolean;
    deletedCount: number;
    freedBytes: number;
    failedCount: number;
    errors: GCError[];
    durationMs: number;
    timestamp: number;
}

/**
 * GC error for a specific asset
 */
export interface GCError {
    assetId: string;
    errorCode: string;
    message: string;
}

// ============================================
// Storage Error Types
// ============================================

/**
 * Storage error codes
 */
export type StorageErrorCode =
    | 'STORAGE_QUOTA_EXCEEDED'
    | 'STORAGE_WRITE_FAILED'
    | 'STORAGE_READ_FAILED'
    | 'STORAGE_DELETE_FAILED'
    | 'STORAGE_PERSIST_DENIED'
    | 'STORAGE_GC_PARTIAL_FAILURE'
    | 'STORAGE_ESTIMATE_FAILED'
    | 'STORAGE_UNKNOWN_ERROR';

/**
 * Storage error with context
 */
export interface StorageError {
    code: StorageErrorCode;
    message: string;
    originalError?: Error;
    assetId?: string;
    operation?: string;
    timestamp: number;
}

// ============================================
// Telemetry Types
// ============================================

/**
 * Storage telemetry entry
 */
export interface StorageTelemetryEntry {
    type: 'status_check' | 'gc_run' | 'write_failure' | 'persistence_request';
    timestamp: number;
    data: Record<string, unknown>;
}

/**
 * Storage metrics summary
 */
export interface StorageMetrics {
    currentStatus: StorageStatus;
    lastGCRun?: GCResult;
    recentErrors: StorageError[];
    gcRunCount: number;
    totalBytesFreed: number;
}

// ============================================
// UX Types
// ============================================

/**
 * Storage warning severity
 */
export type StorageWarningSeverity = 'info' | 'warning' | 'critical';

/**
 * Storage notification for UI
 */
export interface StorageNotification {
    id: string;
    severity: StorageWarningSeverity;
    title: string;
    message: string;
    actions?: StorageNotificationAction[];
    dismissible: boolean;
    timestamp: number;
}

/**
 * Action button for storage notification
 */
export interface StorageNotificationAction {
    label: string;
    action: 'run_gc' | 'request_persistence' | 'open_settings' | 'dismiss';
    primary?: boolean;
}
