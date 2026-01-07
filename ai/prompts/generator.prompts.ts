/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Generator Prompts Registry
 * 
 * Centralized prompts for the Prompt-to-Image Generator tool.
 * 
 * @module src/ai/prompts/generator.prompts
 */

// ============================================
// Types
// ============================================

export interface OptimizeContext {
    mode: 'studio' | 'director' | 'quick';
    originalPrompt: string;
}

export interface GenerateContext {
    prompt: string;
    optimizedPrompt?: string;
    stylePreset?: string;
    lighting?: string;
    mood?: string;
    mixLabInstructions?: string;
}

// ============================================
// System Prompts for Optimization
// ============================================

const OPTIMIZATION_PERSONAS = {
    studio: 'You are a Senior Visual Designer. Enhance this prompt for clarity, composition, and artistic style. Keep it concise but descriptive.',
    director: 'You are a Cinematographer and Art Director. Rewrite this prompt to include camera angles, lighting specificities (e.g. volumetric, rim light), and mood grading. Make it cinematic.',
    quick: 'You are a helpful visual assistant.',
} as const;

// ============================================
// Prompts
// ============================================

export const GENERATOR_PROMPTS = {
    /**
     * Prompt optimization system prompt
     */
    OPTIMIZE_SYSTEM: (mode: OptimizeContext['mode']): string => {
        return `${OPTIMIZATION_PERSONAS[mode]}
Return ONLY the optimized prompt text. No explanations.`;
    },

    /**
     * Prompt optimization user prompt
     */
    OPTIMIZE_USER: (prompt: string): string => {
        return `Optimize this prompt for image generation: "${prompt}"`;
    },

    /**
     * Image generation prompt builder
     */
    GENERATE_IMAGE: (context: GenerateContext): string => {
        let prompt = context.optimizedPrompt || context.prompt;

        if (context.mixLabInstructions) {
            prompt = `${context.mixLabInstructions}\n\n${prompt}`;
        }

        if (context.stylePreset && context.stylePreset !== 'none') {
            prompt += ` Style: ${context.stylePreset}.`;
        }

        if (context.lighting) {
            prompt += ` Lighting: ${context.lighting}.`;
        }

        if (context.mood) {
            prompt += ` Mood: ${context.mood}.`;
        }

        return prompt;
    },

    /**
     * Style analysis prompt for reference images
     */
    ANALYZE_STYLE: `
Describe the artistic style, lighting mood, and color palette in 2 short sentences.
`.trim(),

    /**
     * Visual description extraction prompt
     */
    EXTRACT_DESCRIPTION: `
Describe the material textures, lighting, and main subject details in comma-separated keywords.
`.trim(),

    /**
     * Reference-based generation prompt
     */
    GENERATE_FROM_REFERENCE: (mode: string, customPrompt?: string, creativity?: number, styleInfluence?: number): string => {
        let prompt = `Generate a variation. Mode: ${mode}.`;

        if (customPrompt) {
            prompt += ` ${customPrompt}`;
        }

        prompt += ` Creativity: ${creativity ?? 50}%. Style Influence: ${styleInfluence ?? 70}%.`;

        return prompt;
    },
} as const;

// ============================================
// Helper Functions
// ============================================

/**
 * Get system prompt for optimization
 */
export function getOptimizeSystemPrompt(mode: OptimizeContext['mode']): string {
    return GENERATOR_PROMPTS.OPTIMIZE_SYSTEM(mode);
}

/**
 * Get user prompt for optimization
 */
export function getOptimizeUserPrompt(prompt: string): string {
    return GENERATOR_PROMPTS.OPTIMIZE_USER(prompt);
}

/**
 * Get image generation prompt
 */
export function getGeneratePrompt(context: GenerateContext): string {
    return GENERATOR_PROMPTS.GENERATE_IMAGE(context);
}

/**
 * Get style analysis prompt
 */
export function getAnalyzeStylePrompt(): string {
    return GENERATOR_PROMPTS.ANALYZE_STYLE;
}

/**
 * Get visual description prompt
 */
export function getExtractDescriptionPrompt(): string {
    return GENERATOR_PROMPTS.EXTRACT_DESCRIPTION;
}

/**
 * Get reference generation prompt
 */
export function getReferencePrompt(
    mode: string,
    customPrompt?: string,
    creativity?: number,
    styleInfluence?: number
): string {
    return GENERATOR_PROMPTS.GENERATE_FROM_REFERENCE(mode, customPrompt, creativity, styleInfluence);
}
