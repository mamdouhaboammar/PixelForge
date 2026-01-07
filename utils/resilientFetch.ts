/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Resilient API Wrapper
 * Provides retry with exponential backoff, circuit breaker, request cancellation, and proper error handling
 * Best practices from 2025 Gemini API guidelines
 */

import pRetry, { AbortError } from 'p-retry';
import { eventBus } from '../core/EventBus';
import { geminiCircuitBreaker, CircuitOpenError } from './CircuitBreaker';

export interface RetryOptions {
    maxRetries?: number;
    minTimeout?: number;
    maxTimeout?: number;
    onRetry?: (error: Error, attempt: number) => void;
    signal?: AbortSignal;
    /** Skip circuit breaker check (for non-Gemini APIs) */
    skipCircuitBreaker?: boolean;
}

export interface APICallResult<T> {
    success: boolean;
    data?: T;
    error?: string;
    attempts: number;
    totalTimeMs: number;
}

// Optimized configuration for High Load / Overloaded Models
const DEFAULT_OPTIONS: Required<Omit<RetryOptions, 'signal' | 'onRetry' | 'skipCircuitBreaker'>> & { skipCircuitBreaker: boolean } = {
    maxRetries: 4,        // Increased from 3 to 4
    minTimeout: 2000,     // Increased from 1s to 2s to give the model breathing room
    maxTimeout: 20000,    // Increased cap to 20s
    skipCircuitBreaker: false
};

// Error codes that should trigger retry
const RETRYABLE_STATUS_CODES = [429, 500, 502, 503, 504];

/**
 * Check if an error should be retried
 */
function isRetryableError(error: any): boolean {
    // Rate limiting
    if (error.status === 429 || error.code === 'RESOURCE_EXHAUSTED') {
        return true;
    }

    // Server errors (503 is common for Model Overloaded)
    if (error.status && RETRYABLE_STATUS_CODES.includes(error.status)) {
        return true;
    }

    // Network errors
    if (error.message?.includes('network') || error.message?.includes('fetch') || error.message?.includes('Failed to fetch')) {
        return true;
    }

    // Timeout errors
    if (error.message?.includes('timeout') || error.code === 'ETIMEDOUT') {
        return true;
    }

    return false;
}

/**
 * Execute an async function with retry logic and exponential backoff
 */
export async function withRetry<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
): Promise<APICallResult<T>> {
    const start = performance.now();
    const opts = { ...DEFAULT_OPTIONS, ...options };
    let attempts = 0;

    // Circuit Breaker Check - Fail fast if circuit is open
    if (!opts.skipCircuitBreaker && geminiCircuitBreaker.isOpen()) {
        const timeUntilRetry = geminiCircuitBreaker.getTimeUntilRetry();
        console.warn(`[ResilientAPI] Circuit breaker OPEN. Retry in ${timeUntilRetry}ms`);
        return {
            success: false,
            error: `Service temporarily unavailable. Retry in ${Math.ceil(timeUntilRetry / 1000)}s`,
            attempts: 0,
            totalTimeMs: performance.now() - start
        };
    }

    try {
        const data = await pRetry(
            async () => {
                attempts++;

                // Check for abort signal
                if (options.signal?.aborted) {
                    throw new AbortError('Request was cancelled');
                }

                try {
                    return await fn();
                } catch (error: any) {
                    // Don't retry non-retryable errors
                    if (!isRetryableError(error)) {
                        throw new AbortError(error.message || 'Non-retryable error');
                    }

                    // Log retry attempt
                    console.warn(`[ResilientAPI] Attempt ${attempts} failed:`, error.message);

                    // Emit retry event for monitoring
                    eventBus.emit({
                        type: 'API_RETRY',
                        source: 'ResilientAPI',
                        payload: {
                            attempt: attempts,
                            error: error.message,
                            willRetry: attempts < opts.maxRetries
                        },
                        meta: { priority: 'low' }
                    });

                    throw error;
                }
            },
            {
                retries: opts.maxRetries,
                minTimeout: opts.minTimeout,
                maxTimeout: opts.maxTimeout,
                factor: 2, // Exponential factor: 2s -> 4s -> 8s -> 16s
                randomize: true, // Add jitter to prevent thundering herd
                onFailedAttempt: (attemptError) => {
                    if (opts.onRetry) {
                        opts.onRetry(attemptError as unknown as Error, attemptError.attemptNumber);
                    }
                    // Update circuit breaker on each failure
                    if (!opts.skipCircuitBreaker) {
                        // Circuit breaker will track failures internally if wrapped, 
                        // but here we are inside the retry loop.
                    }
                }
            }
        );

        return {
            success: true,
            data,
            attempts,
            totalTimeMs: performance.now() - start
        };
    } catch (error: any) {
        const totalTimeMs = performance.now() - start;

        // Emit failure event
        eventBus.emit({
            type: 'API_FAILURE',
            source: 'ResilientAPI',
            payload: {
                error: error.message,
                attempts,
                totalTimeMs,
                wasAborted: error instanceof AbortError
            },
            meta: { priority: 'high', isError: true }
        });

        return {
            success: false,
            error: error.message || 'Unknown error',
            attempts,
            totalTimeMs
        };
    }
}

/**
 * Create an AbortController with timeout
 */
export function createTimeoutController(timeoutMs: number): AbortController {
    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
        controller.abort();
    }, timeoutMs);

    // Clean up timeout when signal is aborted manually
    controller.signal.addEventListener('abort', () => {
        clearTimeout(timeoutId);
    });

    return controller;
}

/**
 * Extract Retry-After header value (in ms)
 */
export function getRetryAfterMs(error: any): number | null {
    const retryAfter = error.headers?.get?.('Retry-After');

    if (!retryAfter) return null;

    // Could be seconds or HTTP date
    const seconds = parseInt(retryAfter, 10);
    if (!isNaN(seconds)) {
        return seconds * 1000;
    }

    // Try parsing as date
    const date = Date.parse(retryAfter);
    if (!isNaN(date)) {
        return Math.max(0, date - Date.now());
    }

    return null;
}

/**
 * Execute a function with circuit breaker protection
 * Use this for fine-grained control over circuit breaker behavior
 */
export async function withCircuitBreaker<T>(
    fn: () => Promise<T>,
    circuitBreaker = geminiCircuitBreaker
): Promise<T> {
    return circuitBreaker.execute(fn);
}

/**
 * Get current circuit breaker status
 */
export function getCircuitBreakerStatus() {
    return {
        gemini: geminiCircuitBreaker.getState()
    };
}

// Re-export circuit breaker utilities
export { geminiCircuitBreaker, CircuitOpenError } from './CircuitBreaker';