/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ObjectURLManager } from '../../../utils/ObjectURLManager';

/**
 * Download a blob as a file
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = ObjectURLManager.create(blob, 'iconsmith:export', 'downloadBlob');
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Release after download starts
  requestAnimationFrame(() => ObjectURLManager.release(url));
}

/**
 * Convert base64 to Blob
 */
export function base64ToBlob(base64: string, mimeType = 'image/png'): Blob {
  const data = base64.includes(',') ? base64.split(',')[1] : base64;
  const byteString = atob(data);
  const arrayBuffer = new ArrayBuffer(byteString.length);
  const uint8Array = new Uint8Array(arrayBuffer);

  for (let i = 0; i < byteString.length; i++) {
    uint8Array[i] = byteString.charCodeAt(i);
  }

  return new Blob([uint8Array], { type: mimeType });
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}

/**
 * Apply Unsharp Mask to canvas context to crispen edges for small icons
 * Simple convolution filter
 */
function applySharpening(ctx: CanvasRenderingContext2D, width: number, height: number, amount: number = 1) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const pixels = imageData.data;
  const side = Math.round(Math.sqrt(pixels.length / 4));
  const halfSide = Math.floor(side / 2);
  const src = pixels;
  const sw = width;
  const sh = height;
  const w = sw;
  const h = sh;

  // Create a new buffer for the sharpened data
  const output = ctx.createImageData(width, height);
  const dst = output.data;

  // Kernel for sharpening
  // [  0, -1,  0 ]
  // [ -1,  5, -1 ]
  // [  0, -1,  0 ]
  // Mix with original based on amount

  const alphaFac = (8 * amount) + 1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sy = y;
      const sx = x;
      const dstOff = (y * w + x) * 4;

      // Calculate convolution
      let r = 0, g = 0, b = 0, a = 0;

      // Center pixel (weight 5 or higher based on amount)
      const centerOff = (sy * sw + sx) * 4;

      // We'll use a simplified sharpening logic for performance
      // Val = 5*Center - Top - Bottom - Left - Right

      const cR = src[centerOff];
      const cG = src[centerOff + 1];
      const cB = src[centerOff + 2];
      const cA = src[centerOff + 3];

      if (cA === 0) {
        // Transparent pixel, skip
        continue;
      }

      // Neighbors
      const topOff = ((sy > 0 ? sy - 1 : sy) * sw + sx) * 4;
      const bottomOff = ((sy < sh - 1 ? sy + 1 : sy) * sw + sx) * 4;
      const leftOff = (sy * sw + (sx > 0 ? sx - 1 : sx)) * 4;
      const rightOff = (sy * sw + (sx < sw - 1 ? sx + 1 : sx)) * 4;

      r = (cR * 5) - src[topOff] - src[bottomOff] - src[leftOff] - src[rightOff];
      g = (cG * 5) - src[topOff + 1] - src[bottomOff + 1] - src[leftOff + 1] - src[rightOff + 1];
      b = (cB * 5) - src[topOff + 2] - src[bottomOff + 2] - src[leftOff + 2] - src[rightOff + 2];
      a = cA; // Keep alpha channel intact or sharpen it too? Usually keep intact for icons.

      // Mix with original
      // amount 0 = original, amount 1 = full sharp

      dst[dstOff] = Math.min(255, Math.max(0, (r * amount) + (cR * (1 - amount))));
      dst[dstOff + 1] = Math.min(255, Math.max(0, (g * amount) + (cG * (1 - amount))));
      dst[dstOff + 2] = Math.min(255, Math.max(0, (b * amount) + (cB * (1 - amount))));
      dst[dstOff + 3] = a;
    }
  }

  ctx.putImageData(output, 0, 0);
}

/**
 * Step-down scaling for better quality
 * Reduces image size by half repeatedly until target size is reached
 */
function resizeStepDown(
  img: HTMLImageElement | HTMLCanvasElement,
  targetWidth: number,
  targetHeight: number
): HTMLCanvasElement {
  let currentCanvas = document.createElement('canvas');
  let currentCtx = currentCanvas.getContext('2d')!;

  // Start with original size
  let currentWidth = img.width;
  let currentHeight = img.height;

  currentCanvas.width = currentWidth;
  currentCanvas.height = currentHeight;
  currentCtx.drawImage(img, 0, 0);

  // Step down by half until we are close to target
  while (currentWidth * 0.5 > targetWidth) {
    const nextWidth = Math.floor(currentWidth * 0.5);
    const nextHeight = Math.floor(currentHeight * 0.5);

    const nextCanvas = document.createElement('canvas');
    nextCanvas.width = nextWidth;
    nextCanvas.height = nextHeight;
    const nextCtx = nextCanvas.getContext('2d')!;

    // High quality scaling
    nextCtx.imageSmoothingEnabled = true;
    nextCtx.imageSmoothingQuality = 'high';

    nextCtx.drawImage(currentCanvas, 0, 0, nextWidth, nextHeight);

    currentCanvas = nextCanvas;
    currentWidth = nextWidth;
    currentHeight = nextHeight;
  }

  // Final draw to exact target
  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = targetWidth;
  finalCanvas.height = targetHeight;
  const finalCtx = finalCanvas.getContext('2d')!;
  finalCtx.imageSmoothingEnabled = true;
  finalCtx.imageSmoothingQuality = 'high';
  finalCtx.drawImage(currentCanvas, 0, 0, targetWidth, targetHeight);

  return finalCanvas;
}

/**
 * Render PNG at specific size from base64 with Smart Sharpening
 */
export async function renderPngAtSize(base64Data: string, size: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      // 1. Use Step-Down resizing for better anti-aliasing
      const scaledCanvas = resizeStepDown(img, size, size);
      const ctx = scaledCanvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Canvas context failed'));
        return;
      }

      // 2. Apply Sharpening for small icons (<= 64px) to retain crisp edges
      if (size <= 64) {
        // Amount varies by size: smaller needs more sharpening
        const amount = size <= 32 ? 0.3 : 0.15;
        applySharpening(ctx, size, size, amount);
      }

      scaledCanvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Canvas to blob conversion failed'));
          }
        },
        'image/png',
        1.0
      );
    };
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = base64Data;
  });
}

/**
 * Render SVG markup to a transparent PNG data URL at a target size.
 * Clears the canvas to guarantee alpha channel is preserved.
 * Uses data URL fallback if blob URL fails.
 */
export async function renderSvgToPngDataUrl(svgCode: string, size: number): Promise<string> {
  // Try data URL first (more reliable across browsers)
  const svgBase64 = btoa(unescape(encodeURIComponent(svgCode)));
  const svgDataUrl = `data:image/svg+xml;base64,${svgBase64}`;

  const loadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(new Error(`Image load failed: ${err}`));
      img.src = src;
    });
  };

  let img: HTMLImageElement;

  try {
    // Try data URL first (more compatible)
    img = await loadImage(svgDataUrl);
  } catch (dataUrlError) {
    // Fallback to blob URL
    const svgBlob = new Blob([svgCode], { type: 'image/svg+xml' });
    const svgBlobUrl = ObjectURLManager.create(svgBlob, 'iconsmith:temp', 'renderSvgToPng');

    try {
      img = await loadImage(svgBlobUrl);
    } catch (blobError) {
      ObjectURLManager.release(svgBlobUrl);
      // Return the SVG data URL directly as fallback
      console.warn('PNG rendering failed, returning SVG data URL:', blobError);
      return svgDataUrl;
    } finally {
      ObjectURLManager.release(svgBlobUrl);
    }
  }

  // Use the smart resizing pipeline even for SVGs to ensure crisp rasterization
  const scaledCanvas = resizeStepDown(img, size, size);

  return new Promise<string>((resolve) => {
    scaledCanvas.toBlob(
      (blob) => {
        if (!blob) {
          // Return SVG data URL as fallback
          console.warn('Canvas to blob conversion failed, returning SVG data URL');
          resolve(svgDataUrl);
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = () => {
          console.warn('Failed to read blob as data URL, returning SVG data URL');
          resolve(svgDataUrl);
        };
        reader.readAsDataURL(blob);
      },
      'image/png',
      1.0
    );
  });
}

/**
 * Get sanitized filename from semantic intent
 */
export function sanitizeFilename(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'icon';
}
