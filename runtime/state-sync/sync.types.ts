/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Persist State Status
 * - 'synced': Data is confirmed saved in Dexie
 * - 'pending': Data is in memory/optimistic UI, waiting for DB write
 * - 'failed': DB write failed, data is only in memory (or Outbox)
 */
export type PersistState = 'synced' | 'pending' | 'failed';

/**
 * Entity Types tracked by the Sync System
 */
export type SyncEntityType = 'project' | 'scene' | 'asset' | 'output' | 'settings' | 'history' | 'job' | 'icon';

/**
 * Standardized structure for any entity that needs synchronization
 */
export interface SyncableEntity {
    id: string;
    updatedAt: number;
    persistState?: PersistState;
    persistError?: string;
    // ... any other properties
}

/**
 * Error codes for synchronization failures
 */
export enum SyncErrorCode {
    QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
    TRANSACTION_ABORTED = 'TRANSACTION_ABORTED',
    SCHEMA_MISMATCH = 'SCHEMA_MISMATCH',
    SERIALIZATION_ERROR = 'SERIALIZATION_ERROR',
    UNKNOWN = 'UNKNOWN'
}

/**
 * Request object for the SyncCoordinator
 */
export interface SyncRequest<T = any> {
    entityType: SyncEntityType;
    entityId: string;
    payload?: T;
    operation?: 'save' | 'delete'; // Defaults to 'save'

    // Optimistic UI options
    optimistic?: boolean; // Defaults to true

    // Callbacks
    onSuccess?: () => void;
    onError?: (error: Error) => void;
}

/**
 * Outbox Item Structure
 * Stored in 'outbox' table in Dexie
 */
export interface OutboxItem {
    id: string; // Auto-generated or entityId
    entityType: SyncEntityType;
    entityId: string;
    payload: any;
    timestamp: number;
    retryCount: number;
    lastError?: string;
    status: 'pending' | 'processing' | 'failed';
}

/**
 * Global Sync Status (for UI Store)
 */
export interface GlobalSyncState {
    pendingCount: number; // Number of items currently syncing
    hasErrors: boolean; // True if any items are in 'failed' state
    lastError: string | null;
    isOnline: boolean; // Browser connectivity status
    quotaUsage: number; // Bytes used
    quotaLimit: number; // Bytes total (estimated)
}
