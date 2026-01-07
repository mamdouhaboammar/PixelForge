/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { PreprocessResult, VectorizationOptions } from './types';

/**
 * Pre-process PNG image for vectorization
 * Handles: alpha extraction, binarization, threshold application
 */
export async function preprocessImage(
    pngDataUrl: string,
    options: VectorizationOptions
): Promise<PreprocessResult> {
    return new Promise((resolve, reject) => {
        const img = new Image();

        img.onload = () => {
            try {
                const { width, height } = img;

                // Create canvas at original size
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d', { willReadFrequently: true });
                if (!ctx) {
                    throw new Error('Could not get canvas context');
                }

                // Draw image
                ctx.drawImage(img, 0, 0);

                // Get image data
                const imageData = ctx.getImageData(0, 0, width, height);
                const data = imageData.data;

                // Apply threshold binarization
                const threshold = options.threshold;
                const invert = options.invert ?? false;

                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];
                    const a = data[i + 3];

                    // Calculate luminance
                    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

                    // Consider alpha: transparent pixels should be white (background)
                    const effectiveLuminance = a < 128 ? 255 : luminance;

                    // Apply threshold
                    let binaryValue = effectiveLuminance < threshold ? 0 : 255;

                    // Invert if requested
                    if (invert) {
                        binaryValue = 255 - binaryValue;
                    }

                    // Set all channels to binary value
                    data[i] = binaryValue;
                    data[i + 1] = binaryValue;
                    data[i + 2] = binaryValue;
                    data[i + 3] = 255; // Full opacity for tracing
                }

                // Put processed data back
                ctx.putImageData(imageData, 0, 0);

                resolve({
                    imageData,
                    ctx,
                    width,
                    height,
                });
            } catch (error) {
                reject(error);
            }
        };

        img.onerror = () => {
            reject(new Error('Failed to load PNG image for preprocessing'));
        };

        img.src = pngDataUrl;
    });
}

/**
 * Convert canvas to bitmap data for potrace
 * Returns a 2D array where 1 = black (trace), 0 = white (background)
 */
export function canvasToBitmap(
    imageData: ImageData
): { data: Uint8Array; width: number; height: number } {
    const { width, height, data } = imageData;
    const bitmap = new Uint8Array(width * height);

    for (let i = 0; i < data.length; i += 4) {
        const pixelIndex = i / 4;
        // Black pixels (0) become 1 (trace), white pixels (255) become 0 (background)
        bitmap[pixelIndex] = data[i] < 128 ? 1 : 0;
    }

    return { data: bitmap, width, height };
}

/**
 * Apply Gaussian-like blur for noise reduction
 */
export function applyDenoise(
    imageData: ImageData,
    strength: number = 1
): ImageData {
    if (strength <= 0) return imageData;

    const { width, height, data } = imageData;
    const output = new Uint8ClampedArray(data);

    const kernel = [
        [1, 2, 1],
        [2, 4, 2],
        [1, 2, 1],
    ];
    const kernelSum = 16;

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            let sum = 0;

            for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                    const idx = ((y + ky) * width + (x + kx)) * 4;
                    sum += data[idx] * kernel[ky + 1][kx + 1];
                }
            }

            const idx = (y * width + x) * 4;
            const value = Math.round(sum / kernelSum);
            output[idx] = value;
            output[idx + 1] = value;
            output[idx + 2] = value;
        }
    }

    return new ImageData(output, width, height);
}
