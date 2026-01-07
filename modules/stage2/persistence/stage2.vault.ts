/**
 * Stage2 Persistence - Dexie Vault
 * 
 * IndexedDB persistence for drafts and versions.
 * Auto-save with debounce, manual versioning.
 */

import Dexie, { type EntityTable } from 'dexie';
import type { Stage2Draft, Stage2Version, Stage2Scene } from '../engine/stage2.types';

// ============================================
// Database Schema
// ============================================

class Stage2Database extends Dexie {
    drafts!: EntityTable<Stage2Draft, 'id'>;
    versions!: EntityTable<Stage2Version, 'id'>;

    constructor() {
        super('Stage2Vault');
        (this as any).version(1).stores({
            drafts: 'id, updatedAt',
            versions: 'id, createdAt',
        });
    }
}

const db = new Stage2Database();

// ============================================
// Draft Operations
// ============================================

const DRAFT_KEY = 'current-draft';

export const stage2Vault = {
    // Draft operations
    async saveDraft(scene: Stage2Scene): Promise<void> {
        const draft: Stage2Draft = {
            id: DRAFT_KEY,
            scene,
            updatedAt: Date.now(),
            isAutoSave: true,
        };
        await db.drafts.put(draft);
    },

    async loadDraft(): Promise<Stage2Scene | null> {
        const draft = await db.drafts.get(DRAFT_KEY);
        return draft?.scene ?? null;
    },

    async deleteDraft(): Promise<void> {
        await db.drafts.delete(DRAFT_KEY);
    },

    async hasDraft(): Promise<boolean> {
        const draft = await db.drafts.get(DRAFT_KEY);
        return !!draft;
    },

    // Version operations
    async saveVersion(scene: Stage2Scene, name: string): Promise<Stage2Version> {
        const version: Stage2Version = {
            id: crypto.randomUUID(),
            name,
            scene: { ...scene, selectedId: null },
            createdAt: Date.now(),
        };
        await db.versions.add(version);
        return version;
    },

    async loadVersion(id: string): Promise<Stage2Scene | null> {
        const version = await db.versions.get(id);
        return version?.scene ?? null;
    },

    async listVersions(limit: number = 20): Promise<Stage2Version[]> {
        return db.versions
            .orderBy('createdAt')
            .reverse()
            .limit(limit)
            .toArray();
    },

    async deleteVersion(id: string): Promise<void> {
        await db.versions.delete(id);
    },

    async clearAllVersions(): Promise<void> {
        await db.versions.clear();
    },

    // Utility
    async clearAll(): Promise<void> {
        await db.drafts.clear();
        await db.versions.clear();
    },
};

// ============================================
// Auto-save Hook
// ============================================

let saveTimeout: ReturnType<typeof setTimeout> | null = null;
const DEBOUNCE_MS = 2000;

export function debouncedSaveDraft(scene: Stage2Scene): void {
    if (saveTimeout) {
        clearTimeout(saveTimeout);
    }
    saveTimeout = setTimeout(() => {
        stage2Vault.saveDraft(scene).catch(err => {
            console.error('[Stage2Vault] Auto-save failed:', err);
        });
    }, DEBOUNCE_MS);
}

export function cancelPendingSave(): void {
    if (saveTimeout) {
        clearTimeout(saveTimeout);
        saveTimeout = null;
    }
}