/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Upscaler Core v2
 * 
 * Event-driven handler for the Smart Upscaler tool.
 * Uses the unified AI layer and emits proper lifecycle events.
 * 
 * @module modules/upscaler/UpscalerCore
 */

import { eventBus } from '../../core/EventBus';
import { EVENTS } from '../../core/EventTypes';
import * as API from './api';
import { db, saveToDbOptimized } from '../../services/db';

// ============================================
// Event Payload Types
// ============================================

export interface UpscaleRequestPayload {
    image: string;
    settings: API.UpscaleSettings;
}

export interface UpscaleJobMeta {
    correlationId: string;
    jobId: string;
    startTime: number;
}

// ============================================
// Extended Events (for proper lifecycle)
// ============================================

const UPSCALER_EVENTS = {
    // Standard lifecycle
    RUN_REQUESTED: 'upscaler:run:requested',
    RUN_STARTED: 'upscaler:run:started',
    RUN_PROGRESS: 'upscaler:run:progress',
    RUN_COMPLETED: 'upscaler:run:completed',
    RUN_FAILED: 'upscaler:run:failed',
    RUN_CANCELLED: 'upscaler:run:cancelled',

    // Analysis lifecycle
    ANALYSIS_REQUESTED: 'upscaler:analysis:requested',
    ANALYSIS_COMPLETED: 'upscaler:analysis:completed',
    ANALYSIS_FAILED: 'upscaler:analysis:failed',
} as const;

// ============================================
// UpscalerCore Class
// ============================================

export class UpscalerCoreV2 {
    private static isSetup = false;
    private static cleanupFunctions: (() => void)[] = [];
    private static activeJobs = new Map<string, AbortController>();

    static setup() {
        // Guard against double registration (HMR, StrictMode)
        if (this.isSetup) {
            console.debug('[UpscalerCoreV2] Already setup, skipping');
            return;
        }

        // New lifecycle events
        const unsub1 = eventBus.on(UPSCALER_EVENTS.RUN_REQUESTED, this.handleUpscaleRequested.bind(this));
        const unsub2 = eventBus.on(UPSCALER_EVENTS.ANALYSIS_REQUESTED, this.handleAnalysisRequested.bind(this));

        // Legacy event support (gradual migration)
        const unsub3 = eventBus.on(EVENTS.UPSCALE_REQUEST, this.handleLegacyUpscale.bind(this));
        const unsub4 = eventBus.on(EVENTS.UPSCALE_ANALYSIS_REQUEST, this.handleLegacyAnalysis.bind(this));

        this.cleanupFunctions = [unsub1, unsub2, unsub3, unsub4];
        this.isSetup = true;

        console.log('[UpscalerCoreV2] Setup complete');
    }

    /**
     * Cleanup event listeners - call on module teardown
     */
    static cleanup() {
        // Abort all active jobs
        this.activeJobs.forEach(controller => controller.abort());
        this.activeJobs.clear();

        this.cleanupFunctions.forEach(fn => fn());
        this.cleanupFunctions = [];
        this.isSetup = false;
    }

    /**
     * Cancel an active job
     */
    static cancelJob(jobId: string): boolean {
        const controller = this.activeJobs.get(jobId);
        if (controller) {
            controller.abort();
            this.activeJobs.delete(jobId);

            eventBus.emit({
                type: UPSCALER_EVENTS.RUN_CANCELLED,
                source: 'UpscalerCoreV2',
                payload: { jobId },
            });

            return true;
        }
        return false;
    }

    // ============================================
    // New Event Handlers (with proper lifecycle)
    // ============================================

    private static async handleUpscaleRequested(event: any) {
        const { image, settings } = event.payload as UpscaleRequestPayload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();
        const jobId = crypto.randomUUID();
        const startTime = Date.now();

        // Create abort controller for cancellation support
        const abortController = new AbortController();
        this.activeJobs.set(jobId, abortController);

        // Emit STARTED
        eventBus.emit({
            type: UPSCALER_EVENTS.RUN_STARTED,
            source: 'UpscalerCoreV2',
            payload: { jobId, settings },
            meta: { correlationId, priority: 'high' },
        });

        try {
            // Run the pipeline with progress tracking
            const result = await API.runUpscalePipeline(
                image,
                settings,
                (progress, message) => {
                    eventBus.emit({
                        type: UPSCALER_EVENTS.RUN_PROGRESS,
                        source: 'UpscalerCoreV2',
                        payload: { jobId, progress, message },
                        meta: { correlationId },
                    });
                }
            );

            // Persist to history
            await saveToDbOptimized({
                id: jobId,
                toolId: 'upscale',
                originalImage: image,
                generatedImage: result.image,
                timestamp: Date.now(),
            });

            // Emit COMPLETED
            eventBus.emit({
                type: UPSCALER_EVENTS.RUN_COMPLETED,
                source: 'UpscalerCoreV2',
                payload: {
                    jobId,
                    result: result.image,
                    analysis: result.analysis,
                    durationMs: Date.now() - startTime,
                },
                meta: { correlationId },
            });

            // Also emit legacy success for backwards compatibility
            eventBus.emit({
                type: EVENTS.UPSCALE_SUCCESS,
                source: 'UpscalerCoreV2',
                payload: { result: result.image },
                meta: { correlationId },
            });

        } catch (error: any) {
            if (error.message === 'Request aborted') {
                // Already handled by cancelJob
                return;
            }

            // Emit FAILED with user-friendly message
            eventBus.emit({
                type: UPSCALER_EVENTS.RUN_FAILED,
                source: 'UpscalerCoreV2',
                payload: {
                    jobId,
                    error: {
                        code: 'UPSCALE_FAILED',
                        message: this.getUserFriendlyError(error),
                        details: error.message,
                    },
                },
                meta: { correlationId, isError: true, errorMessage: error.message },
            });

            // Also emit legacy failure for backwards compatibility
            eventBus.emit({
                type: EVENTS.UPSCALE_FAILURE,
                source: 'UpscalerCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });
        } finally {
            this.activeJobs.delete(jobId);
        }
    }

    private static async handleAnalysisRequested(event: any) {
        const { image } = event.payload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();

        try {
            const analysis = await API.analyzeImageQuality(image);

            eventBus.emit({
                type: UPSCALER_EVENTS.ANALYSIS_COMPLETED,
                source: 'UpscalerCoreV2',
                payload: { analysis },
                meta: { correlationId },
            });

            // Legacy support
            eventBus.emit({
                type: EVENTS.UPSCALE_ANALYSIS_SUCCESS,
                source: 'UpscalerCoreV2',
                payload: { analysis },
                meta: { correlationId },
            });

        } catch (error: any) {
            eventBus.emit({
                type: UPSCALER_EVENTS.ANALYSIS_FAILED,
                source: 'UpscalerCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });
        }
    }

    // ============================================
    // Legacy Event Handlers (backwards compatibility)
    // ============================================

    private static async handleLegacyUpscale(event: any) {
        // Route to new handler
        eventBus.emit({
            type: UPSCALER_EVENTS.RUN_REQUESTED,
            source: 'UpscalerCoreV2',
            payload: event.payload,
            meta: event.meta,
        });
    }

    private static async handleLegacyAnalysis(event: any) {
        // Route to new handler
        eventBus.emit({
            type: UPSCALER_EVENTS.ANALYSIS_REQUESTED,
            source: 'UpscalerCoreV2',
            payload: event.payload,
            meta: event.meta,
        });
    }

    // ============================================
    // Helpers
    // ============================================

    private static getUserFriendlyError(error: Error): string {
        const message = error.message.toLowerCase();

        if (message.includes('rate') || message.includes('429')) {
            return 'Too many requests. Please wait a moment and try again.';
        }
        if (message.includes('safety') || message.includes('blocked')) {
            return 'This image was blocked by safety filters. Try a different image.';
        }
        if (message.includes('network') || message.includes('fetch')) {
            return 'Network error. Check your connection and try again.';
        }

        return 'Upscaling failed. Please try again.';
    }
}

// Export events for consumers
export { UPSCALER_EVENTS };
