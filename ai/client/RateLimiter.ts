/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

type BucketConfig = { maxRequests: number; windowMs: number };

class TokenBucket {
    private maxTokens: number;
    private windowMs: number;
    private tokens: number;
    private lastRefill: number;
    private queue: Array<() => void> = [];

    constructor(config: BucketConfig) {
        this.maxTokens = config.maxRequests;
        this.windowMs = config.windowMs;
        this.tokens = this.maxTokens;
        this.lastRefill = Date.now();
    }

    async acquire(): Promise<void> {
        this.refill();
        if (this.tokens > 0) {
            this.tokens -= 1;
            return;
        }

        return new Promise(resolve => {
            this.queue.push(resolve);
            const interval = setInterval(() => {
                this.refill();
                if (this.tokens > 0 && this.queue.length > 0) {
                    this.tokens -= 1;
                    const next = this.queue.shift();
                    if (next) {
                        clearInterval(interval);
                        next();
                    }
                }
            }, 75);
        });
    }

    private refill() {
        const now = Date.now();
        const elapsed = now - this.lastRefill;
        if (elapsed <= 0) return;
        const tokensToAdd = Math.floor((elapsed / this.windowMs) * this.maxTokens);
        if (tokensToAdd > 0) {
            this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
            this.lastRefill = now;
        }
    }
}

export interface RateLimiterOptions {
    global: BucketConfig;
    perTool?: BucketConfig;
}

export class RateLimiter {
    private global: TokenBucket;
    private perToolBuckets = new Map<string, TokenBucket>();
    private perToolConfig?: BucketConfig;

    constructor(options: RateLimiterOptions) {
        this.global = new TokenBucket(options.global);
        this.perToolConfig = options.perTool;
    }

    async acquire(toolId: string): Promise<void> {
        await this.global.acquire();
        if (this.perToolConfig) {
            let bucket = this.perToolBuckets.get(toolId);
            if (!bucket) {
                bucket = new TokenBucket(this.perToolConfig);
                this.perToolBuckets.set(toolId, bucket);
            }
            await bucket.acquire();
        }
    }
}
