/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { SvgValidator } from './utils/svgValidator';
import { sanitizeSvg } from './runtime/icon.sanitizer';
import { geminiClient } from '../../ai/client/GeminiClient';
import { getGenerateIconPrompt, getRefineIconPrompt, ICON_DESIGNER_SYSTEM_PROMPT, ICONSMITH_PROMPTS, getEnhancePromptPrompt } from '../../ai/prompts/iconsmith.prompts';
import { IconsmithTracer } from './IconsmithTracer';
import type { IconSettings, IconResult } from './types';

function extractAndCleanSvg(text: string): string {
  // Find SVG block
  const svgMatch = text.match(/<svg[\s\S]*?<\/svg>/i);
  if (!svgMatch) {
    throw new Error('No valid SVG found in response');
  }

  let svg = svgMatch[0];

  // Basic cleanup
  if (!svg.includes('xmlns="http://www.w3.org/2000/svg"')) {
    svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }

  return svg;
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
}

export async function generateIcon(
  settings: IconSettings,
  signal?: AbortSignal
): Promise<IconResult> {
  const startTime = Date.now();

  IconsmithTracer.stage('generating_prompt', { settings });

  const result = await geminiClient.generateText({
    task: 'text',  // CRITICAL: Use text model for SVG code generation (not image model)
    prompt: getGenerateIconPrompt(settings),
    systemPrompt: ICON_DESIGNER_SYSTEM_PROMPT,
    toolId: 'icon-smith',
    temperature: 0.7,
    signal,
  });

  if (!result.success || !result.data) {
    throw new Error(result.error || 'Icon generation failed');
  }

  IconsmithTracer.stage('parsing_svg');
  const rawSvg = extractAndCleanSvg(result.data);
  
  // Security: Sanitize SVG to remove potential scripts or XSS vectors
  const svgCode = sanitizeSvg(rawSvg, true);
  
  const imageUrl = svgToDataUrl(svgCode);

  // Validate
  const validation = SvgValidator.validate(svgCode);
  if (!validation.isValid) {
    console.warn('[IconSmith] SVG Validation Warnings:', validation.issues);
  }

  return {
    id: crypto.randomUUID(),
    image: imageUrl,
    svgCode: svgCode,
    metadata: settings,
    durationMs: Date.now() - startTime,
    createdAt: Date.now(),
    version: 1,
    validationIssues: validation.issues,
  };
}

export async function refineIcon(
  previousIconData: string,
  settings: IconSettings,
  feedback: string,
  parentId: string,
  parentVersion: number,
  signal?: AbortSignal
): Promise<IconResult> {
  const startTime = Date.now();

  IconsmithTracer.stage('generating_refinement_prompt', { feedback });

  let contextSvg = '';
  if (previousIconData.startsWith('data:image/svg+xml;base64,')) {
    try {
      contextSvg = decodeURIComponent(escape(atob(previousIconData.split(',')[1])));
    } catch (e) {
      console.warn('Failed to decode previous SVG context');
    }
  }

  const prompt = getRefineIconPrompt(settings, feedback) +
    (contextSvg ? `\n\nHERE IS THE EXISTING SVG CODE TO REFINE:\n${contextSvg}` : '');

  const result = await geminiClient.generateText({
    task: 'text',  // CRITICAL: Use text model for SVG code generation (not image model)
    prompt: prompt,
    systemPrompt: ICON_DESIGNER_SYSTEM_PROMPT,
    toolId: 'icon-smith',
    temperature: 0.5,
    signal,
  });

  if (!result.success || !result.data) {
    throw new Error(result.error || 'Icon refinement failed');
  }

  const rawSvg = extractAndCleanSvg(result.data);
  
  // Security: Sanitize SVG
  const svgCode = sanitizeSvg(rawSvg, true);
  
  const imageUrl = svgToDataUrl(svgCode);

  // Validate
  const validation = SvgValidator.validate(svgCode);

  return {
    id: crypto.randomUUID(),
    image: imageUrl,
    svgCode: svgCode,
    metadata: settings,
    durationMs: Date.now() - startTime,
    createdAt: Date.now(),
    version: parentVersion + 1,
    parentId,
    validationIssues: validation.issues,
  };
}

/**
 * Enhance a raw user prompt using AI analysis and optional style reference
 */
export async function enhancePrompt(
    draft: string,
    styleReference?: string
): Promise<string> {
    const result = await geminiClient.generateText({
        task: 'text',
        prompt: getEnhancePromptPrompt(draft, !!styleReference),
        image: styleReference, // Pass image if available for multimodal analysis
        systemPrompt: ICONSMITH_PROMPTS.PROMPT_ENHANCER,
        toolId: 'icon-smith',
        temperature: 0.7,
    });

    if (!result.success || !result.data) {
        throw new Error('Failed to enhance prompt');
    }

    return result.data.trim();
}