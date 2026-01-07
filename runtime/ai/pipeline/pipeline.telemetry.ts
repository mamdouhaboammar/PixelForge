/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Pipeline Telemetry
 * Handles tracing, performance metrics, and timing measurement.
 */

import type { TelemetrySpan, TelemetryReport } from './pipeline.types';
import { logger } from '../../../utils/logger';

export class PipelineTelemetry {
    private spans: Map<string, TelemetrySpan> = new Map();
    private runId: string;
    private pipelineId: string;
    private startTime: number = 0;
    private endTime: number = 0;
    private cacheHits: number = 0;
    private cacheMisses: number = 0;
    private firstPreviewTime: number = 0;

    constructor(runId: string, pipelineId: string) {
        this.runId = runId;
        this.pipelineId = pipelineId;
    }

    /**
     * Start tracking the run.
     */
    startRun(): void {
        this.startTime = Date.now();
    }

    /**
     * Start a stage span.
     */
    startStage(stageId: string, stageName: string): void {
        const span: TelemetrySpan = {
            runId: this.runId,
            stageId,
            stageName,
            startTime: Date.now(),
            status: 'running',
        };
        this.spans.set(stageId, span);
    }

    /**
     * End a stage span.
     */
    endStage(stageId: string, status: 'success' | 'error' | 'cancelled' = 'success', metadata?: Record<string, unknown>): void {
        const span = this.spans.get(stageId);
        if (!span) return;

        span.endTime = Date.now();
        span.durationMs = span.endTime - span.startTime;
        span.status = status;
        if (metadata) {
            span.metadata = { ...span.metadata, ...metadata };
        }
    }

    /**
     * Record optimistic result time (TTFP).
     */
    recordOptimisticResult(): void {
        if (this.firstPreviewTime === 0) {
            this.firstPreviewTime = Date.now();
        }
    }

    /**
     * Record cache hit/miss.
     */
    recordCacheEvent(hit: boolean): void {
        if (hit) this.cacheHits++;
        else this.cacheMisses++;
    }

    /**
     * End the run and generate report.
     */
    endRun(): TelemetryReport {
        this.endTime = Date.now();
        const totalDurationMs = this.endTime - this.startTime;
        const ttfp = this.firstPreviewTime > 0 ? this.firstPreviewTime - this.startTime : 0;

        return {
            runId: this.runId,
            pipelineId: this.pipelineId,
            pipelineName: this.pipelineId,
            totalDurationMs,
            ttfp,
            ttf: totalDurationMs,
            stages: Array.from(this.spans.values()),
            cacheHits: this.cacheHits,
            cacheMisses: this.cacheMisses,
        };
    }

    /**
     * Print timing table to console.
     */
    printTimings(): void {
        const report = this.endRun(); // Generate report without stopping if called mid-run (though start/end times might be partial)

        // Recalculate duration if endRun wasn't called properly or for mid-run check
        const duration = report.totalDurationMs || (Date.now() - this.startTime);

        logger.ai.info(`[PipelineTelemetry] Run ${this.runId} (${this.pipelineId})`, {
            totalDuration: `${duration}ms`,
            ttfp: `${report.ttfp}ms`,
            cache: `${report.cacheHits} hits / ${report.cacheMisses} misses`,
            stages: report.stages.map(s => ({
                stage: s.stageName,
                status: s.status,
                duration: s.durationMs ? `${s.durationMs}ms` : 'running',
            }))
        });
    }
}
