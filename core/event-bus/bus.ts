/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Event Bus - Enhanced Bus with Middleware
 * 
 * Production-grade event bus with:
 * - Typed events
 * - Middleware pipeline
 * - Channel-based subscriptions
 * - Priority scheduling
 * - Error isolation
 */

import type {
    AppEvent,
    EventCallback,
    Middleware,
    MiddlewareContext,
    EventChannel,
    EventPriority
} from './types';
import { generateEventId, generateCorrelationId } from './utils/ids';

// ============================================
// Idle callback polyfill
// ============================================
const runIdle = (typeof window !== 'undefined' && window.requestIdleCallback)
    ? window.requestIdleCallback
    : (cb: () => void) => setTimeout(cb, 50);

// ============================================
// Enhanced Event Bus
// ============================================
export class EnhancedEventBus {
    private typeListeners = new Map<string, Set<EventCallback>>();
    private channelListeners = new Map<EventChannel, Set<EventCallback>>();
    private wildcardListeners = new Set<EventCallback>();
    private middleware: Middleware[] = [];
    private disposed = false;

    // ========================================
    // Middleware
    // ========================================

    /**
     * Add middleware to the pipeline
     * Middleware executes in order of registration
     */
    use(mw: Middleware): this {
        this.middleware.push(mw);
        return this;
    }

    // ========================================
    // Subscriptions
    // ========================================

    /**
     * Subscribe to a specific event type
     */
    on<T extends AppEvent = AppEvent>(type: string, callback: EventCallback<T>): () => void {
        if (!this.typeListeners.has(type)) {
            this.typeListeners.set(type, new Set());
        }
        this.typeListeners.get(type)!.add(callback as EventCallback);

        return () => this.off(type, callback);
    }

    /**
     * Subscribe to all events on a channel
     */
    onChannel(channel: EventChannel, callback: EventCallback): () => void {
        if (!this.channelListeners.has(channel)) {
            this.channelListeners.set(channel, new Set());
        }
        this.channelListeners.get(channel)!.add(callback);

        return () => {
            this.channelListeners.get(channel)?.delete(callback);
        };
    }

    /**
     * Subscribe to ALL events (wildcard)
     */
    onAll(callback: EventCallback): () => void {
        this.wildcardListeners.add(callback);
        return () => this.wildcardListeners.delete(callback);
    }

    /**
     * Unsubscribe from a specific event type
     */
    off<T extends AppEvent = AppEvent>(type: string, callback: EventCallback<T>): void {
        this.typeListeners.get(type)?.delete(callback as EventCallback);
    }

    // ========================================
    // Emit
    // ========================================

    /**
     * Emit an event through the middleware pipeline
     */
    async emit<T extends AppEvent = AppEvent>(
        event: Omit<T, 'id' | 'ts'> & { id?: string; ts?: number }
    ): Promise<void> {
        if (this.disposed) {
            console.warn('[EventBus] Cannot emit on disposed bus');
            return;
        }

        // Complete the event envelope
        const fullEvent: AppEvent = {
            ...event,
            id: event.id || generateEventId(),
            ts: event.ts || Date.now(),
            correlationId: event.correlationId || generateCorrelationId(),
        } as AppEvent;

        // Create middleware context
        const ctx: MiddlewareContext = {
            correlationId: fullEvent.correlationId!,
            startTime: performance.now(),
            stopped: false,
            data: {},
        };

        // Execute middleware pipeline
        await this.executeMiddleware(fullEvent, ctx);

        // If middleware stopped propagation, don't notify listeners
        if (ctx.stopped) {
            return;
        }

        // Schedule listener notification based on priority
        this.scheduleNotification(fullEvent);
    }

    /**
     * Execute middleware pipeline
     */
    private async executeMiddleware(event: AppEvent, ctx: MiddlewareContext): Promise<void> {
        let index = 0;

        const next = async (): Promise<void> => {
            if (ctx.stopped || index >= this.middleware.length) {
                return;
            }

            const mw = this.middleware[index++];
            try {
                await mw(event, next, ctx);
            } catch (error) {
                console.error(`[EventBus] Middleware error:`, error);
                // Don't stop propagation on middleware error by default
            }
        };

        await next();
    }

    /**
     * Schedule notification based on priority
     */
    private scheduleNotification(event: AppEvent): void {
        const priority: EventPriority = event.meta?.priority || 'normal';
        const notify = () => this.notifyListeners(event);

        switch (priority) {
            case 'high':
                // Critical: Execute immediately via microtask
                queueMicrotask(notify);
                break;
            case 'low':
                // Non-critical: Execute when idle
                runIdle(notify);
                break;
            case 'normal':
            default:
                // Standard: Next macrotask (yields to renderer)
                setTimeout(notify, 0);
                break;
        }
    }

    /**
     * Notify all relevant listeners
     */
    private notifyListeners(event: AppEvent): void {
        // 1. Type-specific listeners
        const typeListeners = this.typeListeners.get(event.type);
        if (typeListeners) {
            typeListeners.forEach(cb => this.safeCall(cb, event));
        }

        // 2. Channel listeners
        const channelListeners = this.channelListeners.get(event.channel);
        if (channelListeners) {
            channelListeners.forEach(cb => this.safeCall(cb, event));
        }

        // 3. Wildcard listeners
        this.wildcardListeners.forEach(cb => this.safeCall(cb, event));
    }

    /**
     * Safely call a callback with error isolation
     */
    private safeCall(cb: EventCallback, event: AppEvent): void {
        try {
            const result = cb(event);
            // Handle async callbacks
            if (result instanceof Promise) {
                result.catch(e => {
                    console.error(`[EventBus] Async error in listener for ${event.type}:`, e);
                });
            }
        } catch (e) {
            console.error(`[EventBus] Error in listener for ${event.type}:`, e);
        }
    }

    // ========================================
    // Lifecycle
    // ========================================

    /**
     * Dispose the event bus (cleanup)
     */
    dispose(): void {
        this.disposed = true;
        this.typeListeners.clear();
        this.channelListeners.clear();
        this.wildcardListeners.clear();
        this.middleware = [];
    }

    /**
     * Get listener count for debugging
     */
    getStats(): { types: number; channels: number; wildcards: number; middleware: number } {
        return {
            types: this.typeListeners.size,
            channels: this.channelListeners.size,
            wildcards: this.wildcardListeners.size,
            middleware: this.middleware.length,
        };
    }
}

// ============================================
// Default Instance
// ============================================
export const eventBus = new EnhancedEventBus();
