/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { IconSettings } from '../types';
import { geminiClient } from '../../../ai/client/GeminiClient';
import { getIconImagePrompt, getRefineIconImagePrompt, ICON_IMAGE_SYSTEM_PROMPT } from '../../../ai/prompts/iconsmith.prompts';
import { createError, IconErrorCode } from './icon.errors';
import { iconsmithVault } from '../vault/IconsmithVault';
import { runIconCritics, CriticSummary } from './icon.critics';
import {
    PipelineConfig,
    StageConfig,
    ProgressEvent,
} from '../../../runtime/ai/pipeline/pipeline.types';
import { PipelineRunner } from '../../../runtime/ai/pipeline/pipeline.runner';
import { defaultAILimiter } from '../../../runtime/ai/pipeline/pipeline.concurrency';

export interface PipelineRefinementContext {
    pngDataUrl: string;
    parentId?: string;
    parentVersion?: number;
}

export interface PipelineInput {
    prompt: string;
    settings: IconSettings;
    signal?: AbortSignal;
    refinementContext?: PipelineRefinementContext;
    requestId?: string;
    onOptimisticPreview?: (url: string) => void; // New callback
}

export interface PipelineOutput {
    pngDataUrl: string;
    imageUrl: string;
    historyId: string;
    parentId?: string;
    version: number;
    requestId: string;
    timings: Record<string, number>;
    critics?: CriticSummary;
}

export type ProgressCallback = (
    stage: string,
    message: string,
    progress: number,
    detail?: string,
    requestId?: string
) => void;

// --- Stage Context ---

interface IconContext {
    prompt: string;
    settings: IconSettings;
    finalPrompt: string;
    pngDataUrl?: string;
    historyId?: string;
    version?: number;
    refinementContext?: PipelineRefinementContext;
    critics?: CriticSummary;
}

/*
 * STAGE CONFIGURATION
 * We use 'blocking' for all stages to ensure the PipelineRunner waits for them to complete
 * before resolving the final Promise. This keeps the XState actor alive.
 * 
 * Parallelism is achieved because 'saveHistory' and 'criticChecks' both depend on 'generatePng',
 * so they will be scheduled simultaneously by the runner.
 */

const validateStage: StageConfig<IconContext, void> = {
    id: 'validateInput',
    name: 'Validation',
    type: 'blocking',
    execute: async (input, ctx) => {
        if (!input.prompt || !input.prompt.trim()) {
            throw createError(
                IconErrorCode.SVG_VALIDATION_FAILED,
                'Prompt is required',
                'validating',
                undefined,
                input.prompt,
                'Prompt is required'
            );
        }
        ctx.emitProgress('Validating request...', 100);
    },
};

const buildPromptStage: StageConfig<IconContext, string> = {
    id: 'buildPrompt',
    name: 'Prompt Building',
    type: 'blocking',
    dependsOn: ['validateInput'],
    execute: async (input, ctx) => {
        ctx.emitProgress('Interpreting icon brief...', 50);
        const finalSettings = { ...input.settings, semanticIntent: input.settings.semanticIntent || input.prompt };
        let finalPrompt: string;

        if (input.refinementContext) {
            finalPrompt = getRefineIconImagePrompt(finalSettings, input.prompt);
        } else {
            finalPrompt = getIconImagePrompt(finalSettings);
        }

        input.finalPrompt = finalPrompt;
        ctx.emitProgress('Prompt built', 100);
        return finalPrompt;
    },
};

const generateStage: StageConfig<IconContext, string> = {
    id: 'generatePng',
    name: 'Generation',
    type: 'blocking',
    dependsOn: ['buildPrompt'],
    cacheable: true,
    cacheTTL: 1000 * 60 * 60, // 1 hour
    execute: async (input, ctx) => {
        const isRefinement = !!input.refinementContext;
        ctx.emitProgress(isRefinement ? 'Refining icon...' : 'Generating icon...', 10);

        const inputImage = input.refinementContext?.pngDataUrl || input.settings.styleReference;

        // Generate with retry logic
        let attempts = 0;
        let pngDataUrl = '';
        const MAX_RETRIES = 3;

        while (attempts < MAX_RETRIES) {
            try {
                const result = await defaultAILimiter.limit(() => geminiClient.generateImage({
                    task: 'image-generation',
                    prompt: input.finalPrompt,
                    systemPrompt: ICON_IMAGE_SYSTEM_PROMPT,
                    toolId: 'icon-smith',
                    image: inputImage,
                    signal: ctx.cancelToken.signal,
                }));

                if (!result.success || !result.data) {
                    throw createError(
                        IconErrorCode.MODEL_UNAVAILABLE,
                        result.error || 'Image generation failed',
                        'generatePng',
                        result.error,
                        input.prompt,
                        result.error || 'Model unavailable',
                        ctx.runId
                    );
                }

                pngDataUrl = result.data;
                break;
            } catch (err: any) {
                attempts++;
                if (err?.name === 'AbortError' || ctx.cancelToken.aborted) throw err;

                if (attempts >= MAX_RETRIES) {
                    throw createError(
                        IconErrorCode.NETWORK_TIMEOUT,
                        err.message,
                        'generatePng',
                        undefined,
                        input.prompt,
                        'Failed after retries. The AI model might be busy.',
                        ctx.runId
                    );
                }
                
                // Exponential backoff: 2s, 4s, 8s
                const delay = 2000 * Math.pow(2, attempts);
                console.warn(`[IconSmith] Generation attempt ${attempts} failed. Retrying in ${delay}ms...`, err.message);
                ctx.emitProgress(`Retrying generation (${attempts}/${MAX_RETRIES})...`, 10);
                await new Promise(r => setTimeout(r, delay));
            }
        }

        input.pngDataUrl = pngDataUrl;

        // Pre-generate history ID so it's available for optimistic UI if needed
        input.historyId = crypto.randomUUID();
        input.version = input.refinementContext?.parentVersion ? input.refinementContext.parentVersion + 1 : 1;

        ctx.emitProgress('Image generated', 100);
        return pngDataUrl;
    }
};

const historyStage: StageConfig<IconContext, void> = {
    id: 'saveHistory',
    name: 'Save History',
    type: 'blocking', // Blocking to ensure Actor waits
    dependsOn: ['generatePng'],
    execute: async (input, ctx) => {
        ctx.emitProgress('Saving...', 10);
        const now = Date.now();
        await iconsmithVault.saveIcon({
            id: input.historyId!,
            promptText: input.prompt,
            settings: input.settings,
            resultImage: input.pngDataUrl!,
            metadata: input.settings,
            createdAt: now,
            updatedAt: now,
            version: input.version!,
            parentId: input.refinementContext?.parentId,
        });
        ctx.emitProgress('Saved', 100);
    }
};

const criticsStage: StageConfig<IconContext, CriticSummary> = {
    id: 'criticChecks',
    name: 'Quality Checks',
    type: 'blocking', // Blocking to ensure Actor waits
    dependsOn: ['generatePng'],
    execute: async (input, ctx) => {
        ctx.emitProgress('Checking quality...', 10);
        const result = await runIconCritics(input.pngDataUrl!, input.prompt);
        input.critics = result;
        ctx.emitProgress(
            result.overallScore < 70 ? 'Quality issues detected' : 'Quality checks passed',
            100
        );
        return result;
    }
};

const iconPipelineConfig: PipelineConfig<IconContext, string> = {
    id: 'icon-generation-v2',
    name: 'IconSmith Generation Pipeline',
    stages: [validateStage, buildPromptStage, generateStage, historyStage, criticsStage],
    optimisticStage: 'generatePng', // Triggers onOptimisticResult when this stage finishes
    maxParallelism: 3,
};

// --- Execution Wrapper ---

export async function runIconPipeline(
    input: PipelineInput,
    onProgress: ProgressCallback
): Promise<PipelineOutput> {
    const runner = new PipelineRunner<IconContext, string>(iconPipelineConfig);
    const timings: Record<string, number> = {};

    const handleProgress = (event: ProgressEvent) => {
        timings[event.stageId] = event.timestamp;
        onProgress(event.stageId, event.message, event.percentage, undefined, input.requestId);
    };

    const handleOptimistic = (resultUrl: string) => {
        if (input.onOptimisticPreview) {
            input.onOptimisticPreview(resultUrl);
        }
    };

    const context: IconContext = {
        prompt: input.prompt,
        settings: input.settings,
        finalPrompt: '',
        refinementContext: input.refinementContext,
    };

    const runResult = await runner.run({
        input: context,
        requestId: input.requestId,
        onProgress: handleProgress,
        onOptimisticResult: handleOptimistic,
        signal: input.signal,
        skipCache: false,
    });

    if (runResult.error) {
        throw runResult.error;
    }

    return {
        pngDataUrl: context.pngDataUrl!,
        imageUrl: context.pngDataUrl!,
        historyId: context.historyId!,
        parentId: context.refinementContext?.parentId,
        version: context.version!,
        requestId: runResult.runId,
        timings,
        critics: context.critics,
    };
}