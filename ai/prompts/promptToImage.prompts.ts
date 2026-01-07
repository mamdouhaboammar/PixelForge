/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import {
    GENERATOR_PROMPTS,
    getGeneratePrompt,
    getOptimizeSystemPrompt,
    getOptimizeUserPrompt,
    type GenerateContext,
    type OptimizeContext,
} from './generator.prompts';

export const PROMPT_TO_IMAGE_PROMPTS = {
    optimizeSystem: getOptimizeSystemPrompt,
    optimizeUser: getOptimizeUserPrompt,
    generate: getGeneratePrompt,
};

export type PromptToImageGenerateContext = GenerateContext;
export type PromptOptimizationContext = OptimizeContext;

export function buildPromptToImagePrompt(context: GenerateContext): string {
    return GENERATOR_PROMPTS.GENERATE_IMAGE(context);
}
