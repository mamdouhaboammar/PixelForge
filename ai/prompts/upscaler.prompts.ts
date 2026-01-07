/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Upscaler Prompts Registry
 * 
 * Centralized prompts for the Smart Upscaler tool.
 * 
 * @module src/ai/prompts/upscaler.prompts
 */

// ============================================
// Types
// ============================================

export interface UpscaleContext {
    scale: '2x' | '4x' | '8x';
    preset: 'photo' | 'ui' | 'auto' | 'illustration' | 'text';
    sharpness?: number;
    texture?: number;
    augmentedContext?: string;
}

// ============================================
// Prompts
// ============================================

export const UPSCALER_PROMPTS = {
    /**
     * Image quality analysis prompt
     */
    ANALYZE_QUALITY: `
Analyze this image as a high-end technical photo engineer and forensic specialist.
Provide a JSON report evaluating the image for extreme restoration.
Return ONLY valid JSON:
{
  "type": "Photo" | "UI/Web" | "Illustration" | "Text" | "Unknown",
  "qualityScore": number (0-100) based on raw pixel data,
  "noiseLevel": "Low" | "Medium" | "High",
  "compressionArtifacts": "None" | "Mild" | "Severe",
  "recommendedScale": "2x" | "4x" | "8x",
  "reasoning": "Identify exact restoration needs (e.g., 'reconstruct eye detail', 'fix JPEG blocking')."
}
`.trim(),

    /**
     * Image upscaling prompt generator - Optimized for 8K Quality
     */
    UPSCALE_IMAGE: (context: UpscaleContext): string => {
        let prompt = `ULTRA-HIGH RESOLUTION (8K GRADE) IMAGE RESTORATION & UPSCALING TASK. 
Objective: Perform a professional-grade upscale to ${context.scale} resolution with extreme fidelity.

CORE REQUIREMENTS:
1. RECONSTRUCT micro-textures (skin pores, fabric weaves, surface imperfections) with absolute realism.
2. ENHANCE edge sharpness and geometric clarity while ensuring ZERO haloing or ringing artifacts.
3. ELIMINATE all JPEG compression blocks, noise, and chromatic aberrations.
4. MAINTAIN perfect consistency with the original identity, colors, and lighting. Do NOT hallucinate new features.

TECHNICAL STYLE:`;

        if (context.preset === 'ui' || context.preset === 'text') {
            prompt += ` \n- VECTOR-LIKE CLARITY: Enforce pixel-perfect alignment for text and UI elements. Ensure absolute sharpness on straight lines and curves.`;
        } else if (context.preset === 'photo') {
            prompt += ` \n- PHOTOGRAPHIC EXCELLENCE: Preserve natural film grain while removing digital sensor noise. Focus on high-frequency detail in hair, eyes, and skin.`;
        } else if (context.preset === 'illustration') {
            prompt += ` \n- ARTISTIC FIDELITY: Maintain clean brushstrokes and color gradients without digital blurring.`;
        }

        if (context.augmentedContext) {
            prompt += ` \n- TARGETED RESTORATION: ${context.augmentedContext}.`;
        }

        if ((context.texture || 0) > 50) {
            prompt += ` \n- TEXTURE REGENERATION: Synthesize lost high-frequency details for a tactile, touchable look.`;
        }

        prompt += ` \n\nFINAL OUTPUT: A crisp, 8K-equivalent, masterpiece-quality restored image suitable for high-end professional use.`;
        return prompt;
    },
} as const;

// ============================================
// Helper Functions
// ============================================

/**
 * Get the quality analysis prompt
 */
export function getAnalyzeQualityPrompt(): string {
    return UPSCALER_PROMPTS.ANALYZE_QUALITY;
}

/**
 * Get the upscale prompt with context
 */
export function getUpscalePrompt(context: UpscaleContext): string {
    return UPSCALER_PROMPTS.UPSCALE_IMAGE(context);
}