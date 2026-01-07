/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Render Job Manager
 * Manages render job queue with status tracking, progress events, and cancellation
 */

import { StageRenderJob } from '../core/types';
import { StageEventBus, StageEventType } from '../core/StageEvents';
import { useStageStore } from '../store';

// ============================================
// Job Queue Types
// ============================================
export interface RenderJobConfig {
    sceneId: string;
    projectId: string;
    priority?: 'LOW' | 'NORMAL' | 'HIGH';
    timeout?: number;
}

export interface JobProgress {
    jobId: string;
    progress: number;
    stage: 'QUEUED' | 'PREPARING' | 'RENDERING' | 'POST_PROCESSING' | 'SAVING';
    message?: string;
}

// ============================================
// Render Job Manager
// ============================================
export class RenderJobManager {
    private static instance: RenderJobManager;
    private eventBus: StageEventBus;
    private queue: StageRenderJob[] = [];
    private activeJob: StageRenderJob | null = null;
    private abortControllers: Map<string, AbortController> = new Map();
    private isProcessing: boolean = false;

    private constructor() {
        this.eventBus = StageEventBus.getInstance();
    }

    static getInstance(): RenderJobManager {
        if (!RenderJobManager.instance) {
            RenderJobManager.instance = new RenderJobManager();
        }
        return RenderJobManager.instance;
    }

    // ==========================================
    // Queue Management
    // ==========================================

    createJob(config: RenderJobConfig): StageRenderJob {
        const job: StageRenderJob = {
            id: crypto.randomUUID(),
            projectId: config.projectId,
            sceneId: config.sceneId,
            status: 'QUEUED',
            progress: 0,
            createdAt: Date.now(),
            payload: {
                intent: 'render',
                designSummary: '',
                targetObjectSpec: '',
                environmentSpec: '',
                constraints: [],
                outputRequirements: { count: 1, aspect: '1:1', quality: 'standard' }
            }
        };

        // Add to store
        useStageStore.getState().createJob(job);

        // Add to queue based on priority
        if (config.priority === 'HIGH') {
            this.queue.unshift(job);
        } else {
            this.queue.push(job);
        }

        // Emit event
        this.eventBus.publish(StageEventType.RENDER_STARTED, {
            sceneId: config.sceneId,
            jobId: job.id
        } as any);

        // Start processing if not already running
        this.processQueue();

        return job;
    }

    getQueue(): StageRenderJob[] {
        return [...this.queue];
    }

    getActiveJob(): StageRenderJob | null {
        return this.activeJob;
    }

    getJobById(jobId: string): StageRenderJob | undefined {
        return useStageStore.getState().jobs[jobId];
    }

    // ==========================================
    // Progress Tracking
    // ==========================================

    emitProgress(jobId: string, progress: JobProgress): void {
        const job = this.getJobById(jobId);
        if (!job) return;

        // Update store
        useStageStore.getState().updateJobProgress(jobId, progress.progress);

        // Emit progress event
        this.eventBus.publish(StageEventType.RENDER_PROGRESS, {
            jobId,
            sceneId: job.sceneId,
            progress: progress.progress,
            stage: progress.stage,
            message: progress.message
        } as any);
    }

    // ==========================================
    // Job Cancellation
    // ==========================================

    cancelJob(jobId: string): boolean {
        // Check if in queue
        const queueIndex = this.queue.findIndex(j => j.id === jobId);
        if (queueIndex !== -1) {
            this.queue.splice(queueIndex, 1);
            useStageStore.getState().updateJobStatus(jobId, 'CANCELLED');
            return true;
        }

        // Check if active
        if (this.activeJob?.id === jobId) {
            const controller = this.abortControllers.get(jobId);
            if (controller) {
                controller.abort();
                this.abortControllers.delete(jobId);
            }
            useStageStore.getState().updateJobStatus(jobId, 'CANCELLED');
            this.activeJob = null;

            // Continue processing queue
            this.processQueue();
            return true;
        }

        return false;
    }

    cancelAllJobs(): void {
        // Cancel active job
        if (this.activeJob) {
            this.cancelJob(this.activeJob.id);
        }

        // Clear queue
        for (const job of this.queue) {
            useStageStore.getState().updateJobStatus(job.id, 'CANCELLED');
        }
        this.queue = [];
    }

    // ==========================================
    // Queue Processing
    // ==========================================

    private async processQueue(): Promise<void> {
        if (this.isProcessing || this.queue.length === 0) {
            return;
        }

        this.isProcessing = true;

        while (this.queue.length > 0) {
            const job = this.queue.shift()!;
            this.activeJob = job;

            try {
                await this.executeJob(job);
            } catch (error) {
                console.error('[RenderJobManager] Job failed:', job.id, error);
            }
        }

        this.activeJob = null;
        this.isProcessing = false;
    }

    private async executeJob(job: StageRenderJob): Promise<void> {
        const controller = new AbortController();
        this.abortControllers.set(job.id, controller);

        try {
            // Update status to RUNNING
            useStageStore.getState().updateJobStatus(job.id, 'RUNNING');

            // Emit preparing progress
            this.emitProgress(job.id, {
                jobId: job.id,
                progress: 10,
                stage: 'PREPARING',
                message: 'Preparing scene data...'
            });

            // Check for abort
            if (controller.signal.aborted) {
                throw new Error('Job cancelled');
            }

            // The actual render logic will be handled by the pipeline
            // This manager just handles orchestration
            // The pipeline will call emitProgress and complete/fail methods

            // For now, mark as waiting for pipeline
            this.emitProgress(job.id, {
                jobId: job.id,
                progress: 20,
                stage: 'RENDERING',
                message: 'Ready for rendering pipeline...'
            });

        } catch (error: any) {
            if (error.message === 'Job cancelled') {
                // Already handled
                return;
            }

            useStageStore.getState().updateJobStatus(job.id, 'FAILED', {
                code: 'RENDER_ERROR',
                message: error.message || 'Unknown render error'
            });

            this.eventBus.publish(StageEventType.RENDER_FAILED, {
                sceneId: job.sceneId,
                jobId: job.id,
                error: error.message
            } as any);

        } finally {
            this.abortControllers.delete(job.id);
        }
    }

    // ==========================================
    // Job Completion (called by pipeline)
    // ==========================================

    completeJob(jobId: string, outputAssetId?: string): void {
        const job = this.getJobById(jobId);
        if (!job) return;

        // Update status
        useStageStore.getState().updateJobStatus(jobId, 'SUCCEEDED');

        // Update progress to 100%
        this.emitProgress(jobId, {
            jobId,
            progress: 100,
            stage: 'SAVING',
            message: 'Render complete!'
        });

        // Emit completion event
        this.eventBus.publish(StageEventType.RENDER_COMPLETED, {
            sceneId: job.sceneId,
            jobId,
            outputAssetId,
            url: ''  // Will be populated when retrieving
        } as any);

        // Clear active job if this was it
        if (this.activeJob?.id === jobId) {
            this.activeJob = null;
        }
    }

    failJob(jobId: string, error: { code: string; message: string }): void {
        const job = this.getJobById(jobId);
        if (!job) return;

        useStageStore.getState().updateJobStatus(jobId, 'FAILED', error);

        this.eventBus.publish(StageEventType.RENDER_FAILED, {
            sceneId: job.sceneId,
            jobId,
            error: error.message
        } as any);

        if (this.activeJob?.id === jobId) {
            this.activeJob = null;
        }
    }

    // ==========================================
    // Abort Signal for External Use
    // ==========================================

    getAbortSignal(jobId: string): AbortSignal | undefined {
        return this.abortControllers.get(jobId)?.signal;
    }
}

// Export singleton
export const renderJobManager = RenderJobManager.getInstance();
