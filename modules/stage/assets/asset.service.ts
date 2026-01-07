/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Asset Management Service
 * Handles design/reference/output asset operations with blob storage
 */

import { StageAsset } from '../core/types';
import { StageVault } from '../vault/StageVault';
import { useStageStore } from '../store';
import { StageEventBus, StageEventType } from '../core/StageEvents';
import { ObjectURLManager } from '../../../utils/ObjectURLManager';
import {
    touchAsset,
    safeAssetSave,
} from '../vault/StageVaultGC';
import { logger } from '../../../utils/logger';

// ============================================
// Thumbnail Generation Config
// ============================================
const THUMBNAIL_MAX_SIZE = 256;
const THUMBNAIL_QUALITY = 0.8;

// ============================================
// Asset Service Class
// ============================================
export class AssetService {
    private vault: StageVault;
    private eventBus: StageEventBus;
    private static instance: AssetService;

    private constructor() {
        this.vault = new StageVault();
        this.eventBus = StageEventBus.getInstance();
    }

    static getInstance(): AssetService {
        if (!AssetService.instance) {
            AssetService.instance = new AssetService();
        }
        return AssetService.instance;
    }

    // ==========================================
    // Design Asset Upload
    // ==========================================
    async uploadDesignAsset(
        file: File,
        projectId: string,
        sceneId: string
    ): Promise<StageAsset> {
        const id = crypto.randomUUID();
        const mime = file.type;

        // Create blob from file
        const blob = new Blob([await file.arrayBuffer()], { type: mime });

        // Get image dimensions
        const dimensions = await this.getImageDimensions(blob);

        // Create asset metadata with GC lifecycle
        const now = Date.now();
        const asset: StageAsset = {
            id,
            projectId,
            sceneId,
            kind: 'DESIGN',
            name: file.name,
            mime,
            size: file.size,
            width: dimensions.width,
            height: dimensions.height,
            createdAt: now,
            blobRef: 'indexeddb',
            hash: await this.hashBlob(blob),
            // GC metadata
            status: 'draft',
            lastAccessedAt: now,
            updatedAt: now,
        };

        // Store asset with blob in vault (with quota handling)
        const saveResult = await safeAssetSave(asset, blob);
        if (!saveResult.success) {
            logger.storage?.error('Failed to save design asset', { assetId: id, error: saveResult.error });
            throw new Error(saveResult.error || 'Storage save failed');
        }

        // Generate and save thumbnail
        await this.saveThumbnail(id, blob);

        // Update store
        useStageStore.getState().addAsset(asset);
        useStageStore.getState().setDesignAsset(sceneId, id);

        // Emit event
        this.eventBus.publish(StageEventType.DESIGN_UPLOADED, { assetId: id } as any);

        return asset;
    }

    // ==========================================
    // Reference Image Upload
    // ==========================================
    async uploadReferenceImage(
        file: File,
        projectId: string,
        sceneId: string
    ): Promise<StageAsset> {
        const id = crypto.randomUUID();
        const blob = new Blob([await file.arrayBuffer()], { type: file.type });

        const dimensions = await this.getImageDimensions(blob);

        const now = Date.now();
        const asset: StageAsset = {
            id,
            projectId,
            sceneId,
            kind: 'REFERENCE',
            name: file.name,
            mime: file.type,
            size: file.size,
            width: dimensions.width,
            height: dimensions.height,
            createdAt: now,
            blobRef: 'indexeddb',
            // GC metadata
            status: 'draft',
            lastAccessedAt: now,
            updatedAt: now,
        };

        const saveResult = await safeAssetSave(asset, blob);
        if (!saveResult.success) {
            throw new Error(saveResult.error || 'Storage save failed');
        }
        useStageStore.getState().addAsset(asset);

        return asset;
    }

    // ==========================================
    // Output Image Storage
    // ==========================================
    async storeOutputImage(
        imageData: Blob | ArrayBuffer | string,
        projectId: string,
        sceneId: string,
        name: string
    ): Promise<StageAsset> {
        const id = crypto.randomUUID();
        let blob: Blob;

        if (typeof imageData === 'string') {
            // Base64 string
            const response = await fetch(imageData);
            blob = await response.blob();
        } else if (imageData instanceof Blob) {
            blob = imageData;
        } else {
            blob = new Blob([imageData]);
        }

        // Generate thumbnail
        await this.saveThumbnail(id, blob);

        const dimensions = await this.getImageDimensions(blob);

        const now = Date.now();
        const asset: StageAsset = {
            id,
            projectId,
            sceneId,
            kind: 'OUTPUT',
            name,
            mime: blob.type || 'image/png',
            size: blob.size,
            width: dimensions.width,
            height: dimensions.height,
            createdAt: now,
            blobRef: 'indexeddb',
            // GC metadata - outputs are more valuable
            status: 'draft',
            lastAccessedAt: now,
            updatedAt: now,
        };

        const saveResult = await safeAssetSave(asset, blob);
        if (!saveResult.success) {
            throw new Error(saveResult.error || 'Storage save failed');
        }
        useStageStore.getState().addAsset(asset);

        return asset;
    }

    // ==========================================
    // Get Asset Blob
    // ==========================================
    async getAssetBlob(assetId: string): Promise<Blob | null> {
        const blob = await this.vault.getAssetBlob(assetId);
        if (blob) {
            // Touch asset to update lastAccessedAt for GC
            touchAsset(assetId).catch(() => { });
        }
        return blob || null;
    }

    // ==========================================
    // Get Asset URL (creates object URL via registry)
    // ==========================================
    async getAssetUrl(assetId: string, ownerKey: string = 'assetService'): Promise<string | null> {
        const blob = await this.getAssetBlob(assetId);
        if (!blob) return null;
        return ObjectURLManager.create(blob, ownerKey, `asset:${assetId}`);
    }

    // ==========================================
    // Get Thumbnail URL (creates object URL via registry)
    // ==========================================
    async getThumbnailUrl(assetId: string, ownerKey: string = 'assetService'): Promise<string | null> {
        const thumbId = `${assetId}_thumb`;
        const blob = await this.vault.getAssetBlob(thumbId);
        if (!blob) {
            // Fallback to original asset
            return this.getAssetUrl(assetId, ownerKey);
        }
        return ObjectURLManager.create(blob, ownerKey, `thumb:${assetId}`);
    }

    // ==========================================
    // Delete Asset
    // ==========================================
    async deleteAsset(assetId: string): Promise<void> {
        // Delete asset blob
        await this.vault.deleteAsset(assetId);

        // Delete thumbnail if exists
        try {
            await this.vault.deleteAsset(`${assetId}_thumb`);
        } catch {
            // Thumbnail may not exist
        }

        // Remove from store
        useStageStore.getState().removeAsset(assetId);
    }

    // ==========================================
    // Utility Methods
    // ==========================================

    private async saveThumbnail(assetId: string, blob: Blob): Promise<void> {
        const thumbnailBlob = await this.generateThumbnail(blob);
        if (thumbnailBlob) {
            const thumbAsset: StageAsset = {
                id: `${assetId}_thumb`,
                projectId: '',
                sceneId: '',
                kind: 'REFERENCE', // Thumbnails are generic, can use REFERENCE kind
                name: 'thumbnail',
                mime: 'image/jpeg',
                size: thumbnailBlob.size,
                width: THUMBNAIL_MAX_SIZE, // Approximate, actual might be smaller
                height: THUMBNAIL_MAX_SIZE, // Approximate, actual might be smaller
                createdAt: Date.now(),
                blobRef: 'indexeddb'
            };
            await this.vault.saveAsset(thumbAsset, thumbnailBlob);
        }
    }

    private async getImageDimensions(blob: Blob): Promise<{ width: number; height: number }> {
        return new Promise((resolve) => {
            const img = new Image();
            const url = ObjectURLManager.create(blob, 'assetService:temp', 'getImageDimensions');
            img.onload = () => {
                resolve({ width: img.naturalWidth, height: img.naturalHeight });
                ObjectURLManager.release(url);
            };
            img.onerror = () => {
                resolve({ width: 0, height: 0 });
                ObjectURLManager.release(url);
            };
            img.src = url;
        });
    }

    private async generateThumbnail(blob: Blob): Promise<Blob | null> {
        return new Promise((resolve) => {
            const img = new Image();
            const url = ObjectURLManager.create(blob, 'assetService:temp', 'generateThumbnail');
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        ObjectURLManager.release(url);
                        resolve(null);
                        return;
                    }

                    // Calculate thumbnail dimensions
                    let { width, height } = { width: img.naturalWidth, height: img.naturalHeight };
                    if (width > height) {
                        if (width > THUMBNAIL_MAX_SIZE) {
                            height = Math.round((height * THUMBNAIL_MAX_SIZE) / width);
                            width = THUMBNAIL_MAX_SIZE;
                        }
                    } else {
                        if (height > THUMBNAIL_MAX_SIZE) {
                            width = Math.round((width * THUMBNAIL_MAX_SIZE) / height);
                            height = THUMBNAIL_MAX_SIZE;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    ctx.drawImage(img, 0, 0, width, height);

                    canvas.toBlob(
                        (thumbBlob) => {
                            ObjectURLManager.release(url);
                            resolve(thumbBlob);
                        },
                        'image/jpeg',
                        THUMBNAIL_QUALITY
                    );
                } catch (e) {
                    console.error('[AssetService] Thumbnail generation failed:', e);
                    ObjectURLManager.release(url);
                    resolve(null);
                }
            };
            img.onerror = () => {
                ObjectURLManager.release(url);
                resolve(null);
            };
            img.src = url;
        });
    }

    private async hashBlob(blob: Blob): Promise<string> {
        try {
            const buffer = await blob.arrayBuffer();
            const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        } catch {
            return '';
        }
    }
}

// Export singleton
export const assetService = AssetService.getInstance();
