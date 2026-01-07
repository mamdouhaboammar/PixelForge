/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 *
 * Image Worker - Web Worker entry point using Comlink
 * Handles heavy image processing off the main thread
 */

import * as Comlink from 'comlink';
import type {
    VectorizePayload,
    VectorizeResult,
    RemoveBackgroundPayload,
    RemoveBackgroundResult,
    ProgressUpdate,
} from '../core/worker.types';
import { handleVectorize, handleRemoveBackground } from './image.jobs';

// ============================================
// Cancellation State
// ============================================

const cancelledJobs = new Set<string>();

// ============================================
// Worker API
// ============================================

const workerApi = {
    /**
     * Vectorize PNG to SVG using potrace WASM
     */
    async vectorize(
        payload: VectorizePayload,
        onProgress: (update: ProgressUpdate) => void
    ): Promise<VectorizeResult> {
        console.log('[Worker] Starting vectorization job');
        const startTime = Date.now();

        try {
            const result = await handleVectorize(payload, onProgress);
            console.log(`[Worker] Vectorization complete in ${Date.now() - startTime}ms`);
            return result;
        } catch (error) {
            console.error('[Worker] Vectorization failed:', error);
            throw error;
        }
    },

    /**
     * Remove background using @imgly/background-removal
     */
    async removeBackground(
        payload: RemoveBackgroundPayload,
        onProgress: (update: ProgressUpdate) => void
    ): Promise<RemoveBackgroundResult> {
        console.log('[Worker] Starting background removal job');
        const startTime = Date.now();

        try {
            const result = await handleRemoveBackground(payload, onProgress);
            console.log(`[Worker] Background removal complete in ${Date.now() - startTime}ms`);
            return result;
        } catch (error) {
            console.error('[Worker] Background removal failed:', error);
            throw error;
        }
    },

    /**
     * Cancel a running job
     */
    cancel(jobId: string): void {
        console.log(`[Worker] Cancelling job: ${jobId}`);
        cancelledJobs.add(jobId);
    },
};

// ============================================
// Expose API via Comlink
// ============================================

Comlink.expose(workerApi);

// Log worker ready
console.log('[Worker] Image worker initialized and ready');
