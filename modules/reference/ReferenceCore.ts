/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Reference Core v2
 * 
 * Event-driven handler for Reference-based generation.
 * 
 * @module modules/reference/ReferenceCore
 */

import { eventBus } from '../../core/EventBus';
import { EVENTS } from '../../core/EventTypes';
import * as API from './api';
import { saveToDbOptimized } from '../../services/db';

// ============================================
// Extended Events
// ============================================

const REFERENCE_EVENTS = {
    RUN_REQUESTED: 'reference:run:requested',
    RUN_STARTED: 'reference:run:started',
    RUN_PROGRESS: 'reference:run:progress',
    RUN_COMPLETED: 'reference:run:completed',
    RUN_FAILED: 'reference:run:failed',
    RUN_CANCELLED: 'reference:run:cancelled',

    STYLE_REQUESTED: 'reference:style:requested',
    STYLE_COMPLETED: 'reference:style:completed',
    STYLE_FAILED: 'reference:style:failed',
} as const;

// ============================================
// ReferenceCore Class
// ============================================

export class ReferenceCoreV2 {
    private static isSetup = false;
    private static cleanupFunctions: (() => void)[] = [];
    private static activeJobs = new Map<string, AbortController>();

    static setup() {
        if (this.isSetup) {
            console.debug('[ReferenceCoreV2] Already setup, skipping');
            return;
        }

        const unsub1 = eventBus.on(REFERENCE_EVENTS.RUN_REQUESTED, this.handleReferenceRequested.bind(this));
        const unsub2 = eventBus.on(REFERENCE_EVENTS.STYLE_REQUESTED, this.handleStyleRequested.bind(this));

        // Legacy support
        const unsub3 = eventBus.on(EVENTS.REFERENCE_REQUEST, this.handleLegacyReference.bind(this));
        const unsub4 = eventBus.on(EVENTS.REFERENCE_STYLE_REQUEST, this.handleLegacyStyle.bind(this));

        this.cleanupFunctions = [unsub1, unsub2, unsub3, unsub4];
        this.isSetup = true;

        console.log('[ReferenceCoreV2] Setup complete');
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
                type: REFERENCE_EVENTS.RUN_CANCELLED,
                source: 'ReferenceCoreV2',
                payload: { jobId },
            });
            return true;
        }
        return false;
    }

    private static async handleReferenceRequested(event: any) {
        const { image, settings } = event.payload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();
        const jobId = crypto.randomUUID();
        const startTime = Date.now();

        const abortController = new AbortController();
        this.activeJobs.set(jobId, abortController);

        eventBus.emit({
            type: REFERENCE_EVENTS.RUN_STARTED,
            source: 'ReferenceCoreV2',
            payload: { jobId, settings },
            meta: { correlationId, priority: 'high' },
        });

        try {
            const result = await API.runReferencePipeline(
                image,
                settings,
                (progress, message) => {
                    eventBus.emit({
                        type: REFERENCE_EVENTS.RUN_PROGRESS,
                        source: 'ReferenceCoreV2',
                        payload: { jobId, progress, message },
                        meta: { correlationId },
                    });
                }
            );

            await saveToDbOptimized({
                id: jobId,
                toolId: 'reference',
                originalImage: image,
                generatedImage: result.image,
                timestamp: Date.now(),
            });

            eventBus.emit({
                type: REFERENCE_EVENTS.RUN_COMPLETED,
                source: 'ReferenceCoreV2',
                payload: {
                    jobId,
                    result: result.image,
                    styleDescription: result.styleDescription,
                    durationMs: Date.now() - startTime,
                },
                meta: { correlationId },
            });

            // Legacy support
            eventBus.emit({
                type: EVENTS.REFERENCE_SUCCESS,
                source: 'ReferenceCoreV2',
                payload: { result: result.image },
                meta: { correlationId },
            });

        } catch (error: any) {
            if (error.message === 'Request aborted') return;

            eventBus.emit({
                type: REFERENCE_EVENTS.RUN_FAILED,
                source: 'ReferenceCoreV2',
                payload: {
                    jobId,
                    error: {
                        code: 'REFERENCE_FAILED',
                        message: this.getUserFriendlyError(error),
                        details: error.message,
                    },
                },
                meta: { correlationId, isError: true },
            });

            eventBus.emit({
                type: EVENTS.REFERENCE_FAILURE,
                source: 'ReferenceCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });
        } finally {
            this.activeJobs.delete(jobId);
        }
    }

    private static async handleStyleRequested(event: any) {
        const { image } = event.payload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();

        try {
            const styleDescription = await API.analyzeStyle(image);

            eventBus.emit({
                type: REFERENCE_EVENTS.STYLE_COMPLETED,
                source: 'ReferenceCoreV2',
                payload: { styleDescription },
                meta: { correlationId },
            });

            eventBus.emit({
                type: EVENTS.REFERENCE_STYLE_SUCCESS,
                source: 'ReferenceCoreV2',
                payload: { styleDescription },
                meta: { correlationId },
            });
        } catch (error: any) {
            eventBus.emit({
                type: REFERENCE_EVENTS.STYLE_FAILED,
                source: 'ReferenceCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });
        }
    }

    private static async handleLegacyReference(event: any) {
        eventBus.emit({
            type: REFERENCE_EVENTS.RUN_REQUESTED,
            source: 'ReferenceCoreV2',
            payload: event.payload,
            meta: event.meta,
        });
    }

    private static async handleLegacyStyle(event: any) {
        eventBus.emit({
            type: REFERENCE_EVENTS.STYLE_REQUESTED,
            source: 'ReferenceCoreV2',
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
            return 'This image was blocked by safety filters. Try a different reference.';
        }
        return 'Reference generation failed. Please try again.';
    }
}

export { REFERENCE_EVENTS };
