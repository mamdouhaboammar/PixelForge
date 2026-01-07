/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { createTrace, traceStep, traceSuccess, traceError } from '../../ai/observability';

/**
 * IconSmith-specific tracer wrapper.
 * Links tool actions to the AI observability system.
 */
export class IconsmithTracer {
    private static activeTraceId: string | null = null;

    static startTrace(action: 'generate' | 'refine', correlationId: string, settings: any): string {
        try {
            // We create a new trace in the AI observability system
            // even though the AI client will create its own. 
            // This one represents the "Tool Transaction".
            // Or better: we rely on the AI client traces but we add 
            // context or log to a secondary tool-specific log if needed.
            // Given the requirement "IconSmith Debug Trace module", let's make it a local helper.

            // Actually, let's keep it simple: we want to trace the *end-to-end* flow.
            // The AI calls are sub-spans.

            const traceId = createTrace(`iconsmith-${action}`, 'icon-smith', {
                correlationId,
                settings
            });

            this.activeTraceId = traceId;
            console.log(`[IconSmith] Trace started: ${traceId}`);
            return traceId;
        } catch (error) {
            console.error('[IconSmith] Failed to start trace:', error);
            // Return a fallback trace ID
            const fallbackId = crypto.randomUUID();
            this.activeTraceId = fallbackId;
            return fallbackId;
        }
    }

    static stage(step: string, meta?: any): void {
        try {
            if (this.activeTraceId) {
                traceStep(this.activeTraceId, step, meta);
                console.log(`[IconSmith] Step: ${step}`, meta || '');
            }
        } catch (error) {
            console.error('[IconSmith] Failed to log stage:', error);
        }
    }

    static error(err: any): void {
        try {
            if (this.activeTraceId) {
                traceError(this.activeTraceId, {
                    code: 'TOOL_ERROR',
                    message: err.message || 'Unknown error',
                    technical: err.stack || String(err),
                    hint: 'Check the IconSmith logs for more details',
                    retryable: false,
                });
            }
        } catch (error) {
            console.error('[IconSmith] Failed to log error:', error);
        }
    }

    static complete(result: any): void {
        try {
            if (this.activeTraceId) {
                // Convert result object to string for traceSuccess
                const resultSummary = typeof result === 'string' ? result : JSON.stringify(result);
                traceSuccess(this.activeTraceId, resultSummary);
                this.activeTraceId = null;
            }
        } catch (error) {
            console.error('[IconSmith] Failed to complete trace:', error);
        }
    }
}

// Verify module loads successfully
console.log('[IconsmithTracer] Module loaded successfully');
