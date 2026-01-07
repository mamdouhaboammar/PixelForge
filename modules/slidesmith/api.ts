/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { geminiClient } from '../../ai';
import { SLIDESMITH_PROMPTS, getSlideImagePrompt, parseSlideAnalysis } from '../../ai/prompts/slidesmith.prompts';
import { ObjectURLManager } from '../../utils/ObjectURLManager';
import type { SlideSettings, SlideResult, SlideAnalysis } from './types';

/**
 * Generate a slide image from text content
 */
export async function generateSlide(
    settings: SlideSettings,
    signal?: AbortSignal
): Promise<SlideResult> {
    const startTime = Date.now();
    const id = crypto.randomUUID();

    // Build the prompt
    const prompt = getSlideImagePrompt(settings);

    // Call Gemini for image generation
    // IMPORTANT: We pass the reference image if it exists in settings
    const result = await geminiClient.generateImage({
        task: 'image-generation',
        prompt,
        systemPrompt: SLIDESMITH_PROMPTS.SYSTEM,
        toolId: 'slide-smith',
        image: settings.referenceImage, // Multimodal input for style mimicry
        signal,
        aspectRatio: settings.format === 'infographic-panel' ? '9:16' : '16:9',
        imageSize: '2K' // Request high resolution
    });

    if (!result.success || !result.data) {
        throw new Error(result.error || 'Slide generation failed');
    }

    // Parse any analysis text if provided
    const analysis: SlideAnalysis = result.text
        ? parseSlideAnalysis(result.text)
        : {
            coreMessage: 'Generated from provided content',
            supportingPoints: [],
            priority: [],
            visualStrategy: 'AI-optimized layout',
            layoutDescription: 'Professional slide design',
            designerNotes: 'Ready for use or further customization',
        };

    const durationMs = Date.now() - startTime;

    return {
        id,
        image: result.data,
        settings,
        analysis,
        createdAt: Date.now(),
        durationMs,
    };
}

/**
 * Export slide as downloadable PNG
 */
export function exportSlide(imageData: string, filename?: string): void {
    const downloadName = filename || `slidesmith-${Date.now()}.png`;

    // Handle base64 data URL
    let blob: Blob;
    if (imageData.startsWith('data:')) {
        const mimeMatch = imageData.match(/data:(image\/[a-zA-Z+.-]+);base64,/);
        const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';
        const base64Data = imageData.split(',')[1];
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        blob = new Blob([new Uint8Array(byteNumbers)], { type: mimeType });
    } else {
        // Fallback for raw base64
        const byteCharacters = atob(imageData);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        blob = new Blob([new Uint8Array(byteNumbers)], { type: 'image/png' });
    }

    const url = ObjectURLManager.create(blob, 'slidesmith:export', 'exportSlide');
    const link = document.createElement('a');
    link.href = url;
    link.download = downloadName;
    link.click();
    // Release after download starts
    requestAnimationFrame(() => ObjectURLManager.release(url));
}
