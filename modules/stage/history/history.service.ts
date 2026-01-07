/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - History Service
 * Coordinates history recording, persistence, and restoration
 */

import { commandStack, CommandStackEntry } from './commandStack';
import { vault } from '../vault/StageVault';
import { StageScene, HistoryEntry, Snapshot, SnapshotState } from '../core/types';
import { StageEventBus, StageEventType } from '../core/StageEvents';

// ============================================
// History Service
// ============================================
export class HistoryService {
    private eventBus: StageEventBus;

    constructor() {
        this.eventBus = StageEventBus.getInstance();
    }

    /**
     * Record an action with undo support
     */
    recordAction<T extends object>(
        sceneId: string,
        projectId: string,
        currentState: T,
        recipe: (draft: T) => void,
        label: string
    ): { newState: T; entry: CommandStackEntry } {
        const result = commandStack.applyAction(sceneId, currentState, recipe, label);

        // Persist history entry
        const historyEntry: HistoryEntry = {
            id: result.entry.id,
            projectId,
            sceneId,
            createdAt: result.entry.createdAt,
            type: 'ACTION',
            label: result.entry.label,
            patch: {
                forward: result.entry.patches,
                backward: result.entry.inversePatches
            }
        };

        vault.saveHistoryEntry(historyEntry).catch(e =>
            console.warn('[HistoryService] Failed to persist history:', e)
        );

        return result;
    }

    /**
     * Undo last action
     */
    undo<T extends object>(sceneId: string, currentState: T): T | null {
        const result = commandStack.undo(sceneId, currentState);
        if (!result) return null;

        this.eventBus.publish(StageEventType.SCENE_UPDATED, {
            sceneId,
            changes: ['undo'],
            action: 'undo'
        });

        return result.newState;
    }

    /**
     * Redo last undone action
     */
    redo<T extends object>(sceneId: string, currentState: T): T | null {
        const result = commandStack.redo(sceneId, currentState);
        if (!result) return null;

        this.eventBus.publish(StageEventType.SCENE_UPDATED, {
            sceneId,
            changes: ['redo'],
            action: 'redo'
        });

        return result.newState;
    }

    /**
     * Restore to a specific history point
     */
    restoreTo<T extends object>(
        sceneId: string,
        currentState: T,
        entryId: string
    ): T | null {
        const result = commandStack.restoreTo(sceneId, currentState, entryId);
        if (!result) return null;

        this.eventBus.publish(StageEventType.SCENE_UPDATED, {
            sceneId,
            changes: [`restored ${result.entries.length} entries`],
            action: 'restore'
        });

        return result.newState;
    }

    /**
     * Get history for display
     */
    getHistory(sceneId: string): CommandStackEntry[] {
        return commandStack.getHistory(sceneId);
    }

    /**
     * Check undo/redo availability
     */
    canUndo(sceneId: string): boolean {
        return commandStack.canUndo(sceneId);
    }

    canRedo(sceneId: string): boolean {
        return commandStack.canRedo(sceneId);
    }

    /**
     * Load history from persistence (on app start)
     */
    async loadHistory(sceneId: string): Promise<void> {
        try {
            const entries = await vault.listHistoryByScene(sceneId);
            commandStack.fromHistoryEntries(sceneId, entries.reverse()); // Reverse to get chronological order
        } catch (e) {
            console.warn('[HistoryService] Failed to load history:', e);
        }
    }

    /**
     * Clear history for a scene
     */
    async clearHistory(sceneId: string): Promise<void> {
        commandStack.clearHistory(sceneId);
        await vault.clearHistoryForScene(sceneId);
    }
}

// ============================================
// Snapshot Service
// ============================================
export class SnapshotService {
    private eventBus: StageEventBus;

    constructor() {
        this.eventBus = StageEventBus.getInstance();
    }

    /**
     * Create a manual snapshot
     */
    async createSnapshot(
        scene: StageScene,
        label: string
    ): Promise<Snapshot> {
        const snapshot: Snapshot = {
            id: crypto.randomUUID(),
            projectId: scene.projectId,
            sceneId: scene.id,
            createdAt: Date.now(),
            label,
            state: {
                sceneSpec: { ...scene.sceneSpec },
                targetObject: scene.targetObject ? { ...scene.targetObject } : null,
                designAssetId: scene.designAssetId
            }
        };

        await vault.saveSnapshot(snapshot);

        // Also record in history
        const historyEntry: HistoryEntry = {
            id: crypto.randomUUID(),
            projectId: scene.projectId,
            sceneId: scene.id,
            createdAt: Date.now(),
            type: 'SNAPSHOT',
            label: `Snapshot: ${label}`,
            snapshotId: snapshot.id
        };

        await vault.saveHistoryEntry(historyEntry);

        return snapshot;
    }

    /**
     * Create auto snapshot (after successful render)
     */
    async createAutoSnapshot(scene: StageScene): Promise<Snapshot> {
        return this.createSnapshot(scene, `Auto - Render ${new Date().toLocaleTimeString()}`);
    }

    /**
     * Restore from snapshot
     */
    async restoreFromSnapshot(snapshotId: string): Promise<SnapshotState | null> {
        const snapshot = await vault.getSnapshot(snapshotId);
        if (!snapshot) return null;

        return snapshot.state;
    }

    /**
     * List snapshots for a scene
     */
    async listSnapshots(sceneId: string): Promise<Snapshot[]> {
        return vault.listSnapshotsByScene(sceneId);
    }
}

// ============================================
// Singleton Instances
// ============================================
export const historyService = new HistoryService();
export const snapshotService = new SnapshotService();
