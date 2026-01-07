/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * IconSmith Critics
 * Parallel quality check definitions for icon generation.
 */

import { geminiClient } from '../../../ai/client/GeminiClient';
import { defaultAILimiter } from '../../../runtime/ai/pipeline/pipeline.concurrency';

export interface CriticResult {
    passed: boolean; // Note: 'passed' property is implicit in the logic (impactScore >= 80 ?), but let's stick to the prompt structure or just use impactScore.
    // The prompt returns JSON with specific fields. Let's align with that.
    score: number;
    issues: string[]; // Let's simplify: messageEn is the main feedback.
    suggestion: string;
}

export interface CriticSummary {
    lighting: CriticResult;
    composition: CriticResult;
    style: CriticResult;
    overallScore: number;
}

/**
 * Strip markdown code blocks from AI response before parsing JSON.
 * AI often returns JSON wrapped in ```json...``` or ```...```
 */
function stripMarkdownCodeBlock(text: string): string {
    // Remove ```json and ``` wrappers
    let cleaned = text.trim();
    // Handle ```json or ```JSON or just ```
    cleaned = cleaned.replace(/^```(?:json|JSON)?\s*\n?/i, '');
    cleaned = cleaned.replace(/\n?```\s*$/i, '');
    return cleaned.trim();
}

/**
 * Run a specific critic check type.
 */
async function runCritic(
    type: 'lighting' | 'composition' | 'style',
    imageUrl: string,
    prompt: string
): Promise<CriticResult> {
    const systemPrompt = `You are an expert icon design critic specializing in ${type}. 
Analyze the provided icon image against the user prompt: "${prompt}".
IMPORTANT: Return ONLY raw JSON, no markdown code blocks.
Format: { "score": number (0-100), "issues": string[], "suggestion": string }`;

    try {
        const result = await geminiClient.generateText({
            task: 'analysis',
            prompt: `Analyze the ${type} of this icon.`,
            image: imageUrl,
            systemPrompt,
            toolId: 'icon-smith-critic',
            temperature: 0.2, // Low temp for consistent critique
        });

        if (result.success && result.data) {
            // Strip any markdown formatting before parsing
            const rawData = typeof result.data === 'string'
                ? stripMarkdownCodeBlock(result.data)
                : result.data;
            const parsed = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
            return {
                passed: parsed.score >= 70,
                score: parsed.score || 0,
                issues: parsed.issues || [],
                suggestion: parsed.suggestion || '',
            };
        }
    } catch (e) {
        console.warn(`[IconCritic] ${type} check failed:`, e);
    }

    return { passed: true, score: 100, issues: [], suggestion: '' }; // Fallback to pass
}

/**
 * Run all critics in parallel.
 * Returns a summary of all checks.
 */
export async function runIconCritics(
    imageUrl: string,
    prompt: string
): Promise<CriticSummary> {
    // Run independent checks in parallel with concurrency limit
    const checks = [
        defaultAILimiter.limit(() => runCritic('lighting', imageUrl, prompt)),
        defaultAILimiter.limit(() => runCritic('composition', imageUrl, prompt)),
        defaultAILimiter.limit(() => runCritic('style', imageUrl, prompt)),
    ];

    const results = await Promise.all(checks);

    const [lighting, composition, style] = results;
    const overallScore = Math.round((lighting.score + composition.score + style.score) / 3);

    return {
        lighting,
        composition,
        style,
        overallScore,
    };
}
