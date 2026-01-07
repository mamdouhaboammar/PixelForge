/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Circuit Breaker Pattern Implementation
 * Prevents cascading failures by temporarily blocking requests to failing services
 * 
 * States:
 * - CLOSED: Normal operation, requests pass through
 * - OPEN: Service is down, requests fail fast
 * - HALF_OPEN: Testing if service recovered
 */

import { eventBus } from '../core/EventBus';

export interface CircuitBreakerConfig {
    /** Number of failures before opening circuit */
    failureThreshold: number;
    /** Time in ms before attempting recovery */
    recoveryTimeout: number;
    /** Number of test requests in half-open state */
    halfOpenMaxAttempts: number;
    /** Name for logging/metrics */
    name?: string;
}

export interface CircuitBreakerState {
    state: 'closed' | 'open' | 'half-open';
    failures: number;
    successes: number;
    lastFailure: number | null;
    lastStateChange: number;
}

export type CircuitState = 'closed' | 'open' | 'half-open';

const DEFAULT_CONFIG: CircuitBreakerConfig = {
    failureThreshold: 5,
    recoveryTimeout: 30000, // 30 seconds
    halfOpenMaxAttempts: 2,
    name: 'default'
};

export class CircuitBreaker {
    private state: CircuitState = 'closed';
    private failures = 0;
    private successes = 0;
    private lastFailure: number | null = null;
    private lastStateChange: number = Date.now();
    private halfOpenAttempts = 0;
    private config: CircuitBreakerConfig;

    constructor(config: Partial<CircuitBreakerConfig> = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        console.log(`[CircuitBreaker:${this.config.name}] Initialized with threshold=${this.config.failureThreshold}`);
    }

    /**
     * Execute a function through the circuit breaker
     */
    async execute<T>(fn: () => Promise<T>): Promise<T> {
        // Check if we should allow the request
        if (!this.canExecute()) {
            this.emitEvent('rejected');
            throw new CircuitOpenError(
                `Circuit breaker is OPEN for ${this.config.name}. Retry after ${this.getTimeUntilRetry()}ms`
            );
        }

        try {
            const result = await fn();
            this.onSuccess();
            return result;
        } catch (error) {
            this.onFailure(error);
            throw error;
        }
    }

    /**
     * Check if circuit allows execution
     */
    canExecute(): boolean {
        switch (this.state) {
            case 'closed':
                return true;

            case 'open':
                // Check if recovery timeout has passed
                if (this.shouldAttemptRecovery()) {
                    this.transitionTo('half-open');
                    return true;
                }
                return false;

            case 'half-open':
                // Allow limited attempts in half-open
                return this.halfOpenAttempts < this.config.halfOpenMaxAttempts;

            default:
                return true;
        }
    }

    /**
     * Check if circuit is currently open (blocking requests)
     */
    isOpen(): boolean {
        if (this.state === 'open' && this.shouldAttemptRecovery()) {
            this.transitionTo('half-open');
        }
        return this.state === 'open';
    }

    /**
     * Get current state
     */
    getState(): CircuitBreakerState {
        return {
            state: this.state,
            failures: this.failures,
            successes: this.successes,
            lastFailure: this.lastFailure,
            lastStateChange: this.lastStateChange
        };
    }

    /**
     * Get time until retry is allowed (when open)
     */
    getTimeUntilRetry(): number {
        if (this.state !== 'open' || !this.lastFailure) return 0;
        const elapsed = Date.now() - this.lastFailure;
        return Math.max(0, this.config.recoveryTimeout - elapsed);
    }

    /**
     * Force reset the circuit breaker
     */
    reset(): void {
        this.state = 'closed';
        this.failures = 0;
        this.successes = 0;
        this.halfOpenAttempts = 0;
        this.lastFailure = null;
        this.lastStateChange = Date.now();
        this.emitEvent('reset');
        console.log(`[CircuitBreaker:${this.config.name}] Manually reset`);
    }

    /**
     * Handle successful execution
     */
    private onSuccess(): void {
        this.successes++;

        if (this.state === 'half-open') {
            // Recovery successful - close the circuit
            this.transitionTo('closed');
            console.log(`[CircuitBreaker:${this.config.name}] Recovery successful, circuit CLOSED`);
        } else if (this.state === 'closed') {
            // Reduce failure count on success (gradual recovery)
            if (this.failures > 0) {
                this.failures = Math.max(0, this.failures - 1);
            }
        }

        this.emitEvent('success');
    }

    /**
     * Handle failed execution
     */
    private onFailure(error: any): void {
        this.failures++;
        this.lastFailure = Date.now();

        if (this.state === 'half-open') {
            // Recovery failed - back to open
            this.halfOpenAttempts++;
            if (this.halfOpenAttempts >= this.config.halfOpenMaxAttempts) {
                this.transitionTo('open');
                console.warn(`[CircuitBreaker:${this.config.name}] Recovery failed, circuit OPEN`);
            }
        } else if (this.state === 'closed') {
            // Check if we should trip the circuit
            if (this.failures >= this.config.failureThreshold) {
                this.transitionTo('open');
                console.warn(
                    `[CircuitBreaker:${this.config.name}] Failure threshold reached (${this.failures}/${this.config.failureThreshold}), circuit OPEN`
                );
            }
        }

        this.emitEvent('failure', error);
    }

    /**
     * Transition to a new state
     */
    private transitionTo(newState: CircuitState): void {
        const oldState = this.state;
        this.state = newState;
        this.lastStateChange = Date.now();

        if (newState === 'closed') {
            this.failures = 0;
            this.halfOpenAttempts = 0;
        } else if (newState === 'half-open') {
            this.halfOpenAttempts = 0;
        }

        this.emitEvent('stateChange', { from: oldState, to: newState });
    }

    /**
     * Check if we should attempt recovery
     */
    private shouldAttemptRecovery(): boolean {
        if (!this.lastFailure) return false;
        return Date.now() - this.lastFailure >= this.config.recoveryTimeout;
    }

    /**
     * Emit circuit breaker events
     */
    private emitEvent(action: string, details?: any): void {
        eventBus.emit({
            type: 'CIRCUIT_BREAKER_EVENT',
            source: `CircuitBreaker:${this.config.name}`,
            payload: {
                action,
                name: this.config.name,
                state: this.state,
                failures: this.failures,
                ...details
            },
            meta: { priority: action === 'stateChange' ? 'high' : 'low' }
        });
    }
}

/**
 * Custom error for circuit open state
 */
export class CircuitOpenError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'CircuitOpenError';
    }
}

// Pre-configured circuit breakers for different services
export const geminiCircuitBreaker = new CircuitBreaker({
    name: 'gemini-api',
    failureThreshold: 5,
    recoveryTimeout: 30000,
    halfOpenMaxAttempts: 2
});

export const visionCircuitBreaker = new CircuitBreaker({
    name: 'vision-api',
    failureThreshold: 3,
    recoveryTimeout: 20000,
    halfOpenMaxAttempts: 1
});
