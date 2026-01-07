/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Storage Governance Layer
 * Unified exports for quota monitoring, retention policies, and garbage collection
 */

// ============================================
// Type Exports
// ============================================
export type {
    StorageStatus,
    StorageThresholds,
    AssetStatus,
    AssetGCMetadata,
    RetentionPolicy,
    RetentionConfig,
    GCMode,
    GCOptions,
    GCPreview,
    GCResult,
    GCCandidate,
    GCError,
    StorageErrorCode,
    StorageError,
    StorageTelemetryEntry,
    StorageMetrics,
    StorageWarningSeverity,
    StorageNotification,
    StorageNotificationAction,
} from './storage.types';

export { DEFAULT_THRESHOLDS, DEFAULT_RETENTION_CONFIG } from './storage.types';

// ============================================
// Storage Estimate Exports
// ============================================
export {
    isEstimateSupported,
    isPersistSupported,
    isIncognitoMode,
    isPersisted,
    requestPersistence,
    getStorageStatus,
    getStorageStatusWithFallback,
    shouldTriggerEmergencyGC,
    invalidateStorageCache,
    formatBytes,
    parseBytes,
    estimateTimeToFull,
} from './storageEstimate';

// ============================================
// Storage Policies Exports
// ============================================
export {
    getPolicy,
    getPoliciesByPriority,
    isEligibleForGC,
    canSafelyDelete,
    validateConfig,
    isValidTransition,
    getStatusAfterAction,
    sortAssetsForGC,
    getPolicySummary,
    daysUntilEligible,
} from './storagePolicies';

// ============================================
// Storage GC Exports
// ============================================
export type { GCVaultInterface } from './storageGC';

export {
    getGCPreview,
    runGC,
    scheduleGC,
    stopScheduledGC,
    checkAndRunEmergencyGC,
    isGCInProgress,
    getLastScheduledGCTime,
    getTimeUntilNextGC,
} from './storageGC';

// ============================================
// Storage Errors Exports
// ============================================
export {
    createStorageError,
    detectErrorCode,
    wrapStorageError,
    isQuotaExceeded,
    isRecoverableError,
    getErrorActions,
    logStorageError,
    recordError,
    getRecentErrors,
    clearErrorHistory,
    getErrorCounts,
} from './storageErrors';

// ============================================
// Storage Telemetry Exports
// ============================================
export {
    recordStatusCheck,
    recordGCRun,
    recordWriteFailure,
    recordPersistenceRequest,
    getStorageMetrics,
    getGCHistory,
    getTelemetryEntries,
    calculateGrowthRate,
    getGCEffectiveness,
    getWriteFailureRate,
    clearTelemetry,
    exportTelemetry,
} from './storageTelemetry';

// ============================================
// Storage UX Exports
// ============================================
export {
    createLowSpaceWarning,
    createCriticalSpaceNotification,
    createQuotaExceededNotification,
    createPersistenceSuccessNotification,
    createPersistenceDeniedNotification,
    createGCPreviewNotification,
    createGCSuccessNotification,
    createGCFailureNotification,
    getUsageColor,
    getStatusText,
    getStatusSummary,
    getSeverityFromStatus,
    shouldShowNotification,
    getGCConfirmationMessage,
    getNoItemsToCleanMessage,
} from './storageUX';
