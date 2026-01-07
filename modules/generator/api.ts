/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Generator API v2
 * 
 * Prompt-to-Image Generator using the unified AI layer.
 * 
 * @module modules/generator/api
 */

import { geminiClient } from '../../ai';
import {
    getOptimizeSystemPrompt,
    getOptimizeUserPrompt,
    getGeneratePrompt,
    getAnalyzeStylePrompt,
    getExtractDescriptionPrompt,
    getReferencePrompt,
    type GenerateContext,
} from '../../ai/prompts';

// ============================================
// Types
// ============================================

export interface GenerateSettings {
    prompt: string;
    mode: 'studio' | 'director' | 'quick';
    stylePreset?: string;
    lighting?: string;
    mood?: string;
    aspectRatio?: string;
    referenceImages?: string[];
    mixLabSlots?: Array<{ image: string; weight: number }>;
}

export interface GenerateResult {
    image: string;
    optimizedPrompt: string;
    durationMs: number;
}

// ============================================
// API Functions
// ============================================

/**
 * Optimize a prompt for better image generation
 */
export async function optimizePrompt(
    prompt: string,
    mode: 'studio' | 'director' | 'quick'
): Promise<string> {
    const result = await geminiClient.generateText({
        task: 'text',
        prompt: getOptimizeUserPrompt(prompt),
        systemPrompt: getOptimizeSystemPrompt(mode),
        toolId: 'generate',
        temperature: mode === 'quick' ? 0.3 : 0.7,
    });

    if (!result.success || !result.data) {
        console.warn('[Generator] Prompt optimization failed, using original');
        return prompt;
    }

    return result.data.trim();
}

/**
 * Generate image from prompt
 */
export async function generateFromPrompt(settings: GenerateSettings): Promise<string> {
    // Optimize prompt first if not quick mode
    let optimizedPrompt = settings.prompt;
    if (settings.mode !== 'quick') {
        optimizedPrompt = await optimizePrompt(settings.prompt, settings.mode);
    }

    // Build generation context
    const context: GenerateContext = {
        prompt: settings.prompt,
        optimizedPrompt,
        stylePreset: settings.stylePreset,
        lighting: settings.lighting,
        mood: settings.mood,
    };

    // Handle MixLab (multi-image fusion)
    if (settings.mixLabSlots && settings.mixLabSlots.length > 0) {
        context.mixLabInstructions = buildMixLabInstructions(settings.mixLabSlots);
    }

    const result = await geminiClient.generateImage({
        task: 'image-generation',
        prompt: getGeneratePrompt(context),
        image: settings.referenceImages?.[0], // Primary reference if provided
        toolId: 'generate',
    });

    if (!result.success || !result.data) {
        throw new Error(result.error || 'Image generation failed');
    }

    return result.data;
}

/**
 * Analyze image style for reference-based generation
 */
export async function analyzeImageStyle(image: string): Promise<string> {
    const result = await geminiClient.generateText({
        task: 'analysis',
        prompt: getAnalyzeStylePrompt(),
        image,
        toolId: 'generate',
        temperature: 0.3,
    });

    if (!result.success || !result.data) {
        return 'Style analysis unavailable';
    }

    return result.data;
}

/**
 * Get visual description for context augmentation
 */
export async function getVisualDescription(image: string): Promise<string> {
    const result = await geminiClient.generateText({
        task: 'analysis',
        prompt: getExtractDescriptionPrompt(),
        image,
        toolId: 'generate',
        temperature: 0.3,
    });

    if (!result.success || !result.data) {
        return '';
    }

    return result.data;
}

/**
 * Generate variation from reference image
 */
export async function generateFromReference(
    image: string,
    settings: {
        mode: string;
        customPrompt?: string;
        creativity?: number;
        styleInfluence?: number;
    }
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
 * Full generation pipeline
 */
export async function runGeneratePipeline(
    settings: GenerateSettings,
    onProgress?: (progress: number, message: string) => void
): Promise<GenerateResult> {
    const startTime = Date.now();

    // Step 1: Optimize prompt
    onProgress?.(20, 'Optimizing prompt...');
    let optimizedPrompt = settings.prompt;
    if (settings.mode !== 'quick') {
        optimizedPrompt = await optimizePrompt(settings.prompt, settings.mode);
    }

    // Step 2: Generate
    onProgress?.(50, 'Generating image...');
    const image = await generateFromPrompt({
        ...settings,
        prompt: optimizedPrompt,
    });

    onProgress?.(100, 'Complete!');

    return {
        image,
        optimizedPrompt,
        durationMs: Date.now() - startTime,
    };
}

// ============================================
// Helpers
// ============================================

function buildMixLabInstructions(slots: Array<{ image: string; weight: number }>): string {
    const validSlots = slots.filter(s => s.image && s.weight > 0);
    if (validSlots.length === 0) return '';

    let instructions = 'FUSION MODE: Blend the following image concepts:\n';
    validSlots.forEach((slot, i) => {
        instructions += `- Reference ${i + 1}: Weight ${slot.weight}%\n`;
    });
    instructions += 'Create a harmonious fusion maintaining the key elements from each reference.';

    return instructions;
}
