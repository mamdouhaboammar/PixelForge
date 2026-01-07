/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Feature Registration
 * 
 * Registers all Stage event handlers with the orchestrator.
 */

import { createFeatureRegistrar } from '../../../core/orchestrator';
import { StageEventType } from '../core/StageEvents';
import { logger } from '../../../utils/logger';
import {
    handleRenderRequested,
    handleSceneCreated,
    handleSceneUpdated,
    handleRenderCompleted,
    handleRenderFailed,
    handleHistoryUndo,
    handleHistoryRedo,
} from './stage.handlers';

const FEATURE_NAME = 'stage';

/**
 * Register the Stage feature
 */
export function registerStageFeature(): () => void {
    logger.stage.info(` Registering feature...`);

    // Create feature registrar
    const registrar = createFeatureRegistrar(FEATURE_NAME);

    // Register handlers
    registrar.on(StageEventType.RENDER_REQUESTED, handleRenderRequested);
    registrar.on(StageEventType.SCENE_CREATED, handleSceneCreated);
    registrar.on(StageEventType.SCENE_UPDATED, handleSceneUpdated);
    registrar.on(StageEventType.RENDER_COMPLETED, handleRenderCompleted);
    registrar.on(StageEventType.RENDER_FAILED, handleRenderFailed);
    registrar.on(StageEventType.HISTORY_UNDO, handleHistoryUndo);
    registrar.on(StageEventType.HISTORY_REDO, handleHistoryRedo);

    logger.stage.info(` Feature registered`);

    // Return unregister function
    return () => {
        registrar.unregister();
        logger.stage.info(` Feature unregistered`);
    };
}

// ============================================
// Re-export for convenience
// ============================================
export { StageEventType } from '../core/StageEvents';
export type { StageEvent } from '../core/StageEvents';
