/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { StageScene } from '../../core/types';
import { CreativeSession } from '../../../creative-director/core/types';

export class PromptBuilder {

    /**
     * Constructs a rich prompt by combining Scene Data + Creative Director Strategy
     */
    public static buildRenderPrompt(scene: StageScene, strategySession?: CreativeSession | null): { prompt: string; negative: string } {

        // 1. Base Object Description
        let basePrompt = scene.targetObject?.prompt || `A ${scene.title}`;

        // 2. Creative Director Context Injection
        let styleContext = '';
        let lightingContext = '';
        let materialContext = '';
        let negativeContext = '';

        if (strategySession && strategySession.strategy) {
            // A. Visual Style
            styleContext = `\nStyle: ${strategySession.strategy.visualLanguage.style}. `;
            styleContext += `Keywords: ${strategySession.strategy.visualLanguage.keywords.join(', ')}. `;

            // B. Moodboard Details (if available)
            if (strategySession.moodboard) {
                const lighting = strategySession.moodboard.lighting.map(l => l.value).join(', ');
                lightingContext = `\nLighting: ${lighting}. `;

                const materials = strategySession.moodboard.materials.map(m => m.value).join(', ');
                materialContext = `\nMaterials: ${materials}. `;
            }

            // C. Negative Prompt (Avoid List)
            if (strategySession.strategy.avoid) {
                negativeContext = strategySession.strategy.avoid.join(', ');
            }
        }

        // 3. Environment Context
        const envContext = `\nEnvironment: ${scene.sceneSpec.environmentMode} setting.`;

        // 4. Assemble Final Prompt
        const finalPrompt = `
        Subject: ${basePrompt}
        ${styleContext}
        ${lightingContext}
        ${materialContext}
        ${envContext}
        
        High quality, photorealistic, 8k, detailed texture, professional photography.
        `.trim();

        return {
            prompt: finalPrompt,
            negative: negativeContext
        };
    }
}
