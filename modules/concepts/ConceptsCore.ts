/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Concepts Core v2
 * 
 * Event-driven handler for Creative Briefs and Asset Generation.
 * 
 * @module modules/concepts/ConceptsCore
 */

import { eventBus } from '../../core/EventBus';
import { EVENTS } from '../../core/EventTypes';
import * as API from './api';
import { saveToDbOptimized } from '../../services/db';

// ============================================
// Extended Events
// ============================================

const CONCEPTS_EVENTS = {
    BRIEF_REQUESTED: 'concepts:brief:requested',
    BRIEF_STARTED: 'concepts:brief:started',
    BRIEF_PROGRESS: 'concepts:brief:progress',
    BRIEF_COMPLETED: 'concepts:brief:completed',
    BRIEF_FAILED: 'concepts:brief:failed',

    ASSET_REQUESTED: 'concepts:asset:requested',
    ASSET_STARTED: 'concepts:asset:started',
    ASSET_COMPLETED: 'concepts:asset:completed',
    ASSET_FAILED: 'concepts:asset:failed',

    BATCH_ASSETS_REQUESTED: 'concepts:batch:requested',
    BATCH_ASSETS_PROGRESS: 'concepts:batch:progress',
    BATCH_ASSETS_COMPLETED: 'concepts:batch:completed',
    BATCH_ASSETS_FAILED: 'concepts:batch:failed',
} as const;

// ============================================
// ConceptsCore Class
// ============================================

export class ConceptsCoreV2 {
    private static isSetup = false;
    private static cleanupFunctions: (() => void)[] = [];

    static setup() {
        if (this.isSetup) {
            console.debug('[ConceptsCoreV2] Already setup, skipping');
            return;
        }

        const unsub1 = eventBus.on(CONCEPTS_EVENTS.BRIEF_REQUESTED, this.handleBriefRequested.bind(this));
        const unsub2 = eventBus.on(CONCEPTS_EVENTS.ASSET_REQUESTED, this.handleAssetRequested.bind(this));
        const unsub3 = eventBus.on(CONCEPTS_EVENTS.BATCH_ASSETS_REQUESTED, this.handleBatchAssetsRequested.bind(this));

        // Legacy support
        const unsub4 = eventBus.on(EVENTS.DIRECTOR_BRIEF_REQUEST, this.handleLegacyBrief.bind(this));
        const unsub5 = eventBus.on(EVENTS.DIRECTOR_ASSET_REQUEST, this.handleLegacyAsset.bind(this));

        this.cleanupFunctions = [unsub1, unsub2, unsub3, unsub4, unsub5];
        this.isSetup = true;

        console.log('[ConceptsCoreV2] Setup complete');
    }

    static cleanup() {
        this.cleanupFunctions.forEach(fn => fn());
        this.cleanupFunctions = [];
        this.isSetup = false;
    }

    private static async handleBriefRequested(event: any) {
        const { settings } = event.payload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();
        const jobId = crypto.randomUUID();
        const startTime = Date.now();

        eventBus.emit({
            type: CONCEPTS_EVENTS.BRIEF_STARTED,
            source: 'ConceptsCoreV2',
            payload: { jobId, settings },
            meta: { correlationId, priority: 'high' },
        });

        try {
            const result = await API.runBriefPipeline(
                settings,
                (progress, message) => {
                    eventBus.emit({
                        type: CONCEPTS_EVENTS.BRIEF_PROGRESS,
                        source: 'ConceptsCoreV2',
                        payload: { jobId, progress, message },
                        meta: { correlationId },
                    });
                }
            );

            eventBus.emit({
                type: CONCEPTS_EVENTS.BRIEF_COMPLETED,
                source: 'ConceptsCoreV2',
                payload: {
                    jobId,
                    mode: result.mode,
                    data: result.data,
                    durationMs: Date.now() - startTime,
                },
                meta: { correlationId },
            });

            // Legacy support
            eventBus.emit({
                type: EVENTS.DIRECTOR_BRIEF_SUCCESS,
                source: 'ConceptsCoreV2',
                payload: { brief: result.data },
                meta: { correlationId },
            });

        } catch (error: any) {
            eventBus.emit({
                type: CONCEPTS_EVENTS.BRIEF_FAILED,
                source: 'ConceptsCoreV2',
                payload: {
                    jobId,
                    error: {
                        code: 'BRIEF_FAILED',
                        message: this.getUserFriendlyError(error),
                        details: error.message,
                    },
                },
                meta: { correlationId, isError: true },
            });

            eventBus.emit({
                type: EVENTS.DIRECTOR_BRIEF_FAILURE,
                source: 'ConceptsCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });
        }
    }

    private static async handleAssetRequested(event: any) {
        const { prompt } = event.payload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();
        const assetId = crypto.randomUUID();
        const startTime = Date.now();

        eventBus.emit({
            type: CONCEPTS_EVENTS.ASSET_STARTED,
            source: 'ConceptsCoreV2',
            payload: { assetId, prompt },
            meta: { correlationId },
        });

        try {
            const image = await API.generateAsset(prompt);

            await saveToDbOptimized({
                id: assetId,
                toolId: 'generate',
                generatedImage: image,
                timestamp: Date.now(),
            });

            eventBus.emit({
                type: CONCEPTS_EVENTS.ASSET_COMPLETED,
                source: 'ConceptsCoreV2',
                payload: {
                    assetId,
                    image,
                    prompt,
                    durationMs: Date.now() - startTime,
                },
                meta: { correlationId },
            });

            // Legacy support
            eventBus.emit({
                type: EVENTS.DIRECTOR_ASSET_SUCCESS,
                source: 'ConceptsCoreV2',
                payload: { asset: image },
                meta: { correlationId },
            });

        } catch (error: any) {
            eventBus.emit({
                type: CONCEPTS_EVENTS.ASSET_FAILED,
                source: 'ConceptsCoreV2',
                payload: {
                    assetId,
                    error: error.message,
                },
                meta: { correlationId, isError: true },
            });

            eventBus.emit({
                type: EVENTS.DIRECTOR_ASSET_FAILURE,
                source: 'ConceptsCoreV2',
                payload: { error: error.message },
                meta: { correlationId, isError: true },
            });
        }
    }

    private static async handleBatchAssetsRequested(event: any) {
        const { prompts } = event.payload;
        const correlationId = event.meta?.correlationId || crypto.randomUUID();
        const batchId = crypto.randomUUID();
        const startTime = Date.now();

        try {
            const results = await API.generateAllAssets(
                prompts,
                (progress, message) => {
                    eventBus.emit({
                        type: CONCEPTS_EVENTS.BATCH_ASSETS_PROGRESS,
                        source: 'ConceptsCoreV2',
                        payload: { batchId, progress, message },
                        meta: { correlationId },
                    });
                }
            );

            const successCount = results.filter(r => r.image).length;

            eventBus.emit({
                type: CONCEPTS_EVENTS.BATCH_ASSETS_COMPLETED,
                source: 'ConceptsCoreV2',
                payload: {
                    batchId,
                    assets: results,
                    successCount,
                    totalCount: prompts.length,
                    durationMs: Date.now() - startTime,
                },
                meta: { correlationId },
            });

        } catch (error: any) {
            eventBus.emit({
                type: CONCEPTS_EVENTS.BATCH_ASSETS_FAILED,
                source: 'ConceptsCoreV2',
                payload: {
                    batchId,
                    error: error.message,
                },
                meta: { correlationId, isError: true },
            });
        }
    }

    private static async handleLegacyBrief(event: any) {
        eventBus.emit({
            type: CONCEPTS_EVENTS.BRIEF_REQUESTED,
            source: 'ConceptsCoreV2',
            payload: { settings: event.payload },
            meta: event.meta,
        });
    }

    private static async handleLegacyAsset(event: any) {
        eventBus.emit({
            type: CONCEPTS_EVENTS.ASSET_REQUESTED,
            source: 'ConceptsCoreV2',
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
            return 'Content was blocked by safety filters. Try adjusting your brief.';
        }
        return 'Brief generation failed. Please try again.';
    }
}

export { CONCEPTS_EVENTS };
