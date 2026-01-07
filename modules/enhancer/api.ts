/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Enhancer API v2
 * 
 * Image Enhancer using the unified AI layer.
 * 
 * @module modules/enhancer/api
 */

import { geminiClient, parseEnhancerAnalysis, EnhancerAnalysisSchema } from '../../ai';
import { getAnalyzeEnhancementPrompt, getEnhancePrompt, type EnhanceContext } from '../../ai/prompts';

// ============================================
// Types
// ============================================

export interface EnhancerSettings {
    preset: 'editorial' | 'portrait' | 'nature' | 'cinematic' | 'manual' | 'auto';
    autoEnhance: boolean;
    exposure: number;
    contrast: number;
    highlights: number;
    shadows: number;
    temperature: number;
    sharpness: number;
    clarity: number;
    noiseReduction: number;
    styleReferenceImage?: string;
}

export interface EnhanceResult {
    image: string;
    analysis: Awaited<ReturnType<typeof analyzeImageEnhancement>>;
    styleApplied: Record<string, unknown>;
    durationMs: number;
}

// ============================================
// API Functions
// ============================================

/**
 * Analyze image for enhancement recommendations
 */
export async function analyzeImageEnhancement(image: string) {
    const result = await geminiClient.generateText({
        task: 'analysis',
        prompt: getAnalyzeEnhancementPrompt(),
        image,
        schema: EnhancerAnalysisSchema,
        toolId: 'enhance',
        temperature: 0.3,
    });

    if (!result.success || !result.data) {
        console.warn('[Enhancer] Analysis failed, using fallback');
        return parseEnhancerAnalysis({});
    }

    return result.data;
}

/**
 * Enhance image using the unified AI layer
 */
export async function enhanceImage(
    image: string,
    settings: EnhancerSettings,
    augmentedContext: string = ''
): Promise<string> {
    const promptContext: EnhanceContext = {
        preset: settings.preset,
        exposure: settings.exposure,
        contrast: settings.contrast,
        highlights: settings.highlights,
        shadows: settings.shadows,
        temperature: settings.temperature,
        sharpness: settings.sharpness,
        clarity: settings.clarity,
        noiseReduction: settings.noiseReduction,
        hasStyleReference: !!settings.styleReferenceImage,
        augmentedContext,
    };

    const result = await geminiClient.generateImage({
        task: 'image-edit',
        prompt: getEnhancePrompt(promptContext),
        image,
        toolId: 'enhance',
    });

    if (!result.success || !result.data) {
        throw new Error(result.error || 'Enhancement failed');
    }

    return result.data;
}

/**
 * Full enhancement pipeline with analysis
 */
export async function runEnhancePipeline(
    image: string,
    settings: EnhancerSettings,
    onProgress?: (progress: number, message: string) => void
): Promise<EnhanceResult> {
    const startTime = Date.now();

    // Step 1: Analyze image
    onProgress?.(10, 'Analyzing image characteristics...');
    const analysis = await analyzeImageEnhancement(image);

    // Step 2: Get visual context if auto-enhance
    let augmentedContext = '';
    if (settings.autoEnhance || settings.preset === 'manual') {
        onProgress?.(30, 'Understanding image context...');
        augmentedContext = analysis.reasoning;
    }

    // Step 3: Enhance
    onProgress?.(50, `Applying ${settings.preset} enhancement...`);
    const enhancedImage = await enhanceImage(image, settings, augmentedContext);

    // Step 4: Extract style preferences for cross-tool learning
    const styleApplied = extractStyleFromSettings(settings);

    onProgress?.(100, 'Complete!');

    return {
        image: enhancedImage,
        analysis,
        styleApplied,
        durationMs: Date.now() - startTime,
    };
}

/**
 * Extract style preferences from settings for cross-tool intelligence
 */
function extractStyleFromSettings(settings: EnhancerSettings): Record<string, unknown> {
    const style: Record<string, unknown> = {};

    if (settings.temperature !== 0) {
        style.colorTemperature = settings.temperature > 0 ? 'warm' : 'cool';
    }
    if (settings.contrast > 20) {
        style.contrastLevel = 'high';
    }
    if (settings.preset !== 'manual' && settings.preset !== 'auto') {
        style.preferredStyle = settings.preset;
    }

    return style;
}
