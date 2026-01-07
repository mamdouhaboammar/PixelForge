/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Store Selectors
 * Optimized selector hooks for minimal re-renders
 * 
 * ⚠️ IMPORTANT: All selectors returning arrays or objects MUST use useShallow()
 * to prevent infinite re-render loops. See: https://docs.pmnd.rs/zustand/guides/prevent-rerenders-with-use-shallow
 */

import { useShallow } from 'zustand/react/shallow';
import { useStageStore } from './stage.store';
import {
    StageScene,
    StageAsset,
    StageOutput,
    StageProject,
    SceneStatus,
    /* Fix: Added missing import of StageRenderJob */
    StageRenderJob
} from '../core/types';
import {
    canComposeScene,
    getComposeDisabledReason,
    getNextAction,
    canExportProject,
    getExportDisabledReason,
    canUndo as checkCanUndo,
    canRedo as checkCanRedo
} from '../core/validators';

// Stable default values to prevent new object creation
const EMPTY_ARRAY: never[] = [];
const EMPTY_HISTORY_STACK = { past: [] as never[], future: [] as never[] };

// Stable default values for computed selectors to prevent infinite re-renders
// See: https://docs.pmnd.rs/zustand/guides/prevent-rerenders-with-use-shallow
const NEXT_ACTION_CREATE_SCENE = { message: 'Create a scene', action: 'none' as const };
const NEXT_ACTION_UPLOAD = { message: 'Upload your design to start', action: 'upload' as const };
const NEXT_ACTION_OBJECT = { message: 'Choose a target object from the catalog', action: 'object' as const };
const NEXT_ACTION_TUNE = { message: 'Tune environment & lighting, then compose', action: 'tune' as const };
const NEXT_ACTION_COMPOSE = { message: 'Ready to compose! Click Compose Scene', action: 'compose' as const };
const NEXT_ACTION_EMPTY = { message: '', action: 'none' as const };

// ============================================
// Project Selectors
// ============================================
export const useProject = () => useStageStore((state) => state.project);
export const useProjectTitle = () => useStageStore((state) => state.project?.title);
export const useProjectSettings = () => useStageStore((state) => state.project?.settings);

// ============================================
// Scene Selectors
// ============================================
export const useScenes = () => useStageStore(useShallow((state) => Object.values(state.scenes)));
export const useScenesMap = () => useStageStore((state) => state.scenes);
export const useSceneCount = () => useStageStore((state) => Object.keys(state.scenes).length);

export const useActiveSceneId = () => useStageStore((state) => state.activeSceneId);

export const useActiveScene = (): StageScene | null => useStageStore((state) => {
    if (!state.activeSceneId) return null;
    return state.scenes[state.activeSceneId] || null;
});

export const useScene = (sceneId: string): StageScene | null => useStageStore(
    (state) => state.scenes[sceneId] || null
);

export const useSceneStatus = (sceneId: string): SceneStatus | null => useStageStore(
    (state) => state.scenes[sceneId]?.status || null
);

export const useActiveSceneSpec = () => useStageStore((state) => {
    if (!state.activeSceneId) return null;
    return state.scenes[state.activeSceneId]?.sceneSpec || null;
});

export const useActiveTargetObject = () => useStageStore((state) => {
    if (!state.activeSceneId) return null;
    return state.scenes[state.activeSceneId]?.targetObject || null;
});

// ============================================
// Asset Selectors
// ============================================
export const useAssets = () => useStageStore(useShallow((state) => Object.values(state.assets)));
export const useAssetsMap = () => useStageStore((state) => state.assets);

export const useAsset = (assetId: string | null): StageAsset | null => useStageStore(
    (state) => assetId ? state.assets[assetId] || null : null
);

export const useActiveDesignAsset = (): StageAsset | null => useStageStore((state) => {
    if (!state.activeSceneId) return null;
    const scene = state.scenes[state.activeSceneId];
    if (!scene?.designAssetId) return null;
    return state.assets[scene.designAssetId] || null;
});

export const useSceneAssets = (sceneId: string): StageAsset[] => useStageStore(
    /* Fix: Cast Object.values to typed array to fix unknown property access */
    useShallow((state) => (Object.values(state.assets) as StageAsset[]).filter(a => a.sceneId === sceneId))
);

// ============================================
// Output Selectors
// ============================================
export const useOutputs = () => useStageStore(useShallow((state) => Object.values(state.outputs)));
export const useOutputsMap = () => useStageStore((state) => state.outputs);

export const useOutput = (outputId: string | null): StageOutput | null => useStageStore(
    (state) => outputId ? state.outputs[outputId] || null : null
);

export const useSceneOutputs = (sceneId: string): StageOutput[] => useStageStore(
    /* Fix: Cast Object.values to typed array to fix unknown property access */
    useShallow((state) => (Object.values(state.outputs) as StageOutput[])
        .filter(o => o.sceneId === sceneId)
        .sort((a, b) => b.createdAt - a.createdAt))
);

export const useActiveSceneOutputs = (): StageOutput[] => useStageStore(
    useShallow((state) => {
        if (!state.activeSceneId) return EMPTY_ARRAY as StageOutput[];
        /* Fix: Cast Object.values to typed array to fix unknown property access */
        return (Object.values(state.outputs) as StageOutput[])
            .filter(o => o.sceneId === state.activeSceneId)
            .sort((a, b) => b.createdAt - a.createdAt);
    })
);

export const usePinnedOutput = (sceneId: string): StageOutput | null => useStageStore((state) => {
    const scene = state.scenes[sceneId];
    if (!scene?.outputs.pinnedOutputId) return null;
    return state.outputs[scene.outputs.pinnedOutputId] || null;
});

export const useLatestOutput = (sceneId: string): StageOutput | null => useStageStore((state) => {
    const scene = state.scenes[sceneId];
    if (!scene?.outputs.lastOutputId) return null;
    return state.outputs[scene.outputs.lastOutputId] || null;
});

// ============================================
// Job Selectors
// ============================================
export const useJobs = () => useStageStore(useShallow((state) => Object.values(state.jobs)));
export const useActiveJob = () => useStageStore(
    useShallow((state) => {
        /* Fix: Cast Object.values to typed array to fix unknown property access */
        const runningJobs = (Object.values(state.jobs) as StageRenderJob[]).filter(j => j.status === 'RUNNING');
        return runningJobs[0] || null;
    })
);

// ============================================
// UI Selectors
// ============================================
export const useUIState = () => useStageStore((state) => state.ui);
export const useIsRendering = () => useStageStore((state) => state.ui.isRendering);
export const useRenderProgress = () => useStageStore((state) => state.ui.renderProgress);
export const useHistoryDrawerOpen = () => useStageStore((state) => state.ui.historyDrawerOpen);
export const useCatalogModalOpen = () => useStageStore((state) => state.ui.catalogModalOpen);
export const useShortcutsModalOpen = () => useStageStore((state) => state.ui.shortcutsModalOpen);
export const useInspectorSections = () => useStageStore((state) => state.ui.inspectorSections);

// ============================================
// History Selectors
// ============================================
export const useHistoryStack = (sceneId: string) => useStageStore(
    useShallow((state) => state.historyStacks[sceneId] || EMPTY_HISTORY_STACK)
);

export const useActiveHistoryStack = () => useStageStore(
    useShallow((state) => {
        if (!state.activeSceneId) return EMPTY_HISTORY_STACK;
        return state.historyStacks[state.activeSceneId] || EMPTY_HISTORY_STACK;
    })
);

// ============================================
// Computed Selectors (Validators)
// ============================================

/**
 * Can the active scene be composed (rendered)?
 */
export const useCanCompose = (): boolean => useStageStore((state) => {
    if (!state.activeSceneId) return false;
    const scene = state.scenes[state.activeSceneId];
    const designAsset = scene?.designAssetId ? state.assets[scene.designAssetId] : null;
    return canComposeScene(scene, designAsset);
});

/**
 * Get the reason why compose is disabled
 */
export const useComposeDisabledReason = (): string | null => useStageStore((state) => {
    if (!state.activeSceneId) return 'No scene selected';
    const scene = state.scenes[state.activeSceneId];
    const designAsset = scene?.designAssetId ? state.assets[scene.designAssetId] : null;
    return getComposeDisabledReason(scene, designAsset);
});

/**
 * Get the next recommended action for the user.
 * Returns stable references to prevent infinite re-renders.
 */
export const useNextAction = () => useStageStore((state) => {
    if (!state.activeSceneId) return NEXT_ACTION_CREATE_SCENE;
    const scene = state.scenes[state.activeSceneId];
    if (!scene) return NEXT_ACTION_CREATE_SCENE;

    const designAsset = scene.designAssetId ? state.assets[scene.designAssetId] : null;

    if (!designAsset) return NEXT_ACTION_UPLOAD;
    if (!scene.targetObject) return NEXT_ACTION_OBJECT;
    if (scene.status === 'DRAFT') return NEXT_ACTION_TUNE;
    if (scene.status === 'READY') return NEXT_ACTION_COMPOSE;

    return NEXT_ACTION_EMPTY;
});

/**
 * Can the project be exported?
 */
export const useCanExport = (): boolean => useStageStore((state) => {
    return canExportProject(state.project, Object.values(state.scenes), state.outputs);
});

/**
 * Get the reason why export is disabled
 */
export const useExportDisabledReason = (): string | null => useStageStore((state) => {
    return getExportDisabledReason(state.project, Object.values(state.scenes), state.outputs);
});

/**
 * Can undo for active scene?
 */
export const useCanUndo = (): boolean => useStageStore((state) => {
    if (!state.activeSceneId) return false;
    return checkCanUndo(state.historyStacks[state.activeSceneId]);
});

/**
 * Can redo for active scene?
 */
export const useCanRedo = (): boolean => useStageStore((state) => {
    if (!state.activeSceneId) return false;
    return checkCanRedo(state.historyStacks[state.activeSceneId]);
});

// ============================================
// Loading Selectors
// ============================================
export const useIsLoading = () => useStageStore((state) => state.isLoading);
export const useError = () => useStageStore((state) => state.error);