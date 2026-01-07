/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 *
 * Worker Client - Main thread API for running jobs in workers
 */

import * as Comlink from 'comlink';
import type {
    ImageJobType,
    RunJobOptions,
    ProgressUpdate,
    VectorizePayload,
    VectorizeResult,
    RemoveBackgroundPayload,
    RemoveBackgroundResult,
    WorkerError,
} from './worker.types';
import { WorkerQueue } from './worker.queue';

// ============================================
// Worker API Interface (exposed by worker)
// ============================================

export interface ImageWorkerAPI {
    vectorize(
        payload: VectorizePayload,
        onProgress: (update: ProgressUpdate) => void
    ): Promise<VectorizeResult>;

    removeBackground(
        payload: RemoveBackgroundPayload,
        onProgress: (update: ProgressUpdate) => void
    ): Promise<RemoveBackgroundResult>;

    cancel(jobId: string): void;
}

// ============================================
// Worker Client Singleton
// ============================================

let workerInstance: Comlink.Remote<ImageWorkerAPI> | null = null;
let workerQueue: WorkerQueue | null = null;

/**
 * Generate unique job ID
 */
function generateJobId(): string {
    return `job_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Get or create the worker instance
 */
async function getWorker(): Promise<Comlink.Remote<ImageWorkerAPI>> {
    if (!workerInstance) {
        // Dynamic import of worker with Vite's ?worker syntax
        const ImageWorker = await import('../image/image.worker?worker');
        const worker = new ImageWorker.default();
        workerInstance = Comlink.wrap<ImageWorkerAPI>(worker);
    }
    return workerInstance;
}

/**
 * Execute a job in the worker
 */
async function executeJob<T, R>(options: RunJobOptions<T>): Promise<R> {
    const worker = await getWorker();
    const jobId = options.jobId || generateJobId();

    // Handle cancellation
    if (options.signal?.aborted) {
        throw new Error('Job cancelled before start');
    }

    const cancelHandler = () => {
        worker.cancel(jobId);
    };

    options.signal?.addEventListener('abort', cancelHandler);

    try {
        // Wrap progress callback for Comlink proxy
        const progressProxy = options.onProgress
            ? Comlink.proxy((update: ProgressUpdate) => {
                options.onProgress?.(update);
            })
            : Comlink.proxy(() => { });

        // Route to correct worker method based on job type
        switch (options.type) {
            case 'ICON:VECTORIZE_PNG_TO_SVG':
                return (await worker.vectorize(
                    options.payload as VectorizePayload,
                    progressProxy
                )) as R;

            case 'IMAGE:REMOVE_BACKGROUND':
                return (await worker.removeBackground(
                    options.payload as RemoveBackgroundPayload,
                    progressProxy
                )) as R;

            default:
                throw new Error(`Unknown job type: ${options.type}`);
        }
    } finally {
        options.signal?.removeEventListener('abort', cancelHandler);
    }
}

/**
 * Get or create the job queue
 */
function getQueue(): WorkerQueue {
    if (!workerQueue) {
        workerQueue = new WorkerQueue(executeJob, {
            maxConcurrentJobs: 1, // Only one heavy operation at a time
        });
    }
    return workerQueue;
}

// ============================================
// Public API
// ============================================

/**
 * Run a job in the image worker
 * Jobs are queued to prevent simultaneous heavy operations
 */
export async function runImageJob<T, R>(
    options: RunJobOptions<T>
): Promise<R> {
    const queue = getQueue();
    return queue.enqueue<T, R>(options);
}

/**
 * Vectorize PNG to SVG in worker
 */
export async function vectorizeInWorker(
    pngDataUrl: string,
    options: VectorizePayload['options'] = {},
    onProgress?: (update: ProgressUpdate) => void,
    signal?: AbortSignal
): Promise<VectorizeResult> {
    return runImageJob<VectorizePayload, VectorizeResult>({
        type: 'ICON:VECTORIZE_PNG_TO_SVG',
        payload: { pngDataUrl, options },
        onProgress,
        signal,
    });
}

/**
 * Remove background in worker
 */
export async function removeBackgroundInWorker(
    imageDataUrl: string,
    onProgress?: (update: ProgressUpdate) => void,
    signal?: AbortSignal
): Promise<RemoveBackgroundResult> {
    return runImageJob<RemoveBackgroundPayload, RemoveBackgroundResult>({
        type: 'IMAGE:REMOVE_BACKGROUND',
        payload: { imageDataUrl },
        onProgress,
        signal,
    });
}

/**
 * Get queue stats for debugging
 */
export function getWorkerQueueStats() {
    return getQueue().getStats();
}

/**
 * Terminate worker (cleanup)
 */
export function terminateWorker(): void {
    if (workerInstance) {
        // Comlink doesn't expose terminate directly, but we can set to null
        workerInstance = null;
        workerQueue = null;
    }
}
