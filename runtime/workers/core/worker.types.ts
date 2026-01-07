/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 *
 * Worker Types - Job definitions, message formats, and error taxonomy
 */

// ============================================
// Job Types
// ============================================

export type ImageJobType =
    | 'ICON:VECTORIZE_PNG_TO_SVG'
    | 'IMAGE:REMOVE_BACKGROUND'
    | 'IMAGE:PREPROCESS';

// ============================================
// Progress Stages
// ============================================

export type ProgressStage =
    | 'queued'
    | 'decoding'
    | 'preprocessing'
    | 'tracing'
    | 'removing-bg'
    | 'postprocessing'
    | 'finalizing'
    | 'complete';

export interface ProgressUpdate {
    stage: ProgressStage;
    message: string;
    percent: number;
}

// ============================================
// Job Payloads
// ============================================

export interface VectorizePayload {
    pngDataUrl: string;
    options: {
        threshold?: number;
        smoothing?: number;
        turdSize?: number;
        invert?: boolean;
        strokeWidth?: number;
        fillColor?: string;
    };
}

export interface VectorizeResult {
    svg: string;
    svgDataUrl: string;
    pathCount: number;
    durationMs: number;
}

export interface RemoveBackgroundPayload {
    imageDataUrl: string;
    /** Model to use for background removal - isnet_quint8 is fastest */
    model?: 'isnet' | 'isnet_fp16' | 'isnet_quint8';
}

export interface RemoveBackgroundResult {
    transparentDataUrl: string;
    durationMs: number;
}

export interface PreprocessPayload {
    pngDataUrl: string;
    threshold: number;
    invert: boolean;
}

export interface PreprocessResult {
    processedDataUrl: string;
    width: number;
    height: number;
}

// ============================================
// Message Protocol
// ============================================

export interface WorkerJobRequest<T = unknown> {
    kind: 'job';
    jobId: string;
    type: ImageJobType;
    payload: T;
}

export interface WorkerCancelRequest {
    kind: 'cancel';
    jobId: string;
}

export type WorkerRequest<T = unknown> = WorkerJobRequest<T> | WorkerCancelRequest;

export interface WorkerProgressResponse {
    kind: 'progress';
    jobId: string;
    data: ProgressUpdate;
}

export interface WorkerResultResponse<T = unknown> {
    kind: 'result';
    jobId: string;
    data: T;
}

export interface WorkerErrorResponse {
    kind: 'error';
    jobId: string;
    data: {
        code: WorkerErrorCode;
        message: string;
        details?: string;
    };
}

export interface WorkerLogResponse {
    kind: 'log';
    jobId: string;
    data: {
        level: 'debug' | 'info' | 'warn' | 'error';
        message: string;
        meta?: Record<string, unknown>;
    };
}

export type WorkerResponse<T = unknown> =
    | WorkerProgressResponse
    | WorkerResultResponse<T>
    | WorkerErrorResponse
    | WorkerLogResponse;

// ============================================
// Error Taxonomy
// ============================================

export type WorkerErrorCode =
    | 'WASM_INIT_FAILED'
    | 'JOB_CANCELLED'
    | 'DECODE_FAILED'
    | 'TRACE_FAILED'
    | 'BG_REMOVAL_FAILED'
    | 'INVALID_INPUT'
    | 'TIMEOUT'
    | 'UNKNOWN';

export class WorkerError extends Error {
    constructor(
        public readonly code: WorkerErrorCode,
        message: string,
        public readonly details?: string
    ) {
        super(message);
        this.name = 'WorkerError';
    }

    toResponse(jobId: string): WorkerErrorResponse {
        return {
            kind: 'error',
            jobId,
            data: {
                code: this.code,
                message: this.message,
                details: this.details,
            },
        };
    }
}

// ============================================
// Job Options
// ============================================

export interface RunJobOptions<T> {
    type: ImageJobType;
    payload: T;
    jobId?: string;
    signal?: AbortSignal;
    onProgress?: (update: ProgressUpdate) => void;
}
