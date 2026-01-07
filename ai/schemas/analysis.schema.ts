/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Analysis Schemas
 * 
 * Zod schemas for image analysis responses.
 * Used by Upscaler, Enhancer, and Stage tools.
 * 
 * @module src/ai/schemas/analysis.schema
 */

import { z } from 'zod';
import { Score0to100Schema, ColorPaletteSchema } from './common.schema';

// ============================================
// Upscaler Analysis
// ============================================

export const ImageAnalysisSchema = z.object({
    type: z.enum(['Photo', 'UI/Web', 'Illustration', 'Text', 'Unknown']),
    qualityScore: Score0to100Schema,
    noiseLevel: z.enum(['Low', 'Medium', 'High']),
    compressionArtifacts: z.enum(['None', 'Mild', 'Severe']),
    recommendedScale: z.enum(['2x', '4x', '8x']),
    reasoning: z.string(),
});

export type ImageAnalysis = z.infer<typeof ImageAnalysisSchema>;

/**
 * Parse with fallback for ImageAnalysis
 */
export function parseImageAnalysis(raw: unknown): ImageAnalysis {
    const result = ImageAnalysisSchema.safeParse(raw);
    if (result.success) return result.data;

    console.warn('[Schema] ImageAnalysis validation failed:', result.error.message);
    return {
        type: 'Unknown',
        qualityScore: 50,
        noiseLevel: 'Medium',
        compressionArtifacts: 'None',
        recommendedScale: '2x',
        reasoning: 'Analysis fallback due to validation error',
    };
}

// ============================================
// Enhancer Analysis
// ============================================

export const EnhancerAnalysisSchema = z.object({
    sceneType: z.enum(['Portrait', 'Landscape', 'Product', 'Night', 'Architecture', 'Other']),
    lightingCondition: z.enum(['Under', 'Over', 'Balanced', 'Low Light', 'High Contrast']),
    colorTemp: z.enum(['Warm', 'Cool', 'Neutral']),
    noiseProfile: z.enum(['Clean', 'Grainy', 'Digital Noise']),
    dynamicRange: z.enum(['High', 'Low', 'Clipped']),
    reasoning: z.string(),
    suggestedPreset: z.enum(['editorial', 'portrait', 'nature', 'cinematic', 'auto']),
});

export type EnhancerAnalysis = z.infer<typeof EnhancerAnalysisSchema>;

/**
 * Parse with fallback for EnhancerAnalysis
 */
export function parseEnhancerAnalysis(raw: unknown): EnhancerAnalysis {
    const result = EnhancerAnalysisSchema.safeParse(raw);
    if (result.success) return result.data;

    console.warn('[Schema] EnhancerAnalysis validation failed:', result.error.message);
    return {
        sceneType: 'Other',
        lightingCondition: 'Balanced',
        colorTemp: 'Neutral',
        noiseProfile: 'Clean',
        dynamicRange: 'Low',
        reasoning: 'Analysis fallback due to validation error',
        suggestedPreset: 'auto',
    };
}

// ============================================
// Mockup Context Analysis
// ============================================

export const MockupContextSchema = z.object({
    objectType: z.string().min(1),
    surface: z.string().min(1),
    environment: z.string().min(1),
    lighting: z.string().min(1),
    angle: z.string().min(1),
    mood: z.string().min(1),
});

export type MockupContext = z.infer<typeof MockupContextSchema>;

/**
 * Parse with fallback for MockupContext
 */
export function parseMockupContext(raw: unknown): MockupContext {
    const result = MockupContextSchema.safeParse(raw);
    if (result.success) return result.data;

    console.warn('[Schema] MockupContext validation failed:', result.error.message);
    return {
        objectType: 'Product',
        surface: 'Matte',
        environment: 'Studio',
        lighting: 'Soft Studio',
        angle: 'Front',
        mood: 'Professional',
    };
}

// ============================================
// Design Analysis
// ============================================

export const DesignAnalysisSchema = z.object({
    type: z.enum(['Logo', 'Full Art', 'Pattern', 'Photo', 'Text', 'Badge']),
    recommendedPlacement: z.enum(['center', 'wrap', 'tile', 'stretch']),
    hasTransparency: z.boolean(),
    dominantColors: ColorPaletteSchema.optional(),
    complexityScore: Score0to100Schema,
});

export type DesignAnalysis = z.infer<typeof DesignAnalysisSchema>;

/**
 * Parse with fallback for DesignAnalysis
 */
export function parseDesignAnalysis(raw: unknown): DesignAnalysis {
    const result = DesignAnalysisSchema.safeParse(raw);
    if (result.success) return result.data;

    console.warn('[Schema] DesignAnalysis validation failed:', result.error.message);
    return {
        type: 'Logo',
        recommendedPlacement: 'center',
        hasTransparency: false,
        complexityScore: 50,
    };
}
