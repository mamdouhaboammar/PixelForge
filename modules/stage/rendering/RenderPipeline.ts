/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Render Pipeline
 * Orchestrates the full render flow: compose → generate → save → snapshot
 */

import { StageScene, StageOutput } from '../core/types';
import { StageEventBus } from '../core/StageEvents';
import { useStageStore } from '../store';
import { RenderJobManager, renderJobManager, JobProgress } from './RenderJobManager';
import { PromptBuilder, PromptSpec } from './PromptSpec';
import { AssetService, assetService } from '../assets';
import {
    PipelineConfig,
    StageConfig,
    StageContext,
    PipelineRun
} from '../../../runtime/ai/pipeline/pipeline.types';
import { PipelineRunner } from '../../../runtime/ai/pipeline/pipeline.runner';
import { defaultAILimiter } from '../../../runtime/ai/pipeline/pipeline.concurrency';
// Import StageDirectorAI for real AI calls if needed, or keep placeholders/mocks for this refactor
// import { StageDirectorAI } from '../ai/StageDirectorAI'; 

// ============================================
// Pipeline Context & Types
// ============================================

export interface RenderPipelineConfig {
    maxRetries?: number;
    autoSnapshot?: boolean;
    timeout?: number;
}

export interface RenderResult {
    success: boolean;
    jobId: string;
    outputId?: string;
    imageUrl?: string;
    error?: string;
}

interface RenderContext {
    sceneId: string;
    projectId: string;
    jobId: string;
    scene: StageScene;
    designDescription?: string;
    promptSpec?: PromptSpec;
    composition?: any; // Replace with actual type
    imageBlob?: Blob;
    outputAsset?: any;
    output?: StageOutput;
}

// ============================================
// Stage Definitions
// ============================================

const prepareStage: StageConfig<RenderContext, void> = {
    id: 'prepare',
    name: 'Preparation',
    type: 'blocking',
    execute: async (input, ctx) => {
        ctx.emitProgress('Analyzing scene...', 10);

        const store = useStageStore.getState();
        const asset = input.scene.designAssetId ? store.assets[input.scene.designAssetId] : undefined;

        if (asset) {
            input.designDescription = `Design file: ${asset.name} (${asset.width}x${asset.height}px)`;
        }
        ctx.emitProgress('Scene analyzed', 100);
    }
};

const buildPromptStage: StageConfig<RenderContext, PromptSpec> = {
    id: 'buildPrompt',
    name: 'Prompt Building',
    type: 'blocking',
    dependsOn: ['prepare'],
    execute: async (input, ctx) => {
        ctx.emitProgress('Building prompt...', 20);
        const spec = PromptBuilder.buildFromScene(input.scene, input.designDescription);
        input.promptSpec = spec;
        ctx.emitProgress('Prompt built', 100);
        return spec;
    }
};

const compositionStage: StageConfig<RenderContext, any> = {
    id: 'composition',
    name: 'AI Composition',
    type: 'blocking', // Blocking for now as image gen depends on it
    dependsOn: ['buildPrompt'],
    execute: async (input, ctx) => {
        ctx.emitProgress('Generating composition...', 10);

        // Mock delay / call
        await new Promise(r => setTimeout(r, 500));

        // Mock result
        input.composition = {
            description: 'A professional mockup',
            prompt_for_image: 'A photorealistic product mockup with soft studio lighting'
        };

        ctx.emitProgress('Composition ready', 100);
        return input.composition;
    }
};

// Placeholder for real image generation
async function createPlaceholderImage(): Promise<Blob> {
    // Determine environment safely
    // Since we can't use document/canvas easily in Node/Test env without mocks,
    // we return a simple blob or check for window.
    if (typeof document === 'undefined') {
        return new Blob(['fake-image'], { type: 'image/png' });
    }

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createLinearGradient(0, 0, 1024, 1024);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 1024);

    return new Promise(resolve => canvas.toBlob(b => resolve(b!), 'image/png'));
}

const generateImageStage: StageConfig<RenderContext, Blob> = {
    id: 'generateImage',
    name: 'Rendering',
    type: 'blocking',
    dependsOn: ['composition'],
    execute: async (input, ctx) => {
        ctx.emitProgress('Rendering image...', 10);

        // Mock delay
        await new Promise(r => setTimeout(r, 1000));

        // Mock generation
        const blob = await createPlaceholderImage();
        input.imageBlob = blob;

        ctx.emitProgress('Image rendered', 100);
        return blob;
    }
};

const saveStage: StageConfig<RenderContext, StageOutput> = {
    id: 'save',
    name: 'Saving',
    type: 'blocking',
    dependsOn: ['generateImage'],
    execute: async (input, ctx) => {
        ctx.emitProgress('Saving output...', 20);

        const outputAsset = await assetService.storeOutputImage(
            input.imageBlob!,
            input.projectId,
            input.sceneId,
            `render-${Date.now()}.png`
        );
        input.outputAsset = outputAsset;

        const output: StageOutput = {
            id: crypto.randomUUID(),
            projectId: input.projectId,
            sceneId: input.sceneId,
            assetId: outputAsset.id,
            createdAt: Date.now(),
            summary: {
                promptUsed: input.composition.prompt_for_image,
                mode: input.scene.sceneSpec.environmentMode,
                notes: input.composition.description
            }
        };
        input.output = output;

        useStageStore.getState().addOutput(output);
        useStageStore.getState().setSceneStatus(input.sceneId, 'DONE');

        ctx.emitProgress('Saved', 100);
        return output;
    }
};

const renderPipelineConfig: PipelineConfig<RenderContext, StageOutput> = {
    id: 'stage-render-pipeline',
    name: 'Stage Render Pipeline',
    stages: [prepareStage, buildPromptStage, compositionStage, generateImageStage, saveStage],
    optimisticStage: 'generateImage', // Could be useful?
};

// ============================================
// Render Pipeline Class
// ============================================

export class RenderPipeline {
    private static instance: RenderPipeline;
    private jobManager: RenderJobManager;
    private defaultConfig: RenderPipelineConfig = {
        maxRetries: 2,
        autoSnapshot: true,
        timeout: 60000
    };

    private constructor() {
        this.jobManager = renderJobManager;
    }

    static getInstance(): RenderPipeline {
        if (!RenderPipeline.instance) {
            RenderPipeline.instance = new RenderPipeline();
        }
        return RenderPipeline.instance;
    }

    async render(
        sceneId: string,
        config: RenderPipelineConfig = {}
    ): Promise<RenderResult> {
        const store = useStageStore.getState();
        const scene = store.scenes[sceneId];

        if (!scene) {
            return { success: false, jobId: '', error: 'Scene not found' };
        }

        const job = this.jobManager.createJob({
            sceneId,
            projectId: scene.projectId,
            priority: 'NORMAL'
        });

        const runner = new PipelineRunner<RenderContext, StageOutput>(renderPipelineConfig);

        const context: RenderContext = {
            sceneId,
            projectId: scene.projectId,
            jobId: job.id,
            scene,
        };

        try {
            await runner.run({
                input: context,
                requestId: job.id,
                onProgress: (event) => {
                    const { stageId, message, percentage } = event;
                    // Map generic pipeline stages to JobProgress stages
                    let jobStage: JobProgress['stage'] = 'PREPARING';
                    if (stageId === 'composition' || stageId === 'generateImage') jobStage = 'RENDERING';
                    if (stageId === 'save') jobStage = 'SAVING';

                    this.jobManager.emitProgress(job.id, {
                        jobId: job.id,
                        progress: percentage,
                        stage: jobStage,
                        message
                    });
                },
                signal: this.jobManager.getAbortSignal(job.id),
                skipCache: false
            });

            this.jobManager.completeJob(job.id, context.outputAsset?.id);

            return {
                success: true,
                jobId: job.id,
                outputId: context.output?.id,
                imageUrl: context.outputAsset ? await assetService.getAssetUrl(context.outputAsset.id) || undefined : undefined
            };

        } catch (error: any) {
            console.error('[RenderPipeline] Render failed:', error);
            this.jobManager.failJob(job.id, {
                code: 'RENDER_FAILED',
                message: error.message || 'Unknown error'
            });
            useStageStore.getState().setSceneStatus(sceneId, 'ERROR');

            return {
                success: false,
                jobId: job.id,
                error: error.message
            };
        }
    }
}

export const renderPipeline = RenderPipeline.getInstance();
