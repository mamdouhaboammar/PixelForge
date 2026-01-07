/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { eventBus } from '../core/EventBus';
import { EVENTS } from '../core/EventTypes';
import { GeminiObserver } from '../core/GeminiObserver';
import { logger } from '../utils/logger';

// Import Module Cores (v2 unified AI layer)
import { UpscalerCoreV2 as UpscalerCore } from '../modules/upscaler/UpscalerCore';
import { EnhancerCoreV2 as EnhancerCore } from '../modules/enhancer/EnhancerCore';
import { GeneratorCoreV2 as GeneratorCore } from '../modules/generator/GeneratorCore';
import { ReferenceCoreV2 as ReferenceCore } from '../modules/reference/ReferenceCore';
import { ConceptsCoreV2 as ConceptsCore } from '../modules/concepts/ConceptsCore';
import { AssistantCore } from '../modules/assistant/AssistantCore';
import { MockupCoreV2 as MockupCore } from '../modules/mockup/MockupCore';

// Request Deduplication - prevents duplicate concurrent calls
interface PendingRequest {
    promise: Promise<any>;
    timestamp: number;
}

export class Orchestrator {

    static initialized = false;

    // Track pending requests for deduplication
    private static pendingRequests = new Map<string, PendingRequest>();

    // Cleanup interval for stale pending requests (5 minutes)
    private static readonly PENDING_REQUEST_TTL = 300000;

    // Cleanup interval reference
    private static cleanupIntervalId: ReturnType<typeof setInterval> | null = null;

    /**
     * Generate a hash for request deduplication
     * Ignores large binary data (images) to focus on settings
     */
    private static getRequestHash(type: string, payload: any): string {
        const hashablePayload = { ...payload };
        // Don't hash the full image data, just use a prefix
        if (hashablePayload.image && typeof hashablePayload.image === 'string') {
            hashablePayload.image = hashablePayload.image.substring(0, 100);
        }
        if (hashablePayload.inputDesign && typeof hashablePayload.inputDesign === 'string') {
            hashablePayload.inputDesign = hashablePayload.inputDesign.substring(0, 100);
        }
        return `${type}:${JSON.stringify(hashablePayload)}`;
    }

    /**
     * Cleanup stale pending requests to prevent memory leak
     */
    private static cleanupStalePendingRequests(): void {
        const now = Date.now();
        let cleaned = 0;

        // Use Array.from for ES5 compatibility
        Array.from(this.pendingRequests.entries()).forEach(([key, request]) => {
            if (now - request.timestamp > this.PENDING_REQUEST_TTL) {
                this.pendingRequests.delete(key);
                cleaned++;
            }
        });

        if (cleaned > 0) {
            logger.core.info(` Cleaned ${cleaned} stale pending requests`);
        }
    }

    static setup() {
        if (this.initialized) return;

        logger.core.info(" Initializing System...");

        // Setup Core Modules
        GeminiObserver.setup();
        UpscalerCore.setup();
        EnhancerCore.setup();
        GeneratorCore.setup();
        ReferenceCore.setup();
        ConceptsCore.setup();
        AssistantCore.setup();
        MockupCore.setup();

        // Setup cleanup interval (every 60 seconds)
        if (!this.cleanupIntervalId) {
            this.cleanupIntervalId = setInterval(() => {
                this.cleanupStalePendingRequests();
            }, 60000);
        }

        // Emit Init Event
        eventBus.emit({ type: EVENTS.APP_INIT, source: 'Orchestrator' });

        this.initialized = true;
    }

    /**
     * Upscale an image using AI enhancement.
     * @param image - Base64 encoded input image
     * @param settings - Upscale settings (scale, preset, etc.)
     * @param signal - Optional AbortSignal for cancellation
     * @returns Promise resolving to base64 upscaled image
     */
    static async runUpscale(image: string, settings: any, signal?: AbortSignal): Promise<string> {
        return (await this.request(EVENTS.UPSCALE_REQUEST, EVENTS.UPSCALE_SUCCESS, EVENTS.UPSCALE_FAILURE, { image, settings }, signal)).result;
    }

    /**
     * Enhance an image using AI color/style adjustment.
     * @param image - Base64 encoded input image
     * @param settings - Enhancement settings (brightness, contrast, style, etc.)
     * @param signal - Optional AbortSignal for cancellation
     * @returns Promise resolving to base64 enhanced image
     */
    static async runEnhance(image: string, settings: any, signal?: AbortSignal): Promise<string> {
        return (await this.request(EVENTS.ENHANCE_REQUEST, EVENTS.ENHANCE_SUCCESS, EVENTS.ENHANCE_FAILURE, { image, settings }, signal)).result;
    }

    /**
     * Generate a new image from a text prompt.
     * @param settings - Generation settings including prompt, style, size
     * @param signal - Optional AbortSignal for cancellation
     * @returns Promise resolving to base64 generated image
     */
    static async runGeneration(settings: any, signal?: AbortSignal): Promise<string> {
        return (await this.request(EVENTS.GENERATE_REQUEST, EVENTS.GENERATE_SUCCESS, EVENTS.GENERATE_FAILURE, { settings }, signal)).result;
    }

    /**
     * Generate variations based on a reference image.
     * @param image - Base64 encoded reference image
     * @param settings - Reference settings
     * @param signal - Optional AbortSignal for cancellation
     * @returns Promise resolving to base64 generated image
     */
    static async runReference(image: string, settings: any, signal?: AbortSignal): Promise<string> {
        return (await this.request(EVENTS.REFERENCE_REQUEST, EVENTS.REFERENCE_SUCCESS, EVENTS.REFERENCE_FAILURE, { image, settings }, signal)).result;
    }

    /**
     * Generate creative concepts from settings.
     * @param settings - Concept generation settings
     * @returns Promise resolving to array of concepts
     */
    static async runConcepts(settings: any): Promise<any> {
        return (await this.request(EVENTS.CONCEPTS_REQUEST, EVENTS.CONCEPTS_SUCCESS, EVENTS.CONCEPTS_FAILURE, { settings })).concepts;
    }

    /**
     * Generate a visual representation of a concept.
     * @param prompt - Text prompt describing the concept
     * @returns Promise resolving to base64 concept visual
     */
    static async runConceptVisual(prompt: string): Promise<string> {
        return (await this.request(EVENTS.CONCEPT_VISUAL_REQUEST, EVENTS.CONCEPT_VISUAL_SUCCESS, '', { prompt })).result;
    }

    /**
     * Run the AI assistant for chat/help.
     * @param params - Assistant parameters including query
     * @returns Promise resolving to assistant response text
     */
    static async runAssistant(params: any): Promise<string> {
        return (await this.request(EVENTS.ASSISTANT_REQUEST, EVENTS.ASSISTANT_RESPONSE, EVENTS.ASSISTANT_FAILURE, params)).response;
    }

    // Mockup Wrappers
    static async analyzeMockupContext(inputDesign: string, prompt: string, presetId: string): Promise<any> {
        return (await this.request(EVENTS.MOCKUP_ANALYZE_REQUEST, EVENTS.MOCKUP_ANALYZE_SUCCESS, '', { inputDesign, prompt, presetId })).context;
    }

    static async runMockup(inputDesign: string, context: any, settings: any): Promise<any> {
        return await this.request(EVENTS.MOCKUP_REQUEST, EVENTS.MOCKUP_SUCCESS, EVENTS.MOCKUP_FAILURE, { inputDesign, context, settings });
    }

    static async analyzeQuality(image: string): Promise<any> {
        return (await this.request(EVENTS.UPSCALE_ANALYSIS_REQUEST, EVENTS.UPSCALE_ANALYSIS_SUCCESS, '', { image })).analysis;
    }

    static async analyzeEnhancement(image: string): Promise<any> {
        return (await this.request(EVENTS.ENHANCE_ANALYSIS_REQUEST, EVENTS.ENHANCE_ANALYSIS_SUCCESS, '', { image })).analysis;
    }

    static async analyzeStyle(image: string): Promise<any> {
        return (await this.request(EVENTS.REFERENCE_STYLE_REQUEST, EVENTS.REFERENCE_STYLE_SUCCESS, '', { image })).style;
    }

    private static request(reqType: string, successType: string, failType: string, payload: any, signal?: AbortSignal): Promise<any> {
        // Check if already aborted
        if (signal?.aborted) {
            return Promise.reject(new Error('Request aborted'));
        }

        // Request Deduplication - Check for existing pending request
        const requestHash = this.getRequestHash(reqType, payload);
        const existing = this.pendingRequests.get(requestHash);

        if (existing && (Date.now() - existing.timestamp) < this.PENDING_REQUEST_TTL) {
            logger.core.info(` Deduplicating request: ${reqType}`);
            eventBus.emit({
                type: 'REQUEST_DEDUPLICATED',
                source: 'Orchestrator',
                payload: { type: reqType },
                meta: { priority: 'low' }
            });
            return existing.promise;
        }

        // Create new request promise
        const promise = new Promise<any>((resolve, reject) => {
            const correlationId = crypto.randomUUID();

            // Abort listener
            const onAbort = () => {
                cleanup();
                reject(new Error('Request aborted'));
            };
            signal?.addEventListener('abort', onAbort);

            const cleanupSuccess = eventBus.on(successType, (e) => {
                if (e.meta?.correlationId === correlationId) {
                    cleanup();
                    resolve(e.payload);
                }
            });

            let cleanupFail: any;
            if (failType) {
                cleanupFail = eventBus.on(failType, (e) => {
                    if (e.meta?.correlationId === correlationId) {
                        cleanup();
                        reject(new Error(e.payload?.error || 'Unknown Error'));
                    }
                });
            }

            const cleanup = () => {
                signal?.removeEventListener('abort', onAbort);
                if (cleanupSuccess) cleanupSuccess();
                if (cleanupFail) cleanupFail();
                // Remove from pending after completion
                this.pendingRequests.delete(requestHash);
            };

            // Timeout safety - Increased to 180s for 4K video/image tasks
            setTimeout(() => {
                cleanup();
                reject(new Error("Operation timed out"));
            }, 180000);

            eventBus.emit({
                type: reqType,
                source: 'UI_Orchestrator_Bridge',
                payload,
                meta: { correlationId }
            });
        });

        // Store pending request
        this.pendingRequests.set(requestHash, {
            promise,
            timestamp: Date.now()
        });

        return promise;
    }

    /**
     * Get pending requests count (for debugging/monitoring)
     */
    static getPendingRequestsCount(): number {
        return this.pendingRequests.size;
    }

    /**
     * Clear all pending requests (for cleanup/testing)
     */
    static clearPendingRequests(): void {
        this.pendingRequests.clear();
    }
}