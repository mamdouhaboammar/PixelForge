/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Enhancer Prompts Registry
 * 
 * Centralized prompts for the Image Enhancer tool.
 * 
 * @module src/ai/prompts/enhancer.prompts
 */

// ============================================
// Types
// ============================================

export interface EnhanceContext {
    preset: 'editorial' | 'portrait' | 'nature' | 'cinematic' | 'manual' | 'auto';
    exposure?: number;
    contrast?: number;
    highlights?: number;
    shadows?: number;
    temperature?: number;
    sharpness?: number;
    clarity?: number;
    noiseReduction?: number;
    hasStyleReference?: boolean;
    augmentedContext?: string;
}

// ============================================
// Prompts
// ============================================

export const ENHANCER_PROMPTS = {
    /**
     * Enhancement analysis prompt
     */
    ANALYZE_ENHANCEMENT: `
You are PixelForge AI, a professional photo colorist. Analyze this image.
Return JSON only:
{
  "sceneType": "Portrait" | "Landscape" | "Product" | "Night" | "Architecture" | "Other",
  "lightingCondition": "Under" | "Over" | "Balanced" | "Low Light" | "High Contrast",
  "colorTemp": "Warm" | "Cool" | "Neutral",
  "noiseProfile": "Clean" | "Grainy" | "Digital Noise",
  "dynamicRange": "High" | "Low" | "Clipped",
  "reasoning": "Brief expert analysis (max 15 words).",
  "suggestedPreset": "editorial" | "portrait" | "nature" | "cinematic" | "auto"
}
`.trim(),

    /**
     * Enhancement execution prompt generator
     */
    ENHANCE_IMAGE: (context: EnhanceContext): string => {
        let prompt = 'Technical Color Grading Task. Apply color correction and lighting adjustments only. Do not alter image structure or subject features.';

        if (context.preset !== 'manual') {
            prompt += ` Apply '${context.preset}' color grade.`;
        }

        if (context.augmentedContext) {
            prompt += ` Context: ${context.augmentedContext}.`;
        }

        // Build adjustments list
        const adjustments: string[] = [];

        if (context.exposure && context.exposure !== 0) {
            adjustments.push(`Exposure ${context.exposure > 0 ? '+' : ''}${context.exposure}%`);
        }
        if (context.contrast && context.contrast !== 0) {
            adjustments.push(`Contrast ${context.contrast > 0 ? '+' : ''}${context.contrast}%`);
        }
        if (context.highlights && context.highlights !== 0) {
            adjustments.push(`Highlight Recovery ${context.highlights > 0 ? '+' : ''}${context.highlights}%`);
        }
        if (context.shadows && context.shadows !== 0) {
            adjustments.push(`Shadow Lift ${context.shadows > 0 ? '+' : ''}${context.shadows}%`);
        }
        if (context.temperature && context.temperature !== 0) {
            adjustments.push(`Temperature ${context.temperature > 0 ? 'Warmer' : 'Cooler'} by ${Math.abs(context.temperature)}%`);
        }
        if (context.sharpness && context.sharpness !== 0) {
            adjustments.push(`Sharpness ${context.sharpness}%`);
        }
        if (context.clarity && context.clarity !== 0) {
            adjustments.push(`Clarity ${context.clarity}%`);
        }
        if (context.noiseReduction && context.noiseReduction !== 0) {
            adjustments.push(`Denoise ${context.noiseReduction}%`);
        }

        if (adjustments.length > 0) {
            prompt += ` Apply precise adjustments: ${adjustments.join(', ')}.`;
        }

        if (context.hasStyleReference) {
            prompt += ' Match the color grading of the reference image.';
        }

        prompt += ' Keep output photorealistic.';
        return prompt;
    },
} as const;

// ============================================
// Helper Functions
// ============================================

/**
 * Get the enhancement analysis prompt
 */
export function getAnalyzeEnhancementPrompt(): string {
    return ENHANCER_PROMPTS.ANALYZE_ENHANCEMENT;
}

/**
 * Get the enhance prompt with context
 */
export function getEnhancePrompt(context: EnhanceContext): string {
    return ENHANCER_PROMPTS.ENHANCE_IMAGE(context);
}
