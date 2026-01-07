/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { vault } from '../../modules/stage/vault/StageVault';
import { iconsmithVault } from '../../modules/iconsmith/vault/IconsmithVault';

import { Outbox } from './sync.outbox';
import { SyncRequest, SyncEntityType, GlobalSyncState } from './sync.types';
import { SyncError } from './sync.errors';
import { logger } from '../../utils/logger';
import { create } from 'zustand';


// Store for global sync state (UI indicators)
interface SyncStore extends GlobalSyncState {
    setSyncing: (count: number) => void;
    setError: (hasErrors: boolean, lastError: string | null) => void;
}

export const useSyncStore = create<SyncStore>((set) => ({
    pendingCount: 0,
    hasErrors: false,
    lastError: null,
    isOnline: navigator.onLine,
    quotaUsage: 0,
    quotaLimit: 0,
    setSyncing: (count) => set({ pendingCount: count }),
    setError: (hasErrors, lastError) => set({ hasErrors, lastError })
}));

export class SyncCoordinator {
    private static instance: SyncCoordinator;

    // Map entity types to Vault tables/methods
    private saveHandlers: Record<SyncEntityType, (id: string, payload: any) => Promise<void>> = {
        project: (id, p) => vault.saveProject(p),
        scene: (id, s) => vault.saveScene(s),
        asset: (id, a) => vault.assets.put(a), // Direct table access if no specific method matches exact signature
        output: (id, o) => vault.saveOutput(o),
        settings: async (id, s) => { /* specialized settings handling */ },
        history: (id, h) => vault.saveHistoryEntry(h),
        job: (id, j) => vault.saveJob(j),
        icon: (id, i) => iconsmithVault.saveIcon(i)
    };

    private deleteHandlers: Record<SyncEntityType, (id: string) => Promise<void>> = {
        project: (id) => vault.deleteProject(id),
        scene: (id) => vault.deleteScene(id),
        asset: (id) => vault.deleteAsset(id),
        output: (id) => vault.deleteOutput(id),
        settings: async (id) => { /* no-op */ },
        history: (id) => vault.history.delete(id),
        job: (id) => vault.jobs.delete(id),
        icon: (id) => iconsmithVault.deleteIcon(id)
    };

    private constructor() {
        this.setupNetworkListeners();
        // Try to process outbox on startup
        this.processOutbox().catch(err => {
            console.error('[SyncCoordinator] Failed to process outbox on startup', err);
        });
    }

    public static getInstance(): SyncCoordinator {
        if (!SyncCoordinator.instance) {
            SyncCoordinator.instance = new SyncCoordinator();
        }
        return SyncCoordinator.instance;
    }

    /**
     * Main entry point: Commit a change to persistence
     */
    public async commit<T>(request: SyncRequest<T>): Promise<void> {
        const { entityType, entityId, payload, operation = 'save', optimistic = true, onSuccess, onError } = request;

        // 1. Update UI State (Handled by caller before calling commit, or here if we pass a setState callback)
        // We assume Caller has already updated Zustand for Optimistic UI.

        // Update Sync Indicator
        this.incrementPending();

        try {
            // 2. Attempt Persistence
            if (operation === 'delete') {
                const handler = this.deleteHandlers[entityType];
                if (!handler) throw new Error(`No delete handler for entity type: ${entityType}`);
                await handler(entityId);
            } else {
                const handler = this.saveHandlers[entityType];
                if (!handler) throw new Error(`No save handler for entity type: ${entityType}`);
                await handler(entityId, payload);
            }

            // 3. Success
            if (onSuccess) onSuccess();
            this.decrementPending();

            // Clear error state if it was the last error
            useSyncStore.getState().setError(false, null);

        } catch (error) {
            // 4. Failure Handling
            const syncError = SyncError.fromError(error, entityId);
            logger.storage.error(`[SyncCoordinator] Commit failed for ${entityType}/${entityId}`, { error: syncError });

            // Enqueue to Outbox (Critical for Offline support)
            await Outbox.enqueue(entityType, entityId, payload, syncError.message);

            // Update UI to show "Unsaved Changes"
            useSyncStore.getState().setError(true, syncError.message);
            this.decrementPending();

            if (onError) onError(syncError);
        }
    }

    /**
     * Retry processing the Outbox
     */
    public async processOutbox(): Promise<void> {
        const pendingItems = await Outbox.getPending();
        if (pendingItems.length === 0) return;

        logger.storage.info(`[SyncCoordinator] Processing ${pendingItems.length} outbox items...`);
        this.incrementPending(pendingItems.length);

        for (const item of pendingItems) {
            try {
                await Outbox.markProcessing(item.id);

                // Attempt save
                const handler = this.saveHandlers[item.entityType];
                if (handler) {
                    await handler(item.entityId, item.payload);
                }

                // Success: Remove from Outbox
                await Outbox.remove(item.id);
            } catch (error) {
                // Fail: Update retry count
                const msg = error instanceof Error ? error.message : String(error);
                await Outbox.updateRetry(item.id, msg, item.retryCount + 1);
            } finally {
                this.decrementPending();
            }
        }

        // Re-check status
        const remaining = await Outbox.countPending();
        if (remaining === 0) {
            useSyncStore.getState().setError(false, null);
        }
    }

    private setupNetworkListeners() {
        window.addEventListener('online', () => {
            useSyncStore.setState({ isOnline: true });
            this.processOutbox(); // Auto-retry on reconnect
        });
        window.addEventListener('offline', () => {
            useSyncStore.setState({ isOnline: false });
        });
    }

    private incrementPending(amount = 1) {
        useSyncStore.getState().setSyncing(useSyncStore.getState().pendingCount + amount);
    }

    private decrementPending(amount = 1) {
        const current = useSyncStore.getState().pendingCount;
        useSyncStore.getState().setSyncing(Math.max(0, current - amount));
    }
}

export const syncCoordinator = SyncCoordinator.getInstance();