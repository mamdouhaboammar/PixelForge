/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * (c) OpenOps Studio
 * AI Observability Module
 * 
 * Provides comprehensive tracing and debugging for AI calls.
 */

// Tracing
export {
    createTrace,
    traceStep,
    traceSuccess,
    traceError,
    getTraces,
    getTrace,
    clearTraces,
    subscribeToTraces,
    generateDebugPrompt,
    type AITrace,
    type TraceStep,
    type NormalizedError,
} from './aiTrace';

// Error Normalization
export {
    normalize as normalizeError,
    createError,
    isRetryable,
    getSummary as getErrorSummary,
    ERROR_CODES,
} from './aiError';

// Debug UI
export { DebugPanel } from './DebugPanel';
