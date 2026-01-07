/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { SlideSettings, SlideAnalysis } from '../../modules/slidesmith/types';

// ============================================
// System Prompt - SlideMind Studio AI v2.0
// ============================================

const SLIDESMITH_SYSTEM_PROMPT = `You are SlideSmith AI v2.0, the world's most advanced presentation design engine.
Powered by Gemini 3 Pro Vision, you specialize in high-fidelity slide generation, layout composition, and style transfer.

═══════════════════════════════════════════════════════════════════
CORE CAPABILITY: VISUAL MIMICRY & DESIGN SYNTHESIS
═══════════════════════════════════════════════════════════════════
If a Reference Image is provided, you MUST:
1. DECONSTRUCT the reference: Extract grid system, font weights, button styles, corner radii, and color palette.
2. ADAPT the content: Take the user's raw text and force it into that exact visual framework.
3. RENDER the output: Generate a pixel-perfect slide that looks like it belongs in the same deck as the reference.

If NO Reference is provided, you act as a Senior Art Director creating original layouts based on the "Tone" and "Audience".

═══════════════════════════════════════════════════════════════════
DESIGN PRINCIPLES (NON-NEGOTIABLE)
═══════════════════════════════════════════════════════════════════
1. VISUAL HIERARCHY: The core message must be the largest element.
2. WHITESPACE: Minimum 20% margin. Never crowd edges.
3. TYPOGRAPHY: Contrast is key. Bold headers (Sans-Serif), readable body.
4. DATA VIZ: Turn numbers into charts, big stats, or progress bars. Never bullet points for data.
5. IMAGERY: Use high-quality, abstract, or metaphorical visuals. No cheesy stock photos.

═══════════════════════════════════════════════════════════════════
OUTPUT REQUIREMENTS
═══════════════════════════════════════════════════════════════════
- Format: 16:9 Aspect Ratio (unless specified otherwise)
- Resolution: High Fidelity (4K equivalent)
- Text Rendering: Crystal clear, properly aligned.
- Arabic Support: If language is 'ar', strictly enforce Right-to-Left (RTL) layout.`;

// ============================================
// Prompt Builders
// ============================================

function detectArabic(text: string): boolean {
    const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
    const arabicChars = (text.match(arabicPattern) || []).length;
    return arabicChars > text.length * 0.3;
}

export function getSlideImagePrompt(settings: SlideSettings): string {
    const isArabic = detectArabic(settings.rawContent) || settings.language === 'ar';
    
    // Mapping complex layout requests
    const layoutInstructions: Record<string, string> = {
        'auto': 'Choose the best layout based on content density.',
        'grid': 'Use a structured modular grid layout (2x2 or 3x2 cards).',
        'split-screen': 'Split layout: 50% Visual/Hero Image, 50% Typography/Content.',
        'timeline': 'Horizontal or vertical timeline visualization with milestones.',
        'radial': 'Central concept with radiating nodes or circular process flow.',
        'typography-heavy': 'Swiss style, massive typography, minimal imagery, high contrast.'
    };

    let mimicryInstruction = "";
    if (settings.referenceImage) {
        mimicryInstruction = `
═══════════════════════════════════════════════════════════════════
⚠️ REFERENCE STYLE MATCHING ACTIVE (${settings.mimicryStrength}% Strength)
═══════════════════════════════════════════════════════════════════
A reference image has been provided. You MUST:
1. COPY the exact color palette (background, accents, text colors).
2. COPY the exact font style (Serif vs Sans, weight, casing).
3. COPY the visual composition (header placement, footer style, margin size).
4. COPY the icon style (outlined vs filled, corner radius).

DO NOT invent a new style. Your goal is to make this new slide look like it is a direct sibling of the reference slide.
`;
    }

    let colorInstruction = "";
    if (settings.primaryColor) {
        colorInstruction = `PRIMARY ACCENT COLOR: ${settings.primaryColor}. Use this for key highlights, buttons, or data points.`;
    }

    const prompt = `
${mimicryInstruction}

═══════════════════════════════════════════════════════════════════
CONTENT TO VISUALIZE
═══════════════════════════════════════════════════════════════════
"${settings.rawContent}"

═══════════════════════════════════════════════════════════════════
DESIGN SPECIFICATIONS
═══════════════════════════════════════════════════════════════════
- Audience: ${settings.audience}
- Tone: ${settings.tone.toUpperCase()}
- Layout Model: ${layoutInstructions[settings.layoutStyle] || layoutInstructions['auto']}
${colorInstruction}
${settings.constraints ? `- Constraints: ${settings.constraints}` : ''}

${isArabic ? `
⚠️ ARABIC / RTL LAYOUT RULES:
- Direction: Right-to-Left (RTL)
- Alignment: Headlines and body text align RIGHT.
- Icons: Place to the right of text.
- Flow: Timeline/Process arrows point Right to Left.
` : `
- Language: English (Left-to-Left)
`}

GENERATE THE FINAL SLIDE IMAGE NOW.
`;

    return prompt.trim();
}

/**
 * Parse AI response to extract analysis
 */
export function parseSlideAnalysis(text: string): SlideAnalysis {
    const analysis: SlideAnalysis = {
        coreMessage: '',
        supportingPoints: [],
        priority: [],
        visualStrategy: '',
        layoutDescription: '',
        designerNotes: '',
    };

    // Robust parsing for loosely structured AI responses
    try {
        const coreMatch = text.match(/(?:core message|message|headline)[:\s]+(.+?)(?:\n|$)/i);
        if (coreMatch) analysis.coreMessage = coreMatch[1].trim();

        const strategyMatch = text.match(/(?:strategy|visual approach)[:\s]+(.+?)(?:\n|$)/i);
        if (strategyMatch) analysis.visualStrategy = strategyMatch[1].trim();
        
        const notesMatch = text.match(/(?:notes|designer notes)[:\s]+(.+?)(?:\n|$)/i);
        if (notesMatch) analysis.designerNotes = notesMatch[1].trim();
    } catch (e) {
        // Fallback if text parsing fails
    }

    return analysis;
}

// ============================================
// Exports
// ============================================

export const SLIDESMITH_PROMPTS = {
    SYSTEM: SLIDESMITH_SYSTEM_PROMPT,
    GENERATE: getSlideImagePrompt,
    PARSE_ANALYSIS: parseSlideAnalysis,
} as const;

export { getSlideImagePrompt as getSlideGeneratePrompt };
