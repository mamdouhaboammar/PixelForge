/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Mockup Prompts Registry
 * 
 * Centralized prompts for the Mockup Engine tool.
 * 
 * @module src/ai/prompts/mockup.prompts
 */

// ============================================
// Types
// ============================================

export interface MockupAnalysisContext {
    prompt: string;
    presetName: string;
    presetObject?: string;
}

export interface MockupGenerateContext {
    objectType: string;
    surface: string;
    environment: string;
    lighting: string;
    angle: string;
    mood: string;
    lightingIntensity: number;
    shadowDepth: number;
    customPrompt?: string;
    styleHint?: string;
}

// ============================================
// Prompts
// ============================================

export const MOCKUP_PROMPTS = {
    /**
     * Context analysis prompt for mockup generation
     */
    ANALYZE_CONTEXT: (context: MockupAnalysisContext): string => {
        return `
Analyze this design image and the user's request: "${context.prompt}".
The user wants to place this design on a "${context.presetName}".

Determine the best scene parameters for a photorealistic mockup.
Return JSON only:
{
   "objectType": "${context.presetObject || 'Product'}",
   "surface": "Material description (e.g., Matte Ceramic, Glossy Glass)",
   "environment": "Scene description (e.g., Marble Table, Concrete Wall)",
   "lighting": "Lighting setup (e.g., Soft Daylight, Neon Studio)",
   "angle": "Camera angle (e.g., Isometric, Front-facing)",
   "mood": "Overall mood (e.g., Minimalist, Professional, Grunge)"
}
`.trim();
    },

    /**
     * Mockup generation prompt
     */
    GENERATE_MOCKUP: (context: MockupGenerateContext): string => {
        let prompt = `Generate a photorealistic mockup of a ${context.objectType}. 
The object is placed in a ${context.environment}.
Lighting: ${context.lighting}. Camera Angle: ${context.angle}. Mood: ${context.mood}.

IMPORTANT: The input image provided is a DESIGN/LOGO. You must apply this design onto the surface of the ${context.objectType}.
- Ensure correct perspective warping to match the object's curve/angle.
- Apply realistic surface textures (grain, reflections) OVER the design so it looks printed on.
- Lighting Intensity: ${context.lightingIntensity}%. Shadow Depth: ${context.shadowDepth}%.`;

        if (context.styleHint) {
            prompt += `\n[STYLE CONSISTENCY]: ${context.styleHint}`;
        }

        if (context.customPrompt) {
            prompt += ` User details: ${context.customPrompt}`;
        }

        prompt += ' The result must be a high-quality product photography shot.';
        return prompt;
    },

    /**
     * Realism evaluation prompt
     */
    EVALUATE_REALISM: `
Evaluate the realism of this product mockup on a scale of 0 to 10.
Look for: correct perspective of the label/design, realistic lighting interactions, shadow consistency, and surface texture blending.
Return ONLY the number (e.g. 8.5).
`.trim(),
} as const;

// ============================================
// Helper Functions
// ============================================

/**
 * Get mockup context analysis prompt
 */
export function getAnalyzeContextPrompt(context: MockupAnalysisContext): string {
    return MOCKUP_PROMPTS.ANALYZE_CONTEXT(context);
}

/**
 * Get mockup generation prompt
 */
export function getMockupGeneratePrompt(context: MockupGenerateContext): string {
    return MOCKUP_PROMPTS.GENERATE_MOCKUP(context);
}

/**
 * Get realism evaluation prompt
 */
export function getEvaluateRealismPrompt(): string {
    return MOCKUP_PROMPTS.EVALUATE_REALISM;
}
