/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { RenderRequest, RenderResult, RenderEngineAdapter, CriticResponse } from './RenderTypes';
import { PromptBuilder } from './prompt/PromptBuilder';
import { GeminiRenderAdapter } from './adapters/GeminiRenderAdapter';
import { CriticAgent } from '../../creative-director/ai/CriticAgent';
import { CreativeSession } from '../../creative-director/core/types';
import { StageScene } from '../core/types';

export class RenderEngine {
    private adapter: RenderEngineAdapter;
    private static instance: RenderEngine;

    private constructor() {
        this.adapter = new GeminiRenderAdapter();
    }

    public static getInstance(): RenderEngine {
        if (!RenderEngine.instance) {
            RenderEngine.instance = new RenderEngine();
        }
        return RenderEngine.instance;
    }

    /**
     * The Main Pipeline: Scene -> Prompt -> Image -> Critic -> Result
     */
    public async renderScene(
        scene: StageScene,
        projectContext: { creativeSession?: CreativeSession | null }
    ): Promise<RenderResult> {

        console.log('[RenderEngine] Starting render pipeline for scene:', scene.id);

        // 1. Build Intelligent Prompt
        const { prompt, negative } = PromptBuilder.buildRenderPrompt(scene, projectContext.creativeSession);
        console.log('[RenderEngine] Built Prompt:', prompt);

        const request: RenderRequest = {
            id: crypto.randomUUID(),
            sceneId: scene.id,
            projectId: scene.projectId,
            prompt,
            negativePrompt: negative,
            width: 1024, // Default High-Res
            height: 1024,
            strategyContext: projectContext.creativeSession?.strategy ? {
                visualStyle: projectContext.creativeSession.strategy.visualLanguage.style,
                moodboardValues: [] // Simplified for now
            } : undefined
        };

        // 2. Generate Image
        let result = await this.adapter.generate(request);

        // 3. Critique Loop (The Critic)
        if (result.status === 'COMPLETED' && projectContext.creativeSession) {
            console.log('[RenderEngine] Requesting Critic Review...');
            const critique = await CriticAgent.critiqueImage(result.imageUrl, projectContext.creativeSession);

            result.criticScore = critique.score;
            result.criticFeedback = critique.reasoning;

            // Simple Auto-Reject Logic (could be more complex retry loop)
            if (critique.score < 60) {
                console.warn('[RenderEngine] Critic REJECTED image:', critique.reasoning);
                result.status = 'REJECTED_BY_CRITIC';
            } else {
                console.log('[RenderEngine] Critic APPROVED image:', critique.score);
            }
        }

        return result;
    }
}
