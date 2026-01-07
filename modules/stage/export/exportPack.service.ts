
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Export Pack Service
 * Generate ZIP exports with project data, scenes, assets, and outputs
 */

import JSZip from 'jszip';
import { vault } from '../vault/StageVault';
import {
    StageProject,
    StageScene,
    StageAsset,
    StageOutput
} from '../core/types';
import { ObjectURLManager } from '../../../utils/ObjectURLManager';

// ============================================
// Export Manifest Types
// ============================================
export interface ExportManifest {
    version: '2.0';
    exportedAt: number;
    projectId: string;
    projectTitle: string;
    sceneCount: number;
    outputCount: number;
    assetCount: number;
}

export interface ExportedProject {
    manifest: ExportManifest;
    project: StageProject;
    scenes: StageScene[];
}

// ============================================
// Export Pack Service
// ============================================
export class ExportPackService {

    /**
     * Generate a complete export pack as a ZIP blob
     */
    async generateExportPack(projectId: string): Promise<Blob> {
        const zip = new JSZip();

        // 1. Load project
        const project = await vault.getProject(projectId);
        if (!project) {
            throw new Error(`Project ${projectId} not found`);
        }

        // 2. Load scenes
        const scenes = await vault.listScenesByProject(projectId);

        // 3. Load all outputs for all scenes
        const outputs: StageOutput[] = [];
        for (const scene of scenes) {
            const sceneOutputs = await vault.listOutputsByScene(scene.id);
            outputs.push(...sceneOutputs);
        }

        // 4. Load all assets
        const assetIds = new Set<string>();
        for (const scene of scenes) {
            if (scene.designAssetId) {
                assetIds.add(scene.designAssetId);
            }
        }
        for (const output of outputs) {
            assetIds.add(output.assetId);
        }

        const assets: StageAsset[] = [];
        for (const assetId of assetIds) {
            const asset = await vault.getProjectAsset(assetId);
            if (asset) {
                assets.push(asset);
            }
        }

        // 5. Create manifest
        const manifest: ExportManifest = {
            version: '2.0',
            exportedAt: Date.now(),
            projectId: project.id,
            projectTitle: project.title,
            sceneCount: scenes.length,
            outputCount: outputs.length,
            assetCount: assets.length
        };

        // 6. Add manifest
        zip.file('manifest.json', JSON.stringify(manifest, null, 2));

        // 7. Add project
        zip.file('project.json', JSON.stringify(project, null, 2));

        // 8. Add scenes
        const scenesFolder = zip.folder('scenes');
        for (const scene of scenes) {
            scenesFolder?.file(`${scene.id}.json`, JSON.stringify(scene, null, 2));
        }

        // 9. Add outputs metadata
        const outputsFolder = zip.folder('outputs');
        for (const output of outputs) {
            outputsFolder?.file(`${output.id}.json`, JSON.stringify(output, null, 2));
        }

        // 10. Add asset metadata
        const assetsFolder = zip.folder('assets');
        for (const asset of assets) {
            assetsFolder?.file(`${asset.id}.json`, JSON.stringify(asset, null, 2));
        }

        // 11. Add asset blobs
        const blobsFolder = zip.folder('blobs');
        for (const asset of assets) {
            const blob = await vault.getAssetBlob(asset.id);
            if (blob) {
                const extension = this.getExtensionFromMime(asset.mime);
                blobsFolder?.file(`${asset.id}${extension}`, blob);
            }
        }

        // 12. Generate ZIP
        return zip.generateAsync({
            type: 'blob',
            compression: 'DEFLATE',
            compressionOptions: { level: 6 }
        });
    }

    /**
     * Download export pack
     */
    async downloadExportPack(projectId: string, filename?: string): Promise<void> {
        const project = await vault.getProject(projectId);
        const blob = await this.generateExportPack(projectId);

        const name = filename || `${project?.title || 'project'}_${Date.now()}.zip`;
        this.downloadBlob(blob, name);
    }

    /**
     * Reimport a project from ZIP
     */
    async reimportFromZip(file: File): Promise<StageProject> {
        const zip = await JSZip.loadAsync(file);

        // 1. Read manifest
        const manifestFile = zip.file('manifest.json');
        if (!manifestFile) {
            throw new Error('Invalid export pack: missing manifest.json');
        }
        /* Fix: Cast JSZip object to access async method */
        const manifest: ExportManifest = JSON.parse(await (manifestFile as any).async('string'));

        // 2. Read project
        const projectFile = zip.file('project.json');
        if (!projectFile) {
            throw new Error('Invalid export pack: missing project.json');
        }
        /* Fix: Cast JSZip object to access async method */
        const project: StageProject = JSON.parse(await (projectFile as any).async('string'));

        // Generate new ID to avoid conflicts
        const newProjectId = crypto.randomUUID();
        project.id = newProjectId;
        project.createdAt = Date.now();
        project.updatedAt = Date.now();

        // 3. Read scenes
        const scenesFolder = zip.folder('scenes');
        const scenes: StageScene[] = [];
        const sceneIdMap = new Map<string, string>();

        if (scenesFolder) {
            const sceneFiles = scenesFolder.filter((_, file) => file.name.endsWith('.json'));
            for (const file of Object.values(sceneFiles)) {
                /* Fix: Cast JSZip object to access async method */
                const sceneData: StageScene = JSON.parse(await (file as any).async('string'));
                const oldId = sceneData.id;
                const newId = crypto.randomUUID();
                sceneIdMap.set(oldId, newId);

                sceneData.id = newId;
                sceneData.projectId = newProjectId;
                scenes.push(sceneData);
            }
        }

        // Update active scene ID
        if (project.activeSceneId && sceneIdMap.has(project.activeSceneId)) {
            project.activeSceneId = sceneIdMap.get(project.activeSceneId)!;
        } else if (scenes.length > 0) {
            project.activeSceneId = scenes[0].id;
        }

        // 4. Read assets and blobs
        const assetsFolder = zip.folder('assets');
        const blobsFolder = zip.folder('blobs');
        const assetIdMap = new Map<string, string>();

        if (assetsFolder && blobsFolder) {
            const assetFiles = assetsFolder.filter((_, file) => file.name.endsWith('.json'));

            for (const file of Object.values(assetFiles)) {
                /* Fix: Cast JSZip object to access async method */
                const assetData: StageAsset = JSON.parse(await (file as any).async('string'));
                const oldId = assetData.id;
                const newId = crypto.randomUUID();
                assetIdMap.set(oldId, newId);

                // Find blob file
                const extension = this.getExtensionFromMime(assetData.mime);
                const blobFile = blobsFolder.file(`${oldId}${extension}`);

                if (blobFile) {
                    /* Fix: Cast JSZip object to access async method */
                    const blobData = await (blobFile as any).async('blob');

                    assetData.id = newId;
                    assetData.projectId = newProjectId;

                    // Update scene ID if present
                    if (assetData.sceneId && sceneIdMap.has(assetData.sceneId)) {
                        assetData.sceneId = sceneIdMap.get(assetData.sceneId)!;
                    }

                    await vault.saveAsset(assetData, blobData);
                }
            }
        }

        // 5. Update scene asset references
        for (const scene of scenes) {
            if (scene.designAssetId && assetIdMap.has(scene.designAssetId)) {
                scene.designAssetId = assetIdMap.get(scene.designAssetId)!;
            }
        }

        // 6. Save project and scenes
        await vault.saveProject(project);
        for (const scene of scenes) {
            await vault.saveScene(scene);
        }

        // 7. Read and save outputs
        const outputsFolder = zip.folder('outputs');
        if (outputsFolder) {
            const outputFiles = outputsFolder.filter((_, file) => file.name.endsWith('.json'));

            for (const file of Object.values(outputFiles)) {
                /* Fix: Cast JSZip object to access async method */
                const outputData: StageOutput = JSON.parse(await (file as any).async('string'));

                outputData.id = crypto.randomUUID();
                outputData.projectId = newProjectId;

                if (sceneIdMap.has(outputData.sceneId)) {
                    outputData.sceneId = sceneIdMap.get(outputData.sceneId)!;
                }

                if (assetIdMap.has(outputData.assetId)) {
                    outputData.assetId = assetIdMap.get(outputData.assetId)!;
                }

                await vault.saveOutput(outputData);
            }
        }

        return project;
    }

    // ==========================================
    // Helpers
    // ==========================================

    private getExtensionFromMime(mime: string): string {
        const mimeMap: Record<string, string> = {
            'image/png': '.png',
            'image/jpeg': '.jpg',
            'image/webp': '.webp',
            'image/gif': '.gif',
            'image/svg+xml': '.svg'
        };
        return mimeMap[mime] || '.bin';
    }

    private downloadBlob(blob: Blob, filename: string): void {
        const url = ObjectURLManager.create(blob, 'exportPack', 'downloadBlob');
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        requestAnimationFrame(() => ObjectURLManager.release(url));
    }
}

// ============================================
// Singleton Instance
// ============================================
export const exportPackService = new ExportPackService();
