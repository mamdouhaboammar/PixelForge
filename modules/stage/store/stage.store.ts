/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Zustand Store
 * Reactive state management with persistence
 */

import { create } from 'zustand';
import { devtools, subscribeWithSelector, persist } from 'zustand/middleware';
import { createDexieStorage } from '../../../core/storage/DexieStorageAdapter';
import { produce, enablePatches, Patch, applyPatches, produceWithPatches } from 'immer';
import { syncCoordinator } from '../../../runtime/state-sync/sync.coordinator';
import { vault } from '../vault/StageVault';
import {
    StageProject,
    StageScene,
    StageAsset,
    StageOutput,
    StageRenderJob,
    StageUIState,
    StageStoreState,
    HistoryEntry,
    SceneSpec,
    TargetObjectConfig,
    SceneStatus
} from '../core/types';
import { DEFAULT_SCENE_SPEC, DEFAULT_UI_STATE, DEFAULT_PROJECT_SETTINGS, LIMITS } from '../core/constants';

// Enable Immer patches for undo/redo
enablePatches();

// ============================================
// Store Actions Interface
// ============================================
export interface StageActions {
    // Project actions
    initializeProject: (project: StageProject) => void;
    updateProject: (updates: Partial<StageProject>) => void;

    // Scene actions
    createScene: (title: string) => string;
    updateScene: (sceneId: string, updates: Partial<StageScene>, recordHistory?: boolean) => void;
    deleteScene: (sceneId: string) => void;
    duplicateScene: (sceneId: string) => string;
    setActiveScene: (sceneId: string) => void;
    updateSceneSpec: (sceneId: string, spec: Partial<SceneSpec>) => void;
    setTargetObject: (sceneId: string, target: TargetObjectConfig | null) => void;
    setSceneStatus: (sceneId: string, status: SceneStatus) => void;

    // Asset actions
    addAsset: (asset: StageAsset) => void;
    removeAsset: (assetId: string) => void;
    setDesignAsset: (sceneId: string, assetId: string | null) => void;

    // Output actions
    addOutput: (output: StageOutput) => void;
    pinOutput: (sceneId: string, outputId: string) => void;
    rateOutput: (outputId: string, rating: 1 | 2 | 3 | 4 | 5) => void;

    // Job actions
    createJob: (job: StageRenderJob) => void;
    updateJobProgress: (jobId: string, progress: number) => void;
    updateJobStatus: (jobId: string, status: StageRenderJob['status'], error?: { code: string; message: string }) => void;

    // UI actions
    setUIState: (updates: Partial<StageUIState>) => void;
    toggleInspectorSection: (sectionId: string) => void;

    // History actions
    pushHistory: (sceneId: string, entry: HistoryEntry) => void;
    undo: (sceneId: string) => void;
    redo: (sceneId: string) => void;
    restoreFromHistory: (sceneId: string, entryId: string) => void;

    // Loading state
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;

    // Reset
    reset: () => void;
}

// ============================================
// Initial State
// ============================================
const initialState: StageStoreState = {
    project: null,
    scenes: {},
    activeSceneId: null,
    assets: {},
    outputs: {},
    jobs: {},
    ui: DEFAULT_UI_STATE,
    historyStacks: {},
    isLoading: false,
    error: null
};

// ============================================
// Create Store
// ============================================
export const useStageStore = create<StageStoreState & StageActions>()(
    devtools(
        subscribeWithSelector((set, get) => ({
            ...initialState,

            // ==========================================
            // Project Actions
            // ==========================================
            initializeProject: (project) => {
                set(
                    produce((state: StageStoreState) => {
                        state.project = project;
                        state.activeSceneId = project.activeSceneId;
                    }),
                    false,
                    'initializeProject'
                );

                // Initial sync to vault
                syncCoordinator.commit({
                    entityType: 'project',
                    entityId: project.id,
                    payload: project,
                    optimistic: true
                });
            },

            updateProject: (updates) => {
                set(
                    produce((state: StageStoreState) => {
                        if (state.project) {
                            Object.assign(state.project, updates, { updatedAt: Date.now() });

                            // Sync update
                            syncCoordinator.commit({
                                entityType: 'project',
                                entityId: state.project.id,
                                payload: state.project,
                                optimistic: true
                            });
                        }
                    }),
                    false,
                    'updateProject'
                );
            },

            // ==========================================
            // Scene Actions
            // ==========================================
            createScene: (title) => {
                const id = crypto.randomUUID();
                const projectId = get().project?.id || '';

                const newScene: StageScene = {
                    id,
                    projectId,
                    title,
                    status: 'DRAFT',
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                    designAssetId: null,
                    targetObject: null,
                    sceneSpec: { ...DEFAULT_SCENE_SPEC },
                    outputs: { pinnedOutputId: null, lastOutputId: null },
                    meta: { tags: [] }
                };

                set(
                    produce((state: StageStoreState) => {
                        state.scenes[id] = newScene;
                        state.activeSceneId = id;
                        state.historyStacks[id] = { past: [], future: [] };
                        if (state.project) {
                            state.project.activeSceneId = id;
                        }
                    }),
                    false,
                    'createScene'
                );

                // Sync new scene
                syncCoordinator.commit({
                    entityType: 'scene',
                    entityId: id,
                    payload: newScene,
                    optimistic: true
                });

                return id;
            },

            updateScene: (sceneId, updates, recordHistory = true) => {
                const scene = get().scenes[sceneId];
                if (!scene) return;

                // Use produceWithPatches to capture changes for undo/redo
                const [nextScene, patches, inversePatches] = produceWithPatches(scene, (draft) => {
                    Object.assign(draft, updates, { updatedAt: Date.now() });
                });

                // Record history with patches before applying update
                if (recordHistory && (patches.length > 0 || inversePatches.length > 0)) {
                    const entry: HistoryEntry = {
                        id: crypto.randomUUID(),
                        projectId: scene.projectId,
                        sceneId,
                        createdAt: Date.now(),
                        type: 'ACTION',
                        label: `Updated ${Object.keys(updates).join(', ')}`,
                        patch: {
                            forward: patches,
                            backward: inversePatches
                        }
                    };
                    get().pushHistory(sceneId, entry);
                }

                // Apply the update
                set(
                    produce((state: StageStoreState) => {
                        state.scenes[sceneId] = nextScene;
                    }),
                    false,
                    'updateScene'
                );

                // Sync updated scene
                syncCoordinator.commit({
                    entityType: 'scene',
                    entityId: sceneId,
                    payload: nextScene,
                    optimistic: true
                });
            },

            deleteScene: (sceneId) => {
                const scenes = get().scenes;
                const sceneIds = Object.keys(scenes);

                if (sceneIds.length <= 1) {
                    console.warn('[StageStore] Cannot delete the last scene');
                    return;
                }

                set(
                    produce((state: StageStoreState) => {
                        delete state.scenes[sceneId];
                        delete state.historyStacks[sceneId];

                        if (state.activeSceneId === sceneId) {
                            const remainingIds = Object.keys(state.scenes);
                            state.activeSceneId = remainingIds[0] || null;
                            if (state.project) {
                                state.project.activeSceneId = state.activeSceneId;
                            }
                        }
                    }),
                    false,
                    'deleteScene'
                );

                // Sync delete
                syncCoordinator.commit({
                    entityType: 'scene',
                    entityId: sceneId,
                    operation: 'delete',
                    optimistic: true
                });
            },

            duplicateScene: (sceneId) => {
                const scene = get().scenes[sceneId];
                if (!scene) return '';

                const newId = crypto.randomUUID();
                const newScene: StageScene = {
                    ...scene,
                    id: newId,
                    title: `${scene.title} (Copy)`,
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                    outputs: { pinnedOutputId: null, lastOutputId: null }
                };

                set(
                    produce((state: StageStoreState) => {
                        state.scenes[newId] = newScene;
                        state.activeSceneId = newId;
                        state.historyStacks[newId] = { past: [], future: [] };
                    }),
                    false,
                    'duplicateScene'
                );

                // Sync duplicated scene
                syncCoordinator.commit({
                    entityType: 'scene',
                    entityId: newId,
                    payload: newScene,
                    optimistic: true
                });

                return newId;
            },

            setActiveScene: (sceneId) => {
                set(
                    produce((state: StageStoreState) => {
                        state.activeSceneId = sceneId;
                        if (state.project) {
                            state.project.activeSceneId = sceneId;
                        }
                    }),
                    false,
                    'setActiveScene'
                );
            },

            updateSceneSpec: (sceneId, spec) => {
                get().updateScene(sceneId, {
                    sceneSpec: { ...get().scenes[sceneId].sceneSpec, ...spec }
                });
            },

            setTargetObject: (sceneId, target) => {
                get().updateScene(sceneId, { targetObject: target });
            },

            setSceneStatus: (sceneId, status) => {
                get().updateScene(sceneId, { status }, false);
            },

            // ==========================================
            // Asset Actions
            // ==========================================
            addAsset: (asset) => {
                set(
                    produce((state: StageStoreState) => {
                        state.assets[asset.id] = asset;
                    }),
                    false,
                    'addAsset'
                );

                // Sync new asset
                syncCoordinator.commit({
                    entityType: 'asset',
                    entityId: asset.id,
                    payload: asset,
                    optimistic: true
                });
            },

            removeAsset: (assetId) => {
                set(
                    produce((state: StageStoreState) => {
                        delete state.assets[assetId];
                    }),
                    false,
                    'removeAsset'
                );

                // Sync delete asset
                syncCoordinator.commit({
                    entityType: 'asset',
                    entityId: assetId,
                    operation: 'delete',
                    optimistic: true
                });
            },

            setDesignAsset: (sceneId, assetId) => {
                get().updateScene(sceneId, { designAssetId: assetId });
            },

            // ==========================================
            // Output Actions
            // ==========================================
            addOutput: (output) => {
                set(
                    produce((state: StageStoreState) => {
                        state.outputs[output.id] = output;
                        if (state.scenes[output.sceneId]) {
                            state.scenes[output.sceneId].outputs.lastOutputId = output.id;
                        }
                    }),
                    false,
                    'addOutput'
                );

                // Sync new output
                syncCoordinator.commit({
                    entityType: 'output',
                    entityId: output.id,
                    payload: output,
                    optimistic: true
                });
            },

            pinOutput: (sceneId, outputId) => {
                set(
                    produce((state: StageStoreState) => {
                        if (state.scenes[sceneId]) {
                            state.scenes[sceneId].outputs.pinnedOutputId = outputId;
                        }
                    }),
                    false,
                    'pinOutput'
                );
            },

            rateOutput: (outputId, rating) => {
                set(
                    produce((state: StageStoreState) => {
                        if (state.outputs[outputId]) {
                            state.outputs[outputId].rating = rating;
                        }
                    }),
                    false,
                    'rateOutput'
                );

                // Sync rating update
                const output = get().outputs[outputId];
                if (output) {
                    syncCoordinator.commit({
                        entityType: 'output',
                        entityId: outputId,
                        payload: output,
                        optimistic: true
                    });
                }
            },

            // ==========================================
            // Job Actions
            // ==========================================
            createJob: (job) => {
                set(
                    produce((state: StageStoreState) => {
                        state.jobs[job.id] = job;
                    }),
                    false,
                    'createJob'
                );

                // Sync job
                syncCoordinator.commit({
                    entityType: 'job',
                    entityId: job.id,
                    payload: job,
                    optimistic: true
                });
            },

            updateJobProgress: (jobId, progress) => {
                set(
                    produce((state: StageStoreState) => {
                        if (state.jobs[jobId]) {
                            state.jobs[jobId].progress = progress;
                        }
                        state.ui.renderProgress = progress;
                    }),
                    false,
                    'updateJobProgress'
                );
            },

            updateJobStatus: (jobId, status, error) => {
                set(
                    produce((state: StageStoreState) => {
                        if (state.jobs[jobId]) {
                            state.jobs[jobId].status = status;
                            if (error) state.jobs[jobId].error = error;
                            if (status === 'SUCCEEDED' || status === 'FAILED' || status === 'CANCELLED') {
                                state.jobs[jobId].endedAt = Date.now();
                            }
                        }
                        state.ui.isRendering = status === 'RUNNING';
                    }),
                    false,
                    'updateJobStatus'
                );
            },

            // ==========================================
            // UI Actions
            // ==========================================
            setUIState: (updates) => {
                set(
                    produce((state: StageStoreState) => {
                        Object.assign(state.ui, updates);
                    }),
                    false,
                    'setUIState'
                );
            },

            toggleInspectorSection: (sectionId) => {
                set(
                    produce((state: StageStoreState) => {
                        state.ui.inspectorSections[sectionId] = !state.ui.inspectorSections[sectionId];
                    }),
                    false,
                    'toggleInspectorSection'
                );
            },

            // ==========================================
            // History Actions
            // ==========================================
            pushHistory: (sceneId, entry) => {
                set(
                    produce((state: StageStoreState) => {
                        if (!state.historyStacks[sceneId]) {
                            state.historyStacks[sceneId] = { past: [], future: [] };
                        }

                        state.historyStacks[sceneId].past.push(entry);
                        state.historyStacks[sceneId].future = []; // Clear future on new action

                        // Limit history size
                        if (state.historyStacks[sceneId].past.length > LIMITS.MAX_HISTORY_ENTRIES_PER_SCENE) {
                            state.historyStacks[sceneId].past.shift();
                        }
                    }),
                    false,
                    'pushHistory'
                );

                // Sync history entry
                syncCoordinator.commit({
                    entityType: 'history',
                    entityId: entry.id,
                    payload: entry,
                    optimistic: true
                });
            },

            undo: (sceneId) => {
                const stack = get().historyStacks[sceneId];
                if (!stack || stack.past.length === 0) return;

                const entry = stack.past[stack.past.length - 1];

                set(
                    produce((state: StageStoreState) => {
                        // Move entry from past to future
                        const poppedEntry = state.historyStacks[sceneId].past.pop()!;
                        state.historyStacks[sceneId].future.unshift(poppedEntry);

                        // Apply backward patches to restore previous state
                        if (poppedEntry.patch?.backward && state.scenes[sceneId]) {
                            const scene = state.scenes[sceneId];
                            const restoredScene = applyPatches(scene, poppedEntry.patch.backward as Patch[]);
                            state.scenes[sceneId] = restoredScene;
                        }
                    }),
                    false,
                    'undo'
                );
            },

            redo: (sceneId) => {
                const stack = get().historyStacks[sceneId];
                if (!stack || stack.future.length === 0) return;

                set(
                    produce((state: StageStoreState) => {
                        // Move entry from future to past
                        const entry = state.historyStacks[sceneId].future.shift()!;
                        state.historyStacks[sceneId].past.push(entry);

                        // Apply forward patches to redo the action
                        if (entry.patch?.forward && state.scenes[sceneId]) {
                            const scene = state.scenes[sceneId];
                            const restoredScene = applyPatches(scene, entry.patch.forward as Patch[]);
                            state.scenes[sceneId] = restoredScene;
                        }
                    }),
                    false,
                    'redo'
                );
            },

            restoreFromHistory: (sceneId, entryId) => {
                const stack = get().historyStacks[sceneId];
                if (!stack) return;

                const entryIndex = stack.past.findIndex(e => e.id === entryId);
                if (entryIndex === -1) return;

                set(
                    produce((state: StageStoreState) => {
                        // Get all entries after the target entry
                        const entriesToUndo = state.historyStacks[sceneId].past.slice(entryIndex + 1);

                        // Apply backward patches in reverse order
                        if (state.scenes[sceneId]) {
                            let scene = state.scenes[sceneId];
                            for (let i = entriesToUndo.length - 1; i >= 0; i--) {
                                const entry = entriesToUndo[i];
                                if (entry.patch?.backward) {
                                    scene = applyPatches(scene, entry.patch.backward as Patch[]);
                                }
                            }
                            state.scenes[sceneId] = scene;
                        }

                        // Move entries to future stack
                        const movedEntries = state.historyStacks[sceneId].past.splice(entryIndex + 1);
                        state.historyStacks[sceneId].future = [...movedEntries, ...state.historyStacks[sceneId].future];
                    }),
                    false,
                    'restoreFromHistory'
                );
            },

            // ==========================================
            // Loading State
            // ==========================================
            setLoading: (loading) => {
                set({ isLoading: loading }, false, 'setLoading');
            },

            setError: (error) => {
                set({ error, isLoading: false }, false, 'setError');
            },

            // ==========================================
            // Reset
            // ==========================================
            reset: () => {
                set(initialState, false, 'reset');
            }
        })),
        { name: 'StageStore' }
    )
);

// Persisted state type (excludes domain data which is now in granular tables)
type PersistedStageState = Pick<StageStoreState, 'activeSceneId' | 'ui'>;

/**
 * Create a persisted version of the Stage store for auto-save to IndexedDB.
 * This is a secondary store that syncs with the main store.
 */
export const usePersistedStageStore = create<PersistedStageState>()(
    persist(
        () => ({
            activeSceneId: null,
            ui: DEFAULT_UI_STATE,
        }),
        {
            name: 'stage-project-session-v2', // New version to avoid loading old monolithic blobs
            storage: createDexieStorage<PersistedStageState>('stage'),
        }
    )
);

// Subscribe to main store changes and sync to persisted store
// Use a flag to prevent circular updates
let isSyncing = false;

useStageStore.subscribe(
    (state) => ({
        activeSceneId: state.activeSceneId,
        ui: state.ui
    }),
    (persistedState) => {
        // Prevent circular updates
        if (isSyncing) return;

        isSyncing = true;
        try {
            usePersistedStageStore.setState({
                activeSceneId: persistedState.activeSceneId,
                ui: persistedState.ui
            });
        } finally {
            // Use setTimeout to ensure we don't block synchronous updates
            setTimeout(() => { isSyncing = false; }, 0);
        }
    },
    {
        equalityFn: (a, b) => {
            // Use shallow comparison for better performance
            return a.activeSceneId === b.activeSceneId &&
                a.ui === b.ui;
        }
    }
);

// Initialize main store from persisted state AND Vault on load
export const initializeStageFromPersisted = async () => {
    // 1. Wait for persisted store to hydrate (UI State & Active ID)
    await new Promise<void>((resolve) => {
        const unsubscribe = usePersistedStageStore.persist.onFinishHydration(() => {
            unsubscribe();
            resolve();
        });
        if (usePersistedStageStore.persist.hasHydrated()) {
            unsubscribe();
            resolve();
        }
    });

    const { activeSceneId, ui } = usePersistedStageStore.getState();

    // 2. Load Domain Data from Granular Vault Tables
    let project: StageProject | null = null;
    let scenes: Record<string, StageScene> = {};
    let assets: Record<string, StageAsset> = {};
    let outputs: Record<string, StageOutput> = {};

    try {
        // Load latest project
        const latestProject = await vault.getLatestProject();

        if (latestProject) {
            project = latestProject;

            // Load scenes for this project
            const projectScenes = await vault.getScenesByProjectId(project.id);
            projectScenes.forEach(scene => {
                scenes[scene.id] = scene;
            });

            // Load assets for this project
            const projectAssets = await vault.getAssetsByProjectId(project.id);
            projectAssets.forEach(asset => {
                assets[asset.id] = asset;
            });

            // We could also load outputs here if needed
        }
    } catch (e) {
        console.error('[StageStore] Failed to load domain data from Vault', e);
        // Fallback or empty state? For now, we start with empty project if load fails.
    }

    // 3. Hydrate Main Store
    useStageStore.setState({
        project,
        scenes,
        activeSceneId: activeSceneId || (project?.activeSceneId ?? null),
        assets,
        outputs, // Loading outputs not fully implemented yet in Vault, leaving empty map for now
        ui: { ...DEFAULT_UI_STATE, ...ui } // Merge defaults
    });
};
