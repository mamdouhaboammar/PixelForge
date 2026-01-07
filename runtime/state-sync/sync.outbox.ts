/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { vault } from '../../modules/stage/vault/StageVault';
import { OutboxItem, SyncEntityType } from './sync.types';
import { logger } from '../../utils/logger';

export class Outbox {
    /**
     * Enqueue a failed item to the outbox
     */
    static async enqueue(
        entityType: SyncEntityType,
        entityId: string,
        payload: any,
        error?: string
    ): Promise<void> {
        try {
            const item: Omit<OutboxItem, 'id'> = {
                entityType,
                entityId,
                payload,
                timestamp: Date.now(),
                retryCount: 0,
                status: 'pending',
                lastError: error
            };

            await vault.outbox.add(item as OutboxItem);
            logger.storage.info(`[Outbox] Enqueued item: ${entityType}/${entityId}`);
        } catch (e) {
            logger.storage.error('[Outbox] Failed to enqueue item (Critical Failure)', e);
            // If outbox fails, we are in deep trouble. 
            // In a real scenario, we might try localStorage fallback.
        }
    }

    /**
     * Get all pending items
     */
    static async getPending(): Promise<OutboxItem[]> {
        return await vault.outbox
            .where('status')
            .equals('pending')
            .sortBy('timestamp');
    }

    /**
     * Mark item as processing
     */
    static async markProcessing(id: string): Promise<void> {
        await vault.outbox.update(id, { status: 'processing' });
    }

    /**
     * Delete item (success case)
     */
    static async remove(id: string): Promise<void> {
        await vault.outbox.delete(id);
    }

    /**
     * Update item retry count and error
     */
    static async updateRetry(id: string, error: string, retryCount: number): Promise<void> {
        await vault.outbox.update(id, {
            status: 'pending', // Re-queue
            lastError: error,
            retryCount,
            timestamp: Date.now() // Back of the line? Or keep original? Let's bump time to avoid immediate retry loops
        });
    }

    /**
     * Mark as permanently failed
     */
    static async markFailed(id: string, error: string): Promise<void> {
        await vault.outbox.update(id, {
            status: 'failed',
            lastError: error
        });
    }

    /**
     * Count pending items
     */
    static async countPending(): Promise<number> {
        return await vault.outbox.where('status').equals('pending').count();
    }
}