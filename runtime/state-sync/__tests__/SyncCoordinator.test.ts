/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SyncCoordinator } from '../sync.coordinator';
import { vault } from '../../../modules/stage/vault/StageVault';
import { Outbox } from '../sync.outbox';
import { useSyncStore } from '../sync.coordinator';


// Mock dependencies
vi.mock('../../../modules/stage/vault/StageVault', () => ({
    vault: {
        saveProject: vi.fn(),
        deleteProject: vi.fn(),
        saveScene: vi.fn(),
        deleteScene: vi.fn(),
        assets: { put: vi.fn() },
        deleteAsset: vi.fn(),
        saveOutput: vi.fn(),
        deleteOutput: vi.fn(),
    }
}));

vi.mock('../../../utils/logger', () => ({
    logger: {
        info: vi.fn(),
        error: vi.fn(),
        warn: vi.fn(),
        debug: vi.fn(),
    }
}));

vi.mock('../../../runtime/state-sync/sync.outbox', () => ({
    Outbox: {
        enqueue: vi.fn(),
        getPending: vi.fn().mockResolvedValue([]),
        countPending: vi.fn().mockResolvedValue(0),
        markProcessing: vi.fn(),
        remove: vi.fn(),
        updateRetry: vi.fn(),
    }
}));

describe('SyncCoordinator', () => {
    let coordinator: SyncCoordinator;

    beforeEach(() => {
        vi.clearAllMocks();
        // Reset singleton (hacky but needed for fresh state if possible, or just rely on mocks)
        // Since SyncCoordinator is a singleton, we might need to access the instance directly or mock the import
        coordinator = (SyncCoordinator as any).getInstance();
    });

    it('should successfully commit a save operation', async () => {
        const payload = { id: 'p1', name: 'Test Project' };

        await coordinator.commit({
            entityType: 'project',
            entityId: 'p1',
            payload,
            operation: 'save'
        });

        // The handler in SyncCoordinator calls saveProject(payload), ignoring id
        expect(vault.saveProject).toHaveBeenCalledWith(payload);
        expect(useSyncStore.getState().hasErrors).toBe(false);
    });

    it('should enqueue to outbox on failure', async () => {
        const error = new Error('Network Error');
        vi.mocked(vault.saveProject).mockRejectedValueOnce(error);

        await coordinator.commit({
            entityType: 'project',
            entityId: 'p1',
            payload: {},
            operation: 'save'
        });

        expect(Outbox.enqueue).toHaveBeenCalledWith(
            'project',
            'p1',
            {},
            expect.stringContaining('Network Error')
        );
        expect(useSyncStore.getState().hasErrors).toBe(true);
    });

    it('should handle delete operations', async () => {
        await coordinator.commit({
            entityType: 'scene',
            entityId: 's1',
            operation: 'delete'
        });

        expect(vault.deleteScene).toHaveBeenCalledWith('s1');
    });
});
