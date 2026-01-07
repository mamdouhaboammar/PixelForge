/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Generator Core v2
 * 
 * Event-driven handler for the Prompt-to-Image Generator.
 * 
 * @module modules/generator/GeneratorCore
 */

import { eventBus } from '../../core/EventBus';
import { EVENTS } from '../../core/EventTypes';
import * as API from './api';
import { saveToDbOptimized } from '../../services/db';

// ============================================
// Extended Events
// ============================================

const GENERATOR_EVENTS = {
    RUN_REQUESTED: 'generator:run:requested',
    RUN_STARTED: 'generator:run:started',
    RUN_PROGRESS: 'generator:run:progress',
    RUN_COMPLETED: 'generator:run:completed',
    RUN_FAILED: 'generator:run:failed',
    RUN_CANCELLED: 'generator:run:cancelled',

    OPTIMIZE_REQUESTED: 'generator:optimize:requested',
    OPTIMIZE_COMPLETED: 'generator:optimize:completed',
    OPTIMIZE_FAILED: 'generator:optimize:failed',
} as const;

// ============================================
// GeneratorCore Class
// ============================================

export class GeneratorCoreV2 {
    private static isSetup = false;
    private static cleanupFunctions: (() => void)[] = [];
    private static activeJobs = new Map<string, AbortController>();

    static setup() {
        if (this.isSetup) {
            console.debug('[GeneratorCoreV2] Already setup, skipping');
            return;
        }

        const unsub1 = eventBus.on(GENERATOR_EVENTS.RUN_REQUESTED, this.handleGenerateRequested.bind(this));
        const unsub2 = eventBus.on(GENERATOR_EVENTS.OPTIMIZE_REQUESTED, this.handleOptimizeRequested.bind(this));

        // Legacy support
        const unsub3 = eventBus.on(EVENTS.GENERATE_REQUEST, this.handleLegacyGenerate.bind(this));
        const unsub4 = eventBus.on(EVENTS.GENERATE_OPTIMIZE_REQUEST, this.handleLegacyOptimize.bind(this));

        this.cleanupFunctions = [unsub1, unsub2, unsub3, unsub4];
        this.isSetup = true;

        console.log('[GeneratorCoreV2] Setup complete');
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
                type: GENERATOR_EVENTS.RUN_CANCELLED,
                source: 'GeneratorCoreV2',
                payload: { jobId },
            });
            return true;
        }
        return false;
    }

    private static async handleGenerateRequested(event: any) {
        const { settings } = event.payload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();
        const jobId = crypto.randomUUID();
        const startTime = Date.now();

        const abortController = new AbortController();
        this.activeJobs.set(jobId, abortController);

        eventBus.emit({
            type: GENERATOR_EVENTS.RUN_STARTED,
            source: 'GeneratorCoreV2',
            payload: { jobId, settings },
            meta: { correlationId, priority: 'high' },
        });

        try {
            const result = await API.runGeneratePipeline(
                settings,
                (progress, message) => {
                    eventBus.emit({
                        type: GENERATOR_EVENTS.RUN_PROGRESS,
                        source: 'GeneratorCoreV2',
                        payload: { jobId, progress, message },
                        meta: { correlationId },
                    });
                }
            );

            await saveToDbOptimized({
                id: jobId,
                toolId: 'generate',
                generatedImage: result.image,
                timestamp: Date.now(),
            });

            eventBus.emit({
                type: GENERATOR_EVENTS.RUN_COMPLETED,
                source: 'GeneratorCoreV2',
                payload: {
                    jobId,
                    result: result.image,
                    optimizedPrompt: result.optimizedPrompt,
                    durationMs: Date.now() - startTime,
                },
                meta: { correlationId },
            });

            // Legacy support
            eventBus.emit({
                type: EVENTS.GENERATE_SUCCESS,
                source: 'GeneratorCoreV2',
                payload: { result: result.image },
                meta: { correlationId },
            });

        } catch (error: any) {
            if (error.message === 'Request aborted') return;

            eventBus.emit({
                type: GENERATOR_EVENTS.RUN_FAILED,
                source: 'GeneratorCoreV2',
                payload: {
                    jobId,
                    error: {
                        code: 'GENERATE_FAILED',
                        message: this.getUserFriendlyError(error),
                        details: error.message,
                    },
                },
                meta: { correlationId, isError: true },
            });

            eventBus.emit({
                type: EVENTS.GENERATE_FAILURE,
                source: 'GeneratorCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });
        } finally {
            this.activeJobs.delete(jobId);
        }
    }

    private static async handleOptimizeRequested(event: any) {
        const { prompt, mode } = event.payload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();

        try {
            const optimizedPrompt = await API.optimizePrompt(prompt, mode);

            eventBus.emit({
                type: GENERATOR_EVENTS.OPTIMIZE_COMPLETED,
                source: 'GeneratorCoreV2',
                payload: { optimizedPrompt },
                meta: { correlationId },
            });

            eventBus.emit({
                type: EVENTS.GENERATE_OPTIMIZE_SUCCESS,
                source: 'GeneratorCoreV2',
                payload: { optimizedPrompt },
                meta: { correlationId },
            });
        } catch (error: any) {
            eventBus.emit({
                type: GENERATOR_EVENTS.OPTIMIZE_FAILED,
                source: 'GeneratorCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });

            eventBus.emit({
                type: EVENTS.GENERATE_OPTIMIZE_FAILURE,
                source: 'GeneratorCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });
        }
    }

    private static async handleLegacyGenerate(event: any) {
        eventBus.emit({
            type: GENERATOR_EVENTS.RUN_REQUESTED,
            source: 'GeneratorCoreV2',
            payload: event.payload,
            meta: event.meta,
        });
    }

    private static async handleLegacyOptimize(event: any) {
        eventBus.emit({
            type: GENERATOR_EVENTS.OPTIMIZE_REQUESTED,
            source: 'GeneratorCoreV2',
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
            return 'Content was blocked by safety filters. Try adjusting your prompt.';
        }
        return 'Image generation failed. Please try again.';
    }
}

export { GENERATOR_EVENTS };
