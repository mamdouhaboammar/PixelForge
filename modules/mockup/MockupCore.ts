/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Mockup Core v2
 * 
 * Event-driven handler for the Mockup Engine.
 * 
 * @module modules/mockup/MockupCore
 */

import { eventBus } from '../../core/EventBus';
import { EVENTS } from '../../core/EventTypes';
import * as API from './api';
import { saveToDbOptimized } from '../../services/db';

// ============================================
// Extended Events
// ============================================

const MOCKUP_EVENTS = {
    RUN_REQUESTED: 'mockup:run:requested',
    RUN_STARTED: 'mockup:run:started',
    RUN_PROGRESS: 'mockup:run:progress',
    RUN_COMPLETED: 'mockup:run:completed',
    RUN_FAILED: 'mockup:run:failed',
    RUN_CANCELLED: 'mockup:run:cancelled',

    ANALYZE_REQUESTED: 'mockup:analyze:requested',
    ANALYZE_COMPLETED: 'mockup:analyze:completed',
    ANALYZE_FAILED: 'mockup:analyze:failed',
} as const;

// ============================================
// MockupCore Class
// ============================================

export class MockupCoreV2 {
    private static isSetup = false;
    private static cleanupFunctions: (() => void)[] = [];
    private static activeJobs = new Map<string, AbortController>();

    static setup() {
        if (this.isSetup) {
            console.debug('[MockupCoreV2] Already setup, skipping');
            return;
        }

        const unsub1 = eventBus.on(MOCKUP_EVENTS.RUN_REQUESTED, this.handleMockupRequested.bind(this));
        const unsub2 = eventBus.on(MOCKUP_EVENTS.ANALYZE_REQUESTED, this.handleAnalyzeRequested.bind(this));

        // Legacy support
        const unsub3 = eventBus.on(EVENTS.MOCKUP_REQUEST, this.handleLegacyMockup.bind(this));
        const unsub4 = eventBus.on(EVENTS.MOCKUP_ANALYZE_REQUEST, this.handleLegacyAnalyze.bind(this));

        this.cleanupFunctions = [unsub1, unsub2, unsub3, unsub4];
        this.isSetup = true;

        console.log('[MockupCoreV2] Setup complete');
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
                type: MOCKUP_EVENTS.RUN_CANCELLED,
                source: 'MockupCoreV2',
                payload: { jobId },
            });
            return true;
        }
        return false;
    }

    private static async handleMockupRequested(event: any) {
        const { inputDesign, settings } = event.payload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();
        const jobId = crypto.randomUUID();
        const startTime = Date.now();

        const abortController = new AbortController();
        this.activeJobs.set(jobId, abortController);

        eventBus.emit({
            type: MOCKUP_EVENTS.RUN_STARTED,
            source: 'MockupCoreV2',
            payload: { jobId, settings },
            meta: { correlationId, priority: 'high' },
        });

        try {
            const result = await API.runMockupPipeline(
                inputDesign,
                settings,
                (progress, message) => {
                    eventBus.emit({
                        type: MOCKUP_EVENTS.RUN_PROGRESS,
                        source: 'MockupCoreV2',
                        payload: { jobId, progress, message },
                        meta: { correlationId },
                    });
                }
            );

            await saveToDbOptimized({
                id: jobId,
                toolId: 'generate', // Using 'generate' as mockup isn't in ToolId
                originalImage: inputDesign,
                generatedImage: result.image,
                timestamp: Date.now(),
            });

            eventBus.emit({
                type: MOCKUP_EVENTS.RUN_COMPLETED,
                source: 'MockupCoreV2',
                payload: {
                    jobId,
                    resultImage: result.image,
                    context: result.context,
                    realismScore: result.realismScore,
                    durationMs: Date.now() - startTime,
                },
                meta: { correlationId },
            });

            // Legacy support
            eventBus.emit({
                type: EVENTS.MOCKUP_SUCCESS,
                source: 'MockupCoreV2',
                payload: { resultImage: result.image, realismScore: result.realismScore },
                meta: { correlationId },
            });

        } catch (error: any) {
            if (error.message === 'Request aborted') return;

            eventBus.emit({
                type: MOCKUP_EVENTS.RUN_FAILED,
                source: 'MockupCoreV2',
                payload: {
                    jobId,
                    error: {
                        code: 'MOCKUP_FAILED',
                        message: this.getUserFriendlyError(error),
                        details: error.message,
                    },
                },
                meta: { correlationId, isError: true },
            });

            eventBus.emit({
                type: EVENTS.MOCKUP_FAILURE,
                source: 'MockupCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });
        } finally {
            this.activeJobs.delete(jobId);
        }
    }

    private static async handleAnalyzeRequested(event: any) {
        const { inputDesign, prompt, presetId, presetName, presetObject } = event.payload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();

        try {
            const context = await API.analyzeMockupContext(
                inputDesign,
                prompt,
                presetId,
                presetName,
                presetObject
            );

            eventBus.emit({
                type: MOCKUP_EVENTS.ANALYZE_COMPLETED,
                source: 'MockupCoreV2',
                payload: { context },
                meta: { correlationId },
            });

            eventBus.emit({
                type: EVENTS.MOCKUP_ANALYZE_SUCCESS,
                source: 'MockupCoreV2',
                payload: { context },
                meta: { correlationId },
            });
        } catch (error: any) {
            eventBus.emit({
                type: MOCKUP_EVENTS.ANALYZE_FAILED,
                source: 'MockupCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });
        }
    }

    private static async handleLegacyMockup(event: any) {
        eventBus.emit({
            type: MOCKUP_EVENTS.RUN_REQUESTED,
            source: 'MockupCoreV2',
            payload: event.payload,
            meta: event.meta,
        });
    }

    private static async handleLegacyAnalyze(event: any) {
        eventBus.emit({
            type: MOCKUP_EVENTS.ANALYZE_REQUESTED,
            source: 'MockupCoreV2',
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
            return 'This design was blocked by safety filters. Try a different image.';
        }
        return 'Mockup generation failed. Please try again.';
    }
}

export { MOCKUP_EVENTS };
