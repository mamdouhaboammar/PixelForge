/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { generateWithGemini, GEMINI_MODELS } from '../../../utils/ai';
import { CreativeStrategy, StoryboardSpec } from '../core/types';

export class StoryboardIntelligence {

    /**
     * Generate a storyboard narrative from the strategy.
     */
    public static async generateStoryboard(strategy: CreativeStrategy, type: StoryboardSpec['type'] = 'SOCIAL'): Promise<StoryboardSpec> {
        const systemPrompt = `
        You are a Director of Photography and Creative Storyteller.
        Create a 5-frame Storyboard for a ${type} campaign based on the strategy.
        
        Define the Narrative Arc (e.g., Problem -> Solution -> payoff).
        
        For each frame, define:
        1. Intent (Opening, Focus, Action, Emotion, CTA)
        2. Visual Description (What we see)
        3. Camera Logic (Angle, Movement)
        4. Emotional Beat (How the viewer feels)
        5. Asset Type Needed (Image, Video, Text overlay)
        
        Strategy Context:
        - Core Idea: ${strategy.coreIdea.headline}
        - Tone: ${strategy.differentiation}
        
        Return STRICT JSON with this schema:
        {
            "narrativeArc": "string (Description of the flow)",
            "frames": [
                {
                    "intent": "string",
                    "visualDescription": "string",
                    "cameraLogic": "string",
                    "emotionalBeat": "string",
                    "assetTypeNeeded": "IMAGE" | "VIDEO" | "MOCKUP" | "TEXT"
                }
            ]
        }
        `;

        const userPrompt = `Create a ${type} storyboard for: "${strategy.coreIdea.headline}"`;

        try {
            const response = await generateWithGemini(userPrompt, {
                model: GEMINI_MODELS.PRO,
                systemPrompt,
                temperature: 0.6
            });

            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Invalid JSON response');
            }

            const rawData = JSON.parse(jsonMatch[0]);

            return {
                id: crypto.randomUUID(),
                type,
                narrativeArc: rawData.narrativeArc,
                frames: (rawData.frames || []).map((f: any, index: number) => ({
                    ...f,
                    id: crypto.randomUUID(),
                    order: index
                })),
                status: 'EXPLORE'
            };
        } catch (error) {
            console.error('[StoryboardIntelligence] Generation failed:', error);
            return {
                id: crypto.randomUUID(),
                type,
                narrativeArc: 'Generation Failed',
                frames: [],
                status: 'EXPLORE'
            };
        }
    }
}
