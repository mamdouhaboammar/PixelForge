/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { generateWithGemini, GEMINI_MODELS } from '../../../utils/ai';
import { CreativeStrategy, MoodboardSpec } from '../core/types';

export class MoodboardIntelligence {

    /**
     * Generate detailed visual direction (Moodboard Spec) from the strategy.
     */
    public static async generateMoodboard(strategy: CreativeStrategy): Promise<MoodboardSpec> {
        const systemPrompt = `
        You are a Visual Systems Designer.
        Translate the Creative Strategy into a tangible Moodboard Specification.
        
        Define specific elements for:
        1. Color Logic (Palette + Usage)
        2. Materials (Textures, Surfaces)
        3. Lighting (Mood, Direction, Intensity)
        4. Typography (Attitude, Style)
        5. Composition (Framing, Balance)
        
        For EVERY choice, you must provide a "reason" linked to the strategy.
        
        Strategy Context:
        - Core Idea: ${strategy.coreIdea.headline}
        - Visual Style: ${strategy.visualLanguage.style}
        - Tone: ${strategy.differentiation}
        
        Return STRICT JSON with this schema:
        {
            "colorLogic": [{ "category": "COLOR", "name": "string", "value": "hex or desc", "reason": "string" }],
            "materials": [{ "category": "MATERIAL", "name": "string", "value": "desc", "reason": "string" }],
            "lighting": [{ "category": "LIGHTING", "name": "string", "value": "desc", "reason": "string" }],
            "typography": [{ "category": "TYPOGRAPHY", "name": "string", "value": "desc", "reason": "string" }],
            "composition": [{ "category": "COMPOSITION", "name": "string", "value": "desc", "reason": "string" }],
            "references": [
                { "imageUrl": "", "promptUsed": "string (A prompt to generate a reference image for this mood)", "relevance": "string" }
            ]
        }
        `;

        const userPrompt = `Generate moodboard for: "${strategy.coreIdea.headline}"`;

        try {
            const response = await generateWithGemini(userPrompt, {
                model: GEMINI_MODELS.PRO,
                systemPrompt,
                temperature: 0.5
            });

            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Invalid JSON response');
            }

            const rawData = JSON.parse(jsonMatch[0]);

            // Add IDs
            const addIds = (items: any[]) => items.map(item => ({ ...item, id: crypto.randomUUID(), locked: false }));

            return {
                id: crypto.randomUUID(),
                colorLogic: addIds(rawData.colorLogic || []),
                materials: addIds(rawData.materials || []),
                lighting: addIds(rawData.lighting || []),
                typography: addIds(rawData.typography || []),
                composition: addIds(rawData.composition || []),
                references: (rawData.references || []).map((r: any) => ({ ...r, id: crypto.randomUUID() })),
                status: 'EXPLORE'
            };
        } catch (error) {
            console.error('[MoodboardIntelligence] Generation failed:', error);
            return {
                id: crypto.randomUUID(),
                colorLogic: [],
                materials: [],
                lighting: [],
                typography: [],
                composition: [],
                references: [],
                status: 'EXPLORE'
            };
        }
    }
}
