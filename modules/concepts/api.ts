
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Concepts API v2
 * 
 * Creative brief and asset generation using the unified AI layer.
 * 
 * @module modules/concepts/api
 */

import { geminiClient, parseMoodboardData, parseStoryboardData, MoodboardDataSchema, StoryboardDataSchema } from '../../ai';
import { getBriefPrompt, getAssetPrompt, type DirectorBriefContext, type DirectorMode } from '../../ai/prompts';

// ============================================
// Types
// ============================================

export interface ConceptBriefSettings {
    prompt: string;
    mode: DirectorMode;
}

export interface AssetGenerationSettings {
    prompt: string;
    aspectRatio?: string;
}

export interface BriefResult {
    mode: DirectorMode;
    data: MoodboardData | StoryboardData;
    durationMs: number;
}

export interface AssetResult {
    image: string;
    prompt: string;
    durationMs: number;
}

export type MoodboardData = {
    title: string;
    tiles: Array<{ prompt: string; caption?: string }>;
    colorPalette?: string[];
    typography?: { primary: string; secondary?: string };
    moodKeywords?: string[];
    trends?: string[];
};

export type StoryboardData = {
    title: string;
    scenes: Array<{
        sceneNumber: number;
        prompt: string;
        camera?: string;
        lighting?: string;
        action?: string;
        dialogue?: string;
    }>;
    overallMood?: string;
    visualStyle?: string;
};

// ============================================
// API Functions
// ============================================

/**
 * Generate creative brief (moodboard or storyboard)
 */
export async function generateBrief(settings: ConceptBriefSettings): Promise<MoodboardData | StoryboardData> {
    const context: DirectorBriefContext = {
        prompt: settings.prompt,
        mode: settings.mode,
    };

    const prompt = getBriefPrompt(context);

    // Use appropriate schema based on mode
    if (settings.mode === 'moodboard') {
        /* Fix: Added explicit generic type for typed response */
        const result = await geminiClient.generateText<MoodboardData>({
            task: 'structured',
            prompt,
            schema: MoodboardDataSchema,
            toolId: 'concepts',
            temperature: 0.8,
        });

        if (!result.success || !result.data) {
            console.warn('[Concepts] Moodboard brief generation failed, using fallback');
            return parseMoodboardData({});
        }

        return result.data;
    } else {
        /* Fix: Added explicit generic type for typed response */
        const result = await geminiClient.generateText<StoryboardData>({
            task: 'structured',
            prompt,
            schema: StoryboardDataSchema,
            toolId: 'concepts',
            temperature: 0.8,
        });

        if (!result.success || !result.data) {
            console.warn('[Concepts] Storyboard brief generation failed, using fallback');
            return parseStoryboardData({});
        }

        return result.data;
    }
}

/**
 * Generate individual asset image
 */
export async function generateAsset(prompt: string): Promise<string> {
    const result = await geminiClient.generateImage({
        task: 'image-generation',
        prompt: getAssetPrompt(prompt),
        toolId: 'concepts',
    });

    if (!result.success || !result.data) {
        throw new Error(result.error || 'Asset generation failed');
    }

    return result.data;
}

/**
 * Full brief pipeline with optional asset generation
 */
export async function runBriefPipeline(
    settings: ConceptBriefSettings,
    onProgress?: (progress: number, message: string) => void
): Promise<BriefResult> {
    const startTime = Date.now();

    // Generate the brief
    onProgress?.(30, `Generating ${settings.mode} brief...`);
    const data = await generateBrief(settings);

    onProgress?.(100, 'Brief complete!');

    return {
        mode: settings.mode,
        data,
        durationMs: Date.now() - startTime,
    };
}

/**
 * Generate all assets for a moodboard/storyboard
 */
export async function generateAllAssets(
    prompts: string[],
    onProgress?: (progress: number, message: string) => void
): Promise<AssetResult[]> {
    const results: AssetResult[] = [];

    for (let i = 0; i < prompts.length; i++) {
        onProgress?.(
            Math.round(((i + 1) / prompts.length) * 100),
            `Generating asset ${i + 1} of ${prompts.length}...`
        );

        const startTime = Date.now();
        try {
            const image = await generateAsset(prompts[i]);
            results.push({
                image,
                prompt: prompts[i],
                durationMs: Date.now() - startTime,
            });
        } catch (error) {
            console.warn(`[Concepts] Asset ${i + 1} failed:`, error);
            results.push({
                image: '',
                prompt: prompts[i],
                durationMs: Date.now() - startTime,
            });
        }
    }

    return results;
}
