/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Background Removal Utility
 * Removes white/light backgrounds from PNG images to make them transparent
 */

interface RemoveBackgroundOptions {
    /** Threshold for considering a pixel as "background" (0-255). Default: 240 */
    threshold?: number;
    /** Whether to also remove near-white pixels. Default: true */
    removeNearWhite?: boolean;
    /** Tolerance for edge detection. Default: 30 */
    tolerance?: number;
}

/**
 * Remove the background from a PNG data URL
 * Works by detecting light/white pixels and making them transparent
 */
export async function removeBackground(
    dataUrl: string,
    options: RemoveBackgroundOptions = {}
): Promise<string> {
    const { threshold = 240, removeNearWhite = true, tolerance = 30 } = options;

    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';

        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                if (!ctx) {
                    reject(new Error('Canvas context unavailable'));
                    return;
                }

                canvas.width = img.width;
                canvas.height = img.height;

                // Draw original image
                ctx.drawImage(img, 0, 0);

                // Get image data
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;

                // Detect background color from corners
                const bgColor = detectBackgroundColor(data, canvas.width, canvas.height);

                // Process each pixel
                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];

                    // Check if pixel is close to background color or is very light
                    const isBackground = isBackgroundPixel(r, g, b, bgColor, threshold, tolerance, removeNearWhite);

                    if (isBackground) {
                        // Make transparent
                        data[i + 3] = 0; // Set alpha to 0
                    }
                }

                // Apply anti-aliasing to edges
                smoothEdges(data, canvas.width, canvas.height);

                // Put modified data back
                ctx.putImageData(imageData, 0, 0);

                // Convert to data URL
                const result = canvas.toDataURL('image/png');
                resolve(result);
            } catch (err) {
                reject(err);
            }
        };

        img.onerror = () => {
            reject(new Error('Failed to load image for background removal'));
        };

        img.src = dataUrl;
    });
}

/**
 * Detect the background color by sampling corners of the image
 */
function detectBackgroundColor(
    data: Uint8ClampedArray,
    width: number,
    height: number
): { r: number; g: number; b: number } {
    const samples: Array<{ r: number; g: number; b: number }> = [];

    // Sample corners
    const corners = [
        { x: 0, y: 0 },
        { x: width - 1, y: 0 },
        { x: 0, y: height - 1 },
        { x: width - 1, y: height - 1 },
        // Also sample some edge points
        { x: width / 2, y: 0 },
        { x: width / 2, y: height - 1 },
        { x: 0, y: height / 2 },
        { x: width - 1, y: height / 2 },
    ];

    for (const corner of corners) {
        const x = Math.floor(corner.x);
        const y = Math.floor(corner.y);
        const i = (y * width + x) * 4;
        samples.push({
            r: data[i],
            g: data[i + 1],
            b: data[i + 2],
        });
    }

    // Return average color
    const avg = { r: 0, g: 0, b: 0 };
    for (const s of samples) {
        avg.r += s.r;
        avg.g += s.g;
        avg.b += s.b;
    }

    return {
        r: Math.round(avg.r / samples.length),
        g: Math.round(avg.g / samples.length),
        b: Math.round(avg.b / samples.length),
    };
}

/**
 * Check if a pixel should be considered background
 */
function isBackgroundPixel(
    r: number,
    g: number,
    b: number,
    bgColor: { r: number; g: number; b: number },
    threshold: number,
    tolerance: number,
    removeNearWhite: boolean
): boolean {
    // Check if pixel is very light (near white)
    if (removeNearWhite && r >= threshold && g >= threshold && b >= threshold) {
        return true;
    }

    // Check if pixel is close to detected background color
    const diffR = Math.abs(r - bgColor.r);
    const diffG = Math.abs(g - bgColor.g);
    const diffB = Math.abs(b - bgColor.b);

    if (diffR <= tolerance && diffG <= tolerance && diffB <= tolerance) {
        return true;
    }

    return false;
}

/**
 * Simple edge smoothing to reduce harsh edges
 */
function smoothEdges(data: Uint8ClampedArray, _width: number, _height: number): void {
    // For now, we keep it simple - the transparency removal is the main goal
    // More advanced edge smoothing could be added later
}

/**
 * Check if an image has a transparent background
 */
export function hasTransparentBackground(dataUrl: string): Promise<boolean> {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';

        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            if (!ctx) {
                resolve(false);
                return;
            }

            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);

            // Check corners for transparency
            const corners = [
                [0, 0],
                [img.width - 1, 0],
                [0, img.height - 1],
                [img.width - 1, img.height - 1],
            ];

            let transparentCorners = 0;
            for (const [x, y] of corners) {
                const pixel = ctx.getImageData(x, y, 1, 1).data;
                if (pixel[3] < 128) {
                    transparentCorners++;
                }
            }

            resolve(transparentCorners >= 3);
        };

        img.onerror = () => resolve(false);
        img.src = dataUrl;
    });
}
