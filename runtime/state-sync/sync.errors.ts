/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { SyncErrorCode } from './sync.types';

export class SyncError extends Error {
    public readonly code: SyncErrorCode;
    public readonly originalError?: unknown;
    public readonly entityId?: string;

    constructor(message: string, code: SyncErrorCode, originalError?: unknown, entityId?: string) {
        super(message);
        this.name = 'SyncError';
        this.code = code;
        this.originalError = originalError;
        this.entityId = entityId;
    }

    static fromError(error: unknown, entityId?: string): SyncError {
        if (error instanceof SyncError) return error;

        const message = error instanceof Error ? error.message : String(error);

        // Detect Quota Exceeded
        if (message.includes('QuotaExceededError') || message.includes('quota')) {
            return new SyncError('Storage Quota Exceeded', SyncErrorCode.QUOTA_EXCEEDED, error, entityId);
        }

        // Detect Transaction Aborted
        if (message.includes('AbortError') || message.includes('Transaction')) {
            return new SyncError('Transaction Aborted', SyncErrorCode.TRANSACTION_ABORTED, error, entityId);
        }

        // Detect Data Clone / Serialization
        if (message.includes('DataCloneError')) {
            return new SyncError('Data Serialization Failed', SyncErrorCode.SERIALIZATION_ERROR, error, entityId);
        }

        return new SyncError(message, SyncErrorCode.UNKNOWN, error, entityId);
    }
}
