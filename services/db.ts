/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import Dexie, { Table } from 'dexie';
import { HistoryItem, UpscaleJob, DirectorProject, SessionData } from '../types';
import { AppEvent } from '../core/EventTypes';
import { logger } from '../utils/logger';

/**
 * Image Blob Storage Entry
 * FIX-04: Store images as Blobs instead of base64 strings
 * - Reduces memory usage by ~33%
 * - Faster IndexedDB operations
 * - Better for large images
 */
export interface ImageBlobEntry {
  id: string;           // Unique identifier (e.g., hash or UUID)
  blob: Blob;           // Actual image data
  mimeType: string;     // e.g., 'image/png', 'image/jpeg'
  size: number;         // Blob size in bytes
  createdAt: number;    // Timestamp
  refCount: number;     // Reference count for garbage collection
}

/**
 * History item with Blob references instead of inline base64
 */
export interface HistoryItemV2 {
  id: string;
  toolId: string;
  originalImageId?: string;  // Reference to imageBlobs table
  generatedImageId: string;  // Reference to imageBlobs table
  timestamp: number;
  concepts?: any[];
  mockupData?: any;
}

class PixelForgeDB extends Dexie {
  history!: Table<HistoryItem>;
  queue!: Table<UpscaleJob>;
  events!: Table<AppEvent>;
  vault!: Table<DirectorProject>;
  sessions!: Table<SessionData>;
  imageBlobs!: Table<ImageBlobEntry>;  // FIX-04: New table for Blob storage

  constructor() {
    super('pixelforge_db');

    // Version 6: Add imageBlobs table for optimized storage
    (this as any).version(6).stores({
      history: 'id, toolId, timestamp',
      queue: 'id, status, timestamp',
      events: 'id, type, source, timestamp, [type+timestamp]',
      vault: 'id, type, createdAt',
      sessions: 'id, toolId, lastActive',
      imageBlobs: 'id, createdAt, refCount'  // FIX-04: Blob storage table
    });

    // Keep version 5 for backwards compatibility
    (this as any).version(5).stores({
      history: 'id, toolId, timestamp',
      queue: 'id, status, timestamp',
      events: 'id, type, source, timestamp, [type+timestamp]',
      vault: 'id, type, createdAt',
      sessions: 'id, toolId, lastActive'
    });
  }
}

export const db = new PixelForgeDB();

// ============================================
// FIX-04: Blob Storage Helper Functions
// ============================================

/**
 * Convert base64 string to Blob
 */
export const base64ToBlob = (base64: string): Blob => {
  // Handle data URL format
  const [header, data] = base64.includes(',')
    ? base64.split(',')
    : ['data:image/png;base64', base64];

  const mimeMatch = header.match(/data:([^;]+)/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';

  const byteCharacters = atob(data);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mimeType });
};

/**
 * Convert Blob to base64 string (for compatibility with existing code)
 */
export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

/**
 * Generate a hash ID for an image (for deduplication)
 */
export const generateImageHash = async (data: string | Blob): Promise<string> => {
  let arrayBuffer: ArrayBuffer;

  if (typeof data === 'string') {
    // It's a base64 string
    const base64Data = data.includes(',') ? data.split(',')[1] : data;
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    arrayBuffer = bytes.buffer;
  } else {
    // It's a Blob
    arrayBuffer = await data.arrayBuffer();
  }

  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
};

/**
 * Store an image as a Blob and return its ID
 */
export const storeImageBlob = async (base64OrBlob: string | Blob): Promise<string> => {
  try {
    const blob = typeof base64OrBlob === 'string'
      ? base64ToBlob(base64OrBlob)
      : base64OrBlob;

    const id = await generateImageHash(blob);

    // Check if already exists (deduplication)
    const existing = await db.imageBlobs.get(id);
    if (existing) {
      // Increment reference count
      await db.imageBlobs.update(id, { refCount: existing.refCount + 1 });
      return id;
    }

    // Store new blob
    await db.imageBlobs.put({
      id,
      blob,
      mimeType: blob.type || 'image/png',
      size: blob.size,
      createdAt: Date.now(),
      refCount: 1
    });

    logger.db.info(`Stored image ${id} (${(blob.size / 1024).toFixed(1)}KB)`);
    return id;
  } catch (error) {
    logger.db.error('Failed to store blob', error);
    throw error;
  }
};

/**
 * Retrieve an image Blob by ID and convert to base64
 */
export const getImageBlob = async (id: string): Promise<string | null> => {
  try {
    const entry = await db.imageBlobs.get(id);
    if (!entry) return null;
    return await blobToBase64(entry.blob);
  } catch (error) {
    logger.db.error('Failed to retrieve blob', error);
    return null;
  }
};

/**
 * Decrement reference count and delete if zero
 */
export const releaseImageBlob = async (id: string): Promise<void> => {
  try {
    const entry = await db.imageBlobs.get(id);
    if (!entry) return;

    if (entry.refCount <= 1) {
      await db.imageBlobs.delete(id);
      logger.db.info(`Deleted image ${id}`);
    } else {
      await db.imageBlobs.update(id, { refCount: entry.refCount - 1 });
    }
  } catch (error) {
    logger.db.error('Failed to release blob', error);
  }
};

/**
 * Get total storage used by image blobs
 */
export const getImageBlobStorageStats = async (): Promise<{ count: number; totalBytes: number }> => {
  try {
    const allBlobs = await db.imageBlobs.toArray();
    const totalBytes = allBlobs.reduce((sum, b) => sum + b.size, 0);
    return { count: allBlobs.length, totalBytes };
  } catch (error) {
    return { count: 0, totalBytes: 0 };
  }
};

/**
 * Clean up orphaned blobs (refCount = 0)
 */
export const cleanupOrphanedBlobs = async (): Promise<number> => {
  try {
    const orphans = await db.imageBlobs.where('refCount').equals(0).toArray();
    for (const orphan of orphans) {
      await db.imageBlobs.delete(orphan.id);
    }
    if (orphans.length > 0) {
      logger.db.info(`Cleaned up ${orphans.length} orphaned blobs`);
    }
    return orphans.length;
  } catch (error) {
    logger.db.error('Cleanup failed', error);
    return 0;
  }
};

// ============================================
// Original Functions (with Blob storage integration)
// ============================================

export const saveToDb = async (item: HistoryItem) => {
  try {
    // Optionally store images as blobs (backwards compatible)
    // For now, keep original behavior but add blob storage option
    await db.history.put(item);
    const count = await db.history.count();
    if (count > 50) {
      const oldest = await db.history.orderBy('timestamp').first();
      if (oldest) {
        await db.history.delete(oldest.id);
      }
    }
  } catch (error) {
    logger.db.error('Failed to save to DB', error);
  }
};

/**
 * Save history item with optimized Blob storage
 */
export const saveToDbOptimized = async (item: HistoryItem): Promise<void> => {
  try {
    // Store images as blobs
    const originalImageId = item.originalImage
      ? await storeImageBlob(item.originalImage).catch(() => undefined)
      : undefined;
    const generatedImageId = await storeImageBlob(item.generatedImage);

    // Store history with blob references
    // Keep original base64 for backwards compatibility, but store blob refs
    await db.history.put({
      ...item,
      // Store blob IDs in the item for future use
      // @ts-ignore - extending the interface dynamically
      _originalBlobId: originalImageId,
      // @ts-ignore
      _generatedBlobId: generatedImageId,
    });

    // Cleanup old entries
    const count = await db.history.count();
    if (count > 50) {
      const oldest = await db.history.orderBy('timestamp').first();
      if (oldest) {
        // Release blob references before deleting
        // @ts-ignore
        if (oldest._originalBlobId) await releaseImageBlob(oldest._originalBlobId);
        // @ts-ignore
        if (oldest._generatedBlobId) await releaseImageBlob(oldest._generatedBlobId);
        await db.history.delete(oldest.id);
      }
    }

    logger.db.info('Saved optimized history item with blob storage');
  } catch (error) {
    logger.db.error('Failed to save optimized to DB', error);
    // Fallback to original method
    await saveToDb(item);
  }
};

export const getHistoryFromDb = async (toolId?: string): Promise<HistoryItem[]> => {
  try {
    if (toolId) {
      return await db.history.where('toolId').equals(toolId).reverse().sortBy('timestamp');
    }
    return await db.history.orderBy('timestamp').reverse().toArray();
  } catch (error) {
    logger.db.error('Failed to fetch history', error);
    return [];
  }
};

// Queue Methods
export const addJobToQueue = async (job: UpscaleJob) => {
  try {
    await db.queue.put(job);
  } catch (e) {
    logger.db.error('Queue add error', e);
  }
}

export const updateJobStatus = async (id: string, status: UpscaleJob['status'], resultImage?: string, error?: string) => {
  try {
    await db.queue.update(id, { status, resultImage, error });
  } catch (e) {
    logger.db.error('Queue update error', e);
  }
}

export const getQueue = async (): Promise<UpscaleJob[]> => {
  try {
    return await db.queue.orderBy('timestamp').reverse().toArray();
  } catch (e) {
    return [];
  }
}

export const clearQueue = async () => {
  await db.queue.clear();
}

// Vault Methods
export const saveToVault = async (project: DirectorProject) => {
  try {
    await db.vault.put(project);
  } catch (e) {
    logger.db.error('Vault save error', e);
  }
}

export const getVaultProjects = async (): Promise<DirectorProject[]> => {
  try {
    return await db.vault.orderBy('createdAt').reverse().toArray();
  } catch (e) {
    return [];
  }
}

// Session Methods (Smart Storage Layer)
export const saveSessionSnapshot = async (data: SessionData) => {
  try {
    await db.sessions.put(data);
    const count = await db.sessions.count();
    if (count > 20) {
      const oldest = await db.sessions.orderBy('lastActive').first();
      if (oldest) await db.sessions.delete(oldest.id);
    }
  } catch (e) {
    logger.db.error('Session Snapshot failed', e);
  }
}

export const getLastSession = async (toolId?: string): Promise<SessionData | undefined> => {
  if (toolId) {
    return await db.sessions.where('toolId').equals(toolId).reverse().sortBy('lastActive').then(res => res[0]);
  }
  return await db.sessions.orderBy('lastActive').last();
}

export const getAllSessions = async (): Promise<SessionData[]> => {
  return await db.sessions.orderBy('lastActive').reverse().toArray();
}