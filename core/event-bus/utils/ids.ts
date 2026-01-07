/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Event Bus - ID Utilities
 */

/**
 * Generate a unique event ID
 */
export function generateEventId(): string {
    return crypto.randomUUID();
}

/**
 * Generate a correlation ID for tracing related events
 */
export function generateCorrelationId(): string {
    return `corr_${crypto.randomUUID().slice(0, 8)}`;
}

/**
 * Generate a short trace ID for logging
 */
export function generateTraceId(): string {
    return `trace_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}
