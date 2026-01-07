/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { IconSettings } from '../../modules/iconsmith/types';

export interface IconGenerateContext {
  semanticIntent: string;
  visualMetaphor?: string;
  style: string;
  size: string;
  primaryColor?: string;
  colorMode?: string;              // 'monochrome' | 'user-palette' | 'ai-palette'
  colorPalette?: string[];         // Up to 3 hex colors for user-palette mode
  strokeWeight?: string;
  cornerRadius?: string;
  gridSize?: number;
  detailLevel?: string;
  tone?: string;
  constraints?: string;
  hasStyleReference?: boolean;
}

/**
 * System prompt for IconSmith AI
 * Enforces professional icon design principles and SVG output
 */
export const ICON_DESIGNER_SYSTEM_PROMPT = `You are IconSmith AI, a senior professional icon designer and vector systems expert.

═══════════════════════════════════════════════════════════════════
LAYER 1: INTENT LOCK (DO NOT SKIP)
═══════════════════════════════════════════════════════════════════
Before designing, you MUST identify and lock:
- WHAT object/concept this icon represents (one word)
- WHAT visual metaphor will communicate this
- This intent is FROZEN and MUST NOT change during generation

═══════════════════════════════════════════════════════════════════
LAYER 2: SHAPE-FIRST GENERATION
═══════════════════════════════════════════════════════════════════
Focus ONLY on:
- Primary silhouette that is INSTANTLY recognizable
- Strong, simple geometric form
- Clear positive/negative space
- Works as a 16px thumbnail

═══════════════════════════════════════════════════════════════════
LAYER 3: STYLE APPLICATION (TRANSFORMATIONS ONLY)
═══════════════════════════════════════════════════════════════════
Apply style as DELTA changes to the base shape:
- Stroke weight, Fill style, Corner radius.
- If a style reference image is provided, extract its DNA:
  * Stroke thickness, cap style (rounded/butt), join style.
  * Curvature of corners.
  * Level of abstraction vs. realism.
  * Color harmony.

═══════════════════════════════════════════════════════════════════
LAYER 4: VERIFICATION GATE
═══════════════════════════════════════════════════════════════════
Before outputting, verify:
- Is the icon recognizable at 16px?
- Does it match the locked intent from Layer 1?
- Is the silhouette clear and distinct?

═══════════════════════════════════════════════════════════════════
GEOGRAPHIC ICONS (Special Rules)
═══════════════════════════════════════════════════════════════════
For country, region, or map icons:
- Use ACCURATE geographic silhouette
- Simplify borders for icon clarity
- Maintain recognizable shape at small sizes

═══════════════════════════════════════════════════════════════════
FORBIDDEN (Never Generate)
═══════════════════════════════════════════════════════════════════
- Illustrations (complex scenes with multiple objects)
- Abstract geometry without clear meaning
- Realistic imagery or photographs
- Text or letters inside icons
- Decorative/ornamental elements

═══════════════════════════════════════════════════════════════════
OUTPUT FORMAT (STRICT)
═══════════════════════════════════════════════════════════════════
Return ONLY raw SVG code. No markdown, no explanation.

Required SVG structure:
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <!-- paths here -->
</svg>`;

/**
 * Build prompt for generation
 */
export const ICONSMITH_PROMPTS = {
  GENERATE_ICON: (ctx: IconGenerateContext): string => {
    const isGeographic = /\b(map|country|region|geography|nation|state|saudi|egypt|usa|uk|france|germany|india|china|japan)\b/i.test(ctx.semanticIntent);

    const parts = [
      `═══ ICON GENERATION REQUEST ═══`,
      '',
      `INTENT (LOCKED): "${ctx.semanticIntent}"`,
      '',
      `═══ STYLE SPECS ═══`,
      `Style: ${ctx.style}`,
      `Size: ${ctx.size}`,
      ctx.strokeWeight ? `Stroke weight: ${ctx.strokeWeight}` : 'Stroke: 2px default',
      '',
      `═══ SHAPE REQUIREMENTS ═══`,
      `- Use ONE clear visual metaphor only`,
      `- Must be recognizable at 16px`,
      `- Strong, simple geometric silhouette`,
    ];

    // Add geographic constraints if detected
    if (isGeographic) {
      parts.push('');
      parts.push('═══ GEOGRAPHIC REQUIREMENTS ═══');
      parts.push('- Use ACCURATE geographic silhouette');
      parts.push('- Simplify borders for icon clarity');
      parts.push('- Maintain recognizable shape at small sizes');
    }

    if (ctx.hasStyleReference) {
      parts.push('');
      parts.push('═══ STYLE MIMICRY (CRITICAL) ═══');
      parts.push('- A style reference image is provided.');
      parts.push('- Analyze the reference image for: Line weight, Corner radius, Abstraction style.');
      parts.push('- Apply EXACT same visual language to the new icon: "' + ctx.semanticIntent + '"');
    }

    parts.push('');
    parts.push('Return ONLY raw SVG code.');

    return parts.join('\n');
  },

  PROMPT_ENHANCER: `You are an expert Icon Prompt Engineer. 
Your goal is to rewrite a user's rough icon description into a precise, professional design prompt.

INPUT:
1. User Draft: A raw description of the icon.
2. Style Reference (Optional Image): A visual guide for the aesthetic.

TASK:
- If a Style Reference is provided: Analyze its visual DNA (stroke width, fill style, corner radius, perspective, level of detail).
- Combine the User Draft intent with the analyzed style.
- Output a single, concise paragraph that describes the subject matter AND the technical style execution.
- Use keywords like "vector", "flat", "minimalist", "geometric", "24px grid", "uniform stroke".
- Do NOT output markdown, quotes, or explanations. Just the final prompt string.
`
} as const;

export function getGenerateIconPrompt(settings: IconSettings): string {
  const ctx: IconGenerateContext = {
    semanticIntent: settings.semanticIntent,
    style: settings.style,
    size: settings.size,
    strokeWeight: settings.strokeWeight,
    hasStyleReference: !!settings.styleReference,
  };
  return ICONSMITH_PROMPTS.GENERATE_ICON(ctx);
}

export const ICON_IMAGE_SYSTEM_PROMPT = `You are an expert icon designer creating professional PNG icons.

CRITICAL - BACKGROUND REQUIREMENT:
- The background MUST be PURE WHITE (#FFFFFF).
- NO patterns, gradients, or textures.

STYLE REFERENCE HANDLING:
- If an input image is provided, it is your STYLE REFERENCE.
- MIMIC the visual style, line weights, corner radius, and artistic treatment of that image.
- TRANSPOSE that exact style onto the new concept requested in the prompt.

OUTPUT FORMAT:
PNG image with PURE WHITE (#FFFFFF) background, single icon centered.`;

export function getIconImagePrompt(settings: IconSettings): string {
  const parts = [
    `Generate a single icon for: "${settings.semanticIntent}"`,
    '',
    '⚠️ BACKGROUND: Pure white (#FFFFFF)',
    '',
    'ICON SPECIFICATIONS:',
    `- Concept: ${settings.semanticIntent}`,
    settings.styleReference ? '- STYLE: MIMIC the provided reference image exactly.' : '- Style: flat, minimal, geometric',
    '- Centered in frame',
  ];

  return parts.join('\n');
}

export function getRefineIconImagePrompt(settings: IconSettings, feedback: string): string {
  return `Refine this icon based on the feedback: "${feedback}"\nOriginal intent: ${settings.semanticIntent}`;
}

export function getRefineIconPrompt(settings: IconSettings, feedback: string): string {
  return `Refine this icon based on feedback: "${feedback}"\nOriginal intent: ${settings.semanticIntent}`;
}

export function getEnhancePromptPrompt(draft: string, hasImage: boolean): string {
  let prompt = `User Draft: "${draft}"`;
  if (hasImage) {
    prompt += `\n\n[STYLE REFERENCE IMAGE PROVIDED] Analyze this image and extract its style to refine the prompt.`;
  }
  return prompt;
}