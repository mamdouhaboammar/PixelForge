/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * AI Pipeline Runtime Types
 * Core type definitions for the standardized pipeline orchestration layer.
 */

// ============================================
// Stage Configuration
// ============================================

export type StageType = 'blocking' | 'background' | 'parallel';

export interface StageConfig<TInput = unknown, TOutput = unknown> {
    /** Unique stage identifier */
    id: string;
    /** Human-readable stage name */
    name: string;
    /** Stage execution type */
    type: StageType;
    /** Stage execution function */
    execute: (input: TInput, context: StageContext) => Promise<TOutput>;
    /** Dependencies (stage IDs that must complete first) */
    dependsOn?: string[];
    /** Whether this stage can be cached */
    cacheable?: boolean;
    /** Cache TTL in milliseconds */
    cacheTTL?: number;
    /** Priority for parallel execution (lower = higher priority) */
    priority?: number;
}

// ============================================
// Pipeline Configuration
// ============================================

export interface PipelineConfig<TInput = unknown, _TOutput = unknown> {
    /** Unique pipeline identifier */
    id: string;
    /** Human-readable pipeline name */
    name: string;
    /** Pipeline stages - uses generic StageConfig to allow typed stages */
    stages: StageConfig<TInput, unknown>[];
    /** Stage ID that produces optimistic (early) result */
    optimisticStage?: string;
    /** Maximum parallel concurrent executions */
    maxParallelism?: number;
    /** Pipeline-level timeout in milliseconds */
    timeout?: number;
}

// ============================================
// Execution Context
// ============================================

export interface CancelToken {
    readonly aborted: boolean;
    readonly signal: AbortSignal;
    abort: (reason?: string) => void;
}

export interface StageContext {
    /** Unique run identifier for correlation */
    runId: string;
    /** Cancel token for this run */
    cancelToken: CancelToken;
    /** Cache key derived from input hash */
    promptHash: string;
    /** Emit progress update */
    emitProgress: (message: string, percentage: number) => void;
    /** Get result from a dependency stage */
    getDependencyResult: <T>(stageId: string) => T | undefined;
}

// ============================================
// Results and Progress
// ============================================

export interface StageResult<T = unknown> {
    stageId: string;
    success: boolean;
    data?: T;
    error?: Error;
    durationMs: number;
    cached: boolean;
    startTime: number;
    endTime: number;
}

export interface ProgressEvent {
    runId: string;
    stageId: string;
    stageName: string;
    message: string;
    percentage: number;
    isOptimistic: boolean;
    timestamp: number;
}

export interface PipelineRun<TOutput = unknown> {
    runId: string;
    pipelineId: string;
    status: 'running' | 'completed' | 'failed' | 'cancelled';
    startTime: number;
    endTime?: number;
    stageResults: Map<string, StageResult>;
    optimisticResult?: TOutput;
    finalResult?: TOutput;
    error?: Error;
}

// ============================================
// Callbacks
// ============================================

export type ProgressCallback = (event: ProgressEvent) => void;
export type OptimisticCallback<T> = (result: T, runId: string) => void;
export type CompletionCallback<T> = (result: PipelineRun<T>) => void;

// ============================================
// Pipeline Runner Options
// ============================================

export interface RunOptions<TInput = unknown, TOutput = unknown> {
    /** Pipeline input data */
    input: TInput;
    /** Optional request ID for correlation */
    requestId?: string;
    /** Progress callback */
    onProgress?: ProgressCallback;
    /** Called when optimistic result is ready */
    onOptimisticResult?: OptimisticCallback<TOutput>;
    /** Called when pipeline completes */
    onComplete?: CompletionCallback<TOutput>;
    /** External abort signal */
    signal?: AbortSignal;
    /** Skip cache lookup */
    skipCache?: boolean;
}

// ============================================
// Cache Types
// ============================================

export interface CacheEntry<T = unknown> {
    key: string;
    data: T;
    createdAt: number;
    expiresAt: number;
    stageId: string;
}

export interface CacheConfig {
    /** Maximum memory cache entries */
    maxMemoryEntries?: number;
    /** Default TTL in milliseconds */
    defaultTTL?: number;
    /** Use IndexedDB for persistence */
    usePersistence?: boolean;
    /** IndexedDB database name */
    dbName?: string;
}

// ============================================
// Telemetry Types
// ============================================

export interface TelemetrySpan {
    runId: string;
    stageId: string;
    stageName: string;
    startTime: number;
    endTime?: number;
    durationMs?: number;
    status: 'running' | 'success' | 'error' | 'cancelled';
    metadata?: Record<string, unknown>;
}

export interface TelemetryReport {
    runId: string;
    pipelineId: string;
    pipelineName: string;
    totalDurationMs: number;
    ttfp: number; // Time to first preview
    ttf: number;  // Time to final
    stages: TelemetrySpan[];
    cacheHits: number;
    cacheMisses: number;
}
