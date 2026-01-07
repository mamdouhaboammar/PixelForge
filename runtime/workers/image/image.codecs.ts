/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 *
 * Image Codecs - Helpers for ImageBitmap decode/encode
 */

/**
 * Decode data URL to ImageBitmap
 */
export async function dataUrlToImageBitmap(dataUrl: string): Promise<ImageBitmap> {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    return createImageBitmap(blob);
}

/**
 * Decode data URL to ImageData via OffscreenCanvas
 */
export async function dataUrlToImageData(dataUrl: string): Promise<ImageData> {
    const bitmap = await dataUrlToImageBitmap(dataUrl);
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        throw new Error('Could not get OffscreenCanvas context');
    }

    ctx.drawImage(bitmap, 0, 0);
    return ctx.getImageData(0, 0, bitmap.width, bitmap.height);
}

/**
 * Convert Blob to data URL
 */
export function blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

/**
 * Convert ImageData to data URL via OffscreenCanvas
 */
export async function imageDataToDataUrl(
    imageData: ImageData,
    mimeType: string = 'image/png'
): Promise<string> {
    const canvas = new OffscreenCanvas(imageData.width, imageData.height);
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        throw new Error('Could not get OffscreenCanvas context');
    }

    ctx.putImageData(imageData, 0, 0);
    const blob = await canvas.convertToBlob({ type: mimeType });
    return blobToDataUrl(blob);
}

/**
 * Apply binarization threshold to ImageData
 */
export function binarizeImageData(
    imageData: ImageData,
    threshold: number,
    invert: boolean = false
): ImageData {
    const { width, height, data } = imageData;
    const output = new Uint8ClampedArray(data);

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];

        // Calculate luminance
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

        // Transparent pixels become white (background)
        const effectiveLuminance = a < 128 ? 255 : luminance;

        // Apply threshold
        let binaryValue = effectiveLuminance < threshold ? 0 : 255;

        // Invert if requested
        if (invert) {
            binaryValue = 255 - binaryValue;
        }

        output[i] = binaryValue;
        output[i + 1] = binaryValue;
        output[i + 2] = binaryValue;
        output[i + 3] = 255;
    }

    return new ImageData(output, width, height);
}

/**
 * Create ImageBitmap from ImageData
 */
export async function imageDataToImageBitmap(imageData: ImageData): Promise<ImageBitmap> {
    const canvas = new OffscreenCanvas(imageData.width, imageData.height);
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        throw new Error('Could not get OffscreenCanvas context');
    }

    ctx.putImageData(imageData, 0, 0);
    return createImageBitmap(canvas);
}
