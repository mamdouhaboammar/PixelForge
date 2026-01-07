/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Prompts Registry - Index
 * 
 * Central export for all AI prompts.
 * 
 * @module src/ai/prompts
 */

// Upscaler
export {
    getAnalyzeQualityPrompt,
    getUpscalePrompt,
    UPSCALER_PROMPTS,
    type UpscaleContext,
} from './upscaler.prompts';

// Enhancer
export {
    getAnalyzeEnhancementPrompt,
    getEnhancePrompt,
    ENHANCER_PROMPTS,
    type EnhanceContext,
} from './enhancer.prompts';

// Generator
export {
    getOptimizeSystemPrompt,
    getOptimizeUserPrompt,
    getGeneratePrompt,
    getAnalyzeStylePrompt,
    getExtractDescriptionPrompt,
    getReferencePrompt,
    GENERATOR_PROMPTS,
    type OptimizeContext,
    type GenerateContext,
} from './generator.prompts';

// Prompt-to-Image (alias of generator)
export {
    PROMPT_TO_IMAGE_PROMPTS,
    buildPromptToImagePrompt,
    type PromptToImageGenerateContext,
    type PromptOptimizationContext,
} from './promptToImage.prompts';

// Mockup
export {
    getAnalyzeContextPrompt,
    getMockupGeneratePrompt,
    getEvaluateRealismPrompt,
    MOCKUP_PROMPTS,
    type MockupAnalysisContext,
    type MockupGenerateContext,
} from './mockup.prompts';
export { MOCKUP_PROMPTS as MOCKUPS_PROMPTS } from './mockups.prompts';

// Director
export {
    getBriefPrompt,
    getAnalyzeBriefPrompt,
    getClarificationsPrompt,
    getStrategyPrompt,
    getAssetPrompt,
    DIRECTOR_PROMPTS,
    type DirectorMode,
    type DirectorBriefContext,
    type AssetGenerationContext,
} from './director.prompts';

// Stage
export {
    getSuggestionsPrompt,
    getObjectFromPromptPrompt,
    buildRenderPrompt,
    getDesignAnalysisPrompt,
    getCritiquePrompt,
    STAGE_PROMPTS,
    type SceneContext,
    type ObjectGenerationContext,
} from './stage.prompts';

// VIS
export { VIS_PROMPTS } from './vis.prompts';

// IconSmith
export {
    ICONSMITH_PROMPTS,
    ICON_DESIGNER_SYSTEM_PROMPT,
    getGenerateIconPrompt,
    getRefineIconPrompt,
    type IconGenerateContext,
} from './iconsmith.prompts';
