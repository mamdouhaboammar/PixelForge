/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Interaction Layer - Commit Handler
 * 
 * Handles the final commit of an interaction to the global store
 * and EventBus. This is the ONLY place where interaction results
 * are persisted - ensuring one commit per interaction.
 */

import type { InteractionCommitPayload, Transform2D } from './interaction.types';
import { useCanvasStore } from '../canvas/CanvasStore';
import { stageEventBus, StageEventType } from '../core/StageEvents';
import { logger } from '../../../utils/logger';

// ============================================
// Event Type Extension
// ============================================

/**
 * New event type for committed object transforms
 * This should be added to StageEvents.ts
 */
export const OBJECT_TRANSFORM_COMMITTED = 'OBJECT:TRANSFORM_COMMITTED';

// ============================================
// Commit API
// ============================================

/**
 * Commit an interaction to the global store and EventBus
 * This is the final step of an interaction - called only once per interaction
 * 
 * @param payload - The interaction commit payload
 */
export function commitInteraction(payload: InteractionCommitPayload): void {
    const { objectId, finalTransform, interactionType, duration, snapUsed } = payload;

    logger.stage.info(
        `[Interaction] Committing ${interactionType} for object ${objectId} (${Math.round(duration)}ms)`
    );

    // 1. Update the Zustand store
    updateStore(objectId, finalTransform);

    // 2. Emit event to the EventBus
    emitCommitEvent(payload);

    // 3. Log metrics in dev mode
    if (import.meta.env?.DEV) {
        logCommitMetrics(payload);
    }
}

/**
 * Update the canvas store with the final transform
 */
function updateStore(objectId: string, transform: Transform2D): void {
    const store = useCanvasStore.getState();

    // Use the existing setTransform action
    store.setTransform(objectId, {
        position: transform.position,
        scale: transform.scale,
        rotation: transform.rotation,
    });
}

/**
 * Emit the transform committed event to the EventBus
 */
function emitCommitEvent(payload: InteractionCommitPayload): void {
    try {
        // Use the Stage-specific event bus for now
        // Later this can be integrated with DESIGN_TRANSFORMED event
        stageEventBus.publish(
            StageEventType.DESIGN_TRANSFORMED,
            {
                sceneId: payload.objectId, // Using objectId as sceneId for now
                // Extended payload can be added via meta
            },
            {
                source: 'interaction-layer',
                priority: 'normal',
            }
        );
    } catch (e) {
        console.error('[InteractionCommit] Failed to emit event:', e);
    }
}

/**
 * Log commit metrics in development mode
 */
function logCommitMetrics(payload: InteractionCommitPayload): void {
    const { interactionType, duration, snapUsed, initialTransform, finalTransform } = payload;

    const deltaX = finalTransform.position.x - initialTransform.position.x;
    const deltaY = finalTransform.position.y - initialTransform.position.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    console.debug('[Interaction Metrics]', {
        type: interactionType,
        duration: `${Math.round(duration)}ms`,
        distance: `${Math.round(distance)}px`,
        snapUsed,
        finalPosition: `(${Math.round(finalTransform.position.x)}, ${Math.round(finalTransform.position.y)})`,
    });
}

// ============================================
// Batch Commit (for multi-select)
// ============================================

/**
 * Commit multiple interactions at once (for multi-select operations)
 * 
 * @param payloads - Array of commit payloads
 */
export function commitBatchInteraction(payloads: InteractionCommitPayload[]): void {
    if (payloads.length === 0) return;

    logger.stage.info(
        `[Interaction] Batch committing ${payloads.length} objects`
    );

    // Update store for each object
    const store = useCanvasStore.getState();
    payloads.forEach(({ objectId, finalTransform }) => {
        store.setTransform(objectId, {
            position: finalTransform.position,
            scale: finalTransform.scale,
            rotation: finalTransform.rotation,
        });
    });

    // Emit a single batch event
    // For now, emit individual events - can be optimized later
    payloads.forEach(emitCommitEvent);
}

// ============================================
// History Integration
// ============================================

/**
 * Create a history entry for an interaction
 * This ensures only ONE history entry per interaction, not per pixel
 * 
 * @param payload - The commit payload
 * @returns History entry data
 */
export function createHistoryEntry(payload: InteractionCommitPayload): {
    label: string;
    beforeState: Transform2D;
    afterState: Transform2D;
} {
    const typeLabels: Record<string, string> = {
        drag: 'Move Object',
        resize: 'Resize Object',
        rotate: 'Rotate Object',
        pan: 'Pan Canvas',
        zoom: 'Zoom Canvas',
        slider: 'Adjust Value',
    };

    return {
        label: typeLabels[payload.interactionType] || 'Transform Object',
        beforeState: payload.initialTransform,
        afterState: payload.finalTransform,
    };
}

// ============================================
// Commit Validation
// ============================================

/**
 * Check if a commit payload represents a meaningful change
 * Used to avoid creating history entries for no-op interactions
 * 
 * @param payload - The commit payload to validate
 * @returns Whether the interaction made a meaningful change
 */
export function hasSignificantChange(payload: InteractionCommitPayload): boolean {
    const { initialTransform, finalTransform } = payload;

    // Position threshold (in pixels)
    const positionThreshold = 1;
    const deltaX = Math.abs(finalTransform.position.x - initialTransform.position.x);
    const deltaY = Math.abs(finalTransform.position.y - initialTransform.position.y);

    if (deltaX > positionThreshold || deltaY > positionThreshold) {
        return true;
    }

    // Scale threshold
    const scaleThreshold = 0.01;
    if (Math.abs(finalTransform.scale - initialTransform.scale) > scaleThreshold) {
        return true;
    }

    // Rotation threshold (in degrees)
    const rotationThreshold = 0.5;
    if (Math.abs(finalTransform.rotation - initialTransform.rotation) > rotationThreshold) {
        return true;
    }

    return false;
}