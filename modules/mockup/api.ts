
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Mockup API v2
 * 
 * Product Mockup Engine using the unified AI layer.
 * 
 * @module modules/mockup/api
 */

import { geminiClient, parseMockupContext, MockupContextSchema } from '../../ai';
import {
    getAnalyzeContextPrompt,
    getMockupGeneratePrompt,
    getEvaluateRealismPrompt,
    type MockupAnalysisContext,
    type MockupGenerateContext,
} from '../../ai/prompts';
import { getMockupStyleHint } from '../../utils/contextualPrompt';

// ============================================
// Types
// ============================================

export interface MockupSettings {
    presetId: string;
    presetName: string;
    presetObject?: string;
    customPrompt?: string;
    lightingIntensity: number;
    shadowDepth: number;
}

export interface MockupResult {
    image: string;
    context: MockupContextType;
    realismScore: number;
    durationMs: number;
}

export type MockupContextType = {
    objectType: string;
    surface: string;
    environment: string;
    lighting: string;
    angle: string;
    mood: string;
};

// ============================================
// API Functions
// ============================================

/**
 * Analyze design and scene context for mockup generation
 */
export async function analyzeMockupContext(
    inputDesign: string,
    prompt: string,
    presetId: string,
    presetName: string,
    presetObject?: string
): Promise<MockupContextType> {
    const analysisContext: MockupAnalysisContext = {
        prompt,
        presetName,
        presetObject,
    };

    /* Fix: Added explicit generic type for typed response */
    const result = await geminiClient.generateText<MockupContextType>({
        task: 'analysis',
        prompt: getAnalyzeContextPrompt(analysisContext),
        image: inputDesign,
        schema: MockupContextSchema,
        toolId: 'mockup',
        temperature: 0.4,
    });

    if (!result.success || !result.data) {
        console.warn('[Mockup] Context analysis failed, using fallback');
        return parseMockupContext({});
    }

    return result.data;
}

/**
 * Generate mockup scene
 */
export async function generateMockupScene(
    inputDesign: string,
    context: MockupContextType,
    settings: MockupSettings
): Promise<string> {
    // Get cross-tool style hints
    const styleHint = getMockupStyleHint();

    const generateContext: MockupGenerateContext = {
        objectType: context.objectType,
        surface: context.surface,
        environment: context.environment,
        lighting: context.lighting,
        angle: context.angle,
        mood: context.mood,
        lightingIntensity: settings.lightingIntensity,
        shadowDepth: settings.shadowDepth,
        customPrompt: settings.customPrompt,
        styleHint,
    };

    const result = await geminiClient.generateImage({
        task: 'image-edit',
        prompt: getMockupGeneratePrompt(generateContext),
        image: inputDesign,
        toolId: 'mockup',
    });

    if (!result.success || !result.data) {
        throw new Error(result.error || 'Mockup generation failed');
    }

    return result.data;
}

/**
 * Evaluate mockup realism
 */
export async function evaluateRealism(mockupImage: string): Promise<number> {
    const result = await geminiClient.generateText({
        task: 'analysis',
        prompt: getEvaluateRealismPrompt(),
        image: mockupImage,
        toolId: 'mockup',
        temperature: 0.2,
    });

    if (!result.success || !result.data) {
        return 7.0; // Default score
    }

    // Extract number from response
    const score = parseFloat(result.data);
    return isNaN(score) ? 7.0 : Math.min(10, Math.max(0, score));
}

/**
 * Full mockup pipeline
 */
export async function runMockupPipeline(
    inputDesign: string,
    settings: MockupSettings,
    onProgress?: (progress: number, message: string) => void
): Promise<MockupResult> {
    const startTime = Date.now();

    // Step 1: Analyze context
    onProgress?.(15, 'Analyzing design and scene context...');
    const context = await analyzeMockupContext(
        inputDesign,
        settings.customPrompt || '',
        settings.presetId,
        settings.presetName,
        settings.presetObject
    );

    // Step 2: Generate mockup
    onProgress?.(50, 'Generating mockup scene...');
    const image = await generateMockupScene(inputDesign, context, settings);

    // Step 3: Evaluate realism
    onProgress?.(85, 'Evaluating realism...');
    let realismScore = 7.0;
    try {
        realismScore = await evaluateRealism(image);
    } catch (e) {
        console.warn('[Mockup] Realism evaluation failed, using default score');
    }

    onProgress?.(100, 'Complete!');

    return {
        image,
        context,
        realismScore,
        durationMs: Date.now() - startTime,
    };
}
