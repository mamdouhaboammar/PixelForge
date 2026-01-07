/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Pipeline Error Types
 * Standardized error handling for AI pipelines.
 */

export enum PipelineErrorCode {
    CANCELLED = 'PIPELINE_CANCELLED',
    TIMEOUT = 'PIPELINE_TIMEOUT',
    STAGE_FAILED = 'STAGE_FAILED',
    DEPENDENCY_FAILED = 'DEPENDENCY_FAILED',
    STALE_RUN = 'STALE_RUN',
    CACHE_ERROR = 'CACHE_ERROR',
    VALIDATION_ERROR = 'VALIDATION_ERROR',
    NETWORK_ERROR = 'NETWORK_ERROR',
    UNKNOWN = 'UNKNOWN_ERROR',
}

export class PipelineError extends Error {
    readonly code: PipelineErrorCode;
    readonly stageId?: string;
    readonly runId?: string;
    readonly cause?: Error;
    readonly timestamp: number;

    constructor(
        code: PipelineErrorCode,
        message: string,
        options?: {
            stageId?: string;
            runId?: string;
            cause?: Error;
        }
    ) {
        super(message);
        this.name = 'PipelineError';
        this.code = code;
        this.stageId = options?.stageId;
        this.runId = options?.runId;
        this.cause = options?.cause;
        this.timestamp = Date.now();

        // Maintain proper stack trace
        if ((Error as any).captureStackTrace) {
            (Error as any).captureStackTrace(this, PipelineError);
        }
    }

    /**
     * Check if error indicates the run was cancelled.
     */
    isCancelled(): boolean {
        return this.code === PipelineErrorCode.CANCELLED;
    }

    /**
     * Check if error is recoverable (can retry).
     */
    isRecoverable(): boolean {
        return [
            PipelineErrorCode.TIMEOUT,
            PipelineErrorCode.NETWORK_ERROR,
        ].includes(this.code);
    }

    /**
     * Convert to plain object for logging.
     */
    toJSON(): Record<string, unknown> {
        return {
            name: this.name,
            code: this.code,
            message: this.message,
            stageId: this.stageId,
            runId: this.runId,
            timestamp: this.timestamp,
            stack: this.stack,
        };
    }
}

/**
 * Create a cancellation error.
 */
export function createCancellationError(runId: string, stageId?: string): PipelineError {
    return new PipelineError(
        PipelineErrorCode.CANCELLED,
        'Pipeline run was cancelled',
        { runId, stageId }
    );
}

/**
 * Create a timeout error.
 */
export function createTimeoutError(
    runId: string,
    timeoutMs: number,
    stageId?: string
): PipelineError {
    return new PipelineError(
        PipelineErrorCode.TIMEOUT,
        `Pipeline timed out after ${timeoutMs}ms`,
        { runId, stageId }
    );
}

/**
 * Create a stale run error.
 */
export function createStaleRunError(
    staleRunId: string,
    currentRunId: string
): PipelineError {
    return new PipelineError(
        PipelineErrorCode.STALE_RUN,
        `Run ${staleRunId} is stale, current run is ${currentRunId}`,
        { runId: staleRunId }
    );
}

/**
 * Wrap any error as a PipelineError.
 */
export function wrapError(
    error: unknown,
    options?: { stageId?: string; runId?: string }
): PipelineError {
    if (error instanceof PipelineError) {
        return error;
    }

    const message = error instanceof Error ? error.message : String(error);
    const cause = error instanceof Error ? error : undefined;

    // Check for common error patterns
    if (message.toLowerCase().includes('abort') || message.toLowerCase().includes('cancel')) {
        return new PipelineError(PipelineErrorCode.CANCELLED, message, { ...options, cause });
    }

    if (message.toLowerCase().includes('timeout')) {
        return new PipelineError(PipelineErrorCode.TIMEOUT, message, { ...options, cause });
    }

    if (message.toLowerCase().includes('network') || message.toLowerCase().includes('fetch')) {
        return new PipelineError(PipelineErrorCode.NETWORK_ERROR, message, { ...options, cause });
    }

    return new PipelineError(PipelineErrorCode.UNKNOWN, message, { ...options, cause });
}