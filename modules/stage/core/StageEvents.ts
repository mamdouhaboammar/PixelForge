/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Enhanced Event System
 * Typed discriminated unions for type-safe event handling
 */

// ============================================
// Event Type Enum
// ============================================
export enum StageEventType {
    // Scene Events
    SCENE_CREATED = 'SCENE:CREATED',
    SCENE_UPDATED = 'SCENE:UPDATED',
    SCENE_DELETED = 'SCENE:DELETED',
    SCENE_SELECTED = 'SCENE:SELECTED',
    SCENE_DUPLICATED = 'SCENE:DUPLICATED',

    // Design Events
    DESIGN_UPLOADED = 'DESIGN:UPLOADED',
    DESIGN_REMOVED = 'DESIGN:REMOVED',
    DESIGN_TRANSFORMED = 'DESIGN:TRANSFORMED',

    // Object Events
    OBJECT_PICKED = 'OBJECT:PICKED',
    OBJECT_GENERATED = 'OBJECT:GENERATED',
    OBJECT_CLEARED = 'OBJECT:CLEARED',
    OBJECT_TRANSFORM_COMMITTED = 'OBJECT:TRANSFORM_COMMITTED',

    // Render Events
    RENDER_REQUESTED = 'RENDER:REQUESTED',
    RENDER_STARTED = 'RENDER:STARTED',
    RENDER_PROGRESS = 'RENDER:PROGRESS',
    RENDER_COMPLETED = 'RENDER:COMPLETED',
    RENDER_FAILED = 'RENDER:FAILED',
    RENDER_CANCELLED = 'RENDER:CANCELLED',

    // AI Events
    AI_SUGGESTION_RECEIVED = 'AI:SUGGESTION_RECEIVED',
    AI_CRITIQUE_FINISHED = 'AI:CRITIQUE_FINISHED',

    // History Events
    HISTORY_UNDO = 'HISTORY:UNDO',
    HISTORY_REDO = 'HISTORY:REDO',
    HISTORY_RESTORE = 'HISTORY:RESTORE',
    HISTORY_SNAPSHOT_CREATED = 'HISTORY:SNAPSHOT_CREATED',

    // Vault Events
    VAULT_SAVED = 'VAULT:SAVED',
    VAULT_RESTORED = 'VAULT:RESTORED',
    VAULT_ERROR = 'VAULT:ERROR',

    // Export Events
    EXPORT_STARTED = 'EXPORT:STARTED',
    EXPORT_COMPLETED = 'EXPORT:COMPLETED',
    EXPORT_FAILED = 'EXPORT:FAILED',

    // UI Events
    UI_COMPOSE_CLICKED = 'UI:COMPOSE_CLICKED',
    UI_MODAL_OPENED = 'UI:MODAL_OPENED',
    UI_MODAL_CLOSED = 'UI:MODAL_CLOSED'
}

// ============================================
// Base Event Interface
// ============================================
export interface StageEventBase {
    id: string;
    timestamp: number;
    meta?: {
        source?: string;
        priority?: 'high' | 'normal' | 'low';
    };
}

// ============================================
// Typed Event Payloads
// ============================================
export interface SceneCreatedPayload {
    sceneId: string;
    title: string;
    projectId: string;
}

export interface SceneUpdatedPayload {
    sceneId: string;
    changes: string[];
    action?: 'undo' | 'redo' | 'restore';
}

export interface RenderProgressPayload {
    jobId: string;
    sceneId: string;
    progress: number;
    stage: 'preflight' | 'generating' | 'processing' | 'saving';
}

export interface RenderCompletedPayload {
    jobId: string;
    sceneId: string;
    outputId: string;
    duration: number;
}

export interface RenderFailedPayload {
    jobId: string;
    sceneId: string;
    error: { code: string; message: string };
}

export interface ExportCompletedPayload {
    projectId: string;
    filename: string;
    size: number;
}

// ============================================
// Discriminated Union Event Types
// ============================================
export type StageEvent = StageEventBase & (
    | { type: StageEventType.SCENE_CREATED; payload: SceneCreatedPayload }
    | { type: StageEventType.SCENE_UPDATED; payload: SceneUpdatedPayload }
    | { type: StageEventType.SCENE_DELETED; payload: { sceneId: string } }
    | { type: StageEventType.SCENE_SELECTED; payload: { sceneId: string | undefined } }
    | { type: StageEventType.SCENE_DUPLICATED; payload: { sceneId: string; newSceneId: string } }
    | { type: StageEventType.DESIGN_UPLOADED; payload: { assetId: string } }
    | { type: StageEventType.DESIGN_REMOVED; payload: { sceneId: string } }
    | { type: StageEventType.DESIGN_TRANSFORMED; payload: { sceneId: string } }
    | { type: StageEventType.OBJECT_PICKED; payload: { preset?: string } }
    | { type: StageEventType.OBJECT_GENERATED; payload: { generated: boolean } }
    | { type: StageEventType.OBJECT_CLEARED; payload: { sceneId: string } }
    | { type: StageEventType.RENDER_REQUESTED; payload: { sceneId: string } }
    | { type: StageEventType.RENDER_STARTED; payload: { jobId: string; sceneId: string } }
    | { type: StageEventType.RENDER_PROGRESS; payload: RenderProgressPayload }
    | { type: StageEventType.RENDER_COMPLETED; payload: RenderCompletedPayload }
    | { type: StageEventType.RENDER_FAILED; payload: RenderFailedPayload }
    | { type: StageEventType.RENDER_CANCELLED; payload: { jobId: string; sceneId: string } }
    | { type: StageEventType.AI_SUGGESTION_RECEIVED; payload: { count: number } }
    | { type: StageEventType.AI_CRITIQUE_FINISHED; payload: { sceneId: string } }
    | { type: StageEventType.HISTORY_UNDO; payload: { sceneId: string; label: string } }
    | { type: StageEventType.HISTORY_REDO; payload: { sceneId: string; label: string } }
    | { type: StageEventType.HISTORY_RESTORE; payload: { sceneId: string; entryId: string } }
    | { type: StageEventType.HISTORY_SNAPSHOT_CREATED; payload: { sceneId: string; snapshotId: string } }
    | { type: StageEventType.VAULT_SAVED; payload: { saved: boolean } }
    | { type: StageEventType.VAULT_RESTORED; payload: { restored: boolean } }
    | { type: StageEventType.VAULT_ERROR; payload: { error: string } }
    | { type: StageEventType.EXPORT_STARTED; payload: { projectId: string } }
    | { type: StageEventType.EXPORT_COMPLETED; payload: ExportCompletedPayload }
    | { type: StageEventType.EXPORT_FAILED; payload: { error: string } }
    | { type: StageEventType.UI_COMPOSE_CLICKED; payload: { sceneId: string } }
    | { type: StageEventType.UI_MODAL_OPENED; payload: { modalId: string } }
    | { type: StageEventType.UI_MODAL_CLOSED; payload: { modalId: string } }
);

// ============================================
// Event Listener Type
// ============================================
export type StageEventListener<T extends StageEventType = StageEventType> = (
    event: Extract<StageEvent, { type: T }>
) => void;

// ============================================
// Stage Event Bus
// ============================================
export class StageEventBus {
    private static instance: StageEventBus;
    private listeners: Map<StageEventType | '*', Set<StageEventListener<any>>> = new Map();

    private constructor() { }

    public static getInstance(): StageEventBus {
        if (!StageEventBus.instance) {
            StageEventBus.instance = new StageEventBus();
        }
        return StageEventBus.instance;
    }

    /**
     * Subscribe to a specific event type
     */
    public subscribe<T extends StageEventType>(
        type: T,
        listener: StageEventListener<T>
    ): () => void {
        if (!this.listeners.has(type)) {
            this.listeners.set(type, new Set());
        }
        this.listeners.get(type)!.add(listener as any);

        return () => {
            this.listeners.get(type)?.delete(listener as any);
        };
    }

    /**
     * Subscribe to all events (wildcard)
     */
    public subscribeAll(listener: (event: StageEvent) => void): () => void {
        if (!this.listeners.has('*')) {
            this.listeners.set('*', new Set());
        }
        this.listeners.get('*')!.add(listener as any);

        return () => {
            this.listeners.get('*')?.delete(listener as any);
        };
    }

    /**
     * Publish an event
     */
    public publish<T extends StageEventType>(
        type: T,
        payload: Extract<StageEvent, { type: T }>['payload'],
        meta?: StageEventBase['meta']
    ): void {
        const event = {
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            type,
            payload,
            meta
        } as StageEvent;

        // Notify specific listeners
        const specificListeners = this.listeners.get(type);
        if (specificListeners) {
            specificListeners.forEach(listener => {
                try {
                    listener(event as any);
                } catch (e) {
                    console.error(`[StageEventBus] Error in listener for ${type}:`, e);
                }
            });
        }

        // Notify wildcard listeners
        const wildcardListeners = this.listeners.get('*');
        if (wildcardListeners) {
            wildcardListeners.forEach(listener => {
                try {
                    (listener as any)(event);
                } catch (e) {
                    console.error(`[StageEventBus] Error in wildcard listener for ${type}:`, e);
                }
            });
        }
    }

    /**
     * Clear all listeners (useful for testing)
     */
    public clear(): void {
        this.listeners.clear();
    }
}

// ============================================
// Convenience Helpers
// ============================================
export const stageEventBus = StageEventBus.getInstance();

export function emitSceneUpdated(sceneId: string, changes: string[]) {
    stageEventBus.publish(StageEventType.SCENE_UPDATED, { sceneId, changes });
}

export function emitRenderProgress(jobId: string, sceneId: string, progress: number, stage: RenderProgressPayload['stage']) {
    stageEventBus.publish(StageEventType.RENDER_PROGRESS, { jobId, sceneId, progress, stage });
}

export function emitRenderCompleted(jobId: string, sceneId: string, outputId: string, duration: number) {
    stageEventBus.publish(StageEventType.RENDER_COMPLETED, { jobId, sceneId, outputId, duration });
}

export function emitRenderFailed(jobId: string, sceneId: string, error: { code: string; message: string }) {
    stageEventBus.publish(StageEventType.RENDER_FAILED, { jobId, sceneId, error });
}
