/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Upscaler API v2
 * 
 * Smart Upscaler using the unified AI layer.
 * Replaces inline prompts with centralized prompt registry.
 * 
 * @module modules/upscaler/api
 */

import { geminiClient, parseImageAnalysis, ImageAnalysisSchema } from '../../ai';
import { getAnalyzeQualityPrompt, getUpscalePrompt, type UpscaleContext } from '../../ai/prompts';

// ============================================
// Types
// ============================================

export interface UpscaleSettings {
    scale: '2x' | '4x' | '8x';
    mode: 'auto' | 'photo' | 'ui' | 'illustration' | 'text';
    enhancements: {
        sharpness: number;
        texture: number;
        denoising: number;
    };
}

export interface UpscaleResult {
    image: string;
    analysis: Awaited<ReturnType<typeof analyzeImageQuality>>;
    durationMs: number;
}

// ============================================
// API Functions
// ============================================

/**
 * Analyze image quality and recommend upscaling settings
 * Uses unified AI layer with schema validation
 */
export async function analyzeImageQuality(image: string) {
    const result = await geminiClient.generateText({
        task: 'analysis',
        prompt: getAnalyzeQualityPrompt(),
        image,
        schema: ImageAnalysisSchema,
        toolId: 'upscaler',
        temperature: 0.3,
    });

    if (!result.success || !result.data) {
        console.warn('[Upscaler] Analysis failed, using fallback');
        return parseImageAnalysis({});
    }

    return result.data;
}

/**
 * Upscale image using the unified AI layer
 * Now with 4K output size and ultra-high fidelity prompts
 */
export async function upscaleImage(
    image: string,
    settings: UpscaleSettings,
    augmentedContext: string = ''
): Promise<string> {
    // Map settings to prompt context
    const promptContext: UpscaleContext = {
        scale: settings.scale,
        preset: settings.mode === 'auto' ? 'auto' : settings.mode,
        sharpness: settings.enhancements.sharpness,
        texture: settings.enhancements.texture,
        augmentedContext,
    };

    // For 4x and 8x we use the 4K model capacity for maximum detail
    const imageSize = settings.scale === '2x' ? '2K' : '4K';

    const result = await geminiClient.generateImage({
        task: 'image-edit',
        prompt: getUpscalePrompt(promptContext),
        image,
        imageSize, // Critical for high resolution
        toolId: 'upscaler',
        temperature: 0.4, // Keep low for consistency with original
    });

    if (!result.success || !result.data) {
        throw new Error(result.error || 'Upscaling failed');
    }

    return result.data;
}

/**
 * Full upscale pipeline with analysis and upscaling
 */
export async function runUpscalePipeline(
    image: string,
    settings: UpscaleSettings,
    onProgress?: (progress: number, message: string) => void
): Promise<UpscaleResult> {
    const startTime = Date.now();

    // Step 1: Analyze image quality
    onProgress?.(10, 'Performing technical forensic analysis...');
    const analysis = await analyzeImageQuality(image);

    // Step 2: Get visual context if needed for texture enhancement
    let augmentedContext = '';
    if (settings.mode === 'auto' || settings.enhancements.texture > 50) {
        onProgress?.(30, 'Extracting micro-texture profiles...');
        augmentedContext = analysis.reasoning;
    }

    // Step 3: Upscale
    onProgress?.(50, `Executing 8K-Grade upscale to ${settings.scale}...`);
    const upscaledImage = await upscaleImage(image, settings, augmentedContext);

    onProgress?.(100, 'Optimization complete!');

    return {
        image: upscaledImage,
        analysis,
        durationMs: Date.now() - startTime,
    };
}