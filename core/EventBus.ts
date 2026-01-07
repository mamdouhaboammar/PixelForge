/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { AppEvent, EventCallback } from './EventTypes';
import { EventStore } from './EventStore';

// Polyfill for requestIdleCallback for broader compatibility
const runIdle = (typeof window !== 'undefined' && window.requestIdleCallback)
  ? window.requestIdleCallback
  : (cb: Function) => setTimeout(cb, 50);

/**
 * Central Event Bus for cross-module communication.
 * Supports typed events, wildcard subscriptions, and priority-based scheduling.
 * 
 * @example
 * ```typescript
 * // Subscribe to specific event
 * const unsubscribe = eventBus.on('AI:COMPLETED', (e) => console.log(e.payload));
 * 
 * // Subscribe to all events
 * eventBus.on('*', (e) => analytics.track(e));
 * 
 * // Emit an event
 * eventBus.emit({ type: 'AI:STARTED', source: 'upscaler', payload: { id: '123' } });
 * ```
 */
class EventBus {
  private listeners = new Map<string, Set<EventCallback>>();
  private wildcardListeners = new Set<EventCallback>();

  /**
   * Subscribe to an event type.
   * @param type - Event type to subscribe to, or '*' for all events
   * @param callback - Function to call when event is emitted
   * @returns Unsubscribe function
   */
  on(type: string, callback: EventCallback) {
    if (type === '*') {
      this.wildcardListeners.add(callback);
      return () => this.wildcardListeners.delete(callback);
    }
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type)!.add(callback);
    return () => this.listeners.get(type)?.delete(callback);
  }

  /**
   * Unsubscribe from an event type.
   * @param type - Event type to unsubscribe from
   * @param callback - The original callback function
   */
  off(type: string, callback: EventCallback) {
    if (type === '*') {
      this.wildcardListeners.delete(callback);
    } else {
      this.listeners.get(type)?.delete(callback);
    }
  }

  /**
   * Emit an event to all subscribers.
   * @param event - Event object with type, source, and optional payload
   */
  emit<T = any>(event: Omit<AppEvent<T>, 'timestamp' | 'id'> & { id?: string, timestamp?: number }) {
    const fullEvent: AppEvent<T> = {
      ...event,
      id: event.id || crypto.randomUUID(),
      timestamp: event.timestamp || Date.now(),
    };

    const priority = fullEvent.meta?.priority || 'normal';

    // 1. Persist asynchronously (Always Low Priority)
    // We defer DB writes to idle time to never block the main thread logic.
    runIdle(() => {
      EventStore.save(fullEvent).catch(e => console.warn("Event logging failed", e));
    });

    // 2. Define the execution logic
    const executeListeners = () => {
      // Notify specific listeners
      const specificListeners = this.listeners.get(fullEvent.type);
      if (specificListeners) {
        specificListeners.forEach(cb => this.safeCall(cb, fullEvent));
      }

      // Notify wildcard listeners
      this.wildcardListeners.forEach(cb => this.safeCall(cb, fullEvent));
    };

    // 3. Priority-Based Scheduling
    // 2025 Best Practice: Don't clog the Microtask queue unless absolutely necessary.
    switch (priority) {
      case 'high':
        // Critical updates (React State Sync, Errors) -> Block render to ensure consistency
        queueMicrotask(executeListeners);
        break;

      case 'low':
        // Analytics, Logging, Pre-fetching -> Run when CPU is idle
        runIdle(executeListeners);
        break;

      case 'normal':
      default:
        // Standard API responses -> MacroTask (Next Event Loop Tick)
        // This yields to the browser renderer first, preventing UI freeze.
        setTimeout(executeListeners, 0);
        break;
    }
  }

  // Error Boundary for individual listeners to prevent cascading failures
  private safeCall(cb: EventCallback, event: AppEvent) {
    try {
      cb(event);
    } catch (e) {
      console.error(`[EventBus] Error in listener for ${event.type}:`, e);
    }
  }
}

export const eventBus = new EventBus();