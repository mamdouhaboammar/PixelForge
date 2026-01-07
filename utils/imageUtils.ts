/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Image Utilities - Memory-Safe Image Handling
 * 
 * 2025 Best Practice: Use Blob URLs instead of base64 strings in React state
 * to prevent memory leaks with large images.
 * 
 * Key points:
 * - Base64 strings are kept in JS heap, causing memory bloat
 * - Blob URLs are references that can be explicitly revoked
 * - Always call revokeImageURL() when done with an image
 * - All URLs are managed via centralized ObjectURLManager
 */

import { ObjectURLManager } from './ObjectURLManager';

export interface ImageRef {
    /** The blob URL for display (e.g., in img src) */
    url: string;
    /** Original MIME type */
    mimeType: string;
    /** Approximate size in bytes */
    size: number;
    /** Timestamp when created */
    createdAt: number;
}

/**
 * Convert a base64 data URL to a Blob
 */
export const base64ToBlob = (base64: string): Blob => {
    // Handle both data URL format and raw base64
    let cleanBase64 = base64;
    let mimeType = 'image/png';

    if (base64.includes(',')) {
        const match = base64.match(/^data:(image\/[a-zA-Z+.-]+);base64,/);
        if (match) {
            mimeType = match[1];
            cleanBase64 = base64.split(',')[1];
        }
    }

    const byteCharacters = atob(cleanBase64);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
};

/**
 * Create a memory-safe ImageRef from a base64 string
 * IMPORTANT: Call revokeImageURL(ref.url) when done!
 */
export const createImageRef = (base64: string): ImageRef => {
    const mimeMatch = base64.match(/^data:(image\/[a-zA-Z+.-]+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';

    const blob = base64ToBlob(base64);
    const url = ObjectURLManager.create(blob, 'imageUtils', 'createImageRef');

    return {
        url,
        mimeType,
        size: blob.size,
        createdAt: Date.now()
    };
};

/**
 * Create an ImageRef directly from a Blob (for file uploads)
 */
export const createImageRefFromBlob = (blob: Blob): ImageRef => {
    const url = ObjectURLManager.create(blob, 'imageUtils', 'createImageRefFromBlob');

    return {
        url,
        mimeType: blob.type || 'image/png',
        size: blob.size,
        createdAt: Date.now()
    };
};

/**
 * Revoke a Blob URL to free memory
 * Safe to call multiple times
 */
export const revokeImageURL = (url: string | undefined | null): void => {
    if (!url) return;
    ObjectURLManager.release(url);
};

/**
 * Revoke an ImageRef - convenience wrapper
 */
export const revokeImageRef = (ref: ImageRef | null | undefined): void => {
    if (ref?.url) {
        revokeImageURL(ref.url);
    }
};

/**
 * Convert ImageRef back to base64 (for API calls or storage)
 * Returns a Promise that resolves to the base64 data URL
 */
export const imageRefToBase64 = async (ref: ImageRef): Promise<string> => {
    const response = await fetch(ref.url);
    const blob = await response.blob();

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result);
            } else {
                reject(new Error('Failed to convert to base64'));
            }
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

/**
 * Get count of active Blob URLs (for debugging)
 */
export const getActiveUrlCount = (): number => ObjectURLManager.getByOwner('imageUtils').length;

/**
 * Cleanup all active URLs (emergency reset)
 */
export const revokeAllImageURLs = (): void => {
    ObjectURLManager.revokeByOwner('imageUtils');
    console.log('[ImageUtils] All imageUtils Blob URLs revoked');
};

/**
 * Helper to safely display an image - accepts base64, Blob URL, or ImageRef
 */
export const getDisplayUrl = (image: string | ImageRef | null): string | null => {
    if (!image) return null;
    if (typeof image === 'string') return image;
    return image.url;
};

/**
 * Check if a string is a Blob URL
 */
export const isBlobUrl = (url: string): boolean => {
    return url.startsWith('blob:');
};

/**
 * Generate a thumbnail Blob from an image (for efficient storage)
 * Returns a smaller JPEG blob
 */
export const generateThumbnail = async (
    imageUrl: string,
    maxSize: number = 200
): Promise<Blob> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';

        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            if (!ctx) {
                reject(new Error('Could not get canvas context'));
                return;
            }

            // Calculate thumbnail dimensions maintaining aspect ratio
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > maxSize) {
                    height = (height * maxSize) / width;
                    width = maxSize;
                }
            } else {
                if (height > maxSize) {
                    width = (width * maxSize) / height;
                    height = maxSize;
                }
            }

            canvas.width = width;
            canvas.height = height;

            ctx.drawImage(img, 0, 0, width, height);

            canvas.toBlob(
                (blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('Failed to create thumbnail'));
                    }
                },
                'image/jpeg',
                0.7 // Quality
            );
        };

        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = imageUrl;
    });
};
