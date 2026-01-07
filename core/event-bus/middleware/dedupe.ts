/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Event Bus - Dedupe Middleware
 * 
 * Prevents duplicate events within a short time window.
 * Uses event signature (type + payload hash) for comparison.
 */

import type { Middleware, AppEvent } from '../types';

// ============================================
// Dedupe Storage
// ============================================
interface DedupeEntry {
    signature: string;
    timestamp: number;
}

const recentEvents = new Map<string, DedupeEntry>();
const DEFAULT_WINDOW_MS = 100; // Dedupe window in milliseconds
const CLEANUP_INTERVAL_MS = 5000;

// Periodic cleanup
let cleanupTimer: ReturnType<typeof setInterval> | null = null;

function startCleanup(): void {
    if (cleanupTimer) return;

    cleanupTimer = setInterval(() => {
        const now = Date.now();
        const cutoff = now - DEFAULT_WINDOW_MS * 10; // Keep 10x window

        for (const [key, entry] of recentEvents) {
            if (entry.timestamp < cutoff) {
                recentEvents.delete(key);
            }
        }
    }, CLEANUP_INTERVAL_MS);
}

// ============================================
// Signature Generation
// ============================================

/**
 * Generate a signature for an event
 * Uses type + simplified payload hash
 */
function generateSignature(event: AppEvent): string {
    const payloadStr = event.payload
        ? JSON.stringify(event.payload).slice(0, 200) // Limit for performance
        : '';
    return `${event.type}:${simpleHash(payloadStr)}`;
}

/**
 * Simple string hash (DJB2)
 */
function simpleHash(str: string): number {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) + hash) + str.charCodeAt(i);
    }
    return hash >>> 0;
}

// ============================================
// Dedupe Middleware
// ============================================
export const dedupeMiddleware: Middleware = (event, next, ctx) => {
    // Skip certain event types from deduping
    if (event.type.includes('PROGRESS') || event.type.includes('UI:')) {
        return next();
    }

    startCleanup();

    const signature = generateSignature(event);
    const now = Date.now();
    const existing = recentEvents.get(signature);

    if (existing && (now - existing.timestamp) < DEFAULT_WINDOW_MS) {
        // Duplicate detected within window
        if (import.meta.env?.DEV) {
            console.log(
                `%c[Dedupe] Blocked duplicate: ${event.type}`,
                'color: #f59e0b;'
            );
        }
        ctx.stopped = true;
        return;
    }

    // Store this event
    recentEvents.set(signature, {
        signature,
        timestamp: now,
    });

    return next();
};

/**
 * Create dedupe middleware with custom options
 */
export function createDedupe(options: {
    windowMs?: number;
    excludeTypes?: string[];
}): Middleware {
    const { windowMs = DEFAULT_WINDOW_MS, excludeTypes = [] } = options;

    return (event, next, ctx) => {
        // Skip excluded types
        if (excludeTypes.some(t => event.type.includes(t))) {
            return next();
        }

        startCleanup();

        const signature = generateSignature(event);
        const now = Date.now();
        const existing = recentEvents.get(signature);

        if (existing && (now - existing.timestamp) < windowMs) {
            ctx.stopped = true;
            return;
        }

        recentEvents.set(signature, {
            signature,
            timestamp: now,
        });

        return next();
    };
}

/**
 * Clear dedupe cache (for testing)
 */
export function clearDedupeCache(): void {
    recentEvents.clear();
    if (cleanupTimer) {
        clearInterval(cleanupTimer);
        cleanupTimer = null;
    }
}

export default dedupeMiddleware;
