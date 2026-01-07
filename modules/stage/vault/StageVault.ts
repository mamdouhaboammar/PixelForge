/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Enhanced Vault (Dexie IndexedDB)
 * Full persistence layer with all Sprint 2 tables
 */

import Dexie, { Table, Transaction } from 'dexie';
import {
    StageProject,
    StageScene,
    StageAsset,
    StageOutput,
    StagePreset,
    StageRenderJob,
    HistoryEntry,
    Snapshot,
    VaultItem
} from '../core/types';
import { OutboxItem } from '../../../runtime/state-sync/sync.types'; // Import Outbox Item

// Legacy types for migration (v1 compatibility)
import { StageSession, Scene } from '../scene/SceneModel';

// ============================================
// Asset Blob Storage (separate table for blobs)
// ============================================
export interface AssetBlob {
    id: string; // Same as asset.id
    blob: Blob;
}

// ============================================
// Enhanced Stage Vault
// ============================================
export class StageVault extends Dexie {
    // V2 Tables (Sprint 2)
    projects!: Table<StageProject>;
    stageScenes!: Table<StageScene>;
    assets!: Table<StageAsset>;
    assetBlobs!: Table<AssetBlob>;
    outputs!: Table<StageOutput>;
    presets!: Table<StagePreset>;
    jobs!: Table<StageRenderJob>;
    history!: Table<HistoryEntry>;
    snapshots!: Table<Snapshot>;
    vaultItems!: Table<VaultItem>;
    outbox!: Table<OutboxItem>; // New Outbox Table

    // V1 Legacy Tables (for backward compatibility)
    sessions!: Table<StageSession>;
    scenes!: Table<Scene>;

    constructor() {
        super('PixelForgeStageVault');

        /* Fix: Cast this to any to access Dexie's version method */
        // Version 1 - Original schema
        (this as any).version(1).stores({
            sessions: 'id, lastActive',
            scenes: 'id, sessionId, updatedAt'
        });

        /* Fix: Cast this to any to access Dexie's version method */
        // Version 2 - Sprint 2 enhanced schema
        (this as any).version(2).stores({
            // Legacy tables (kept for migration)
            sessions: 'id, lastActive',
            scenes: 'id, sessionId, updatedAt',

            // New Sprint 2 tables
            projects: 'id, createdAt, updatedAt',
            stageScenes: 'id, projectId, status, updatedAt',
            assets: 'id, projectId, sceneId, kind, createdAt',
            assetBlobs: 'id',
            outputs: 'id, projectId, sceneId, createdAt',
            presets: 'id, category, *tags',
            jobs: 'id, projectId, sceneId, status, createdAt',
            history: 'id, projectId, sceneId, createdAt',
            snapshots: 'id, projectId, sceneId, createdAt',
            vaultItems: 'id, scope, key, [scope+key]'
        }).upgrade(async (tx: Transaction) => {
            console.log('[StageVault] Migrating from v1 to v2...');
            // Migration logic: convert old sessions to new projects
            const sessions = await tx.table('sessions').toArray();
            for (const session of sessions) {
                const project: StageProject = {
                    id: session.id,
                    title: `Project ${new Date(session.lastActive).toLocaleDateString()}`,
                    createdAt: session.lastActive,
                    updatedAt: session.lastActive,
                    activeSceneId: session.activeSceneId,
                    language: 'en',
                    settings: {
                        autoSave: true,
                        defaultEnvironment: 'studio',
                        defaultLightingIntensity: 80,
                        exportQuality: 'high'
                    }
                };
                await tx.table('projects').put(project);
            }
            console.log('[StageVault] Migration complete');
        });

        /* Fix: Cast this to any to access Dexie's version method */
        // Version 3 - GC Lifecycle metadata
        (this as any).version(3).stores({
            // Legacy tables (kept for migration)
            sessions: 'id, lastActive',
            scenes: 'id, sessionId, updatedAt',

            // Tables with GC metadata indexes
            projects: 'id, createdAt, updatedAt',
            stageScenes: 'id, projectId, status, updatedAt',
            // Added: status, lastAccessedAt indexes for GC queries
            assets: 'id, projectId, sceneId, kind, createdAt, status, lastAccessedAt',
            assetBlobs: 'id',
            outputs: 'id, projectId, sceneId, createdAt',
            presets: 'id, category, *tags',
            jobs: 'id, projectId, sceneId, status, createdAt',
            history: 'id, projectId, sceneId, createdAt',
            snapshots: 'id, projectId, sceneId, createdAt',
            vaultItems: 'id, scope, key, [scope+key]'
        }).upgrade(async (tx: Transaction) => {
            console.log('[StageVault] Migrating from v2 to v3 (GC metadata)...');

            // Add default GC metadata to existing assets
            const assets = await tx.table('assets').toArray();
            const now = Date.now();

            for (const asset of assets) {
                // Set default status to 'draft' and initialize timestamps
                await tx.table('assets').update(asset.id, {
                    status: 'draft',
                    lastAccessedAt: asset.createdAt,
                    updatedAt: now,
                });
            }

            console.log(`[StageVault] v3 migration complete: updated ${assets.length} assets`);
        });

        /* Fix: Cast this to any to access Dexie's version method */
        // Version 4 - Outbox Table
        (this as any).version(4).stores({
            outbox: '++id, entityType, entityId, status, timestamp, [status+retryCount]'
        }).upgrade(async (_tx: Transaction) => {
            console.log('[StageVault] Upgrading to v4 (Outbox)...');
        });
    }

    // ==========================================
    // Project Methods
    // ==========================================
    async saveProject(project: StageProject): Promise<void> {
        await this.projects.put({
            ...project,
            updatedAt: Date.now()
        });
    }

    async getProject(id: string): Promise<StageProject | undefined> {
        return await this.projects.get(id);
    }

    async getLatestProject(): Promise<StageProject | undefined> {
        return await this.projects.orderBy('updatedAt').reverse().first();
    }

    async listProjects(): Promise<StageProject[]> {
        return this.projects.orderBy('updatedAt').reverse().toArray();
    }

    async deleteProject(id: string): Promise<void> {
        /* Fix: Cast this to any to access Dexie's transaction method */
        await (this as any).transaction('rw',
            [this.projects, this.stageScenes, this.assets, this.assetBlobs, this.outputs, this.history, this.snapshots],
            async () => {
                await this.history.where('projectId').equals(id).delete();
                await this.snapshots.where('projectId').equals(id).delete();
                await this.outputs.where('projectId').equals(id).delete();

                const assets = await this.assets.where('projectId').equals(id).toArray();
                await this.assetBlobs.bulkDelete(assets.map(a => a.id));
                await this.assets.where('projectId').equals(id).delete();

                await this.stageScenes.where('projectId').equals(id).delete();
                await this.projects.delete(id);
            }
        );
    }

    // ==========================================
    // Scene Methods
    // ==========================================
    async saveScene(scene: StageScene): Promise<void> {
        await this.stageScenes.put({
            ...scene,
            updatedAt: Date.now()
        });
    }

    async getScenesByProjectId(projectId: string): Promise<StageScene[]> {
        return await this.stageScenes.where('projectId').equals(projectId).toArray();
    }

    async getScene(id: string): Promise<StageScene | undefined> {
        return this.stageScenes.get(id);
    }

    async listScenesByProject(projectId: string): Promise<StageScene[]> {
        return this.stageScenes.where('projectId').equals(projectId).toArray();
    }

    async deleteScene(id: string): Promise<void> {
        /* Fix: Cast this to any to access Dexie's transaction method */
        await (this as any).transaction('rw',
            [this.stageScenes, this.assets, this.assetBlobs, this.outputs, this.history, this.snapshots],
            async () => {
                await this.history.where('sceneId').equals(id).delete();
                await this.snapshots.where('sceneId').equals(id).delete();
                await this.outputs.where('sceneId').equals(id).delete();

                const assets = await this.assets.where('sceneId').equals(id).toArray();
                await this.assetBlobs.bulkDelete(assets.map(a => a.id));
                await this.assets.where('sceneId').equals(id).delete();

                await this.stageScenes.delete(id);
            }
        );
    }

    // ==========================================
    // Asset Methods (with Blob Storage)
    // ==========================================
    async saveAsset(asset: StageAsset, blob?: Blob): Promise<void> {
        await (this as any).transaction('rw', [this.assets, this.assetBlobs], async () => {
            await this.assets.put(asset);
            if (blob) {
                await this.assetBlobs.put({ id: asset.id, blob });
            }
        });
    }

    async getAssetsByProjectId(projectId: string): Promise<StageAsset[]> {
        return await this.assets.where('projectId').equals(projectId).toArray();
    }

    async getProjectAsset(id: string): Promise<StageAsset | undefined> {
        return this.assets.get(id);
    }

    async getAssetBlob(id: string): Promise<Blob | undefined> {
        const record = await this.assetBlobs.get(id);
        return record?.blob;
    }

    async getAssetWithBlob(id: string): Promise<{ asset: StageAsset; blob: Blob } | undefined> {
        const [asset, blobRecord] = await Promise.all([
            this.assets.get(id),
            this.assetBlobs.get(id)
        ]);
        if (!asset || !blobRecord) return undefined;
        return { asset, blob: blobRecord.blob };
    }

    async deleteAsset(id: string): Promise<void> {
        /* Fix: Cast this to any to access Dexie's transaction method */
        await (this as any).transaction('rw', [this.assets, this.assetBlobs], async () => {
            await this.assets.delete(id);
            await this.assetBlobs.delete(id);
        });
    }

    async listAssetsByScene(sceneId: string): Promise<StageAsset[]> {
        return this.assets.where('sceneId').equals(sceneId).toArray();
    }

    // ==========================================
    // Output Methods
    // ==========================================
    async saveOutput(output: StageOutput): Promise<void> {
        await this.outputs.put(output);
    }

    async getOutput(id: string): Promise<StageOutput | undefined> {
        return this.outputs.get(id);
    }

    async listOutputsByScene(sceneId: string): Promise<StageOutput[]> {
        return this.outputs.where('sceneId').equals(sceneId).reverse().sortBy('createdAt');
    }

    async deleteOutput(id: string): Promise<void> {
        await this.outputs.delete(id);
    }

    // ==========================================
    // Preset Methods
    // ==========================================
    async savePreset(preset: StagePreset): Promise<void> {
        await this.presets.put(preset);
    }

    async listPresets(): Promise<StagePreset[]> {
        return this.presets.toArray();
    }

    async listPresetsByCategory(category: string): Promise<StagePreset[]> {
        return this.presets.where('category').equals(category).toArray();
    }

    async searchPresetsByTag(tag: string): Promise<StagePreset[]> {
        return this.presets.where('tags').equals(tag).toArray();
    }

    // ==========================================
    // History Methods
    // ==========================================
    async saveHistoryEntry(entry: HistoryEntry): Promise<void> {
        await this.history.put(entry);
    }

    async listHistoryByScene(sceneId: string): Promise<HistoryEntry[]> {
        return this.history.where('sceneId').equals(sceneId).reverse().sortBy('createdAt');
    }

    async clearHistoryForScene(sceneId: string): Promise<void> {
        await this.history.where('sceneId').equals(sceneId).delete();
    }

    // ==========================================
    // Snapshot Methods
    // ==========================================
    async saveSnapshot(snapshot: Snapshot): Promise<void> {
        await this.snapshots.put(snapshot);
    }

    async getSnapshot(id: string): Promise<Snapshot | undefined> {
        return this.snapshots.get(id);
    }

    async listSnapshotsByScene(sceneId: string): Promise<Snapshot[]> {
        return this.snapshots.where('sceneId').equals(sceneId).reverse().sortBy('createdAt');
    }

    // ==========================================
    // Vault Item Methods (Secret Storage)
    // ==========================================
    async setVaultItem(item: VaultItem): Promise<void> {
        await this.vaultItems.put({
            ...item,
            updatedAt: Date.now()
        });
    }

    async getVaultItem(scope: VaultItem['scope'], key: string): Promise<VaultItem | undefined> {
        return this.vaultItems.where('[scope+key]').equals([scope, key]).first();
    }

    async deleteVaultItem(id: string): Promise<void> {
        await this.vaultItems.delete(id);
    }

    // ==========================================
    // Job Methods
    // ==========================================
    async saveJob(job: StageRenderJob): Promise<void> {
        await this.jobs.put(job);
    }

    async getJob(id: string): Promise<StageRenderJob | undefined> {
        return this.jobs.get(id);
    }

    async listJobsByScene(sceneId: string): Promise<StageRenderJob[]> {
        return this.jobs.where('sceneId').equals(sceneId).reverse().sortBy('createdAt');
    }

    // ==========================================
    // Legacy Methods (V1 Compatibility)
    // ==========================================
    async saveSession(session: StageSession): Promise<void> {
        await this.sessions.put({
            ...session,
            lastActive: Date.now()
        });

        if (session.scenes.length > 0) {
            await this.scenes.bulkPut(session.scenes);
        }
    }

    async getLastSession(): Promise<StageSession | undefined> {
        const session = await this.sessions.orderBy('lastActive').last();
        if (!session) return undefined;

        const scenes = await this.scenes.where('id').anyOf(session.scenes.map(s => s.id)).toArray();
        session.scenes = scenes;

        return session;
    }

    async deleteSession(sessionId: string): Promise<void> {
        const session = await this.sessions.get(sessionId);
        if (session) {
            await this.scenes.bulkDelete(session.scenes.map(s => s.id));
        }
        await this.sessions.delete(sessionId);
    }

    async clearAll(): Promise<void> {
        /* Fix: Cast this to any to access Dexie's transaction method */
        await (this as any).transaction('rw',
            [this.projects, this.stageScenes, this.assets, this.assetBlobs, this.outputs,
            this.history, this.snapshots, this.jobs, this.sessions, this.scenes],
            async () => {
                await this.projects.clear();
                await this.stageScenes.clear();
                await this.assets.clear();
                await this.assetBlobs.clear();
                await this.outputs.clear();
                await this.history.clear();
                await this.snapshots.clear();
                await this.jobs.clear();
                await this.sessions.clear();
                await this.scenes.clear();
            }
        );
    }
}

export const vault = new StageVault();