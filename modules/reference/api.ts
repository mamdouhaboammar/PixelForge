/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Reference API v2
 * 
 * Reference-based generation using the unified AI layer.
 * 
 * @module modules/reference/api
 */

import { geminiClient } from '../../ai';
import { getAnalyzeStylePrompt, getReferencePrompt } from '../../ai/prompts';

// ============================================
// Types
// ============================================

export interface ReferenceSettings {
    mode: 'style-transfer' | 'variation' | 'expand' | 'inpaint';
    customPrompt?: string;
    creativity: number;
    styleInfluence: number;
}

export interface ReferenceResult {
    image: string;
    styleDescription: string;
    durationMs: number;
}

// ============================================
// API Functions
// ============================================

/**
 * Analyze style of reference image
 */
export async function analyzeStyle(image: string): Promise<string> {
    const result = await geminiClient.generateText({
        task: 'analysis',
        prompt: getAnalyzeStylePrompt(),
        image,
        toolId: 'reference',
        temperature: 0.3,
    });

    if (!result.success || !result.data) {
        return 'Style analysis unavailable';
    }

    return result.data;
}

/**
 * Generate from reference image
 */
export async function generateFromReference(
    image: string,
    settings: ReferenceSettings
): Promise<string> {
    const prompt = getReferencePrompt(
        settings.mode,
        settings.customPrompt,
        settings.creativity,
        settings.styleInfluence
    );

    const result = await geminiClient.generateImage({
        task: 'image-edit',
        prompt,
        image,
        toolId: 'reference',
    });

    if (!result.success || !result.data) {
        throw new Error(result.error || 'Reference generation failed');
    }

    return result.data;
}

/**
 * Full reference pipeline
 */
export async function runReferencePipeline(
    image: string,
    settings: ReferenceSettings,
    onProgress?: (progress: number, message: string) => void
): Promise<ReferenceResult> {
    const startTime = Date.now();

    // Step 1: Analyze style (optional, helps with better generation)
    onProgress?.(20, 'Analyzing reference style...');
    let styleDescription = '';
    try {
        styleDescription = await analyzeStyle(image);
    } catch (e) {
        console.warn('[Reference] Style analysis failed, continuing without');
    }

    // Step 2: Generate
    onProgress?.(50, `Generating ${settings.mode} output...`);
    const generatedImage = await generateFromReference(image, settings);

    onProgress?.(100, 'Complete!');

    return {
        image: generatedImage,
        styleDescription,
        durationMs: Date.now() - startTime,
    };
}
