/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * RateLimiter Unit Tests
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TokenBucketRateLimiter } from '../RateLimiter';

describe('TokenBucketRateLimiter', () => {
    let limiter: TokenBucketRateLimiter;

    beforeEach(() => {
        vi.useFakeTimers();
        limiter = new TokenBucketRateLimiter({
            tokensPerSecond: 2,
            bucketSize: 3,
            maxQueueSize: 5,
        });
    });

    afterEach(() => {
        vi.useRealTimers();
        limiter.clearQueue();
    });

    it('should allow immediate execution when tokens are available', async () => {
        const result = await limiter.execute(() => Promise.resolve('success'));
        expect(result).toBe('success');
    });

    it('should execute burst requests up to bucket size', async () => {
        const results: string[] = [];

        // Execute 3 requests immediately (bucket size is 3)
        for (let i = 0; i < 3; i++) {
            const result = await limiter.execute(() => Promise.resolve(`request-${i}`));
            results.push(result);
        }

        expect(results).toEqual(['request-0', 'request-1', 'request-2']);
    });

    it('should queue requests when tokens are exhausted', async () => {
        // Exhaust all tokens
        for (let i = 0; i < 3; i++) {
            await limiter.execute(() => Promise.resolve('exhaust'));
        }

        // Next request should be queued
        const promise = limiter.execute(() => Promise.resolve('queued'));

        // Check queue stats
        const stats = limiter.getStats();
        expect(stats.tokens).toBe(0);

        // Advance time to allow token refill
        vi.advanceTimersByTime(500); // 0.5 second = 1 token at 2/sec

        // Resolve the promise
        const result = await promise;
        expect(result).toBe('queued');
    });

    it('should throw on queue overflow', async () => {
        // Create a limiter with small queue
        const smallLimiter = new TokenBucketRateLimiter({
            tokensPerSecond: 1,
            bucketSize: 1,
            maxQueueSize: 2,
        });

        // Exhaust token
        await smallLimiter.execute(() => Promise.resolve('exhaust'));

        // Fill queue
        smallLimiter.execute(() => new Promise(() => { })); // Never resolves
        smallLimiter.execute(() => new Promise(() => { }));

        // Third queued request should throw
        await expect(
            smallLimiter.execute(() => Promise.resolve('overflow'))
        ).rejects.toThrow('queue overflow');
    });

    it('should refill tokens over time', async () => {
        // Exhaust all tokens
        for (let i = 0; i < 3; i++) {
            await limiter.execute(() => Promise.resolve('exhaust'));
        }

        expect(limiter.getStats().tokens).toBe(0);

        // Advance time by 1 second (should add 2 tokens at 2/sec rate)
        vi.advanceTimersByTime(1000);

        const stats = limiter.getStats();
        expect(stats.tokens).toBe(2);
    });

    it('should not exceed bucket size when refilling', async () => {
        // Wait longer than needed to refill
        vi.advanceTimersByTime(10000);

        const stats = limiter.getStats();
        // Should cap at bucket size (3)
        expect(stats.tokens).toBeLessThanOrEqual(3);
    });
});
