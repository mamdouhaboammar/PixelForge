/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Validators
 * Type-safe validation functions for Stage entities
 */

import { StageScene, SceneStatus, StageAsset, StageProject, TargetObjectConfig } from './types';

// ============================================
// Scene Validators
// ============================================

/**
 * Check if a scene has all requirements to be composed (rendered)
 */
export function canComposeScene(scene: StageScene | null, designAsset: StageAsset | null): boolean {
    if (!scene) return false;
    if (!designAsset) return false;
    if (!scene.targetObject) return false;
    if (scene.status === 'RENDERING') return false;

    return true;
}

/**
 * Get the reason why a scene cannot be composed
 */
export function getComposeDisabledReason(
    scene: StageScene | null,
    designAsset: StageAsset | null
): string | null {
    if (!scene) return 'No scene selected';
    if (!designAsset) return 'Upload a design first';
    if (!scene.targetObject) return 'Choose a target object';
    if (scene.status === 'RENDERING') return 'Render in progress...';

    return null;
}

/**
 * Determine the next action the user should take
 */
export function getNextAction(
    scene: StageScene | null,
    designAsset: StageAsset | null
): { message: string; action: 'upload' | 'object' | 'tune' | 'compose' | 'none' } {
    if (!scene) {
        return { message: 'Create a new scene to start', action: 'none' };
    }

    if (!designAsset) {
        return { message: 'Upload your design to start', action: 'upload' };
    }

    if (!scene.targetObject) {
        return { message: 'Choose a target object from the catalog', action: 'object' };
    }

    if (scene.status === 'DRAFT') {
        return { message: 'Tune environment & lighting, then compose', action: 'tune' };
    }

    if (scene.status === 'READY') {
        return { message: 'Ready to compose! Click Compose Scene', action: 'compose' };
    }

    return { message: '', action: 'none' };
}

/**
 * Calculate scene status based on its state
 */
export function calculateSceneStatus(
    scene: StageScene,
    designAsset: StageAsset | null
): SceneStatus {
    if (scene.status === 'RENDERING') return 'RENDERING';
    if (scene.status === 'ERROR') return 'ERROR';
    if (scene.status === 'DONE') return 'DONE';

    // Check if ready to compose
    if (designAsset && scene.targetObject) {
        return 'READY';
    }

    return 'DRAFT';
}

/**
 * Validate scene has minimum required fields
 */
export function isValidScene(scene: Partial<StageScene>): scene is StageScene {
    return !!(
        scene.id &&
        scene.projectId &&
        scene.title &&
        scene.status &&
        scene.sceneSpec
    );
}

// ============================================
// Project Validators
// ============================================

/**
 * Check if a project can be exported
 */
export function canExportProject(
    project: StageProject | null,
    scenes: StageScene[],
    outputs: Record<string, any>
): boolean {
    if (!project) return false;
    if (scenes.length === 0) return false;

    // Check if any scene has outputs
    const hasOutputs = scenes.some(scene =>
        scene.outputs.lastOutputId && outputs[scene.outputs.lastOutputId]
    );

    return hasOutputs;
}

/**
 * Get reason why project cannot be exported
 */
export function getExportDisabledReason(
    project: StageProject | null,
    scenes: StageScene[],
    outputs: Record<string, any>
): string | null {
    if (!project) return 'No project loaded';
    if (scenes.length === 0) return 'Create at least one scene';

    const hasOutputs = scenes.some(scene =>
        scene.outputs.lastOutputId && outputs[scene.outputs.lastOutputId]
    );

    if (!hasOutputs) return 'Compose at least one scene first';

    return null;
}

/**
 * Validate project has minimum required fields
 */
export function isValidProject(project: Partial<StageProject>): project is StageProject {
    return !!(
        project.id &&
        project.title &&
        project.createdAt &&
        project.settings
    );
}

// ============================================
// Asset Validators
// ============================================

/**
 * Validate asset is an image
 */
export function isImageAsset(asset: StageAsset): boolean {
    return asset.mime.startsWith('image/');
}

/**
 * Validate asset file size (max 10MB)
 */
export function isAssetSizeValid(sizeBytes: number): boolean {
    const maxSize = 10 * 1024 * 1024; // 10MB
    return sizeBytes <= maxSize;
}

/**
 * Validate asset MIME type
 */
export function isValidAssetMime(mime: string): boolean {
    const validMimes = [
        'image/png',
        'image/jpeg',
        'image/webp',
        'image/svg+xml',
        'image/gif'
    ];
    return validMimes.includes(mime);
}

// ============================================
// Target Object Validators
// ============================================

/**
 * Validate target object configuration
 */
export function isValidTargetObject(target: TargetObjectConfig | null): boolean {
    if (!target) return false;

    if (target.type === 'PRESET') {
        return !!target.presetId;
    }

    if (target.type === 'CUSTOM') {
        return !!target.prompt && target.prompt.trim().length > 0;
    }

    return false;
}

// ============================================
// History Validators
// ============================================

/**
 * Check if undo is available for a scene
 */
export function canUndo(historyStack: { past: any[]; future: any[] } | undefined): boolean {
    return !!historyStack && historyStack.past.length > 0;
}

/**
 * Check if redo is available for a scene
 */
export function canRedo(historyStack: { past: any[]; future: any[] } | undefined): boolean {
    return !!historyStack && historyStack.future.length > 0;
}
