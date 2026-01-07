/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Unified AI Layer
 * 
 * Central entry point for all AI functionality.
 * Provides a consistent interface for Gemini AI across all tools.
 * 
 * ## Architecture
 * 
 * ```
 * src/ai/
 * ├── client/           # Core AI client, model routing, retry policies
 * ├── prompts/          # Centralized prompt registry
 * └── schemas/          # Zod validation schemas
 * ```
 * 
 * ## Usage
 * 
 * ```typescript
 * import { geminiClient, getUpscalePrompt, parseImageAnalysis } from '@/ai';
 * 
 * // Text generation with schema validation
 * const result = await geminiClient.generateText({
 *   task: 'analysis',
 *   prompt: getAnalyzeQualityPrompt(),
 *   image: base64Image,
 *   schema: ImageAnalysisSchema,
 * });
 * 
 * // Image generation
 * const imageResult = await geminiClient.generateImage({
 *   task: 'image-edit',
 *   prompt: getUpscalePrompt({ scale: '2x', preset: 'photo' }),
 *   image: base64Image,
 * });
 * ```
 * 
 * @module src/ai
 */

// ============================================
// Client Exports
// ============================================

export {
    // New AI client
    aiClient,
    type AiClientOptions,
    type AiRunSpec,
    type AiResult,
    type AiRunInput,
    type AiExpectedShape,
    type AiOutputType,
    type SchemaLookup,

    // Main client
    geminiClient,
    type AICallOptions,
    type AICallResult,
    type StreamingCallbacks,

    // Model routing
    ModelRouter,
    GeminiModels,
    type TaskType,
    type GeminiModel,

    // Utilities
    RetryPolicy,
    RateLimiter,
    type RetryPolicyOptions,
    type RateLimiterOptions,
} from './client';

// ============================================
// Prompts Exports
// ============================================

export {
    // Upscaler
    getAnalyzeQualityPrompt,
    getUpscalePrompt,
    UPSCALER_PROMPTS,
    type UpscaleContext,

    // Enhancer
    getAnalyzeEnhancementPrompt,
    getEnhancePrompt,
    ENHANCER_PROMPTS,
    type EnhanceContext,

    // Generator
    getOptimizeSystemPrompt,
    getOptimizeUserPrompt,
    getGeneratePrompt,
    getAnalyzeStylePrompt,
    getExtractDescriptionPrompt,
    getReferencePrompt,
    GENERATOR_PROMPTS,
    type OptimizeContext,
    type GenerateContext,

    // Mockup
    getAnalyzeContextPrompt,
    getMockupGeneratePrompt,
    getEvaluateRealismPrompt,
    MOCKUP_PROMPTS,
    type MockupAnalysisContext,
    type MockupGenerateContext,

    // Director
    getBriefPrompt,
    getAnalyzeBriefPrompt,
    getClarificationsPrompt,
    getStrategyPrompt,
    getAssetPrompt,
    DIRECTOR_PROMPTS,
    type DirectorMode,
    type DirectorBriefContext,
    type AssetGenerationContext,

    // Stage
    getSuggestionsPrompt,
    getObjectFromPromptPrompt,
    buildRenderPrompt,
    getDesignAnalysisPrompt,
    getCritiquePrompt,
    STAGE_PROMPTS,
    type SceneContext,
    type ObjectGenerationContext,
} from './prompts';

// ============================================
// Schemas Exports
// ============================================

export {
    // Common
    BaseAIResponseSchema,
    ColorPaletteSchema,
    Score0to100Schema,
    AspectRatioSchema,
    AIErrorSchema,
    type AIError,

    // Analysis
    ImageAnalysisSchema,
    EnhancerAnalysisSchema,
    MockupContextSchema,
    DesignAnalysisSchema,
    parseImageAnalysis,
    parseEnhancerAnalysis,
    parseMockupContext,
    parseDesignAnalysis,
    type ImageAnalysis,
    type EnhancerAnalysis,
    type MockupContext,
    type DesignAnalysis,

    // Director
    BriefAnalysisSchema,
    ClarificationQuestionSchema,
    StrategySchema,
    MoodboardDataSchema,
    StoryboardDataSchema,
    AISuggestionSchema,
    CriticFeedbackSchema,
    parseBriefAnalysis,
    parseClarifications,
    parseStrategy,
    parseMoodboardData,
    parseStoryboardData,
    parseAISuggestions,
    parseCriticFeedback,
    type BriefAnalysis,
    type ClarificationQuestion,
    type Strategy,
    type MoodboardData,
    type StoryboardData,
    type AISuggestion,
    type CriticFeedback,
} from './schemas';
