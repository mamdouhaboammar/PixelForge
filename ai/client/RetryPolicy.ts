/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

export interface RetryPolicyOptions {
    maxRetries?: number;
    baseDelayMs?: number;
    maxDelayMs?: number;
    jitter?: number;
    shouldRetry?: (error: Error) => boolean;
}

export class RetryPolicy {
    private maxRetries: number;
    private baseDelayMs: number;
    private maxDelayMs: number;
    private jitter: number;
    private shouldRetry?: (error: Error) => boolean;

    constructor(options: RetryPolicyOptions = {}) {
        this.maxRetries = options.maxRetries ?? 3;
        this.baseDelayMs = options.baseDelayMs ?? 1000;
        this.maxDelayMs = options.maxDelayMs ?? 30000;
        this.jitter = options.jitter ?? 0.3;
        this.shouldRetry = options.shouldRetry;
    }

    async run<T>(
        task: () => Promise<T>,
        opts: { onRetry?: (attempt: number, delay: number, error: Error) => void; signal?: AbortSignal } = {},
    ): Promise<{ result?: T; attempts: number }> {
        let attempt = 0;
        while (attempt <= this.maxRetries) {
            if (opts.signal?.aborted) throw new Error('Request aborted');
            try {
                const result = await task();
                return { result, attempts: attempt };
            } catch (error) {
                const err = error as Error;
                if (attempt === this.maxRetries || (this.shouldRetry && !this.shouldRetry(err))) {
                    throw err;
                }
                attempt += 1;
                const delay = this.computeDelay(attempt);
                opts.onRetry?.(attempt, delay, err);
                await this.sleep(delay, opts.signal);
            }
        }
        throw new Error('RetryPolicy exhausted');
    }

    private computeDelay(attempt: number): number {
        const exp = this.baseDelayMs * Math.pow(2, attempt);
        const capped = Math.min(exp, this.maxDelayMs);
        const jitter = capped * this.jitter * Math.random();
        return Math.floor(capped + jitter);
    }

    private sleep(ms: number, signal?: AbortSignal) {
        return new Promise<void>((resolve, reject) => {
            const timer = setTimeout(resolve, ms);
            if (signal) {
                signal.addEventListener(
                    'abort',
                    () => {
                        clearTimeout(timer);
                        reject(new Error('Request aborted'));
                    },
                    { once: true },
                );
            }
        });
    }
}