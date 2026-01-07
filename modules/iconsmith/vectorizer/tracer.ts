/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { TraceResult, VectorizationOptions } from './types';

// Module state for esm-potrace-wasm
let potraceReady = false;
let potraceFn: ((imageBitmapSource: ImageBitmapSource, options: object) => Promise<string>) | null = null;

/**
 * Initialize the potrace WASM module
 */
async function initPotrace(): Promise<void> {
    if (potraceReady && potraceFn) return;

    try {
        // Dynamic import of esm-potrace-wasm
        const module = await import('esm-potrace-wasm');

        // Initialize the WASM module
        if (typeof module.init === 'function') {
            await module.init();
        }

        // Get the potrace function
        if (typeof module.potrace === 'function') {
            potraceFn = module.potrace;
            potraceReady = true;
            console.log('[Tracer] Potrace WASM initialized successfully');
        } else {
            throw new Error('potrace function not found in module');
        }
    } catch (error) {
        console.error('[Tracer] Failed to initialize potrace:', error);
        throw new Error('Potrace WASM module failed to initialize');
    }
}

/**
 * Create an ImageBitmap from ImageData via canvas
 */
async function imageDataToImageBitmap(imageData: ImageData): Promise<ImageBitmap> {
    const canvas = document.createElement('canvas');
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get canvas context');
    ctx.putImageData(imageData, 0, 0);
    return createImageBitmap(canvas);
}

/**
 * Trace a bitmap image to SVG paths using Potrace WASM
 * 
 * @param imageData - Pre-processed image data (binarized)
 * @param options - Vectorization options
 * @returns TraceResult with SVG string and path count
 */
export async function traceImage(
    imageData: ImageData,
    options: VectorizationOptions
): Promise<TraceResult> {
    // Initialize potrace if needed
    await initPotrace();

    if (!potraceFn) {
        throw new Error('Potrace not initialized');
    }

    const { width, height } = imageData;

    // Potrace options mapping
    const potraceOptions = {
        turdsize: options.turdSize ?? 2,
        alphamax: options.smoothing ?? 0.5,
        optcurve: true,
        opttolerance: 0.2,
        // Note: threshold is already applied in preprocessing
    };

    try {
        // Convert ImageData to ImageBitmap for potrace
        const imageBitmap = await imageDataToImageBitmap(imageData);

        // Call potrace - returns SVG string
        const svg = await potraceFn(imageBitmap, potraceOptions);

        // Count paths in the output
        const pathMatches = svg.match(/<path/gi);
        const pathCount = pathMatches ? pathMatches.length : 0;

        console.log(`[Tracer] Potrace completed: ${pathCount} paths generated`);

        return {
            svg,
            pathCount,
        };
    } catch (error) {
        console.error('[Tracer] Potrace tracing failed:', error);

        // Try fallback
        console.log('[Tracer] Using fallback edge-based tracing');
        return fallbackTrace(imageData, options);
    }
}

/**
 * Fallback: Simple contour-based tracing for when potrace fails
 * Creates a basic path by detecting edges
 */
export function fallbackTrace(
    imageData: ImageData,
    options: VectorizationOptions
): TraceResult {
    const { width, height, data } = imageData;

    // Find all black pixels and create a simple fill
    const blackPoints: Array<{ x: number; y: number }> = [];

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = (y * width + x) * 4;
            if (data[idx] < 128) { // Black pixel
                blackPoints.push({ x, y });
            }
        }
    }

    if (blackPoints.length === 0) {
        console.warn('[Tracer] No black pixels found in image');
        return {
            svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"></svg>`,
            pathCount: 0,
        };
    }

    // Create a simple bounding box path as absolute fallback
    const minX = Math.min(...blackPoints.map(p => p.x));
    const maxX = Math.max(...blackPoints.map(p => p.x));
    const minY = Math.min(...blackPoints.map(p => p.y));
    const maxY = Math.max(...blackPoints.map(p => p.y));

    // For a better fallback, create pixel-based path
    // Group consecutive horizontal runs
    const runs: Array<{ y: number; x1: number; x2: number }> = [];
    let currentRun: { y: number; x1: number; x2: number } | null = null;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = (y * width + x) * 4;
            const isBlack = data[idx] < 128;

            if (isBlack) {
                if (currentRun && currentRun.y === y && currentRun.x2 === x - 1) {
                    currentRun.x2 = x;
                } else {
                    if (currentRun) runs.push(currentRun);
                    currentRun = { y, x1: x, x2: x };
                }
            }
        }
        if (currentRun && currentRun.y === y) {
            runs.push(currentRun);
            currentRun = null;
        }
    }
    if (currentRun) runs.push(currentRun);

    // Convert runs to path data
    const pathData = runs.map(run =>
        `M${run.x1},${run.y}L${run.x2 + 1},${run.y}L${run.x2 + 1},${run.y + 1}L${run.x1},${run.y + 1}Z`
    ).join(' ');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
  <path d="${pathData}" fill="currentColor"/>
</svg>`;

    console.log(`[Tracer] Fallback trace completed: ${runs.length} runs`);

    return {
        svg,
        pathCount: 1,
    };
}
