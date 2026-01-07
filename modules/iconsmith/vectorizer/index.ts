/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 *
 * Vectorizer Index - Uses Web Worker for main thread safety
 */

import type { VectorizationOptions, VectorizationResult } from './types';
import { DEFAULT_VECTORIZATION_OPTIONS } from './types';
import { vectorizeInWorker, type ProgressUpdate } from '../../../runtime/workers/core';

export type { VectorizationOptions, VectorizationResult };
export type { ProgressUpdate as VectorizationProgressUpdate };
export { DEFAULT_VECTORIZATION_OPTIONS };

/**
 * Progress callback for vectorization stages
 */
export type VectorizationProgressCallback = (
    stage: string,
    message: string,
    progress: number
) => void;

/**
 * Main vectorization function - runs in Web Worker
 * Converts PNG to clean SVG with user-controlled options
 * Does NOT block the main thread
 */
export async function vectorizePng(
    pngDataUrl: string,
    options: Partial<VectorizationOptions> = {},
    onProgress?: VectorizationProgressCallback,
    signal?: AbortSignal
): Promise<VectorizationResult> {
    const mergedOptions: VectorizationOptions = {
        ...DEFAULT_VECTORIZATION_OPTIONS,
        ...options,
    };

    // Convert progress callback to worker format
    const workerProgress = onProgress
        ? (update: ProgressUpdate) => {
            onProgress(update.stage, update.message, update.percent);
        }
        : undefined;

    try {
        // Run in worker - main thread stays responsive
        const result = await vectorizeInWorker(
            pngDataUrl,
            {
                threshold: mergedOptions.threshold,
                smoothing: mergedOptions.smoothing,
                turdSize: mergedOptions.turdSize,
                invert: mergedOptions.invert,
                strokeWidth: mergedOptions.strokeWidth,
                fillColor: mergedOptions.fillColor,
            },
            workerProgress,
            signal
        );

        // Add quality scores (calculated from result)
        const complexityScore = Math.min(100, Math.max(0, 100 - result.pathCount * 2));
        const smallSizeScore = result.pathCount > 20 ? 50 : 100 - (result.pathCount * 2);

        return {
            svg: result.svg,
            svgDataUrl: result.svgDataUrl,
            pathCount: result.pathCount,
            durationMs: result.durationMs,
            options: mergedOptions,
            quality: {
                smallSizeScore,
                complexityScore,
                issues: [],
            },
        };
    } catch (error) {
        console.error('[Vectorizer] Worker vectorization failed:', error);
        throw new Error(`Vectorization failed: ${(error as Error).message}`);
    }
}

/**
 * Quick vectorization with default options
 */
export async function quickVectorize(pngDataUrl: string): Promise<string> {
    const result = await vectorizePng(pngDataUrl);
    return result.svg;
}

/**
 * Re-vectorize with different options (for refinement)
 */
export async function revectorize(
    pngDataUrl: string,
    newOptions: Partial<VectorizationOptions>,
    onProgress?: VectorizationProgressCallback,
    signal?: AbortSignal
): Promise<VectorizationResult> {
    return vectorizePng(pngDataUrl, newOptions, onProgress, signal);
}
