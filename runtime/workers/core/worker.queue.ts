/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 *
 * Worker Queue - Manages job concurrency and ordering
 */

import type { RunJobOptions, ProgressUpdate } from './worker.types';

interface QueuedJob<T, R> {
    options: RunJobOptions<T>;
    resolve: (result: R) => void;
    reject: (error: Error) => void;
}

export interface WorkerQueueConfig {
    maxConcurrentJobs: number;
}

const DEFAULT_CONFIG: WorkerQueueConfig = {
    maxConcurrentJobs: 1,
};

/**
 * Job queue with concurrency control
 * Prevents multiple heavy operations from running simultaneously
 */
export class WorkerQueue {
    private queue: Array<QueuedJob<unknown, unknown>> = [];
    private activeJobs = 0;
    private config: WorkerQueueConfig;
    private executor: <T, R>(options: RunJobOptions<T>) => Promise<R>;

    constructor(
        executor: <T, R>(options: RunJobOptions<T>) => Promise<R>,
        config: Partial<WorkerQueueConfig> = {}
    ) {
        this.executor = executor;
        this.config = { ...DEFAULT_CONFIG, ...config };
    }

    /**
     * Enqueue a job - will run when slot available
     */
    async enqueue<T, R>(options: RunJobOptions<T>): Promise<R> {
        return new Promise<R>((resolve, reject) => {
            this.queue.push({
                options: options as RunJobOptions<unknown>,
                resolve: resolve as (result: unknown) => void,
                reject,
            });
            this.processQueue();
        });
    }

    /**
     * Process pending jobs up to concurrency limit
     */
    private async processQueue(): Promise<void> {
        while (
            this.queue.length > 0 &&
            this.activeJobs < this.config.maxConcurrentJobs
        ) {
            const job = this.queue.shift();
            if (!job) break;

            this.activeJobs++;

            try {
                const result = await this.executor(job.options);
                job.resolve(result);
            } catch (error) {
                job.reject(error instanceof Error ? error : new Error(String(error)));
            } finally {
                this.activeJobs--;
                // Process next job
                this.processQueue();
            }
        }
    }

    /**
     * Get queue stats for debugging
     */
    getStats(): { pending: number; active: number; maxConcurrent: number } {
        return {
            pending: this.queue.length,
            active: this.activeJobs,
            maxConcurrent: this.config.maxConcurrentJobs,
        };
    }

    /**
     * Update max concurrent jobs
     */
    setMaxConcurrentJobs(max: number): void {
        this.config.maxConcurrentJobs = Math.max(1, max);
        this.processQueue();
    }
}
