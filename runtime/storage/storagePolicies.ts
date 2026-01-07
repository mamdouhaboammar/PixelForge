/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Storage Policies Module
 * Defines and validates retention policies for asset lifecycle management
 */

import {
    AssetStatus,
    AssetGCMetadata,
    RetentionPolicy,
    RetentionConfig,
    DEFAULT_RETENTION_CONFIG,
} from './storage.types';

// ============================================
// Constants
// ============================================

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// ============================================
// Policy Access
// ============================================

/**
 * Get the retention policy for a specific asset status
 */
export function getPolicy(
    status: AssetStatus,
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): RetentionPolicy {
    return config.policies[status];
}

/**
 * Get all policies sorted by GC priority (lowest first = deleted first)
 */
export function getPoliciesByPriority(
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): RetentionPolicy[] {
    return Object.values(config.policies).sort((a, b) => a.gcPriority - b.gcPriority);
}

// ============================================
// Eligibility Checks
// ============================================

/**
 * Check if an asset is eligible for garbage collection
 * @param asset - Asset metadata
 * @param config - Retention configuration
 * @param now - Current timestamp (for testing)
 */
export function isEligibleForGC(
    asset: AssetGCMetadata,
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG,
    now: number = Date.now()
): { eligible: boolean; reason: string } {
    const policy = config.policies[asset.status];

    // Check if policy allows auto-deletion
    if (!policy.canAutoDelete) {
        return {
            eligible: false,
            reason: `Status "${asset.status}" is protected from auto-deletion`,
        };
    }

    // Check inactivity period
    if (policy.maxInactiveDays !== null) {
        const lastActivity = asset.lastAccessedAt ?? asset.updatedAt ?? asset.createdAt;
        const inactiveDays = (now - lastActivity) / MS_PER_DAY;

        if (inactiveDays >= policy.maxInactiveDays) {
            return {
                eligible: true,
                reason: `Inactive for ${Math.floor(inactiveDays)} days (threshold: ${policy.maxInactiveDays})`,
            };
        } else {
            return {
                eligible: false,
                reason: `Active within ${policy.maxInactiveDays} days`,
            };
        }
    }

    return {
        eligible: false,
        reason: 'No auto-deletion criteria met',
    };
}

/**
 * Check if an asset can be safely deleted (won't break references)
 * Override for assets that are currently in use
 */
export function canSafelyDelete(
    asset: AssetGCMetadata,
    activeAssetIds: Set<string> = new Set()
): { canDelete: boolean; reason: string } {
    // Don't delete assets currently being viewed/used
    if (activeAssetIds.has(asset.id)) {
        return {
            canDelete: false,
            reason: 'Asset is currently active',
        };
    }

    // Additional safety checks can be added here
    return {
        canDelete: true,
        reason: 'Safe to delete',
    };
}

// ============================================
// Policy Validation
// ============================================

/**
 * Validate a retention configuration
 */
export function validateConfig(config: RetentionConfig): {
    valid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    // Check all statuses have policies
    const requiredStatuses: AssetStatus[] = ['draft', 'pinned', 'exported', 'archived'];
    for (const status of requiredStatuses) {
        if (!config.policies[status]) {
            errors.push(`Missing policy for status: ${status}`);
        }
    }

    // Check policy values
    for (const [status, policy] of Object.entries(config.policies)) {
        if (policy.gcPriority < 0 || policy.gcPriority > 100) {
            errors.push(`Invalid gcPriority for ${status}: must be 0-100`);
        }
        if (policy.maxInactiveDays !== null && policy.maxInactiveDays < 0) {
            errors.push(`Invalid maxInactiveDays for ${status}: must be >= 0 or null`);
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

// ============================================
// Status Transitions
// ============================================

/**
 * Check if a status transition is valid
 */
export function isValidTransition(
    from: AssetStatus,
    to: AssetStatus
): boolean {
    // Define valid transitions
    const validTransitions: Record<AssetStatus, AssetStatus[]> = {
        draft: ['pinned', 'exported', 'archived'],
        pinned: ['draft', 'exported', 'archived'],
        exported: ['pinned', 'archived'],
        archived: ['draft', 'pinned'], // Can restore from archive
    };

    return validTransitions[from]?.includes(to) ?? false;
}

/**
 * Get the new status when an action is performed
 */
export function getStatusAfterAction(
    currentStatus: AssetStatus,
    action: 'pin' | 'unpin' | 'export' | 'archive' | 'restore'
): AssetStatus {
    switch (action) {
        case 'pin':
            return 'pinned';
        case 'unpin':
            return currentStatus === 'pinned' ? 'draft' : currentStatus;
        case 'export':
            return 'exported';
        case 'archive':
            return 'archived';
        case 'restore':
            return 'draft';
        default:
            return currentStatus;
    }
}

// ============================================
// Sorting Helpers
// ============================================

/**
 * Sort assets for GC deletion (which to delete first)
 * @param assets - Assets to sort
 * @param mode - GC mode (emergency prefers large assets)
 * @param config - Retention config
 */
export function sortAssetsForGC(
    assets: AssetGCMetadata[],
    mode: 'scheduled' | 'emergency' | 'manual',
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): AssetGCMetadata[] {
    return [...assets].sort((a, b) => {
        // First, sort by policy priority (lower priority = delete first)
        const priorityA = config.policies[a.status]?.gcPriority ?? 50;
        const priorityB = config.policies[b.status]?.gcPriority ?? 50;
        if (priorityA !== priorityB) {
            return priorityA - priorityB;
        }

        // In emergency mode, prefer larger assets
        if (mode === 'emergency' && config.preferLargeAssetsInEmergency) {
            if (a.sizeBytes !== b.sizeBytes) {
                return b.sizeBytes - a.sizeBytes; // Larger first
            }
        }

        // Otherwise, delete oldest first (by last access or creation)
        const timeA = a.lastAccessedAt ?? a.createdAt;
        const timeB = b.lastAccessedAt ?? b.createdAt;
        return timeA - timeB; // Older first
    });
}

// ============================================
// Policy Summary
// ============================================

/**
 * Get a human-readable summary of retention policies
 */
export function getPolicySummary(
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG
): string[] {
    const summaries: string[] = [];

    for (const policy of Object.values(config.policies)) {
        let summary = `${policy.status.toUpperCase()}: `;
        if (!policy.canAutoDelete) {
            summary += 'Protected (no auto-delete)';
        } else if (policy.maxInactiveDays !== null) {
            summary += `Auto-delete after ${policy.maxInactiveDays} days of inactivity`;
        } else {
            summary += 'Manual cleanup only';
        }
        summaries.push(summary);
    }

    return summaries;
}

/**
 * Calculate days until an asset becomes eligible for GC
 * Returns null if asset will never be eligible
 */
export function daysUntilEligible(
    asset: AssetGCMetadata,
    config: RetentionConfig = DEFAULT_RETENTION_CONFIG,
    now: number = Date.now()
): number | null {
    const policy = config.policies[asset.status];

    if (!policy.canAutoDelete || policy.maxInactiveDays === null) {
        return null;
    }

    const lastActivity = asset.lastAccessedAt ?? asset.updatedAt ?? asset.createdAt;
    const inactiveDays = (now - lastActivity) / MS_PER_DAY;
    const daysRemaining = policy.maxInactiveDays - inactiveDays;

    return Math.max(0, Math.ceil(daysRemaining));
}
