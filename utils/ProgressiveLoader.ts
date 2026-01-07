/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * ProgressiveLoader - Fast Preview Loading
 * Provides immediate low-res preview while high-res image generates
 */

import { eventBus } from '../core/EventBus';

export interface ProgressiveResult<T> {
    /** Immediate low-res preview (if available) */
    preview: string | null;
    /** Promise resolving to final high-res result */
    final: Promise<T>;
    /** Cancel the pending operation */
    cancel: () => void;
    /** Whether the operation was cancelled */
    cancelled: boolean;
}

export interface ProgressiveOptions {
    /** Generate a preview from source image */
    generatePreview?: boolean;
    /** Preview size (max dimension) */
    previewSize?: number;
    /** Callback for progress updates */
    onProgress?: (progress: number, stage: string) => void;
}

const DEFAULT_OPTIONS: Required<Omit<ProgressiveOptions, 'onProgress'>> = {
    generatePreview: true,
    previewSize: 400
};

/**
 * ProgressiveLoader for image operations
 */
export class ProgressiveLoader {

    /**
     * Execute an async operation with optional preview
     */
    static async loadWithPreview<T>(
        fn: () => Promise<T>,
        sourceImage?: string,
        options: ProgressiveOptions = {}
    ): Promise<ProgressiveResult<T>> {
        const opts = { ...DEFAULT_OPTIONS, ...options };
        let cancelled = false;
        let preview: string | null = null;

        // Generate preview immediately if source image provided
        if (sourceImage && opts.generatePreview) {
            try {
                preview = await this.generatePreview(sourceImage, opts.previewSize);
                opts.onProgress?.(10, 'Preview ready');
            } catch (e) {
                console.warn('[ProgressiveLoader] Preview generation failed:', e);
            }
        }

        const cancel = () => {
            cancelled = true;
        };

        const final = new Promise<T>(async (resolve, reject) => {
            opts.onProgress?.(20, 'Processing started');

            try {
                const result = await fn();

                if (cancelled) {
                    reject(new Error('Operation cancelled'));
                    return;
                }

                opts.onProgress?.(100, 'Complete');
                resolve(result);
            } catch (error) {
                if (!cancelled) {
                    reject(error);
                }
            }
        });

        return {
            preview,
            final,
            cancel,
            get cancelled() { return cancelled; }
        };
    }

    /**
     * Generate a low-res preview using canvas
     */
    static async generatePreview(
        imageDataUrl: string,
        maxSize = 400
    ): Promise<string> {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';

            img.onload = () => {
                try {
                    // Calculate dimensions maintaining aspect ratio
                    let { width, height } = img;
                    const ratio = Math.min(maxSize / width, maxSize / height);

                    if (ratio < 1) {
                        width = Math.round(width * ratio);
                        height = Math.round(height * ratio);
                    }

                    // Create canvas and draw resized image
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;

                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        reject(new Error('Canvas context not available'));
                        return;
                    }

                    // Use better interpolation
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(img, 0, 0, width, height);

                    // Export as lower quality JPEG for speed
                    const preview = canvas.toDataURL('image/jpeg', 0.7);
                    resolve(preview);
                } catch (e) {
                    reject(e);
                }
            };

            img.onerror = () => reject(new Error('Failed to load image'));
            img.src = imageDataUrl;
        });
    }

    /**
     * Create a blur placeholder from image
     * Useful for skeleton loading states
     */
    static async generateBlurPlaceholder(
        imageDataUrl: string,
        size = 20
    ): Promise<string> {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';

            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = size;
                    canvas.height = size;

                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        reject(new Error('Canvas context not available'));
                        return;
                    }

                    ctx.drawImage(img, 0, 0, size, size);

                    // Very small + high compression = blur effect when upscaled
                    resolve(canvas.toDataURL('image/jpeg', 0.3));
                } catch (e) {
                    reject(e);
                }
            };

            img.onerror = () => reject(new Error('Failed to load image'));
            img.src = imageDataUrl;
        });
    }

    /**
     * Get image dimensions without loading full image
     */
    static getImageDimensions(
        imageDataUrl: string
    ): Promise<{ width: number; height: number }> {
        return new Promise((resolve, reject) => {
            const img = new Image();

            img.onload = () => {
                resolve({ width: img.width, height: img.height });
            };

            img.onerror = () => reject(new Error('Failed to load image'));
            img.src = imageDataUrl;
        });
    }

    /**
     * Stream results with progress updates
     */
    static async withProgress<T>(
        fn: () => Promise<T>,
        stages: { name: string; weight: number }[],
        onProgress: (progress: number, stage: string) => void
    ): Promise<T> {
        let currentProgress = 0;
        const totalWeight = stages.reduce((sum, s) => sum + s.weight, 0);

        // Simulate stage progress
        const updateProgress = (stageIndex: number, stageProgress: number) => {
            const completedWeight = stages
                .slice(0, stageIndex)
                .reduce((sum, s) => sum + s.weight, 0);

            const currentStageWeight = stages[stageIndex]?.weight || 0;
            const progressWithinStage = (currentStageWeight * stageProgress) / 100;

            currentProgress = ((completedWeight + progressWithinStage) / totalWeight) * 100;
            onProgress(Math.round(currentProgress), stages[stageIndex]?.name || 'Processing');
        };

        // Start progress updates
        let stageIndex = 0;
        const progressInterval = setInterval(() => {
            if (stageIndex < stages.length) {
                updateProgress(stageIndex, Math.min(90, (stageIndex + 1) * 25));
            }
        }, 500);

        try {
            const result = await fn();
            clearInterval(progressInterval);
            onProgress(100, 'Complete');
            return result;
        } catch (e) {
            clearInterval(progressInterval);
            throw e;
        }
    }
}

// Event emission helper
export function emitProgressEvent(
    operation: string,
    progress: number,
    stage: string,
    correlationId?: string
): void {
    eventBus.emit({
        type: 'OPERATION_PROGRESS',
        source: 'ProgressiveLoader',
        payload: { operation, progress, stage },
        meta: { priority: 'low', correlationId }
    });
}
