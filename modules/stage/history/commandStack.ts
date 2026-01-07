/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Command Stack
 * Per-scene undo/redo implementation using Immer patches
 */

import { produce, enablePatches, Patch, applyPatches } from 'immer';
import { StageScene, HistoryEntry, HistoryPatch } from '../core/types';

// Enable Immer patches
enablePatches();

// ============================================
// Types
// ============================================
export interface CommandStackEntry {
    id: string;
    label: string;
    createdAt: number;
    patches: Patch[];
    inversePatches: Patch[];
}

export interface CommandStack {
    past: CommandStackEntry[];
    future: CommandStackEntry[];
}

// ============================================
// Command Stack Manager
// ============================================
export class CommandStackManager {
    private stacks: Map<string, CommandStack> = new Map();
    private maxHistorySize: number;

    constructor(maxHistorySize: number = 100) {
        this.maxHistorySize = maxHistorySize;
    }

    /**
     * Get or create a command stack for a scene
     */
    getStack(sceneId: string): CommandStack {
        if (!this.stacks.has(sceneId)) {
            this.stacks.set(sceneId, { past: [], future: [] });
        }
        return this.stacks.get(sceneId)!;
    }

    /**
     * Apply an action to a scene and record for undo
     * Returns the new scene state
     */
    applyAction<T extends object>(
        sceneId: string,
        currentState: T,
        recipe: (draft: T) => void,
        label: string
    ): { newState: T; entry: CommandStackEntry } {
        let patches: Patch[] = [];
        let inversePatches: Patch[] = [];

        const newState = produce(currentState, recipe, (p, ip) => {
            patches = p;
            inversePatches = ip;
        });

        const entry: CommandStackEntry = {
            id: crypto.randomUUID(),
            label,
            createdAt: Date.now(),
            patches,
            inversePatches
        };

        // Add to history
        const stack = this.getStack(sceneId);
        stack.past.push(entry);
        stack.future = []; // Clear redo stack on new action

        // Limit history size
        if (stack.past.length > this.maxHistorySize) {
            stack.past.shift();
        }

        return { newState, entry };
    }

    /**
     * Undo the last action for a scene
     * Returns the new state after undo, or null if nothing to undo
     */
    undo<T extends object>(sceneId: string, currentState: T): { newState: T; entry: CommandStackEntry } | null {
        const stack = this.getStack(sceneId);

        if (stack.past.length === 0) {
            return null;
        }

        const entry = stack.past.pop()!;
        stack.future.unshift(entry);

        // Apply inverse patches to restore previous state
        const newState = applyPatches(currentState, entry.inversePatches) as T;

        return { newState, entry };
    }

    /**
     * Redo the last undone action for a scene
     * Returns the new state after redo, or null if nothing to redo
     */
    redo<T extends object>(sceneId: string, currentState: T): { newState: T; entry: CommandStackEntry } | null {
        const stack = this.getStack(sceneId);

        if (stack.future.length === 0) {
            return null;
        }

        const entry = stack.future.shift()!;
        stack.past.push(entry);

        // Apply patches to restore next state
        const newState = applyPatches(currentState, entry.patches) as T;

        return { newState, entry };
    }

    /**
     * Restore to a specific history entry
     * This will move all entries after the target to the future stack
     */
    restoreTo<T extends object>(
        sceneId: string,
        currentState: T,
        entryId: string
    ): { newState: T; entries: CommandStackEntry[] } | null {
        const stack = this.getStack(sceneId);

        const entryIndex = stack.past.findIndex(e => e.id === entryId);
        if (entryIndex === -1) {
            return null;
        }

        // Get all entries after the target
        const entriesToUndo = stack.past.slice(entryIndex + 1).reverse();

        // Move them to future
        stack.future = [...entriesToUndo, ...stack.future];
        stack.past = stack.past.slice(0, entryIndex + 1);

        // Apply all inverse patches in order
        let newState = currentState;
        for (const entry of entriesToUndo) {
            newState = applyPatches(newState, entry.inversePatches) as T;
        }

        return { newState, entries: entriesToUndo };
    }

    /**
     * Check if undo is available
     */
    canUndo(sceneId: string): boolean {
        const stack = this.stacks.get(sceneId);
        return stack ? stack.past.length > 0 : false;
    }

    /**
     * Check if redo is available
     */
    canRedo(sceneId: string): boolean {
        const stack = this.stacks.get(sceneId);
        return stack ? stack.future.length > 0 : false;
    }

    /**
     * Get history entries for a scene (past only, most recent first)
     */
    getHistory(sceneId: string): CommandStackEntry[] {
        const stack = this.stacks.get(sceneId);
        return stack ? [...stack.past].reverse() : [];
    }

    /**
     * Clear history for a scene
     */
    clearHistory(sceneId: string): void {
        this.stacks.set(sceneId, { past: [], future: [] });
    }

    /**
     * Delete a scene's history
     */
    deleteStack(sceneId: string): void {
        this.stacks.delete(sceneId);
    }

    /**
     * Export stack to HistoryEntry format for persistence
     */
    toHistoryEntries(sceneId: string, projectId: string): HistoryEntry[] {
        const stack = this.stacks.get(sceneId);
        if (!stack) return [];

        return stack.past.map(entry => ({
            id: entry.id,
            projectId,
            sceneId,
            createdAt: entry.createdAt,
            type: 'ACTION' as const,
            label: entry.label,
            patch: {
                forward: entry.patches,
                backward: entry.inversePatches
            }
        }));
    }

    /**
     * Import from HistoryEntry format after loading from persistence
     */
    fromHistoryEntries(sceneId: string, entries: HistoryEntry[]): void {
        const stack: CommandStack = { past: [], future: [] };

        for (const entry of entries) {
            if (entry.patch) {
                stack.past.push({
                    id: entry.id,
                    label: entry.label,
                    createdAt: entry.createdAt,
                    patches: entry.patch.forward,
                    inversePatches: entry.patch.backward
                });
            }
        }

        this.stacks.set(sceneId, stack);
    }
}

// ============================================
// Singleton Instance
// ============================================
export const commandStack = new CommandStackManager();
