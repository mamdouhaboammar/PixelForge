/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Enhancer Core v2
 * 
 * Event-driven handler for the Image Enhancer tool.
 * 
 * @module modules/enhancer/EnhancerCore
 */

import { eventBus } from '../../core/EventBus';
import { EVENTS } from '../../core/EventTypes';
import * as API from './api';
import { saveToDbOptimized } from '../../services/db';
import { updateStylePreferences } from '../../utils/contextualPrompt';

// ============================================
// Extended Events
// ============================================

const ENHANCER_EVENTS = {
    RUN_REQUESTED: 'enhancer:run:requested',
    RUN_STARTED: 'enhancer:run:started',
    RUN_PROGRESS: 'enhancer:run:progress',
    RUN_COMPLETED: 'enhancer:run:completed',
    RUN_FAILED: 'enhancer:run:failed',
    RUN_CANCELLED: 'enhancer:run:cancelled',

    ANALYSIS_REQUESTED: 'enhancer:analysis:requested',
    ANALYSIS_COMPLETED: 'enhancer:analysis:completed',
    ANALYSIS_FAILED: 'enhancer:analysis:failed',
} as const;

// ============================================
// EnhancerCore Class
// ============================================

export class EnhancerCoreV2 {
    private static isSetup = false;
    private static cleanupFunctions: (() => void)[] = [];
    private static activeJobs = new Map<string, AbortController>();

    static setup() {
        if (this.isSetup) {
            console.debug('[EnhancerCoreV2] Already setup, skipping');
            return;
        }

        const unsub1 = eventBus.on(ENHANCER_EVENTS.RUN_REQUESTED, this.handleEnhanceRequested.bind(this));
        const unsub2 = eventBus.on(ENHANCER_EVENTS.ANALYSIS_REQUESTED, this.handleAnalysisRequested.bind(this));

        // Legacy support
        const unsub3 = eventBus.on(EVENTS.ENHANCE_REQUEST, this.handleLegacyEnhance.bind(this));
        const unsub4 = eventBus.on(EVENTS.ENHANCE_ANALYSIS_REQUEST, this.handleLegacyAnalysis.bind(this));

        this.cleanupFunctions = [unsub1, unsub2, unsub3, unsub4];
        this.isSetup = true;

        console.log('[EnhancerCoreV2] Setup complete');
    }

    static cleanup() {
        this.activeJobs.forEach(controller => controller.abort());
        this.activeJobs.clear();
        this.cleanupFunctions.forEach(fn => fn());
        this.cleanupFunctions = [];
        this.isSetup = false;
    }

    static cancelJob(jobId: string): boolean {
        const controller = this.activeJobs.get(jobId);
        if (controller) {
            controller.abort();
            this.activeJobs.delete(jobId);
            eventBus.emit({
                type: ENHANCER_EVENTS.RUN_CANCELLED,
                source: 'EnhancerCoreV2',
                payload: { jobId },
            });
            return true;
        }
        return false;
    }

    private static async handleEnhanceRequested(event: any) {
        const { image, settings } = event.payload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();
        const jobId = crypto.randomUUID();
        const startTime = Date.now();

        const abortController = new AbortController();
        this.activeJobs.set(jobId, abortController);

        eventBus.emit({
            type: ENHANCER_EVENTS.RUN_STARTED,
            source: 'EnhancerCoreV2',
            payload: { jobId, settings },
            meta: { correlationId, priority: 'high' },
        });

        try {
            const result = await API.runEnhancePipeline(
                image,
                settings,
                (progress, message) => {
                    eventBus.emit({
                        type: ENHANCER_EVENTS.RUN_PROGRESS,
                        source: 'EnhancerCoreV2',
                        payload: { jobId, progress, message },
                        meta: { correlationId },
                    });
                }
            );

            // Cross-tool intelligence: Update style preferences
            if (Object.keys(result.styleApplied).length > 0) {
                updateStylePreferences(result.styleApplied);
                console.log('[EnhancerCoreV2] Style preferences captured for cross-tool use');
            }

            await saveToDbOptimized({
                id: jobId,
                toolId: 'enhance',
                originalImage: image,
                generatedImage: result.image,
                timestamp: Date.now(),
            });

            eventBus.emit({
                type: ENHANCER_EVENTS.RUN_COMPLETED,
                source: 'EnhancerCoreV2',
                payload: {
                    jobId,
                    result: result.image,
                    analysis: result.analysis,
                    styleApplied: result.styleApplied,
                    durationMs: Date.now() - startTime,
                },
                meta: { correlationId },
            });

            // Legacy support
            eventBus.emit({
                type: EVENTS.ENHANCE_SUCCESS,
                source: 'EnhancerCoreV2',
                payload: { result: result.image, styleApplied: result.styleApplied },
                meta: { correlationId },
            });

        } catch (error: any) {
            if (error.message === 'Request aborted') return;

            eventBus.emit({
                type: ENHANCER_EVENTS.RUN_FAILED,
                source: 'EnhancerCoreV2',
                payload: {
                    jobId,
                    error: {
                        code: 'ENHANCE_FAILED',
                        message: this.getUserFriendlyError(error),
                        details: error.message,
                    },
                },
                meta: { correlationId, isError: true },
            });

            eventBus.emit({
                type: EVENTS.ENHANCE_FAILURE,
                source: 'EnhancerCoreV2',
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
            const analysis = await API.analyzeImageEnhancement(image);

            eventBus.emit({
                type: ENHANCER_EVENTS.ANALYSIS_COMPLETED,
                source: 'EnhancerCoreV2',
                payload: { analysis },
                meta: { correlationId },
            });

            eventBus.emit({
                type: EVENTS.ENHANCE_ANALYSIS_SUCCESS,
                source: 'EnhancerCoreV2',
                payload: { analysis },
                meta: { correlationId },
            });
        } catch (error: any) {
            eventBus.emit({
                type: ENHANCER_EVENTS.ANALYSIS_FAILED,
                source: 'EnhancerCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });
        }
    }

    private static async handleLegacyEnhance(event: any) {
        eventBus.emit({
            type: ENHANCER_EVENTS.RUN_REQUESTED,
            source: 'EnhancerCoreV2',
            payload: event.payload,
            meta: event.meta,
        });
    }

    private static async handleLegacyAnalysis(event: any) {
        eventBus.emit({
            type: ENHANCER_EVENTS.ANALYSIS_REQUESTED,
            source: 'EnhancerCoreV2',
            payload: event.payload,
            meta: event.meta,
        });
    }

    private static getUserFriendlyError(error: Error): string {
        const message = error.message.toLowerCase();
        if (message.includes('rate') || message.includes('429')) {
            return 'Too many requests. Please wait a moment and try again.';
        }
        if (message.includes('safety') || message.includes('blocked')) {
            return 'This image was blocked by safety filters. Try a different image.';
        }
        return 'Enhancement failed. Please try again.';
    }
}

export { ENHANCER_EVENTS };
