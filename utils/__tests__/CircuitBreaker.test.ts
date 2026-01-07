/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * CircuitBreaker Unit Tests
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CircuitBreaker, CircuitOpenError } from '../CircuitBreaker';

// Mock the eventBus
vi.mock('../../core/EventBus', () => ({
    eventBus: {
        emit: vi.fn(),
    },
}));

describe('CircuitBreaker', () => {
    let breaker: CircuitBreaker;

    beforeEach(() => {
        breaker = new CircuitBreaker({
            name: 'test-breaker',
            failureThreshold: 3,
            recoveryTimeout: 1000, // 1 second
            halfOpenMaxAttempts: 2,
        });
    });

    describe('Closed State', () => {
        it('should start in closed state', () => {
            expect(breaker.getState().state).toBe('closed');
        });

        it('should allow execution in closed state', async () => {
            const result = await breaker.execute(() => Promise.resolve('success'));
            expect(result).toBe('success');
        });

        it('should track failures', async () => {
            try {
                await breaker.execute(() => Promise.reject(new Error('fail')));
            } catch (e) {
                // Expected
            }

            expect(breaker.getState().failures).toBe(1);
        });

        it('should reduce failure count on success', async () => {
            // Fail once
            try {
                await breaker.execute(() => Promise.reject(new Error('fail')));
            } catch (e) { }

            expect(breaker.getState().failures).toBe(1);

            // Succeed
            await breaker.execute(() => Promise.resolve('success'));

            expect(breaker.getState().failures).toBe(0);
        });
    });

    describe('Open State', () => {
        beforeEach(async () => {
            // Trip the circuit by exceeding failure threshold
            for (let i = 0; i < 3; i++) {
                try {
                    await breaker.execute(() => Promise.reject(new Error('fail')));
                } catch (e) { }
            }
        });

        it('should open after reaching failure threshold', () => {
            expect(breaker.getState().state).toBe('open');
        });

        it('should reject requests immediately when open', async () => {
            await expect(
                breaker.execute(() => Promise.resolve('should not run'))
            ).rejects.toThrow(CircuitOpenError);
        });

        it('should report time until retry', () => {
            const timeUntilRetry = breaker.getTimeUntilRetry();
            expect(timeUntilRetry).toBeGreaterThan(0);
            expect(timeUntilRetry).toBeLessThanOrEqual(1000);
        });
    });

    describe('Half-Open State', () => {
        it('should transition to half-open after recovery timeout', async () => {
            // Trip the circuit
            for (let i = 0; i < 3; i++) {
                try {
                    await breaker.execute(() => Promise.reject(new Error('fail')));
                } catch (e) { }
            }

            expect(breaker.getState().state).toBe('open');

            // Use fake timers
            vi.useFakeTimers();
            vi.advanceTimersByTime(1100);

            // Check transition
            breaker.isOpen();
            expect(breaker.getState().state).toBe('half-open');

            vi.useRealTimers();
        });

        it('should close on successful recovery', async () => {
            // Create a fresh breaker with short timeout for this test
            const recoveryBreaker = new CircuitBreaker({
                name: 'recovery-test',
                failureThreshold: 3,
                recoveryTimeout: 50, // Very short for test
                halfOpenMaxAttempts: 2,
            });

            // Trip the circuit
            for (let i = 0; i < 3; i++) {
                try {
                    await recoveryBreaker.execute(() => Promise.reject(new Error('fail')));
                } catch (e) { }
            }

            expect(recoveryBreaker.getState().state).toBe('open');

            // Wait for recovery timeout
            await new Promise(resolve => setTimeout(resolve, 60));

            // Should now be half-open
            recoveryBreaker.isOpen();
            expect(recoveryBreaker.getState().state).toBe('half-open');

            // Succeed in half-open
            await recoveryBreaker.execute(() => Promise.resolve('recovered'));

            expect(recoveryBreaker.getState().state).toBe('closed');
        });

        it('should re-open on failed recovery', async () => {
            // Create a fresh breaker with short timeout for this test
            const reOpenBreaker = new CircuitBreaker({
                name: 'reopen-test',
                failureThreshold: 3,
                recoveryTimeout: 50,
                halfOpenMaxAttempts: 2,
            });

            // Trip the circuit
            for (let i = 0; i < 3; i++) {
                try {
                    await reOpenBreaker.execute(() => Promise.reject(new Error('fail')));
                } catch (e) { }
            }

            // Wait for recovery timeout
            await new Promise(resolve => setTimeout(resolve, 60));

            // Should now be half-open
            reOpenBreaker.isOpen();

            // Fail in half-open (up to max attempts)
            for (let i = 0; i < 2; i++) {
                try {
                    await reOpenBreaker.execute(() => Promise.reject(new Error('still failing')));
                } catch (e) { }
            }

            expect(reOpenBreaker.getState().state).toBe('open');
        });
    });

    describe('Manual Reset', () => {
        it('should reset to closed state', async () => {
            // Trip the circuit
            for (let i = 0; i < 3; i++) {
                try {
                    await breaker.execute(() => Promise.reject(new Error('fail')));
                } catch (e) { }
            }

            expect(breaker.getState().state).toBe('open');

            breaker.reset();

            expect(breaker.getState().state).toBe('closed');
            expect(breaker.getState().failures).toBe(0);
        });
    });
});
