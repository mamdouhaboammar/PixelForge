/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Event Bus - Rate Limiter Middleware
 * 
 * Prevents runaway event loops and DoS scenarios.
 * Limits events per type within a time window.
 */

import type { Middleware, AppEvent, EventRejectedPayload } from '../types';
import { eventBus } from '../bus';
import { SystemEventTypes } from '../types';

// ============================================
// Rate Limit Storage
// ============================================
interface RateLimitBucket {
    count: number;
    windowStart: number;
}

const buckets = new Map<string, RateLimitBucket>();

// Default limits
const DEFAULT_WINDOW_MS = 1000; // 1 second
const DEFAULT_MAX_EVENTS = 50;  // Max events per second per type

// Higher limits for high-frequency events
const HIGH_FREQUENCY_TYPES = ['PROGRESS', 'UI:', 'MOUSE', 'SCROLL'];
const HIGH_FREQUENCY_MAX = 200;

// ============================================
// Rate Limiter Middleware
// ============================================
export const rateLimiterMiddleware: Middleware = (event, next, ctx) => {
    const now = Date.now();
    const isHighFrequency = HIGH_FREQUENCY_TYPES.some(t => event.type.includes(t));
    const maxEvents = isHighFrequency ? HIGH_FREQUENCY_MAX : DEFAULT_MAX_EVENTS;

    let bucket = buckets.get(event.type);

    if (!bucket || (now - bucket.windowStart) >= DEFAULT_WINDOW_MS) {
        // New window
        bucket = { count: 0, windowStart: now };
        buckets.set(event.type, bucket);
    }

    bucket.count++;

    if (bucket.count > maxEvents) {
        // Rate limited!
        if (import.meta.env?.DEV) {
            console.warn(
                `%c[RateLimiter] Blocked ${event.type} (${bucket.count}/${maxEvents} in window)`,
                'color: #ef4444;'
            );
        }

        // Emit rejection event (but not for rejection events themselves)
        if (event.type !== SystemEventTypes.EVENT_REJECTED) {
            setTimeout(() => {
                eventBus.emit({
                    type: SystemEventTypes.EVENT_REJECTED,
                    channel: 'SYSTEM',
                    source: 'system',
                    payload: {
                        originalEvent: { type: event.type },
                        reason: `Rate limited: ${bucket!.count} events in ${DEFAULT_WINDOW_MS}ms`,
                        code: 'RATE_LIMITED',
                    } as EventRejectedPayload,
                });
            }, 0);
        }

        ctx.stopped = true;
        return;
    }

    return next();
};

/**
 * Create rate limiter with custom options
 */
export function createRateLimiter(options: {
    windowMs?: number;
    maxEvents?: number;
    bypassTypes?: string[];
}): Middleware {
    const {
        windowMs = DEFAULT_WINDOW_MS,
        maxEvents = DEFAULT_MAX_EVENTS,
        bypassTypes = [],
    } = options;

    return (event, next, ctx) => {
        // Bypass certain types
        if (bypassTypes.some(t => event.type.includes(t))) {
            return next();
        }

        const now = Date.now();
        let bucket = buckets.get(event.type);

        if (!bucket || (now - bucket.windowStart) >= windowMs) {
            bucket = { count: 0, windowStart: now };
            buckets.set(event.type, bucket);
        }

        bucket.count++;

        if (bucket.count > maxEvents) {
            ctx.stopped = true;
            return;
        }

        return next();
    };
}

/**
 * Get current rate stats (for debugging)
 */
export function getRateStats(): Record<string, { count: number; windowAge: number }> {
    const now = Date.now();
    const stats: Record<string, { count: number; windowAge: number }> = {};

    for (const [type, bucket] of buckets) {
        stats[type] = {
            count: bucket.count,
            windowAge: now - bucket.windowStart,
        };
    }

    return stats;
}

/**
 * Clear rate limit buckets (for testing)
 */
export function clearRateLimits(): void {
    buckets.clear();
}

export default rateLimiterMiddleware;
