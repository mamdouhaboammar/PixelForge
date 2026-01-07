/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Event Bus - Tracer Middleware
 * 
 * - Attaches correlationId if missing
 * - Tracks duration between REQUESTED and COMPLETED events
 * - Stores trace data in-memory for debugging
 */

import type { Middleware, AppEvent } from '../types';
import { generateCorrelationId } from '../utils/ids';

// ============================================
// Trace Storage
// ============================================
interface TraceEntry {
    correlationId: string;
    type: string;
    startTime: number;
    endTime?: number;
    duration?: number;
    status?: 'pending' | 'completed' | 'failed';
}

const traces = new Map<string, TraceEntry>();
const MAX_TRACES = 1000;

// ============================================
// Trace Helpers
// ============================================

/**
 * Extract base type from event type (e.g., STAGE:RENDER from STAGE:RENDER_REQUESTED)
 */
function getBaseType(type: string): string {
    return type
        .replace(/_REQUESTED$/, '')
        .replace(/_STARTED$/, '')
        .replace(/_COMPLETED$/, '')
        .replace(/_FAILED$/, '')
        .replace(/_PROGRESS$/, '');
}

/**
 * Check if event is a lifecycle event
 */
function isLifecycleEvent(type: string): {
    isLifecycle: boolean;
    phase: 'requested' | 'started' | 'completed' | 'failed' | 'progress' | null;
} {
    if (type.endsWith('_REQUESTED')) return { isLifecycle: true, phase: 'requested' };
    if (type.endsWith('_STARTED')) return { isLifecycle: true, phase: 'started' };
    if (type.endsWith('_COMPLETED')) return { isLifecycle: true, phase: 'completed' };
    if (type.endsWith('_FAILED')) return { isLifecycle: true, phase: 'failed' };
    if (type.endsWith('_PROGRESS')) return { isLifecycle: true, phase: 'progress' };
    return { isLifecycle: false, phase: null };
}

// ============================================
// Tracer Middleware
// ============================================
export const tracerMiddleware: Middleware = (event, next, ctx) => {
    // Ensure correlationId exists
    if (!event.correlationId) {
        (event as any).correlationId = generateCorrelationId();
    }
    ctx.correlationId = event.correlationId!;

    const { isLifecycle, phase } = isLifecycleEvent(event.type);

    if (isLifecycle && phase) {
        const baseType = getBaseType(event.type);
        const traceKey = `${event.correlationId}_${baseType}`;

        switch (phase) {
            case 'requested':
            case 'started': {
                // Start new trace
                if (traces.size >= MAX_TRACES) {
                    // Remove oldest trace
                    const firstKey = traces.keys().next().value;
                    if (firstKey) traces.delete(firstKey);
                }
                traces.set(traceKey, {
                    correlationId: event.correlationId!,
                    type: baseType,
                    startTime: performance.now(),
                    status: 'pending',
                });
                break;
            }

            case 'completed': {
                const trace = traces.get(traceKey);
                if (trace) {
                    trace.endTime = performance.now();
                    trace.duration = trace.endTime - trace.startTime;
                    trace.status = 'completed';

                    // Log duration in dev
                    if (import.meta.env?.DEV) {
                        console.log(
                            `%c⏱ ${baseType} completed in ${trace.duration.toFixed(2)}ms`,
                            'color: #10b981; font-weight: 500;'
                        );
                    }
                }
                break;
            }

            case 'failed': {
                const trace = traces.get(traceKey);
                if (trace) {
                    trace.endTime = performance.now();
                    trace.duration = trace.endTime - trace.startTime;
                    trace.status = 'failed';

                    if (import.meta.env?.DEV) {
                        console.log(
                            `%c⏱ ${baseType} failed after ${trace.duration.toFixed(2)}ms`,
                            'color: #ef4444; font-weight: 500;'
                        );
                    }
                }
                break;
            }
        }
    }

    // Store start time in context
    ctx.startTime = performance.now();

    return next();
};

// ============================================
// Public API
// ============================================

/**
 * Get a trace by correlation ID
 */
export function getTrace(correlationId: string): TraceEntry | undefined {
    for (const [key, trace] of traces) {
        if (trace.correlationId === correlationId) {
            return trace;
        }
    }
    return undefined;
}

/**
 * Get all traces (for debugging)
 */
export function getAllTraces(): TraceEntry[] {
    return Array.from(traces.values());
}

/**
 * Get pending traces
 */
export function getPendingTraces(): TraceEntry[] {
    return Array.from(traces.values()).filter(t => t.status === 'pending');
}

/**
 * Clear all traces
 */
export function clearTraces(): void {
    traces.clear();
}

/**
 * Get average duration for a type
 */
export function getAverageDuration(type: string): number | null {
    const matching = Array.from(traces.values())
        .filter(t => t.type === type && t.duration !== undefined);

    if (matching.length === 0) return null;

    const sum = matching.reduce((acc, t) => acc + (t.duration || 0), 0);
    return sum / matching.length;
}

export default tracerMiddleware;
