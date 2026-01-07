/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * (c) OpenOps Studio
 * AI Request Trace Manager
 * 
 * Provides comprehensive tracing for all AI calls.
 * Stores traces in memory with optional IndexedDB persistence.
 */

// ============================================
// Types
// ============================================

export interface TraceStep {
    name: string;
    timestamp: number;
    data?: Record<string, unknown>;
    error?: boolean;
}

export interface AITrace {
    id: string;
    action: string;
    tool: string;
    startTime: number;
    endTime?: number;
    status: 'pending' | 'success' | 'error';
    steps: TraceStep[];
    error?: NormalizedError;
    resultSummary?: string;
    meta?: Record<string, unknown>;
}

export interface NormalizedError {
    code: string;
    message: string;
    technical: string;
    hint: string;
    retryable: boolean;
    status?: number;
    endpoint?: string;
    model?: string;
    elapsedMs?: number;
}

// ============================================
// DEV Mode Check
// ============================================

const IS_DEV = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.DEV : true;

// ============================================
// In-Memory Store
// ============================================

const MAX_TRACES = 50;
const traces: AITrace[] = [];
const listeners = new Set<(traces: AITrace[]) => void>();

// ============================================
// Public API
// ============================================

/**
 * Create a new trace for an AI request
 */
export function createTrace(
    action: string,
    tool: string,
    meta?: Record<string, unknown>
): string {
    const trace: AITrace = {
        id: crypto.randomUUID(),
        action,
        tool,
        startTime: Date.now(),
        status: 'pending',
        steps: [],
        meta,
    };

    traces.unshift(trace);

    // Trim to max size
    if (traces.length > MAX_TRACES) {
        traces.pop();
    }

    if (IS_DEV) {
        console.log(`[AITrace] Created: ${trace.id} | ${action} (${tool})`);
    }

    notifyListeners();
    return trace.id;
}

/**
 * Log a step in an existing trace
 */
export function traceStep(
    traceId: string,
    stepName: string,
    data?: Record<string, unknown>
): void {
    const trace = traces.find(t => t.id === traceId);
    if (!trace) return;

    trace.steps.push({
        name: stepName,
        timestamp: Date.now(),
        data,
    });

    if (IS_DEV) {
        const elapsed = Date.now() - trace.startTime;
        console.log(`[AITrace] ${traceId.slice(0, 8)}... Step: ${stepName} (+${elapsed}ms)`);
    }

    notifyListeners();
}

/**
 * Mark a trace as successful
 */
export function traceSuccess(
    traceId: string,
    resultSummary: string
): void {
    const trace = traces.find(t => t.id === traceId);
    if (!trace) return;

    trace.status = 'success';
    trace.endTime = Date.now();
    trace.resultSummary = resultSummary;

    if (IS_DEV) {
        const elapsed = trace.endTime - trace.startTime;
        console.log(`[AITrace] ${traceId.slice(0, 8)}... SUCCESS (${elapsed}ms): ${resultSummary}`);
    }

    notifyListeners();
}

/**
 * Mark a trace as failed with normalized error
 */
export function traceError(
    traceId: string,
    error: NormalizedError
): void {
    const trace = traces.find(t => t.id === traceId);
    if (!trace) return;

    trace.status = 'error';
    trace.endTime = Date.now();
    trace.error = error;

    // Add error step to timeline
    trace.steps.push({
        name: 'ERROR',
        timestamp: Date.now(),
        error: true,
        data: { code: error.code, message: error.message },
    });

    if (IS_DEV) {
        const elapsed = trace.endTime - trace.startTime;
        console.error(`[AITrace] ${traceId.slice(0, 8)}... FAILED (${elapsed}ms):`);
        console.error(`  Code: ${error.code}`);
        console.error(`  Message: ${error.message}`);
        console.error(`  Technical: ${error.technical}`);
        console.error(`  Hint: ${error.hint}`);
    }

    notifyListeners();
}

/**
 * Get all traces (most recent first)
 */
export function getTraces(): readonly AITrace[] {
    return traces;
}

/**
 * Get a specific trace by ID
 */
export function getTrace(traceId: string): AITrace | undefined {
    return traces.find(t => t.id === traceId);
}

/**
 * Clear all traces
 */
export function clearTraces(): void {
    traces.length = 0;
    notifyListeners();
}

/**
 * Subscribe to trace updates
 */
export function subscribeToTraces(
    callback: (traces: AITrace[]) => void
): () => void {
    listeners.add(callback);
    return () => listeners.delete(callback);
}

/**
 * Generate a debug prompt that can be copied and used for debugging
 */
export function generateDebugPrompt(traceId: string): string {
    const trace = traces.find(t => t.id === traceId);
    if (!trace) return 'Trace not found';

    const lines: string[] = [
        '=== AI Debug Report ===',
        '',
        `Trace ID: ${trace.id}`,
        `Action: ${trace.action}`,
        `Tool: ${trace.tool}`,
        `Status: ${trace.status}`,
        `Duration: ${trace.endTime ? trace.endTime - trace.startTime : 'in progress'}ms`,
        '',
        '--- Steps ---',
    ];

    for (const step of trace.steps) {
        const relTime = step.timestamp - trace.startTime;
        lines.push(`  +${relTime}ms: ${step.name}${step.error ? ' [ERROR]' : ''}`);
        if (step.data) {
            lines.push(`    Data: ${JSON.stringify(step.data)}`);
        }
    }

    if (trace.error) {
        lines.push('');
        lines.push('--- Error Details ---');
        lines.push(`  Code: ${trace.error.code}`);
        lines.push(`  Message: ${trace.error.message}`);
        lines.push(`  Technical: ${trace.error.technical}`);
        lines.push(`  Hint: ${trace.error.hint}`);
        lines.push(`  Retryable: ${trace.error.retryable}`);
        if (trace.error.endpoint) lines.push(`  Endpoint: ${trace.error.endpoint}`);
        if (trace.error.model) lines.push(`  Model: ${trace.error.model}`);
        if (trace.error.status) lines.push(`  HTTP Status: ${trace.error.status}`);
    }

    if (trace.meta) {
        lines.push('');
        lines.push('--- Meta ---');
        lines.push(JSON.stringify(trace.meta, null, 2));
    }

    return lines.join('\n');
}

// ============================================
// Internal
// ============================================

function notifyListeners(): void {
    listeners.forEach(cb => {
        try {
            cb([...traces]);
        } catch (e) {
            console.error('[AITrace] Listener error:', e);
        }
    });
}
