/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Pipeline Concurrency Limiter
 * Controls parallel execution to prevent overwhelming AI APIs.
 */

interface QueuedTask<T> {
    fn: () => Promise<T>;
    resolve: (value: T) => void;
    reject: (error: Error) => void;
}

/**
 * Creates a concurrency limiter (p-limit style).
 * Limits the number of concurrent async operations.
 */
export function createConcurrencyLimiter(maxConcurrent: number = 2) {
    let activeCount = 0;
    const queue: QueuedTask<unknown>[] = [];

    const runNext = async () => {
        if (activeCount >= maxConcurrent || queue.length === 0) {
            return;
        }

        const task = queue.shift();
        if (!task) return;

        activeCount++;

        try {
            const result = await task.fn();
            task.resolve(result);
        } catch (error) {
            task.reject(error as Error);
        } finally {
            activeCount--;
            runNext();
        }
    };

    /**
     * Wraps an async function with concurrency limiting.
     */
    const limit = <T>(fn: () => Promise<T>): Promise<T> => {
        return new Promise((resolve, reject) => {
            queue.push({
                fn: fn as () => Promise<unknown>,
                resolve: resolve as (value: unknown) => void,
                reject,
            });
            runNext();
        });
    };

    /**
     * Get current active count.
     */
    const getActiveCount = () => activeCount;

    /**
     * Get pending queue length.
     */
    const getPendingCount = () => queue.length;

    /**
     * Clear the queue (does not cancel running tasks).
     */
    const clearQueue = () => {
        const pending = [...queue];
        queue.length = 0;
        pending.forEach(task => {
            task.reject(new Error('Queue cleared'));
        });
    };

    return {
        limit,
        getActiveCount,
        getPendingCount,
        clearQueue,
    };
}

export type ConcurrencyLimiter = ReturnType<typeof createConcurrencyLimiter>;

// Default limiter for AI API calls (configured for 2 concurrent)
export const defaultAILimiter = createConcurrencyLimiter(2);

/**
 * Run multiple async functions with limited concurrency.
 * Returns results in the same order as input functions.
 */
export async function runWithConcurrency<T>(
    fns: Array<() => Promise<T>>,
    maxConcurrent: number = 2
): Promise<Array<{ success: boolean; data?: T; error?: Error }>> {
    const limiter = createConcurrencyLimiter(maxConcurrent);

    const results = await Promise.allSettled(
        fns.map(fn => limiter.limit(fn))
    );

    return results.map(result => {
        if (result.status === 'fulfilled') {
            return { success: true, data: result.value };
        }
        return { success: false, error: result.reason };
    });
}
