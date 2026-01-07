/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { analyzeImageWithGemini } from '../../../utils/ai';
import { DesignAssetType } from '../scene/SceneModel';

export interface DesignAnalysis {
    type: DesignAssetType;
    description: string;
    recommendedPlacement: 'fit' | 'fill' | 'stretch' | 'tile';
    hasAlpha: boolean;
    colors: string[];
}

export class DesignAnalyzer {
    public static async analyze(base64Image: string): Promise<DesignAnalysis> {
        const schema = {
            type: 'logo | label | screenshot | pattern | artwork',
            description: 'string',
            recommendedPlacement: 'fit | fill | stretch | tile',
            hasAlpha: 'boolean',
            colors: 'string[] (hex codes)'
        };

        const analysisPrompt = `
      Analyze this design asset. Determine if it is a logo, a full packaging label, a UI screenshot, a repeatable pattern, or a standalone piece of artwork.
      Suggest the best placement mode for a mockup.
    `;

        try {
            const data = await analyzeImageWithGemini<DesignAnalysis>(
                base64Image,
                analysisPrompt,
                schema
            );

            return {
                type: data.type || 'logo',
                description: data.description || '',
                recommendedPlacement: data.recommendedPlacement || 'fit',
                hasAlpha: data.hasAlpha ?? false,
                colors: data.colors || []
            };
        } catch (error) {
            console.error('[DesignAnalyzer] Failed to analyze design:', error);
            return {
                type: 'logo',
                description: 'Auto-detected logo',
                recommendedPlacement: 'fit',
                hasAlpha: false,
                colors: []
            };
        }
    }
}
