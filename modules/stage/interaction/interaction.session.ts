/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Interaction Layer - Session Manager
 * 
 * Manages the lifecycle of interaction sessions using mutable refs.
 * No React state is used here - all updates are stored in plain objects
 * to avoid triggering re-renders during high-frequency interactions.
 */

import type {
    InteractionSession,
    SessionConfig,
    Transform2D,
    Point2D,
    InteractionCommitPayload,
} from './interaction.types';

// ============================================
// Session State (Module-level, not React state)
// ============================================

let currentSession: InteractionSession | null = null;
let sessionListeners: Set<(session: InteractionSession | null) => void> = new Set();

// ============================================
// Session API
// ============================================

/**
 * Start a new interaction session
 * 
 * @param config - Configuration for the new session
 * @returns The created session
 */
export function startSession(config: SessionConfig): InteractionSession {
    // End any existing session first
    if (currentSession?.isActive) {
        cancelSession();
    }

    const session: InteractionSession = {
        id: crypto.randomUUID(),
        type: config.type,
        objectId: config.objectId,
        startedAt: performance.now(),
        initialTransform: { ...config.initialTransform },
        currentTransform: { ...config.initialTransform },
        initialPointer: { ...config.initialPointer },
        currentPointer: { ...config.initialPointer },
        isActive: true,
        resizeHandle: config.resizeHandle,
        snapUsed: false,
        snapTargets: [],
    };

    currentSession = session;
    notifyListeners();

    return session;
}

/**
 * Update the current session with new transform values
 * This is the high-frequency call - runs on every pointermove
 * 
 * @param delta - Partial transform updates to apply
 */
export function updateSessionTransform(delta: Partial<Transform2D>): void {
    if (!currentSession?.isActive) return;

    // Apply delta to current transform
    if (delta.position) {
        currentSession.currentTransform.position = {
            x: delta.position.x,
            y: delta.position.y,
        };
    }

    if (delta.scale !== undefined) {
        currentSession.currentTransform.scale = delta.scale;
    }

    if (delta.rotation !== undefined) {
        currentSession.currentTransform.rotation = delta.rotation;
    }

    // Note: We intentionally do NOT notify listeners here
    // This is a high-frequency update - visual updates are handled by rAF scheduler
}

/**
 * Update the current pointer position
 * 
 * @param pointer - New pointer position
 */
export function updateSessionPointer(pointer: Point2D): void {
    if (!currentSession?.isActive) return;

    currentSession.currentPointer = { ...pointer };
}

/**
 * Mark that snapping was used in this session
 * 
 * @param targetId - Optional ID of the snap target
 */
export function markSnapUsed(targetId?: string): void {
    if (!currentSession?.isActive) return;

    currentSession.snapUsed = true;
    if (targetId && !currentSession.snapTargets?.includes(targetId)) {
        currentSession.snapTargets = [...(currentSession.snapTargets || []), targetId];
    }
}

/**
 * Get the current session
 * 
 * @returns The current session or null
 */
export function getSession(): InteractionSession | null {
    return currentSession;
}

/**
 * Check if there's an active session
 * 
 * @returns Whether a session is currently active
 */
export function hasActiveSession(): boolean {
    return currentSession?.isActive ?? false;
}

/**
 * Get the current transform from the active session
 * 
 * @returns Current transform or null if no session
 */
export function getCurrentTransform(): Transform2D | null {
    if (!currentSession?.isActive) return null;
    return { ...currentSession.currentTransform };
}

/**
 * Calculate the delta from initial to current transform
 * 
 * @returns Transform delta or null if no session
 */
export function getTransformDelta(): Partial<Transform2D> | null {
    if (!currentSession?.isActive) return null;

    return {
        position: {
            x: currentSession.currentTransform.position.x - currentSession.initialTransform.position.x,
            y: currentSession.currentTransform.position.y - currentSession.initialTransform.position.y,
        },
        scale: currentSession.currentTransform.scale - currentSession.initialTransform.scale,
        rotation: currentSession.currentTransform.rotation - currentSession.initialTransform.rotation,
    };
}

/**
 * Commit the current session and return the commit payload
 * This ends the session and prepares data for the global store
 * 
 * @returns Commit payload or null if no active session
 */
export function commitSession(): InteractionCommitPayload | null {
    if (!currentSession?.isActive) return null;

    const payload: InteractionCommitPayload = {
        objectId: currentSession.objectId,
        initialTransform: { ...currentSession.initialTransform },
        finalTransform: { ...currentSession.currentTransform },
        interactionType: currentSession.type,
        duration: performance.now() - currentSession.startedAt,
        snapUsed: currentSession.snapUsed,
        snapTargets: currentSession.snapTargets,
    };

    // End the session
    currentSession.isActive = false;
    currentSession = null;
    notifyListeners();

    return payload;
}

/**
 * Cancel the current session without committing
 * Use this when the interaction is aborted (e.g., Escape key)
 */
export function cancelSession(): void {
    if (!currentSession) return;

    currentSession.isActive = false;
    currentSession = null;
    notifyListeners();
}

// ============================================
// Session Listeners (for React integration)
// ============================================

/**
 * Subscribe to session state changes
 * Used by React hooks to know when a session starts/ends
 * 
 * @param listener - Callback to invoke on session change
 * @returns Unsubscribe function
 */
export function subscribeToSession(
    listener: (session: InteractionSession | null) => void
): () => void {
    sessionListeners.add(listener);
    return () => {
        sessionListeners.delete(listener);
    };
}

/**
 * Notify all listeners of session state change
 */
function notifyListeners(): void {
    sessionListeners.forEach((listener) => {
        try {
            listener(currentSession);
        } catch (e) {
            console.error('[InteractionSession] Error in listener:', e);
        }
    });
}

// ============================================
// Utility Functions
// ============================================

/**
 * Apply a position delta to a transform
 * 
 * @param transform - Base transform
 * @param deltaX - X position delta
 * @param deltaY - Y position delta
 * @returns New transform with applied delta
 */
export function applyPositionDelta(
    transform: Transform2D,
    deltaX: number,
    deltaY: number
): Transform2D {
    return {
        ...transform,
        position: {
            x: transform.position.x + deltaX,
            y: transform.position.y + deltaY,
        },
    };
}

/**
 * Calculate position delta between two points
 * 
 * @param from - Starting point
 * @param to - Ending point
 * @returns Position delta
 */
export function calculatePositionDelta(from: Point2D, to: Point2D): Point2D {
    return {
        x: to.x - from.x,
        y: to.y - from.y,
    };
}

/**
 * Reset the session manager state (for testing)
 */
export function resetSessionManager(): void {
    currentSession = null;
    sessionListeners.clear();
}
