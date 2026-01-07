/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Event Handlers
 * 
 * Handlers for Stage events.
 * These handlers emit new events but don't call services directly.
 */

import type { OrchestratorContext } from '../../../core/orchestrator';
import { StageEventType, type StageEvent } from '../core/StageEvents';
import { logger } from '../../../utils/logger';

// ============================================
// Render Handlers
// ============================================

export async function handleRenderRequested(
    event: StageEvent & { type: StageEventType.RENDER_REQUESTED },
    ctx: OrchestratorContext
): Promise<void> {
    const { sceneId } = event.payload;
    const jobId = crypto.randomUUID();
    const correlationId = (event as any).correlationId || (event as any).meta?.correlationId;

    logger.stage.info(` Render requested for scene: ${sceneId}`);

    // Emit started
    ctx.emit(
        StageEventType.RENDER_STARTED,
        'STAGE',
        { jobId, sceneId },
        correlationId
    );

    // In real implementation:
    // 1. Get scene state
    // 2. Call render engine via context service
    // 3. Emit progress updates
    // 4. Emit completed/failed
}

// ============================================
// Scene Handlers
// ============================================

export async function handleSceneCreated(
    event: StageEvent & { type: StageEventType.SCENE_CREATED },
    ctx: OrchestratorContext
): Promise<void> {
    const { sceneId, title, projectId } = event.payload;

    logger.stage.info(` Scene created: ${title} (${sceneId})`);

    // Save state for potential snapshot
    ctx.data.snapshotState = {
        sceneId,
        title,
        projectId,
        action: 'scene_created',
        timestamp: Date.now(),
    };
}

export async function handleSceneUpdated(
    event: StageEvent & { type: StageEventType.SCENE_UPDATED },
    ctx: OrchestratorContext
): Promise<void> {
    const { sceneId, changes, action } = event.payload;

    logger.stage.info(` Scene updated: ${sceneId}, changes: ${changes.join(', ')}`);

    // Handle undo/redo actions specially
    if (action === 'undo' || action === 'redo') {
        logger.stage.info(` History action: ${action}`);
    }
}

// ============================================
// Render Completion Handlers
// ============================================

export async function handleRenderCompleted(
    event: StageEvent & { type: StageEventType.RENDER_COMPLETED },
    ctx: OrchestratorContext
): Promise<void> {
    const { jobId, sceneId, outputId, duration } = event.payload;

    logger.stage.info(` Render completed: ${jobId} in ${duration}ms`);

    // Save snapshot (this event is a snapshot trigger)
    ctx.data.snapshotState = {
        sceneId,
        outputId,
        renderDuration: duration,
        completedAt: Date.now(),
    };
}

export async function handleRenderFailed(
    event: StageEvent & { type: StageEventType.RENDER_FAILED },
    ctx: OrchestratorContext
): Promise<void> {
    const { jobId, sceneId, error } = event.payload;

    console.error(`[Stage] Render failed: ${jobId} - ${error.code}: ${error.message}`);

    // Could trigger retry logic here via new event
}

// ============================================
// History Handlers
// ============================================

export async function handleHistoryUndo(
    event: StageEvent & { type: StageEventType.HISTORY_UNDO },
    ctx: OrchestratorContext
): Promise<void> {
    const { sceneId, label } = event.payload;
    logger.stage.info(` Undo: ${label} for scene ${sceneId}`);
}

export async function handleHistoryRedo(
    event: StageEvent & { type: StageEventType.HISTORY_REDO },
    ctx: OrchestratorContext
): Promise<void> {
    const { sceneId, label } = event.payload;
    logger.stage.info(` Redo: ${label} for scene ${sceneId}`);
}
