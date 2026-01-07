/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { geminiClient } from '../../../ai/client/GeminiClient';

export async function generateMockup(prompt: string, logoUrl: string, settings: any, signal?: AbortSignal): Promise<string> {
    
    // Construct a prompt that enforces logo fidelity
    const fullPrompt = `
    Create a professional product mockup.
    Subject: ${prompt}
    
    CRITICAL: A logo reference image is provided. You MUST apply this exact logo onto the product surface.
    - Maintain aspect ratio.
    - Apply realistic perspective warp to match the object's curvature.
    - Blend the logo realistically with lighting and texture (e.g. paper grain, shadows).
    - Do NOT alter the logo's content or text.
    
    Style: ${settings.style || 'Photorealistic, Studio Lighting'}
    `;

    const result = await geminiClient.generateImage({
        task: 'image-edit',
        prompt: fullPrompt,
        image: logoUrl, // Multimodal input
        signal,
        toolId: 'mockups-spaces'
    });

    if (!result.success || !result.data) {
        throw new Error(result.error || 'Mockup generation failed');
    }

    return result.data;
}
