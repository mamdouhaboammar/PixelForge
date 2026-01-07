/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge - useEventBus Hook
 * 
 * React hook for emitting and subscribing to events.
 * UI components should ONLY use emit, never call services directly.
 */

import React, { useCallback, useEffect, useRef } from 'react';
import { eventBus } from '../core/EventBus';
import type { AppEvent, EventCallback } from '../core/EventTypes';

// ============================================
// Hook Return Type
// ============================================
export interface UseEventBusReturn {
    /**
     * Emit a UI event
     */
    emit: <TPayload = unknown>(
        type: string,
        payload: TPayload,
        meta?: Record<string, unknown>
    ) => void;

    /**
     * Subscribe to a specific event type
     */
    on: <T = unknown>(
        type: string,
        handler: EventCallback<T>
    ) => void;

    /**
     * Subscribe to all events (wildcard)
     */
    onAll: (handler: EventCallback) => void;
}

// ============================================
// Hook Implementation
// ============================================
export function useEventBus(): UseEventBusReturn {
    const unsubscribesRef = useRef<(() => void)[]>([]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            unsubscribesRef.current.forEach(unsub => unsub());
            unsubscribesRef.current = [];
        };
    }, []);

    const emit = useCallback(<TPayload = unknown>(
        type: string,
        payload: TPayload,
        meta?: Record<string, unknown>
    ) => {
        eventBus.emit({
            type,
            source: 'ui',
            payload,
            meta,
        });
    }, []);

    const on = useCallback(<T = unknown>(
        type: string,
        handler: EventCallback<T>
    ) => {
        const unsub = eventBus.on(type, handler as EventCallback);
        unsubscribesRef.current.push(unsub);
    }, []);

    const onAll = useCallback((handler: EventCallback) => {
        const unsub = eventBus.on('*', handler);
        unsubscribesRef.current.push(unsub);
    }, []);

    return { emit, on, onAll };
}

// ============================================
// Typed Emit Helpers
// ============================================

/**
 * Create a typed emit function for a specific event type prefix
 */
export function usePrefixedEmit(prefix: string) {
    const { emit } = useEventBus();

    return useCallback(<TPayload = unknown>(
        suffix: string,
        payload: TPayload,
        meta?: Record<string, unknown>
    ) => {
        emit(`${prefix}:${suffix}`, payload, meta);
    }, [emit, prefix]);
}

/**
 * Hook for Director events
 */
export function useDirectorEmit() {
    return usePrefixedEmit('DIRECTOR');
}

/**
 * Hook for Stage events
 */
export function useStageEmit() {
    return usePrefixedEmit('STAGE');
}

// ============================================
// Subscribe Hooks
// ============================================

/**
 * Subscribe to events and auto-cleanup
 */
export function useEventSubscription<T = unknown>(
    type: string,
    handler: EventCallback<T>,
    deps: React.DependencyList = []
) {
    // Keep track of the latest handler to avoid re-subscribing
    const handlerRef = useRef(handler);

    useEffect(() => {
        handlerRef.current = handler;
    });

    useEffect(() => {
        const listener = (event: AppEvent) => {
            if (handlerRef.current) {
                handlerRef.current(event as any);
            }
        };
        const unsub = eventBus.on(type, listener);
        return () => { unsub(); };
        // Only re-subscribe if the event type changes
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type]);
}

/**
 * Subscribe to all events (wildcard)
 */
export function useAllEventsSubscription(
    handler: EventCallback,
    deps: React.DependencyList = []
) {
    const handlerRef = useRef(handler);

    useEffect(() => {
        handlerRef.current = handler;
    });

    useEffect(() => {
        const listener = (event: AppEvent) => {
            if (handlerRef.current) {
                handlerRef.current(event);
            }
        };
        const unsub = eventBus.on('*', listener);
        return () => { unsub(); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
}

export default useEventBus;