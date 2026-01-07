/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Event Bus - Replay Buffer Middleware
 * 
 * Stores last N events in a ring buffer for:
 * - Debugging
 * - Bug reports (export replay)
 * - Dev console inspection
 */

import type { Middleware, AppEvent } from '../types';

// ============================================
// Replay Buffer
// ============================================
const DEFAULT_BUFFER_SIZE = 500;

interface ReplayEntry {
    event: AppEvent;
    receivedAt: number;
    index: number;
}

let buffer: ReplayEntry[] = [];
let writeIndex = 0;
let bufferSize = DEFAULT_BUFFER_SIZE;

// ============================================
// Replay Middleware
// ============================================
export const replayMiddleware: Middleware = (event, next, ctx) => {
    // Don't buffer system events
    if (event.type.startsWith('APP:EVENT_REJECTED')) {
        return next();
    }

    // Add to ring buffer
    const entry: ReplayEntry = {
        event: { ...event },
        receivedAt: performance.now(),
        index: writeIndex,
    };

    if (buffer.length < bufferSize) {
        buffer.push(entry);
    } else {
        buffer[writeIndex % bufferSize] = entry;
    }

    writeIndex++;

    return next();
};

// ============================================
// Public API
// ============================================

/**
 * Get all buffered events (oldest first)
 */
export function getReplayBuffer(): AppEvent[] {
    if (buffer.length < bufferSize) {
        return buffer.map(e => e.event);
    }

    // Ring buffer is full, need to reorder
    const start = writeIndex % bufferSize;
    const ordered: AppEvent[] = [];

    for (let i = 0; i < bufferSize; i++) {
        const idx = (start + i) % bufferSize;
        ordered.push(buffer[idx].event);
    }

    return ordered;
}

/**
 * Get last N events
 */
export function getLastEvents(count: number): AppEvent[] {
    const all = getReplayBuffer();
    return all.slice(-count);
}

/**
 * Export replay as JSON (for bug reports)
 */
export function exportReplay(): string {
    const events = getReplayBuffer();
    const exportData = {
        exportedAt: new Date().toISOString(),
        eventCount: events.length,
        bufferSize,
        events: events.map(e => ({
            id: e.id,
            type: e.type,
            channel: e.channel,
            ts: e.ts,
            correlationId: e.correlationId,
            payload: e.payload,
            meta: e.meta,
        })),
    };
    return JSON.stringify(exportData, null, 2);
}

/**
 * Filter events by criteria
 */
export function filterEvents(
    filter: Partial<{ channel: string; type: string; since: number }>
): AppEvent[] {
    let events = getReplayBuffer();

    if (filter.channel) {
        events = events.filter(e => e.channel === filter.channel);
    }

    if (filter.type) {
        events = events.filter(e => e.type.includes(filter.type));
    }

    if (filter.since) {
        events = events.filter(e => e.ts >= filter.since);
    }

    return events;
}

/**
 * Set buffer size
 */
export function setBufferSize(size: number): void {
    bufferSize = Math.max(10, Math.min(size, 10000));
    // Resize buffer if needed
    if (buffer.length > bufferSize) {
        buffer = buffer.slice(-bufferSize);
        writeIndex = buffer.length;
    }
}

/**
 * Clear the replay buffer
 */
export function clearReplayBuffer(): void {
    buffer = [];
    writeIndex = 0;
}

/**
 * Get buffer stats
 */
export function getReplayStats(): { stored: number; capacity: number; writeIndex: number } {
    return {
        stored: Math.min(buffer.length, bufferSize),
        capacity: bufferSize,
        writeIndex,
    };
}

// ============================================
// Dev Console Integration
// ============================================
if (typeof window !== 'undefined' && import.meta.env?.DEV) {
    (window as any).__eventReplay = {
        getBuffer: getReplayBuffer,
        getLast: getLastEvents,
        export: exportReplay,
        filter: filterEvents,
        stats: getReplayStats,
        clear: clearReplayBuffer,
    };

    console.log(
        '%c[EventBus] Replay buffer available at window.__eventReplay',
        'color: #8b5cf6;'
    );
}

export default replayMiddleware;
