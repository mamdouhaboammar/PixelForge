/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Pipeline Progress Emitter
 * Handles progress events and stage status tracking.
 */

import type { ProgressEvent, ProgressCallback } from './pipeline.types';

export type StageStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';

interface StageState {
    id: string;
    name: string;
    status: StageStatus;
    message: string;
    percentage: number;
    startTime?: number;
    endTime?: number;
}

/**
 * Progress emitter for a single pipeline run.
 */
export class PipelineProgressEmitter {
    private readonly runId: string;
    private readonly callback?: ProgressCallback;
    private readonly stages: Map<string, StageState> = new Map();
    private overallPercentage = 0;

    constructor(runId: string, callback?: ProgressCallback) {
        this.runId = runId;
        this.callback = callback;
    }

    /**
     * Register a stage for tracking.
     */
    registerStage(stageId: string, stageName: string): void {
        this.stages.set(stageId, {
            id: stageId,
            name: stageName,
            status: 'pending',
            message: 'Waiting...',
            percentage: 0,
        });
    }

    /**
     * Mark stage as started.
     */
    startStage(stageId: string, message?: string): void {
        const stage = this.stages.get(stageId);
        if (!stage) return;

        stage.status = 'running';
        stage.message = message || `Running ${stage.name}...`;
        stage.startTime = Date.now();
        stage.percentage = 0;

        this.emit(stageId, false);
    }

    /**
     * Update stage progress.
     */
    updateStage(stageId: string, message: string, percentage: number): void {
        const stage = this.stages.get(stageId);
        if (!stage) return;

        stage.message = message;
        stage.percentage = Math.min(100, Math.max(0, percentage));

        this.emit(stageId, false);
        this.recalculateOverall();
    }

    /**
     * Mark stage as completed.
     */
    completeStage(stageId: string, message?: string): void {
        const stage = this.stages.get(stageId);
        if (!stage) return;

        stage.status = 'completed';
        stage.message = message || `${stage.name} complete`;
        stage.percentage = 100;
        stage.endTime = Date.now();

        this.emit(stageId, false);
        this.recalculateOverall();
    }

    /**
     * Mark stage as failed.
     */
    failStage(stageId: string, message: string): void {
        const stage = this.stages.get(stageId);
        if (!stage) return;

        stage.status = 'failed';
        stage.message = message;
        stage.endTime = Date.now();

        this.emit(stageId, false);
    }

    /**
     * Emit optimistic result event.
     */
    emitOptimistic(stageId: string, message: string): void {
        const stage = this.stages.get(stageId);
        if (!stage) return;

        stage.message = message;
        this.emit(stageId, true);
    }

    /**
     * Get current status of all stages.
     */
    getStageStates(): StageState[] {
        return Array.from(this.stages.values());
    }

    /**
     * Get overall percentage.
     */
    getOverallPercentage(): number {
        return this.overallPercentage;
    }

    private emit(stageId: string, isOptimistic: boolean): void {
        if (!this.callback) return;

        const stage = this.stages.get(stageId);
        if (!stage) return;

        const event: ProgressEvent = {
            runId: this.runId,
            stageId: stage.id,
            stageName: stage.name,
            message: stage.message,
            percentage: this.overallPercentage,
            isOptimistic,
            timestamp: Date.now(),
        };

        this.callback(event);
    }

    private recalculateOverall(): void {
        const stages = Array.from(this.stages.values());
        if (stages.length === 0) {
            this.overallPercentage = 0;
            return;
        }

        const totalPercentage = stages.reduce((sum, s) => sum + s.percentage, 0);
        this.overallPercentage = Math.round(totalPercentage / stages.length);
    }
}

/**
 * Create a simple inline progress callback for stage context.
 */
export function createStageProgressEmitter(
    emitter: PipelineProgressEmitter,
    stageId: string
): (message: string, percentage: number) => void {
    return (message: string, percentage: number) => {
        emitter.updateStage(stageId, message, percentage);
    };
}
