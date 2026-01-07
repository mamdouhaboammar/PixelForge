/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Event Bus - Main Export
 * 
 * Creates and configures the event bus with all middleware.
 * This is the ONLY wiring file for the event bus.
 */

// Re-export types
export * from './types';
export { registerEventType, registerEventTypes, isEventTypeRegistered, getRegisteredEventTypes } from './registry';

// Re-export bus
export { EnhancedEventBus, eventBus } from './bus';

// Re-export middleware
export { loggerMiddleware, createLogger } from './middleware/logger';
export { validatorMiddleware, createValidator } from './middleware/validator';
export { tracerMiddleware, getTrace, getAllTraces, getPendingTraces, clearTraces, getAverageDuration } from './middleware/tracer';
export { dedupeMiddleware, createDedupe, clearDedupeCache } from './middleware/dedupe';
export { rateLimiterMiddleware, createRateLimiter, getRateStats, clearRateLimits } from './middleware/rateLimiter';
export { replayMiddleware, getReplayBuffer, getLastEvents, exportReplay, filterEvents, clearReplayBuffer, getReplayStats } from './middleware/replay';

// ID utils
export { generateEventId, generateCorrelationId, generateTraceId } from './utils/ids';

// ============================================
// Configure Default Bus with Middleware
// ============================================
import { eventBus } from './bus';
import { tracerMiddleware } from './middleware/tracer';
import { dedupeMiddleware } from './middleware/dedupe';
import { rateLimiterMiddleware } from './middleware/rateLimiter';
import { replayMiddleware } from './middleware/replay';
import { loggerMiddleware } from './middleware/logger';
// Note: Validator disabled by default - enable after registering event types

/**
 * Configure the event bus with standard middleware stack
 * Call this once at app initialization
 */
export function configureEventBus(options?: {
    enableValidation?: boolean;
    enableLogging?: boolean;
    enableDedup?: boolean;
    enableRateLimit?: boolean;
    enableReplay?: boolean;
}): void {
    const {
        enableValidation = false, // Disabled by default until events registered
        enableLogging = import.meta.env?.DEV ?? false,
        enableDedup = true,
        enableRateLimit = true,
        enableReplay = true,
    } = options ?? {};

    // Order matters! Tracer first to attach correlationId
    eventBus.use(tracerMiddleware);

    if (enableDedup) {
        eventBus.use(dedupeMiddleware);
    }

    if (enableRateLimit) {
        eventBus.use(rateLimiterMiddleware);
    }

    if (enableReplay) {
        eventBus.use(replayMiddleware);
    }

    if (enableLogging) {
        eventBus.use(loggerMiddleware);
    }

    if (enableValidation) {
        // Import dynamically to avoid circular dependency
        import('./middleware/validator').then(({ validatorMiddleware }) => {
            eventBus.use(validatorMiddleware);
        });
    }

    console.log('[EventBus] Configured with middleware:', eventBus.getStats());
}

// ============================================
// UI Helpers
// ============================================
import type { AppEvent, EventChannel, EventSource, EventMeta } from './types';

/**
 * Helper to emit UI events with proper source
 */
export function emitUI<TType extends string, TPayload>(
    type: TType,
    channel: EventChannel,
    payload: TPayload,
    meta?: EventMeta
): void {
    eventBus.emit({
        type,
        channel,
        source: 'ui' as EventSource,
        payload,
        meta,
    });
}

/**
 * Helper to emit orchestrator events
 */
export function emitOrchestrator<TType extends string, TPayload>(
    type: TType,
    channel: EventChannel,
    payload: TPayload,
    correlationId?: string,
    meta?: EventMeta
): void {
    eventBus.emit({
        type,
        channel,
        source: 'orchestrator' as EventSource,
        correlationId,
        payload,
        meta,
    });
}

/**
 * Helper to emit engine events
 */
export function emitEngine<TType extends string, TPayload>(
    type: TType,
    channel: EventChannel,
    payload: TPayload,
    correlationId?: string,
    meta?: EventMeta
): void {
    eventBus.emit({
        type,
        channel,
        source: 'engine' as EventSource,
        correlationId,
        payload,
        meta,
    });
}
