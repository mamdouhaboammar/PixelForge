/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Storage UX Module
 * User-facing notifications, warnings, and prompts for storage management
 */

import {
    StorageStatus,
    StorageNotification,
    StorageNotificationAction,
    StorageWarningSeverity,
    GCPreview,
    DEFAULT_THRESHOLDS,
} from './storage.types';
import { formatBytes } from './storageEstimate';
import { getErrorActions } from './storageErrors';
import type { StorageError } from './storage.types';

// ============================================
// Notification ID Generation
// ============================================

let notificationCounter = 0;

function generateNotificationId(): string {
    notificationCounter += 1;
    return `storage-notification-${Date.now()}-${notificationCounter}`;
}

// ============================================
// Warning Notifications
// ============================================

/**
 * Create a low space warning notification
 */
export function createLowSpaceWarning(status: StorageStatus): StorageNotification {
    const usagePercent = Math.round(status.usageRatio * 100);
    const freeSpace = formatBytes(status.quotaBytes - status.usageBytes);

    return {
        id: generateNotificationId(),
        severity: 'warning',
        title: 'Storage Running Low',
        message: `You're using ${usagePercent}% of available storage. ${freeSpace} remaining.`,
        actions: [
            { label: 'Free Up Space', action: 'run_gc', primary: true },
            { label: 'Dismiss', action: 'dismiss' },
        ],
        dismissible: true,
        timestamp: Date.now(),
    };
}

/**
 * Create a critical space notification
 */
export function createCriticalSpaceNotification(status: StorageStatus): StorageNotification {
    const usagePercent = Math.round(status.usageRatio * 100);

    return {
        id: generateNotificationId(),
        severity: 'critical',
        title: 'Storage Almost Full',
        message: `Storage is at ${usagePercent}%. New saves may fail until space is freed.`,
        actions: [
            { label: 'Clean Up Now', action: 'run_gc', primary: true },
            { label: 'Settings', action: 'open_settings' },
        ],
        dismissible: false,
        timestamp: Date.now(),
    };
}

/**
 * Create a quota exceeded error notification
 */
export function createQuotaExceededNotification(error: StorageError): StorageNotification {
    const actions = getErrorActions(error);

    return {
        id: generateNotificationId(),
        severity: 'critical',
        title: 'Storage Full',
        message: error.message,
        actions: [
            { label: 'Free Up Space', action: 'run_gc', primary: true },
            { label: 'Settings', action: 'open_settings' },
        ],
        dismissible: true,
        timestamp: Date.now(),
    };
}

// ============================================
// Persistence Notifications
// ============================================

/**
 * Create persistence success notification
 */
export function createPersistenceSuccessNotification(): StorageNotification {
    return {
        id: generateNotificationId(),
        severity: 'info',
        title: 'Storage Persistence Enabled',
        message: 'Your data is now protected from automatic browser cleanup.',
        actions: [{ label: 'Got it', action: 'dismiss' }],
        dismissible: true,
        timestamp: Date.now(),
    };
}

/**
 * Create persistence denied notification
 */
export function createPersistenceDeniedNotification(): StorageNotification {
    return {
        id: generateNotificationId(),
        severity: 'warning',
        title: 'Persistence Not Available',
        message: 'Your browser may clear stored data under memory pressure. Export important work regularly.',
        actions: [{ label: 'Understood', action: 'dismiss' }],
        dismissible: true,
        timestamp: Date.now(),
    };
}

// ============================================
// GC Notifications
// ============================================

/**
 * Create GC preview notification
 */
export function createGCPreviewNotification(preview: GCPreview): StorageNotification {
    const spaceToFree = formatBytes(preview.totalBytesToFree);

    return {
        id: generateNotificationId(),
        severity: 'info',
        title: 'Cleanup Preview',
        message: `${preview.totalAssetsToDelete} items can be removed, freeing ${spaceToFree}.`,
        actions: [
            { label: 'Run Cleanup', action: 'run_gc', primary: true },
            { label: 'Cancel', action: 'dismiss' },
        ],
        dismissible: true,
        timestamp: Date.now(),
    };
}

/**
 * Create GC success notification
 */
export function createGCSuccessNotification(
    deletedCount: number,
    freedBytes: number
): StorageNotification {
    return {
        id: generateNotificationId(),
        severity: 'info',
        title: 'Cleanup Complete',
        message: `Removed ${deletedCount} items and freed ${formatBytes(freedBytes)}.`,
        actions: [{ label: 'Done', action: 'dismiss' }],
        dismissible: true,
        timestamp: Date.now(),
    };
}

/**
 * Create GC failure notification
 */
export function createGCFailureNotification(failedCount: number): StorageNotification {
    return {
        id: generateNotificationId(),
        severity: 'warning',
        title: 'Cleanup Incomplete',
        message: `${failedCount} items could not be removed. Try again or check settings.`,
        actions: [
            { label: 'Try Again', action: 'run_gc', primary: true },
            { label: 'Dismiss', action: 'dismiss' },
        ],
        dismissible: true,
        timestamp: Date.now(),
    };
}

// ============================================
// Status Display Helpers
// ============================================

/**
 * Get color for storage usage indicator
 */
export function getUsageColor(usageRatio: number): string {
    if (usageRatio >= DEFAULT_THRESHOLDS.criticalRatio) {
        return 'var(--color-error, #ef4444)';
    }
    if (usageRatio >= DEFAULT_THRESHOLDS.warningRatio) {
        return 'var(--color-warning, #f59e0b)';
    }
    if (usageRatio >= 0.6) {
        return 'var(--color-info, #3b82f6)';
    }
    return 'var(--color-success, #22c55e)';
}

/**
 * Get status text for storage indicator
 */
export function getStatusText(status: StorageStatus): string {
    const percent = Math.round(status.usageRatio * 100);

    if (status.isCriticalSpace) {
        return `Storage critical: ${percent}%`;
    }
    if (status.isLowSpace) {
        return `Storage low: ${percent}%`;
    }
    return `Storage: ${percent}%`;
}

/**
 * Get detailed status summary
 */
export function getStatusSummary(status: StorageStatus): {
    used: string;
    total: string;
    free: string;
    percent: number;
    persistenceStatus: string;
} {
    const free = status.quotaBytes - status.usageBytes;

    return {
        used: formatBytes(status.usageBytes),
        total: formatBytes(status.quotaBytes),
        free: formatBytes(free),
        percent: Math.round(status.usageRatio * 100),
        persistenceStatus: status.isPersisted
            ? 'Protected'
            : status.isEstimateSupported
                ? 'Standard'
                : 'Unknown',
    };
}

// ============================================
// Severity Helpers
// ============================================

/**
 * Get notification severity from storage status
 */
export function getSeverityFromStatus(status: StorageStatus): StorageWarningSeverity {
    if (status.isCriticalSpace) return 'critical';
    if (status.isLowSpace) return 'warning';
    return 'info';
}

/**
 * Should show notification for current status?
 */
export function shouldShowNotification(
    status: StorageStatus,
    lastNotificationTime?: number,
    cooldownMs = 60 * 60 * 1000 // 1 hour cooldown
): boolean {
    // Always show critical notifications
    if (status.isCriticalSpace) {
        return true;
    }

    // Show warning with cooldown
    if (status.isLowSpace) {
        if (!lastNotificationTime) return true;
        return Date.now() - lastNotificationTime >= cooldownMs;
    }

    return false;
}

// ============================================
// Confirmation Messages
// ============================================

/**
 * Get confirmation message for GC action
 */
export function getGCConfirmationMessage(preview: GCPreview): string {
    return `This will permanently delete ${preview.totalAssetsToDelete} items and free ${formatBytes(preview.totalBytesToFree)}. ` +
        `Pinned and exported items will not be affected. Continue?`;
}

/**
 * Get message for empty GC preview
 */
export function getNoItemsToCleanMessage(): string {
    return 'No items are eligible for cleanup. All your assets are either pinned, recently used, or exported.';
}
