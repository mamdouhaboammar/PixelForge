
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge - Snapshots Repository
 * 
 * IndexedDB-backed storage for state snapshots.
 * Used for undo/redo and rollback functionality.
 */

import Dexie, { type Table } from 'dexie';

// ============================================
// Snapshot Types
// ============================================
export interface Snapshot {
    id: string;
    projectId: string;
    toolId: string;
    eventId: string;
    eventType: string;
    state: Record<string, unknown>;
    createdAt: number;
}

export interface SnapshotRepository {
    save(snapshot: Snapshot): Promise<void>;
    get(id: string): Promise<Snapshot | null>;
    getByProject(projectId: string): Promise<Snapshot[]>;
    delete(id: string): Promise<void>;
}

// ============================================
// Dexie Database
// ============================================
class SnapshotDB extends Dexie {
    snapshots!: Table<Snapshot>;

    constructor() {
        super('PixelForgeSnapshots');

        /* Fix: Cast this to any to access Dexie's version method */
        (this as any).version(1).stores({
            snapshots: 'id, projectId, toolId, eventType, createdAt',
        });
    }
}

const db = new SnapshotDB();

// ============================================
// Repository Implementation
// ============================================
export const snapshotsRepo: SnapshotRepository = {
    async save(snapshot: Snapshot): Promise<void> {
        await db.snapshots.put(snapshot);

        // Cleanup old snapshots (keep last 100 per project)
        await cleanupOldSnapshots(snapshot.projectId);
    },

    async get(id: string): Promise<Snapshot | null> {
        return (await db.snapshots.get(id)) ?? null;
    },

    async getByProject(projectId: string): Promise<Snapshot[]> {
        return db.snapshots
            .where('projectId')
            .equals(projectId)
            .reverse()
            .sortBy('createdAt');
    },

    async delete(id: string): Promise<void> {
        await db.snapshots.delete(id);
    },
};

// ============================================
// Cleanup
// ============================================
const MAX_SNAPSHOTS_PER_PROJECT = 100;

async function cleanupOldSnapshots(projectId: string): Promise<void> {
    const all = await db.snapshots
        .where('projectId')
        .equals(projectId)
        .reverse()
        .sortBy('createdAt');

    if (all.length > MAX_SNAPSHOTS_PER_PROJECT) {
        const toDelete = all.slice(MAX_SNAPSHOTS_PER_PROJECT);
        await db.snapshots.bulkDelete(toDelete.map(s => s.id));
    }
}

// ============================================
// Additional Queries
// ============================================

/**
 * Get snapshots by event type
 */
export async function getSnapshotsByType(
    projectId: string,
    eventType: string
): Promise<Snapshot[]> {
    return db.snapshots
        .where(['projectId', 'eventType'])
        .equals([projectId, eventType])
        .reverse()
        .sortBy('createdAt');
}

/**
 * Get latest snapshot for a project
 */
export async function getLatestSnapshot(projectId: string): Promise<Snapshot | null> {
    const snapshots = await db.snapshots
        .where('projectId')
        .equals(projectId)
        .reverse()
        .sortBy('createdAt');

    return snapshots[0] ?? null;
}

/**
 * Delete all snapshots for a project
 */
export async function deleteProjectSnapshots(projectId: string): Promise<void> {
    await db.snapshots
        .where('projectId')
        .equals(projectId)
        .delete();
}

/**
 * Get snapshot count
 */
export async function getSnapshotCount(): Promise<number> {
    return db.snapshots.count();
}

export default snapshotsRepo;
