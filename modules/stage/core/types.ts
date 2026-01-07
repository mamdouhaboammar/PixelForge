/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Core Types
 * Production-grade type definitions for Stage workspace
 */

// ============================================
// Scene Status Enum
// ============================================
export type SceneStatus = 'DRAFT' | 'READY' | 'RENDERING' | 'DONE' | 'ERROR';

// ============================================
// Project Model
// ============================================
export interface StageProject {
    id: string;
    title: string;
    createdAt: number;
    updatedAt: number;
    activeSceneId: string | null;
    language: 'en' | 'ar';
    settings: ProjectSettings;
}

export interface ProjectSettings {
    autoSave: boolean;
    defaultEnvironment: EnvironmentMode;
    defaultLightingIntensity: number;
    exportQuality: 'standard' | 'high' | 'ultra';
}

// ============================================
// Scene Model (Enhanced)
// ============================================
export type EnvironmentMode = 'studio' | 'lifestyle' | 'abstract' | 'outdoor' | 'solid-color' | 'gradient';

export interface StageScene {
    id: string;
    projectId: string;
    title: string;
    status: SceneStatus;
    createdAt: number;
    updatedAt: number;

    // Design asset reference
    designAssetId: string | null;

    // Target object configuration
    targetObject: TargetObjectConfig | null;

    // Scene specification
    sceneSpec: SceneSpec;

    // Output references
    outputs: SceneOutputs;

    // Metadata
    meta: SceneMeta;
}

export interface TargetObjectConfig {
    type: 'PRESET' | 'CUSTOM';
    presetId?: string;
    prompt?: string;
    referenceAssetId?: string;
    name: string;
    category?: string;
}

export interface SceneSpec {
    environmentMode: EnvironmentMode;
    environmentContext?: string;
    lightingIntensity: number;
    lightingSource: 'studio' | 'natural' | 'softbox' | 'spotlight' | 'ambient';
    lightingDirection: 'front' | 'top' | 'side' | 'back' | 'top-left' | 'top-right';
    lightingMood: 'vibrant' | 'minimal' | 'cinematic' | 'warm' | 'cool';
    lightingTemperature: number;
    cameraDistance: 'close-up' | 'medium' | 'wide' | 'macro';
    cameraAngle: 'eye-level' | 'top-down' | 'low-angle' | 'isometric' | 'perspective';
    cameraFocus: number;
    materialType: 'matte' | 'glossy' | 'metallic' | 'glass' | 'plastic' | 'fabric' | 'paper';
    materialFinish: 'flat' | 'smooth' | 'textured' | 'embossed' | 'engraved';
    materialReflectivity: number;
    materialTransparency: number;
    backgroundHint?: string;
    constraints: string[];
}

export interface SceneOutputs {
    pinnedOutputId: string | null;
    lastOutputId: string | null;
}

export interface SceneMeta {
    tags: string[];
    notes?: string;
}

// ============================================
// Asset Model
// ============================================
export type AssetKind = 'DESIGN' | 'REFERENCE' | 'OUTPUT' | 'THUMB';
export type BlobStorageRef = 'indexeddb' | 'opfs';

/**
 * Asset lifecycle status for GC retention policy
 */
export type AssetLifecycleStatus = 'draft' | 'pinned' | 'exported' | 'archived';

export interface StageAsset {
    id: string;
    projectId: string;
    sceneId: string | null;
    kind: AssetKind;
    name: string;
    mime: string;
    size: number;
    width?: number;
    height?: number;
    createdAt: number;
    blobRef: BlobStorageRef;
    hash?: string;

    // GC Lifecycle metadata (v3)
    /** Lifecycle status for retention policy (defaults to 'draft') */
    status?: AssetLifecycleStatus;
    /** Last time asset was accessed/viewed */
    lastAccessedAt?: number;
    /** Last time asset was updated */
    updatedAt?: number;
    /** When asset was pinned (null if never) */
    pinnedAt?: number;
    /** When asset was exported (null if never) */
    exportedAt?: number;
    /** Which tool created this asset */
    toolId?: string;
}

// ============================================
// Output Model
// ============================================
export interface StageOutput {
    id: string;
    projectId: string;
    sceneId: string;
    assetId: string;
    createdAt: number;
    summary: OutputSummary;
    rating?: 1 | 2 | 3 | 4 | 5;
    tags?: string[];
    isPinned?: boolean;
    thumbnailUrl?: string;
}

export interface OutputSummary {
    promptUsed: string;
    mode: EnvironmentMode;
    score?: number;
    notes?: string;
}

// ============================================
// Render Job Model
// ============================================
export type JobStatus = 'QUEUED' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED';

export interface StageRenderJob {
    id: string;
    projectId: string;
    sceneId: string;
    status: JobStatus;
    createdAt: number;
    startedAt?: number;
    endedAt?: number;
    progress: number; // 0-100
    error?: JobError;
    payload: PromptSpecSnapshot;
}

export interface JobError {
    code: string;
    message: string;
}

export interface PromptSpecSnapshot {
    intent: string;
    designSummary: string;
    targetObjectSpec: string;
    environmentSpec: string;
    constraints: string[];
    outputRequirements: OutputRequirements;
}

export interface OutputRequirements {
    count: number;
    aspect: '1:1' | '16:9' | '9:16' | '4:3';
    quality: 'preview' | 'standard' | 'high';
}

// ============================================
// History Model
// ============================================
export type HistoryEntryType = 'ACTION' | 'SNAPSHOT' | 'RENDER';

export interface HistoryEntry {
    id: string;
    projectId: string;
    sceneId: string;
    createdAt: number;
    type: HistoryEntryType;
    label: string;
    patch?: HistoryPatch;
    snapshotId?: string;
}

export interface HistoryPatch {
    forward: any[]; // Immer patches
    backward: any[]; // Immer inverse patches
}

// ============================================
// Snapshot Model
// ============================================
export interface Snapshot {
    id: string;
    projectId: string;
    sceneId: string;
    createdAt: number;
    label: string;
    state: SnapshotState;
}

export interface SnapshotState {
    sceneSpec: SceneSpec;
    targetObject: TargetObjectConfig | null;
    designAssetId: string | null;
}

// ============================================
// Vault Model
// ============================================
export type VaultScope = 'GLOBAL' | 'PROJECT' | 'SCENE';

export interface VaultItem {
    id: string;
    scope: VaultScope;
    scopeId?: string; // projectId or sceneId if not GLOBAL
    key: string;
    value: any;
    createdAt: number;
    updatedAt: number;
    privacy: 'SECRET_LOCAL';
}

// ============================================
// Preset Model (Enhanced)
// ============================================
export interface StagePreset {
    id: string;
    name: string;
    category: string;
    tags: string[];
    thumbnail?: string;
    basePrompt: string;
    constraints: string[];
    recommendedEnvironments: EnvironmentMode[];
    suggestedLighting: {
        intensity: number;
        source: SceneSpec['lightingSource'];
        mood: SceneSpec['lightingMood'];
    };
    suggestedCamera: {
        distance: SceneSpec['cameraDistance'];
        angle: SceneSpec['cameraAngle'];
    };
}

// ============================================
// UI State Types
// ============================================
export interface StageUIState {
    activeTab: 'inspector' | 'history' | 'outputs';
    historyDrawerOpen: boolean;
    catalogModalOpen: boolean;
    shortcutsModalOpen: boolean;
    exportModalOpen: boolean;
    isRendering: boolean;
    renderProgress: number;
    inspectorSections: Record<string, boolean>;
}

// ============================================
// Store State Types
// ============================================
export interface StageStoreState {
    // Project state
    project: StageProject | null;
    scenes: Record<string, StageScene>;
    activeSceneId: string | null;

    // Assets (IDs only, blobs fetched on demand)
    assets: Record<string, StageAsset>;

    // Outputs
    outputs: Record<string, StageOutput>;

    // Jobs
    jobs: Record<string, StageRenderJob>;

    // UI state
    ui: StageUIState;

    // History stacks (per scene)
    historyStacks: Record<string, {
        past: HistoryEntry[];
        future: HistoryEntry[];
    }>;

    // Loading states
    isLoading: boolean;
    error: string | null;
}
