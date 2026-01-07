/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import Dexie, { Table } from 'dexie';
import type { IconHistoryEntry, IconAssetBlob } from '../types';

class IconsmithVault extends Dexie {
  history!: Table<IconHistoryEntry>;
  assetBlobs!: Table<IconAssetBlob>;

  constructor() {
    super('PixelForgeIconsmithVault');

    /* Fix: Cast 'this' to any to resolve property 'version' not found error during Dexie initialization */
    (this as any).version(2).stores({
      history: 'id, projectId, createdAt, version, parentId',
      assetBlobs: 'id, mimeType, createdAt'
    });
  }

  /**
   * Save an icon to history
   */
  async saveIcon(entry: IconHistoryEntry): Promise<void> {
    await this.history.put(entry);
  }

  /**
   * Get icon by ID
   */
  async getIcon(id: string): Promise<IconHistoryEntry | undefined> {
    return await this.history.get(id);
  }

  /**
   * List recent history with pagination
   */
  async listHistory(limit: number = 50): Promise<IconHistoryEntry[]> {
    return await this.history
      .orderBy('createdAt')
      .reverse()
      .limit(limit)
      .toArray();
  }

  /**
   * Get refinement chain for an icon
   * Returns array ordered from root parent to current
   */
  async getIconChain(id: string): Promise<IconHistoryEntry[]> {
    const entry = await this.history.get(id);
    if (!entry) return [];

    const chain: IconHistoryEntry[] = [entry];
    let current = entry;

    // Walk up the parent chain
    while (current.parentId) {
      const parent = await this.history.get(current.parentId);
      if (!parent) break;
      chain.unshift(parent);
      current = parent;
    }

    return chain;
  }

  /**
   * Get all children of a parent icon (refinements)
   */
  async getIconChildren(parentId: string): Promise<IconHistoryEntry[]> {
    return await this.history
      .where('parentId')
      .equals(parentId)
      .sortBy('createdAt');
  }

  /**
   * Delete icon and all its children
   */
  async deleteIcon(id: string): Promise<void> {
    // Get all children recursively
    const deleteRecursive = async (iconId: string) => {
      const children = await this.getIconChildren(iconId);
      for (const child of children) {
        await deleteRecursive(child.id);
      }
      await this.history.delete(iconId);
      // Also delete associated blobs
      await this.assetBlobs.where('id').startsWith(iconId).delete();
    };

    await deleteRecursive(id);
  }

  /**
   * Save asset blob (PNG/SVG)
   */
  async saveAssetBlob(id: string, blob: Blob, mimeType: string): Promise<void> {
    await this.assetBlobs.put({
      id,
      blob,
      mimeType,
      size: blob.size,
      createdAt: Date.now()
    });
  }

  /**
   * Get asset blob by ID
   */
  async getAssetBlob(id: string): Promise<Blob | null> {
    const asset = await this.assetBlobs.get(id);
    return asset?.blob || null;
  }

  /**
   * Clear old entries (keep last N)
   */
  async pruneHistory(keepLast: number = 50): Promise<number> {
    const all = await this.history
      .orderBy('createdAt')
      .reverse()
      .toArray();

    if (all.length <= keepLast) return 0;

    const toDelete = all.slice(keepLast);
    for (const entry of toDelete) {
      await this.deleteIcon(entry.id);
    }

    return toDelete.length;
  }

  /**
   * Get total storage size estimate
   */
  async getStorageSize(): Promise<{ historyCount: number; blobCount: number; totalBlobSize: number }> {
    const historyCount = await this.history.count();
    const blobs = await this.assetBlobs.toArray();
    const blobCount = blobs.length;
    const totalBlobSize = blobs.reduce((sum, b) => sum + b.size, 0);

    return { historyCount, blobCount, totalBlobSize };
  }
}

export const iconsmithVault = new IconsmithVault();