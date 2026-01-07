/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { RenderEngineAdapter, RenderRequest, RenderResult } from '../RenderTypes';
import { processImageWithGemini } from '../../../../utils/ai';

export class GeminiRenderAdapter implements RenderEngineAdapter {

    public async generate(request: RenderRequest): Promise<RenderResult> {
        const startTime = Date.now();

        try {
            // Append explicit instructions for image generation
            // Note: Gemini doesn't always support "negative_prompt" as a separate param 
            // depending on the specific model version, so we bake it into the prompt for safety.
            let fullPrompt = request.prompt;
            if (request.negativePrompt) {
                fullPrompt += `\nAvoid: ${request.negativePrompt}`;
            }

            const imageUrl = await processImageWithGemini({
                operation: 'generate',
                prompt: fullPrompt,
                settings: {
                    aspectRatio: `${request.width}:${request.height}`,
                    seed: request.seed
                }
            });

            return {
                id: crypto.randomUUID(),
                requestId: request.id,
                imageUrl,
                status: 'COMPLETED',
                durationMs: Date.now() - startTime,
                seedUsed: request.seed || 0, // Gemini might not return seed, so we assume requested or random
                modelUsed: 'gemini-3-pro-image-preview'
            };

        } catch (error) {
            console.error('[GeminiRenderAdapter] Generation failed:', error);

            return {
                id: crypto.randomUUID(),
                requestId: request.id,
                imageUrl: '',
                status: 'FAILED',
                durationMs: Date.now() - startTime,
                seedUsed: 0,
                modelUsed: 'gemini-3-pro-image-preview'
            };
        }
    }
}
