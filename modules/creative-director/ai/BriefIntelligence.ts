/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { generateWithGemini, GEMINI_MODELS } from '../../../utils/ai';
import { BriefAnalysis, BriefClarification } from '../core/types';

export class BriefIntelligence {

    /**
     * Analyze a creative brief to extract intent, tone, and confidence.
     */
    public static async analyzeBrief(text: string): Promise<BriefAnalysis> {
        if (!text || text.trim().length < 10) {
            throw new Error('Brief is too short for analysis.');
        }

        const systemPrompt = `
        You are a Senior Creative Strategist. Analyze this creative brief.
        Extract the core intent, brand archetype, emotional tone, and audience mindset.
        Assess the ambiguity (0-100) and identify potential risks.
        
        Return STRICT JSON with this schema:
        {
            "intent": "string",
            "brandArchetype": "string",
            "emotionalTone": "string",
            "audienceMindset": "string",
            "ambiguityScore": number, 
            "risks": ["string"],
            "confidence": number
        }
        `;

        try {
            const response = await generateWithGemini(text, {
                model: GEMINI_MODELS.FLASH,
                systemPrompt,
                temperature: 0.3 // Low temperature for consistent analysis
            });

            // Parse response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Invalid JSON response from AI');
            }

            return JSON.parse(jsonMatch[0]) as BriefAnalysis;
        } catch (error) {
            console.error('[BriefIntelligence] Analysis failed:', error);
            // Fallback for failure
            return {
                intent: 'Could not analyze brief',
                brandArchetype: 'Unknown',
                emotionalTone: 'Neutral',
                audienceMindset: 'General',
                ambiguityScore: 100,
                risks: ['AI Analysis Failed'],
                confidence: 0
            };
        }
    }

    /**
     * Generate 3 smart clarification questions to improve the brief.
     */
    public static async getClarificationQuestions(text: string): Promise<BriefClarification[]> {
        const systemPrompt = `
        You are a Creative Director. The user gave a brief. 
        Ask 3 structured questions to clarify the vision, context, or constraints.
        Do NOT ask generic questions. Ask specific questions based on what is MISSING.
        
        Return STRICT JSON array:
        [
            { "question": "string" },
            { "question": "string" },
            { "question": "string" }
        ]
        `;

        try {
            const response = await generateWithGemini(text, {
                model: GEMINI_MODELS.FLASH,
                systemPrompt,
                temperature: 0.7
            });

            const jsonMatch = response.match(/\[[\s\S]*\]/);
            if (!jsonMatch) return [];

            const rawQuestions = JSON.parse(jsonMatch[0]);

            return rawQuestions.map((q: any) => ({
                id: crypto.randomUUID(),
                question: q.question,
                answer: null,
                isScripted: false
            }));
        } catch (error) {
            console.error('[BriefIntelligence] Clarifications failed:', error);
            return [];
        }
    }
}
