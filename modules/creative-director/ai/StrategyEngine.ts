/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { generateWithGemini, GEMINI_MODELS } from '../../../utils/ai';
import { BriefAnalysis, CreativeStrategy } from '../core/types';

export class StrategyEngine {

    /**
     * Generate a full creative strategy based on the brief and analysis.
     */
    public static async generateStrategy(brief: string, analysis: BriefAnalysis): Promise<CreativeStrategy> {
        const systemPrompt = `
        You are a World-Class Creative Director.
        Based on the User Brief and the Strategic Analysis, define a strong Creative Direction.
        
        Your goal is to define:
        1. The Core Idea (Headline + Description)
        2. Supporting Themes (Visual & Narrative)
        3. Differentiation (Why this stands out)
        4. Visual Language (Style + Keywords)
        5. What to Avoid (Anti-patterns)
        
        Analysis Context:
        - Archetype: ${analysis.brandArchetype}
        - Tone: ${analysis.emotionalTone}
        - Intent: ${analysis.intent}
        
        Return STRICT JSON with this schema:
        {
            "coreIdea": {
                "headline": "string (Punchy, like a campaign slogan)",
                "description": "string (The concept explained)"
            },
            "themes": ["string"],
            "differentiation": "string",
            "visualLanguage": {
                "style": "string (e.g. Minimalist Tech, Organic Luxury)",
                "keywords": ["string"]
            },
            "avoid": ["string"]
        }
        `;

        const userPrompt = `User Brief: "${brief}"`;

        try {
            const response = await generateWithGemini(userPrompt, {
                model: GEMINI_MODELS.PRO, // Use Pro for better creative reasoning
                systemPrompt,
                temperature: 0.7 // Higher temperature for creativity
            });

            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Invalid JSON response');
            }

            const rawStrategy = JSON.parse(jsonMatch[0]);

            return {
                ...rawStrategy,
                status: 'EXPLORE'
            };
        } catch (error) {
            console.error('[StrategyEngine] Generation failed:', error);
            // Fallback
            return {
                coreIdea: {
                    headline: 'Strategy Generation Failed',
                    description: 'Please try again.'
                },
                themes: [],
                differentiation: '',
                visualLanguage: { style: 'Unknown', keywords: [] },
                avoid: [],
                status: 'EXPLORE'
            };
        }
    }
}
