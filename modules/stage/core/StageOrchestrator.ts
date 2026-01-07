/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { StageEventBus, StageEventType } from './StageEvents';
import { StageSession, Scene, TargetObject, DesignAsset, AISuggestion } from '../scene/SceneModel';
import { vault } from '../vault/StageVault';
import { DesignAnalyzer } from '../design/DesignAnalyzer';
import { PromptObjectGenerator } from '../objects/PromptObjectGenerator';
import { StageDirectorAI } from '../ai/StageDirectorAI';
import { syncCoordinator } from '../../../runtime/state-sync/sync.coordinator';

export class StageOrchestrator {
    private static instance: StageOrchestrator;
    private currentSession: StageSession | null = null;
    private eventBus: StageEventBus;

    private constructor() {
        this.eventBus = StageEventBus.getInstance();
        this.initialize();
    }

    public static getInstance(): StageOrchestrator {
        if (!StageOrchestrator.instance) {
            StageOrchestrator.instance = new StageOrchestrator();
        }
        return StageOrchestrator.instance;
    }

    private async initialize() {
        console.log('[StageOrchestrator] Initializing...');
        const lastSession = await vault.getLastSession();
        if (lastSession) {
            this.currentSession = lastSession;
            this.eventBus.publish(StageEventType.VAULT_RESTORED, { restored: true } as any);
        } else {
            this.createNewSession();
        }
    }

    public createNewSession() {
        const newSession: StageSession = {
            id: crypto.randomUUID(),
            activeSceneId: null,
            scenes: [],
            globalDesign: null,
            lastActive: Date.now()
        };
        this.currentSession = newSession;
        this.addScene('New Scene');
    }

    public addScene(name: string): Scene {
        if (!this.currentSession) throw new Error('No active session');

        const newScene: Scene = {
            id: crypto.randomUUID(),
            name,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            design: this.currentSession.globalDesign, // Inherit global design if exists
            targetObject: null,
            material: {
                type: 'matte',
                finish: 'smooth',
                reflectivity: 10,
                transparency: 0,
                textureScale: 50
            },
            lighting: {
                source: 'studio',
                intensity: 80,
                direction: 'front',
                mood: 'minimal',
                temperature: 5000
            },
            camera: {
                distance: 'medium',
                angle: 'eye-level',
                focus: 50,
                fov: 45
            },
            environment: {
                type: 'studio',
                contextName: 'Minimal Studio'
            },
            status: 'draft',
            resultImage: null,
            previewImage: null,
            aiSuggestions: [],
            renderHistory: []
        };

        this.currentSession.scenes.push(newScene);
        this.currentSession.activeSceneId = newScene.id;

        // this.saveState();
        this.eventBus.publish(StageEventType.SCENE_CREATED, { sceneId: newScene.id, title: name, projectId: this.currentSession.id });
        this.eventBus.publish(StageEventType.SCENE_SELECTED, { sceneId: newScene.id });

        // Sync new scene
        syncCoordinator.commit({
            entityType: 'scene',
            entityId: newScene.id,
            payload: newScene as any,
            optimistic: true
        });

        return newScene;
    }

    public deleteScene(sceneId: string) {
        if (!this.currentSession) return;
        if (this.currentSession.scenes.length <= 1) {
            console.warn('[StageOrchestrator] Cannot delete the last scene');
            return;
        }

        const index = this.currentSession.scenes.findIndex(s => s.id === sceneId);
        if (index === -1) return;

        this.currentSession.scenes.splice(index, 1);

        // If we deleted the active scene, select another one
        if (this.currentSession.activeSceneId === sceneId) {
            const newActiveIndex = Math.min(index, this.currentSession.scenes.length - 1);
            this.currentSession.activeSceneId = this.currentSession.scenes[newActiveIndex].id;
            this.eventBus.publish(StageEventType.SCENE_SELECTED, { sceneId: this.getActiveScene()?.id } as any);
        }

        // this.saveState();
        this.eventBus.publish(StageEventType.SCENE_DELETED, { sceneId } as any);

        // Sync delete
        syncCoordinator.commit({
            entityType: 'scene',
            entityId: sceneId,
            operation: 'delete',
            optimistic: true
        });
    }

    public updateScene(sceneId: string, updates: Partial<Scene>) {
        if (!this.currentSession) return;

        const index = this.currentSession.scenes.findIndex(s => s.id === sceneId);
        if (index !== -1) {
            this.currentSession.scenes[index] = {
                ...this.currentSession.scenes[index],
                ...updates,
                updatedAt: Date.now()
            };

            // this.saveState();
            this.eventBus.publish(StageEventType.SCENE_UPDATED, { sceneId, changes: Object.keys(updates) } as any);

            // Sync update
            syncCoordinator.commit({
                entityType: 'scene',
                entityId: sceneId,
                payload: this.currentSession.scenes[index] as any,
                optimistic: true
            });
        }
    }

    public async saveState() {
        // Deprecated: State is now synced via SyncCoordinator and StageStore
        console.warn('[StageOrchestrator] saveState is deprecated. Use SyncCoordinator.');
    }

    public getCurrentSession(): StageSession | null {
        return this.currentSession;
    }

    public getActiveScene(): Scene | null {
        if (!this.currentSession || !this.currentSession.activeSceneId) return null;
        return this.currentSession.scenes.find(s => s.id === this.currentSession?.activeSceneId) || null;
    }

    public setActiveScene(sceneId: string) {
        if (!this.currentSession) return;
        this.currentSession.activeSceneId = sceneId;
        this.eventBus.publish(StageEventType.SCENE_SELECTED, { sceneId } as any);
    }

    // Orchestrator actions
    public async uploadDesign(asset: DesignAsset) {
        if (!this.currentSession) return;

        // Proactively analyze design
        try {
            const analysis = await DesignAnalyzer.analyze(asset.content);
            asset.type = analysis.type;
            asset.placement.wrapMode = analysis.recommendedPlacement;
            console.log('[StageOrchestrator] Design analyzed:', analysis.type);
        } catch (e) {
            console.error('Design analysis failed', e);
        }

        this.currentSession.globalDesign = asset;

        // Auto-update current active scene with new design
        const activeScene = this.getActiveScene();
        if (activeScene) {
            this.updateScene(activeScene.id, { design: asset });
        }

        this.eventBus.publish(StageEventType.DESIGN_UPLOADED, { assetId: 'design' } as any);
        // this.saveState();

        // Sync project/global design (Assuming design is part of project or scene?)
        // If design is just an asset:
        // syncCoordinator.commit({ entityType: 'asset', ... })
        // But here it updates globalDesign on session. Session maps to Project?
        // Let's assume we update the Project if globalDesign is on Project.
        // For now, if we don't have project sync context here, we might just skipping or relying on Scene updates.
        // But Scene updates above (updateScene) will handle syncing the scenes that reference this design.
    }

    public async setTargetObjectViaPrompt(prompt: string) {
        const activeScene = this.getActiveScene();
        if (!activeScene) return;

        this.updateScene(activeScene.id, { status: 'rendering' });

        try {
            const specs = await PromptObjectGenerator.generateFromPrompt(prompt);
            this.updateScene(activeScene.id, {
                targetObject: specs.object,
                material: specs.material,
                lighting: specs.lighting,
                camera: specs.camera,
                environment: specs.environment,
                status: 'draft'
            });
            this.eventBus.publish(StageEventType.OBJECT_GENERATED, { generated: true } as any);
            this.refreshSuggestions();
        } catch (e) {
            this.updateScene(activeScene.id, { status: 'failed' });
            throw e;
        }
    }

    public async refreshSuggestions() {
        const activeScene = this.getActiveScene();
        if (!activeScene) return;

        try {
            const suggestions = await StageDirectorAI.getSuggestions(activeScene);
            this.updateScene(activeScene.id, { aiSuggestions: suggestions });
            this.eventBus.publish(StageEventType.AI_SUGGESTION_RECEIVED, { count: suggestions.length } as any);
        } catch (e) {
            console.warn('Failed to get AI suggestions', e);
        }
    }

    public async setTargetObject(object: TargetObject) {
        const activeScene = this.getActiveScene();
        if (activeScene) {
            this.updateScene(activeScene.id, { targetObject: object });
            this.eventBus.publish(StageEventType.OBJECT_PICKED, { preset: object.name } as any);
            this.refreshSuggestions();
        }
    }

    public async renderScene(sceneId: string) {
        const scene = this.currentSession?.scenes.find(s => s.id === sceneId);
        if (!scene) return;

        if (!scene.design?.content) {
            console.warn('[StageOrchestrator] Cannot render without a design asset');
            return;
        }

        this.updateScene(sceneId, { status: 'rendering' });
        this.eventBus.publish(StageEventType.RENDER_STARTED, { jobId: crypto.randomUUID(), sceneId });

        try {
            const { SceneRenderer } = await import('../rendering/SceneRenderer');
            const resultImage = await SceneRenderer.render(scene);

            this.updateScene(sceneId, {
                status: 'completed',
                resultImage,
                renderHistory: [
                    ...scene.renderHistory,
                    {
                        id: crypto.randomUUID(),
                        timestamp: Date.now(),
                        image: resultImage,
                        settingsSnapshot: {
                            targetObject: scene.targetObject,
                            material: scene.material,
                            lighting: scene.lighting,
                            camera: scene.camera,
                            environment: scene.environment
                        }
                    }
                ]
            });
            this.eventBus.publish(StageEventType.RENDER_COMPLETED, { jobId: 'job', sceneId, outputId: 'output', duration: 0 } as any);
        } catch (error) {
            console.error('[StageOrchestrator] Render failed:', error);
            this.updateScene(sceneId, { status: 'failed' });
            this.eventBus.publish(StageEventType.RENDER_FAILED, { jobId: 'job', sceneId, error: { code: 'RENDER_ERROR', message: String(error) } });
        }
    }
}


export const stageOrchestrator = StageOrchestrator.getInstance();
