/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Interaction Layer - React Hooks
 * 
 * React hooks that integrate the interaction layer with components.
 * These hooks handle pointer events, manage visual updates via refs,
 * and commit only on interaction end.
 */

import React, { useRef, useCallback, useEffect, useState } from 'react';
import type {
    UseDraggableOptions,
    UseDraggableResult,
    DragHandlers,
    InteractionHookState,
    Transform2D,
    Point2D,
    InteractionSession,
} from './interaction.types';
import {
    startSession,
    updateSessionTransform,
    updateSessionPointer,
    commitSession,
    cancelSession,
    getSession,
    hasActiveSession,
    subscribeToSession,
    calculatePositionDelta,
    applyPositionDelta,
} from './interaction.session';
import { scheduleUpdate, cancelAllUpdates } from './interaction.scheduler';
import { commitInteraction, hasSignificantChange } from './interaction.commit';
import { recordMoveEvent, startMetricsTracking, stopMetricsTracking, recordCommit } from './interaction.metrics';

// ============================================
// useDraggable Hook
// ============================================

/**
 * Options for useDraggable hook
 */
export interface ExtendedUseDraggableOptions extends UseDraggableOptions {
    /** Custom function to compose the CSS transform string */
    composeTransform?: (transform: Transform2D) => string;
}

/**
 * Hook for making an element draggable with high-performance transforms
 * 
 * @param objectId - The ID of the object being dragged
 * @param initialTransform - The initial transform of the object
 * @param options - Configuration options
 * @returns Handlers and state for the draggable element
 */
export function useDraggable(
    objectId: string,
    initialTransform: Transform2D,
    options: ExtendedUseDraggableOptions = {}
): UseDraggableResult {
    const { disabled = false, onDragStart, onDrag, onDragEnd, onDragCancel, composeTransform } = options;

    const elementRef = useRef<HTMLElement>(null);
    const transformRef = useRef<Transform2D>(initialTransform);
    const [isInteracting, setIsInteracting] = useState(false);

    // Keep transform ref in sync with prop
    useEffect(() => {
        if (!hasActiveSession()) {
            transformRef.current = initialTransform;
        }
    }, [initialTransform]);

    // Subscribe to session changes for UI state
    useEffect(() => {
        return subscribeToSession((session) => {
            const isOurSession = session?.objectId === objectId && session?.isActive;
            setIsInteracting(isOurSession ?? false);
        });
    }, [objectId]);

    // Apply transform directly to DOM element (bypasses React)
    const applyTransformToDOM = useCallback(() => {
        const element = elementRef.current;
        if (!element) return;

        const transform = transformRef.current;

        if (composeTransform) {
            element.style.transform = composeTransform(transform);
        } else {
            element.style.transform = `translate(${transform.position.x}px, ${transform.position.y}px) rotate(${transform.rotation}deg) scale(${transform.scale})`;
        }
    }, [composeTransform]);

    // Handle pointer down - start dragging
    const handlePointerDown = useCallback((e: React.PointerEvent) => {
        if (disabled) return;

        // Only handle primary button
        if (e.button !== 0) return;

        // Capture pointer for reliable tracking
        e.currentTarget.setPointerCapture(e.pointerId);
        e.preventDefault();
        e.stopPropagation();

        const pointer: Point2D = { x: e.clientX, y: e.clientY };

        // Start session
        const session = startSession({
            objectId,
            type: 'drag',
            initialTransform: { ...transformRef.current },
            initialPointer: pointer,
        });

        // Start metrics tracking in dev mode
        if (import.meta.env?.DEV) {
            startMetricsTracking();
        }

        onDragStart?.(session);
    }, [objectId, disabled, onDragStart]);

    // Handle pointer move - update transform
    const handlePointerMove = useCallback((e: React.PointerEvent) => {
        const session = getSession();
        if (!session?.isActive || session.objectId !== objectId) return;

        e.preventDefault();
        e.stopPropagation();

        // Record metrics
        if (import.meta.env?.DEV) {
            recordMoveEvent();
        }

        const currentPointer: Point2D = { x: e.clientX, y: e.clientY };
        updateSessionPointer(currentPointer);

        // Calculate new position based on pointer delta
        const delta = calculatePositionDelta(session.initialPointer, currentPointer);
        const newTransform = applyPositionDelta(session.initialTransform, delta.x, delta.y);

        // Update session transform
        updateSessionTransform(newTransform);

        // Update local ref for DOM application
        transformRef.current = newTransform;

        // Schedule visual update (batched via rAF)
        scheduleUpdate(() => {
            applyTransformToDOM();
            onDrag?.(session);
        });
    }, [objectId, applyTransformToDOM, onDrag]);

    // Handle pointer up - commit changes
    const handlePointerUp = useCallback((e: React.PointerEvent) => {
        const session = getSession();
        if (!session?.isActive || session.objectId !== objectId) return;

        e.preventDefault();
        e.stopPropagation();

        // Release pointer capture
        e.currentTarget.releasePointerCapture(e.pointerId);

        // Cancel any pending visual updates
        cancelAllUpdates();

        // Stop metrics tracking
        if (import.meta.env?.DEV) {
            stopMetricsTracking();
        }

        // Commit the session
        const payload = commitSession();

        if (payload && hasSignificantChange(payload)) {
            // Commit to global store
            commitInteraction(payload);

            if (import.meta.env?.DEV) {
                recordCommit();
            }

            onDragEnd?.(payload);
        }
    }, [objectId, onDragEnd]);

    // Handle pointer cancel - abort without committing
    const handlePointerCancel = useCallback((e: React.PointerEvent) => {
        const session = getSession();
        if (!session?.isActive || session.objectId !== objectId) return;

        e.preventDefault();

        // Release pointer capture
        e.currentTarget.releasePointerCapture(e.pointerId);

        // Cancel pending updates
        cancelAllUpdates();

        // Stop metrics tracking
        if (import.meta.env?.DEV) {
            stopMetricsTracking();
        }

        // Restore original transform
        transformRef.current = { ...session.initialTransform };
        applyTransformToDOM();

        // Cancel session
        cancelSession();
        onDragCancel?.();
    }, [objectId, applyTransformToDOM, onDragCancel]);

    // Handle Escape key to cancel drag
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && hasActiveSession()) {
                const session = getSession();
                if (session?.objectId === objectId) {
                    cancelAllUpdates();

                    // Restore original transform
                    transformRef.current = { ...session.initialTransform };
                    applyTransformToDOM();

                    cancelSession();
                    onDragCancel?.();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [objectId, applyTransformToDOM, onDragCancel]);

    const handlers: DragHandlers = {
        onPointerDown: handlePointerDown,
        onPointerMove: handlePointerMove,
        onPointerUp: handlePointerUp,
        onPointerCancel: handlePointerCancel,
    };

    const state: InteractionHookState = {
        isInteracting,
        interactionType: isInteracting ? 'drag' : null,
    };

    return {
        handlers,
        state,
        elementRef,
    };
}

// ============================================
// useSliderInteraction Hook
// ============================================

/**
 * Hook for slider-style interactions that commit only on release
 * 
 * @param initialValue - Initial slider value (0-100)
 * @param onCommit - Called when slider is released with final value
 * @returns Current value, handlers, and active state
 */
export function useSliderInteraction(
    initialValue: number,
    onCommit: (value: number) => void
): {
    currentValue: number;
    isActive: boolean;
    handleStart: (e: React.MouseEvent) => void;
    handleEnd: () => void;
} {
    const [isActive, setIsActive] = useState(false);
    const [currentValue, setCurrentValue] = useState(initialValue);
    const startValueRef = useRef(initialValue);

    // Sync with external value when not active
    useEffect(() => {
        if (!isActive) {
            setCurrentValue(initialValue);
        }
    }, [initialValue, isActive]);

    const handleStart = useCallback((e: React.MouseEvent) => {
        const element = e.currentTarget as HTMLElement;
        startValueRef.current = currentValue;
        setIsActive(true);

        const handleMove = (moveEvent: MouseEvent) => {
            const rect = element.getBoundingClientRect();
            const x = moveEvent.clientX - rect.left;
            const newValue = Math.max(0, Math.min(100, Math.round((x / rect.width) * 100)));
            setCurrentValue(newValue);
        };

        const handleUp = () => {
            setIsActive(false);
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('mouseup', handleUp);

            // Commit only at the end
            onCommit(currentValue);
        };

        window.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleUp);
    }, [currentValue, onCommit]);

    const handleEnd = useCallback(() => {
        if (isActive) {
            setIsActive(false);
            onCommit(currentValue);
        }
    }, [isActive, currentValue, onCommit]);

    return {
        currentValue,
        isActive,
        handleStart,
        handleEnd,
    };
}

// ============================================
// useInteractionState Hook
// ============================================

/**
 * Hook to observe the current interaction state
 * 
 * @returns Current session and whether any interaction is active
 */
export function useInteractionState(): {
    session: InteractionSession | null;
    isAnyInteractionActive: boolean;
} {
    const [session, setSession] = useState<InteractionSession | null>(null);

    useEffect(() => {
        return subscribeToSession(setSession);
    }, []);

    return {
        session,
        isAnyInteractionActive: session?.isActive ?? false,
    };
}