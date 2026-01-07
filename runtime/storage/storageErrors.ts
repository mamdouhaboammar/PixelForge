/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Storage Errors Module
 * Standardized error codes and error handling for storage operations
 */

import { StorageError, StorageErrorCode } from './storage.types';
import { logger } from '../../utils/logger';

// ============================================
// Error Messages
// ============================================

const ERROR_MESSAGES: Record<StorageErrorCode, string> = {
    STORAGE_QUOTA_EXCEEDED: 'Storage quota exceeded. Please free up space to continue.',
    STORAGE_WRITE_FAILED: 'Failed to save data to storage.',
    STORAGE_READ_FAILED: 'Failed to read data from storage.',
    STORAGE_DELETE_FAILED: 'Failed to delete data from storage.',
    STORAGE_PERSIST_DENIED: 'Browser denied persistent storage request.',
    STORAGE_GC_PARTIAL_FAILURE: 'Some items could not be cleaned up.',
    STORAGE_ESTIMATE_FAILED: 'Could not estimate storage usage.',
    STORAGE_UNKNOWN_ERROR: 'An unknown storage error occurred.',
};

// ============================================
// Error Creation
// ============================================

/**
 * Create a standardized storage error
 */
export function createStorageError(
    code: StorageErrorCode,
    options?: {
        message?: string;
        originalError?: Error;
        assetId?: string;
        operation?: string;
    }
): StorageError {
    return {
        code,
        message: options?.message ?? ERROR_MESSAGES[code],
        originalError: options?.originalError,
        assetId: options?.assetId,
        operation: options?.operation,
        timestamp: Date.now(),
    };
}

/**
 * Detect error type from a caught error
 */
export function detectErrorCode(error: unknown): StorageErrorCode {
    if (error instanceof DOMException) {
        // IndexedDB quota exceeded
        if (error.name === 'QuotaExceededError') {
            return 'STORAGE_QUOTA_EXCEEDED';
        }
        // Other IndexedDB errors
        if (error.name === 'DataError' || error.name === 'InvalidStateError') {
            return 'STORAGE_WRITE_FAILED';
        }
        if (error.name === 'NotFoundError') {
            return 'STORAGE_READ_FAILED';
        }
    }

    // Check error message for hints
    if (error instanceof Error) {
        const msg = error.message.toLowerCase();
        if (msg.includes('quota')) {
            return 'STORAGE_QUOTA_EXCEEDED';
        }
        if (msg.includes('read') || msg.includes('get')) {
            return 'STORAGE_READ_FAILED';
        }
        if (msg.includes('write') || msg.includes('put') || msg.includes('add')) {
            return 'STORAGE_WRITE_FAILED';
        }
        if (msg.includes('delete') || msg.includes('remove')) {
            return 'STORAGE_DELETE_FAILED';
        }
    }

    return 'STORAGE_UNKNOWN_ERROR';
}

/**
 * Wrap an error with storage context
 */
export function wrapStorageError(
    error: unknown,
    operation: string,
    assetId?: string
): StorageError {
    const code = detectErrorCode(error);
    const originalError = error instanceof Error ? error : new Error(String(error));

    return createStorageError(code, {
        originalError,
        operation,
        assetId,
    });
}

// ============================================
// Error Handling Utilities
// ============================================

/**
 * Check if an error is a quota exceeded error
 */
export function isQuotaExceeded(error: unknown): boolean {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        return true;
    }
    if (error instanceof Error && error.message.toLowerCase().includes('quota')) {
        return true;
    }
    const storageError = error as StorageError;
    return storageError?.code === 'STORAGE_QUOTA_EXCEEDED';
}

/**
 * Check if error is recoverable (can retry after cleanup)
 */
export function isRecoverableError(error: StorageError): boolean {
    const recoverable: StorageErrorCode[] = [
        'STORAGE_QUOTA_EXCEEDED',
        'STORAGE_GC_PARTIAL_FAILURE',
    ];
    return recoverable.includes(error.code);
}

/**
 * Get user-friendly action suggestions for an error
 */
export function getErrorActions(error: StorageError): string[] {
    switch (error.code) {
        case 'STORAGE_QUOTA_EXCEEDED':
            return [
                'Free up space using the cleanup tool',
                'Export important assets and delete old ones',
                'Try reducing image quality settings',
            ];
        case 'STORAGE_WRITE_FAILED':
            return [
                'Try refreshing the page',
                'Check if storage is available',
                'Contact support if issue persists',
            ];
        case 'STORAGE_READ_FAILED':
            return [
                'The data may have been cleared by the browser',
                'Try refreshing the page',
            ];
        case 'STORAGE_PERSIST_DENIED':
            return [
                'Add this site to bookmarks to increase persistence chance',
                'Export important work regularly',
            ];
        default:
            return [
                'Try refreshing the page',
                'Contact support if issue persists',
            ];
    }
}

// ============================================
// Error Logging
// ============================================

/**
 * Log a storage error with appropriate severity
 */
export function logStorageError(error: StorageError): void {
    const context = {
        code: error.code,
        operation: error.operation,
        assetId: error.assetId,
    };

    if (error.code === 'STORAGE_QUOTA_EXCEEDED') {
        logger.storage?.warn(`Storage quota exceeded`, context);
    } else if (error.code === 'STORAGE_GC_PARTIAL_FAILURE') {
        logger.storage?.warn(`GC partial failure`, context);
    } else {
        logger.storage?.error(`Storage error: ${error.message}`, {
            ...context,
            originalError: error.originalError,
        });
    }
}

// ============================================
// Error Collection
// ============================================

const MAX_RECENT_ERRORS = 20;
const recentErrors: StorageError[] = [];

/**
 * Record an error for telemetry
 */
export function recordError(error: StorageError): void {
    recentErrors.unshift(error);
    if (recentErrors.length > MAX_RECENT_ERRORS) {
        recentErrors.pop();
    }
    logStorageError(error);
}

/**
 * Get recent storage errors
 */
export function getRecentErrors(): StorageError[] {
    return [...recentErrors];
}

/**
 * Clear error history
 */
export function clearErrorHistory(): void {
    recentErrors.length = 0;
}

/**
 * Get count of errors by type
 */
export function getErrorCounts(): Record<StorageErrorCode, number> {
    const counts: Partial<Record<StorageErrorCode, number>> = {};
    for (const error of recentErrors) {
        counts[error.code] = (counts[error.code] ?? 0) + 1;
    }
    return counts as Record<StorageErrorCode, number>;
}
