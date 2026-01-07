/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Standard AI Pipeline Runner
 * The core engine that orchestrates stages, dependencies, optimistic UI, and caching.
 */

import {
    PipelineConfig,
    PipelineRun,
    RunOptions,
    StageContext,
    StageResult,
    StageConfig
} from './pipeline.types';
import { defaultAILimiter, ConcurrencyLimiter } from './pipeline.concurrency';
import { PipelineTelemetry } from './pipeline.telemetry';
import { pipelineCache, PipelineCache } from './pipeline.cache';
import { PipelineProgressEmitter } from './pipeline.progress';
import {
    PipelineErrorCode,
    createTimeoutError,
    createCancellationError,
    wrapError,
    PipelineError
} from './pipeline.errors';

export class PipelineRunner<TInput = unknown, TOutput = unknown> {
    private config: PipelineConfig<TInput, TOutput>;
    private activeRuns: Map<string, AbortController> = new Map();

    constructor(config: PipelineConfig<TInput, TOutput>) {
        this.config = config;
    }

    /**
     * Run the pipeline.
     */
    async run(options: RunOptions<TInput, TOutput>): Promise<PipelineRun<TOutput>> {
        const runId = options.requestId || crypto.randomUUID();
        const abortController = new AbortController();

        // Handle external signal
        if (options.signal) {
            options.signal.addEventListener('abort', () => abortController.abort());
        }

        this.activeRuns.set(runId, abortController);

        const telemetry = new PipelineTelemetry(runId, this.config.id);
        const progress = new PipelineProgressEmitter(runId, options.onProgress);
        const stageResults = new Map<string, StageResult>();
        const promptHash = PipelineCache.hashString(JSON.stringify(options.input));

        telemetry.startRun();

        // Initialize progress tracking
        for (const stage of this.config.stages) {
            progress.registerStage(stage.id, stage.name);
        }

        // Helper to check cancellation
        const checkCancelled = () => {
            if (abortController.signal.aborted) {
                throw createCancellationError(runId);
            }
        };

        try {
            // 1. Stage Execution Logic
            const completedStages = new Set<string>();
            const promises = new Map<string, Promise<any>>();

            const context: StageContext = {
                runId,
                cancelToken: {
                    aborted: abortController.signal.aborted,
                    signal: abortController.signal,
                    abort: (reason) => abortController.abort(reason),
                },
                promptHash,
                emitProgress: () => { }, // Replaced per stage
                getDependencyResult: <T>(stageId: string) => {
                    const res = stageResults.get(stageId);
                    return res?.success ? (res.data as T) : undefined;
                },
            };

            // 2. Schedule Stages
            // We sort stages to ensure dependencies are respected if we iterate, 
            // but true DAG resolution happens by waiting on promises.
            // Here we assume topological sort or robust async waiting.

            const executeStage = async (stage: StageConfig): Promise<void> => {
                checkCancelled();

                telemetry.startStage(stage.id, stage.name);
                progress.startStage(stage.id);

                const startTime = Date.now();
                let resultData: unknown;
                let cached = false;

                try {
                    // Check dependencies
                    if (stage.dependsOn && stage.dependsOn.length > 0) {
                        await Promise.all(
                            stage.dependsOn.map(depId => promises.get(depId))
                        );

                        // Allow failing non-critical dependencies? For now, fail fast if dep fails.
                        for (const depId of stage.dependsOn) {
                            if (stageResults.get(depId)?.error) {
                                throw new Error(`Dependency ${depId} failed`);
                            }
                        }
                    }

                    checkCancelled();

                    // Check Cache
                    const cacheKey = PipelineCache.generateKey(promptHash, stage.id);
                    if (stage.cacheable && !options.skipCache) {
                        const cachedValue = await pipelineCache.get(cacheKey);
                        if (cachedValue) {
                            resultData = cachedValue;
                            cached = true;
                            telemetry.recordCacheEvent(true);
                        }
                    }

                    if (!cached) {
                        telemetry.recordCacheEvent(false);

                        // Execute with Concurrency Limit for parallel stages
                        // Blocking stages run immediately/sequentially by nature of await in caller (if orchestrated that way)
                        // But here we launch all compatible promises. 
                        // We use the default limiter for "real" work. 

                        const stageContext = {
                            ...context,
                            emitProgress: (msg: string, pct: number) =>
                                progress.updateStage(stage.id, msg, pct),
                        };

                        if (stage.type === 'parallel' || stage.type === 'background') {
                            resultData = await defaultAILimiter.limit(() => stage.execute(options.input, stageContext));
                        } else {
                            // Blocking/Synchronous-like flow
                            resultData = await stage.execute(options.input, stageContext);
                        }

                        // Cache result
                        if (stage.cacheable && resultData) {
                            await pipelineCache.set(cacheKey, resultData, stage.id, stage.cacheTTL);
                        }
                    }

                    // Record Success
                    const endTime = Date.now();
                    const result: StageResult = {
                        stageId: stage.id,
                        success: true,
                        data: resultData,
                        durationMs: endTime - startTime,
                        cached,
                        startTime,
                        endTime,
                    };
                    stageResults.set(stage.id, result);
                    completedStages.add(stage.id);

                    telemetry.endStage(stage.id, 'success');
                    progress.completeStage(stage.id);

                    // Optimistic Callback
                    if (stage.id === this.config.optimisticStage && options.onOptimisticResult) {
                        telemetry.recordOptimisticResult();
                        progress.emitOptimistic(stage.id, 'Optimistic result ready');
                        options.onOptimisticResult(resultData as TOutput, runId);
                    }

                } catch (error: any) {
                    telemetry.endStage(stage.id, error?.code === PipelineErrorCode.CANCELLED ? 'cancelled' : 'error', { error: error.message });
                    progress.failStage(stage.id, error.message);

                    const wrapped = wrapError(error, { stageId: stage.id, runId });
                    stageResults.set(stage.id, {
                        stageId: stage.id,
                        success: false,
                        error: wrapped,
                        durationMs: Date.now() - startTime,
                        cached: false,
                        startTime,
                        endTime: Date.now()
                    });

                    // If blocking, rethrow to stop pipeline
                    if (stage.type === 'blocking') {
                        throw wrapped;
                    }
                    // Background/parallel failures don't stop the main pipeline unless explicitly critical
                }
            };

            // 3. Launch Execution
            // We start all stages. Their internal dependency waits will handle ordering.
            for (const stage of this.config.stages) {
                promises.set(stage.id, executeStage(stage));
            }

            // 4. Wait for Blocking Stages
            const blockingStages = this.config.stages.filter(s => s.type === 'blocking');
            await Promise.all(blockingStages.map(s => promises.get(s.id)));

            // 5. Build Final Output
            // Usually the last blocking stage provides the "Final" result
            const lastBlocking = blockingStages[blockingStages.length - 1];
            const finalResult = lastBlocking ? stageResults.get(lastBlocking.id)?.data : undefined;

            const pipelineRun: PipelineRun<TOutput> = {
                runId,
                pipelineId: this.config.id,
                status: 'completed',
                startTime: telemetry['startTime'], // access private for reporting
                endTime: Date.now(),
                stageResults,
                optimisticResult: options.onOptimisticResult && this.config.optimisticStage
                    ? stageResults.get(this.config.optimisticStage)?.data as TOutput
                    : undefined,
                finalResult: finalResult as TOutput,
            };

            // 6. Wait for background stages? 
            // A: No, we return "Completed" for the main blocking flow. 
            // Background stages continue running attached to the promises map.
            // But for the run object to be "fully" complete we might want to wait or detach.
            // For this implementation: We return the main result. The background tasks 
            // (like saving history) run detached but tracked.

            // Update: Let's wait for parallel stages that are dependencies of final? 
            // Done via dependency graph.
            // True background tasks (type='background') we don't await here.

            options.onComplete?.(pipelineRun);

            telemetry.endRun();
            telemetry.printTimings();

            return pipelineRun;

        } catch (error: any) {
            const wrapped = wrapError(error, { runId });

            const pipelineRun: PipelineRun<TOutput> = {
                runId,
                pipelineId: this.config.id,
                status: wrapped.isCancelled() ? 'cancelled' : 'failed',
                startTime: telemetry['startTime'],
                endTime: Date.now(),
                stageResults,
                error: wrapped,
            };

            telemetry.endRun();

            if (!wrapped.isCancelled()) {
                console.error(`[PipelineRunner] Run ${runId} failed:`, wrapped);
            }

            throw wrapped;
        } finally {
            this.activeRuns.delete(runId);
        }
    }

    /**
     * Cancel a specific run.
     */
    cancelRun(runId: string) {
        const controller = this.activeRuns.get(runId);
        if (controller) {
            controller.abort();
            this.activeRuns.delete(runId);
        }
    }
}
