/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { CreativeSession } from '../core/types';
import { vault } from '../../stage/vault/StageVault';
import { StageProject, StageScene } from '../../stage/core/types';

export class AssetBridge {

    /**
     * Export the Creative Director session as a new Project in Stage
     */
    public static async exportToStage(session: CreativeSession): Promise<string> {
        if (!session.strategy) {
            throw new Error('Cannot export without a strategy');
        }

        const projectId = crypto.randomUUID();
        const projectTitle = session.strategy.coreIdea.headline || 'Creative Project';

        // 1. Create Project
        const project: StageProject = {
            id: projectId,
            title: projectTitle,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            activeSceneId: null,
            language: 'en',
            settings: {
                autoSave: true,
                defaultEnvironment: 'studio',
                defaultLightingIntensity: 80,
                exportQuality: 'high'
            }
        };

        // 2. Create Initial Scene from Direction
        const sceneId = crypto.randomUUID();
        const moodboard = session.moodboard;

        // Map moodboard choice to stage settings (simplified mapping)
        const lightingMood = moodboard?.lighting[0]?.value || 'balanced';
        const environmentType = moodboard?.composition[0]?.value.toLowerCase().includes('outdoor') ? 'outdoor' : 'studio';

        const scene: StageScene = {
            id: sceneId,
            projectId,
            title: 'Concept Scene 1',
            status: 'DRAFT',
            createdAt: Date.now(),
            updatedAt: Date.now(),
            designAssetId: null,
            sceneSpec: {
                environmentMode: environmentType as any,
                lightingIntensity: 80,
                lightingSource: 'studio',
                lightingDirection: 'front',
                lightingMood: 'vibrant',
                lightingTemperature: 5500,
                cameraDistance: 'medium',
                cameraAngle: 'eye-level',
                cameraFocus: 50,
                materialType: 'matte',
                materialFinish: 'smooth',
                materialReflectivity: 30,
                materialTransparency: 0,
                constraints: session.strategy.avoid || []
            },
            targetObject: {
                type: 'CUSTOM',
                name: session.strategy.coreIdea.headline || 'Creative Asset',
                prompt: `A ${session.strategy.coreIdea.description}, ${session.strategy.visualLanguage.style}`,
            },
            outputs: {
                pinnedOutputId: null,
                lastOutputId: null
            },
            meta: {
                tags: session.strategy.visualLanguage.keywords,
                notes: `Core Idea: ${session.strategy.coreIdea.headline}\nDifferentiation: ${session.strategy.differentiation}`
            }
        };

        project.activeSceneId = sceneId;

        // 3. Persist to Vault
        await vault.saveProject(project);
        await vault.saveScene(scene);

        console.log(`[AssetBridge] Exported project ${projectId} to Stage`);
        return projectId;
    }
}
