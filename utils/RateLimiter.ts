/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Rate Limiter using Token Bucket Algorithm
 * Prevents overwhelming the Gemini API with too many concurrent requests
 * 
 * 2024/2025 Best Practice: Token Bucket allows for burst handling while
 * maintaining a sustainable average rate.
 */

export interface RateLimiterConfig {
    tokensPerSecond: number;  // Refill rate
    bucketSize: number;       // Maximum burst capacity
    maxQueueSize?: number;    // Maximum pending requests before rejection
}

interface QueuedRequest<T> {
    execute: () => Promise<T>;
    resolve: (value: T) => void;
    reject: (error: Error) => void;
    timestamp: number;
}

class TokenBucketRateLimiter {
    private tokens: number;
    private lastRefill: number;
    private readonly tokensPerSecond: number;
    private readonly bucketSize: number;
    private readonly maxQueueSize: number;
    private queue: QueuedRequest<any>[] = [];
    private isProcessing = false;

    constructor(config: RateLimiterConfig) {
        this.tokensPerSecond = config.tokensPerSecond;
        this.bucketSize = config.bucketSize;
        this.maxQueueSize = config.maxQueueSize ?? 100;
        this.tokens = this.bucketSize; // Start with full bucket
        this.lastRefill = Date.now();
    }

    /**
     * Refill tokens based on elapsed time
     */
    private refill(): void {
        const now = Date.now();
        const elapsed = (now - this.lastRefill) / 1000; // seconds
        const tokensToAdd = elapsed * this.tokensPerSecond;

        this.tokens = Math.min(this.bucketSize, this.tokens + tokensToAdd);
        this.lastRefill = now;
    }

    /**
     * Try to consume a token
     */
    private tryConsume(): boolean {
        this.refill();

        if (this.tokens >= 1) {
            this.tokens -= 1;
            return true;
        }

        return false;
    }

    /**
     * Process queued requests
     */
    private async processQueue(): Promise<void> {
        if (this.isProcessing) return;
        this.isProcessing = true;

        while (this.queue.length > 0) {
            if (this.tryConsume()) {
                const request = this.queue.shift()!;

                // Execute without awaiting to allow parallel execution
                request.execute()
                    .then(request.resolve)
                    .catch(request.reject);
            } else {
                // Wait for token refill
                const waitTime = (1 / this.tokensPerSecond) * 1000;
                await new Promise(resolve => setTimeout(resolve, waitTime));
            }
        }

        this.isProcessing = false;
    }

    /**
     * Execute a function with rate limiting
     */
    async execute<T>(fn: () => Promise<T>): Promise<T> {
        // Check queue overflow
        if (this.queue.length >= this.maxQueueSize) {
            throw new Error(`Rate limiter queue overflow (max ${this.maxQueueSize}). Please try again later.`);
        }

        // If token available, execute immediately
        if (this.tryConsume()) {
            return fn();
        }

        // Otherwise, queue the request
        return new Promise<T>((resolve, reject) => {
            this.queue.push({
                execute: fn,
                resolve,
                reject,
                timestamp: Date.now()
            });

            this.processQueue();
        });
    }

    /**
     * Get current rate limiter stats
     */
    getStats(): { tokens: number; queueLength: number; bucketSize: number } {
        this.refill();
        return {
            tokens: Math.floor(this.tokens),
            queueLength: this.queue.length,
            bucketSize: this.bucketSize
        };
    }

    /**
     * Clear the queue (for cleanup)
     */
    clearQueue(): void {
        this.queue.forEach(req => {
            req.reject(new Error('Rate limiter queue cleared'));
        });
        this.queue = [];
    }
}

// Default configuration for Gemini API
// 10 requests/second with burst up to 15
export const geminiRateLimiter = new TokenBucketRateLimiter({
    tokensPerSecond: 10,
    bucketSize: 15,
    maxQueueSize: 50
});

export { TokenBucketRateLimiter };
