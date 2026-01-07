/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 *
 * Image Jobs - Job handlers for vectorization and background removal
 */

import type {
    VectorizePayload,
    VectorizeResult,
    RemoveBackgroundPayload,
    RemoveBackgroundResult,
    ProgressUpdate,
} from '../core/worker.types';
import {
    dataUrlToImageData,
    binarizeImageData,
    imageDataToImageBitmap,
    blobToDataUrl,
} from './image.codecs';

// ============================================
// WASM Module State
// ============================================

let potraceReady = false;
let potraceFn: ((imageBitmapSource: ImageBitmapSource, options: object) => Promise<string>) | null = null;

/**
 * Initialize potrace WASM module (cached after first call)
 */
async function initPotrace(): Promise<void> {
    if (potraceReady && potraceFn) return;

    try {
        const module = await import('esm-potrace-wasm');

        if (typeof module.init === 'function') {
            await module.init();
        }

        if (typeof module.potrace === 'function') {
            potraceFn = module.potrace;
            potraceReady = true;
            console.log('[Worker] Potrace WASM initialized');
        } else {
            throw new Error('potrace function not found in module');
        }
    } catch (error) {
        console.error('[Worker] Failed to initialize potrace:', error);
        throw new Error('Potrace WASM module failed to initialize');
    }
}

// ============================================
// Vectorize Handler
// ============================================

export async function handleVectorize(
    payload: VectorizePayload,
    onProgress: (update: ProgressUpdate) => void
): Promise<VectorizeResult> {
    const startTime = Date.now();

    // Stage 1: Decoding
    onProgress({ stage: 'decoding', message: 'Decoding image...', percent: 10 });
    const imageData = await dataUrlToImageData(payload.pngDataUrl);

    // Stage 2: Preprocessing (binarization)
    onProgress({ stage: 'preprocessing', message: 'Preparing for vectorization...', percent: 25 });
    const threshold = payload.options.threshold ?? 128;
    const invert = payload.options.invert ?? false;
    const binarized = binarizeImageData(imageData, threshold, invert);

    // Stage 3: Initialize WASM and trace
    onProgress({ stage: 'tracing', message: 'Converting to vector paths...', percent: 40 });
    await initPotrace();

    if (!potraceFn) {
        throw new Error('Potrace not initialized');
    }

    const imageBitmap = await imageDataToImageBitmap(binarized);

    const potraceOptions = {
        turdsize: payload.options.turdSize ?? 2,
        alphamax: payload.options.smoothing ?? 0.5,
        optcurve: true,
        opttolerance: 0.2,
    };

    const svg = await potraceFn(imageBitmap, potraceOptions);

    // Stage 4: Post-processing
    onProgress({ stage: 'postprocessing', message: 'Optimizing output...', percent: 80 });

    // Apply stroke width and fill color if specified
    let processedSvg = svg;
    if (payload.options.strokeWidth) {
        processedSvg = processedSvg.replace(
            /<path/g,
            `<path stroke-width="${payload.options.strokeWidth}"`
        );
    }
    if (payload.options.fillColor) {
        processedSvg = processedSvg.replace(
            /fill="[^"]*"/g,
            `fill="${payload.options.fillColor}"`
        );
    }

    // Count paths
    const pathMatches = processedSvg.match(/<path/gi);
    const pathCount = pathMatches ? pathMatches.length : 0;

    // Create data URL
    const svgDataUrl = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(processedSvg)))}`;

    onProgress({ stage: 'complete', message: 'Vectorization complete', percent: 100 });

    return {
        svg: processedSvg,
        svgDataUrl,
        pathCount,
        durationMs: Date.now() - startTime,
    };
}

// ============================================
// Background Removal Handler
// ============================================

export async function handleRemoveBackground(
    payload: RemoveBackgroundPayload,
    onProgress: (update: ProgressUpdate) => void
): Promise<RemoveBackgroundResult> {
    const startTime = Date.now();

    // Stage 1: Decoding
    onProgress({ stage: 'decoding', message: 'Loading image...', percent: 10 });

    // Convert data URL to blob
    const response = await fetch(payload.imageDataUrl);
    const imageBlob = await response.blob();

    // Stage 2: Running background removal
    onProgress({ stage: 'removing-bg', message: 'Removing background with AI...', percent: 30 });

    // Dynamic import of background removal library
    const { removeBackground } = await import('@imgly/background-removal');

    const resultBlob = await removeBackground(imageBlob, {
        model: payload.model ?? 'isnet_quint8',
        progress: (key, current, total) => {
            const percent = Math.round(30 + (current / total) * 60);
            onProgress({
                stage: 'removing-bg',
                message: `Processing: ${key}...`,
                percent,
            });
        },
    });

    // Stage 3: Finalizing
    onProgress({ stage: 'finalizing', message: 'Preparing result...', percent: 95 });
    const transparentDataUrl = await blobToDataUrl(resultBlob);

    onProgress({ stage: 'complete', message: 'Background removed', percent: 100 });

    return {
        transparentDataUrl,
        durationMs: Date.now() - startTime,
    };
}
