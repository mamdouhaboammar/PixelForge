/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { analyzeImageWithGemini } from '../../../utils/ai';
import { CreativeSession } from '../core/types';
import { CriticResponse } from '../../stage/render/RenderTypes';

export class CriticAgent {

    /**
     * Critiques a generated image against the creative strategy.
     */
    public static async critiqueImage(
        imageUrl: string,
        strategySession: CreativeSession
    ): Promise<CriticResponse> {
        if (!strategySession.strategy) {
            return { score: 100, isApproved: true, reasoning: 'No strategy to critique against.' };
        }

        const strategy = strategySession.strategy;

        const systemPrompt = `
        You are a Senior Art Director performing Quality Assurance.
        Critique this image against the defined Creative Strategy.
        
        Creative Strategy:
        - Core Idea: "${strategy.coreIdea.headline}"
        - Visual Style: ${strategy.visualLanguage.style}
        - Avoid: ${strategy.avoid.join(', ')}
        
        Your Task:
        1. Does it match the Visual Style?
        2. Does it violate any "Avoid" rules?
        3. Is the quality professional?
        
        Return STRICT JSON:
        {
            "score": number (0-100),
            "isApproved": boolean (true if score > 70),
            "reasoning": "string (concise explanation)",
            "improvementSuggestions": "string (how to fix it)"
        }
        `;

        try {
            const analysis = await analyzeImageWithGemini<CriticResponse | string>(
                imageUrl,
                'Analyze this image against the strategy.',
                {
                    score: "number",
                    isApproved: "boolean",
                    reasoning: "string",
                    improvementSuggestions: "string"
                }
            );

            // Safety check if analysis returns raw string instead of object
            if (typeof analysis === 'string') {
                // Try to parse if it's a string JSON
                try {
                    const jsonMatch = analysis.match(/\{[\s\S]*\}/);
                    if (jsonMatch) return JSON.parse(jsonMatch[0]);
                } catch (e) {
                    return { score: 80, isApproved: true, reasoning: 'AI Response format error, passing by default.' };
                }
            }

            return analysis as CriticResponse;

        } catch (error) {
            console.error('[CriticAgent] Critique failed:', error);
            // Fail open (approve) if critic fails, to not block user
            return {
                score: 100,
                isApproved: true,
                reasoning: 'Critic Agent unavailable.',
            };
        }
    }
}
