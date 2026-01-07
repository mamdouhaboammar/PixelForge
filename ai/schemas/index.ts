/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Schemas Module - Index
 * 
 * Central export for all Zod schemas.
 * 
 * @module src/ai/schemas
 */

// Common
export {
    BaseAIResponseSchema,
    ColorPaletteSchema,
    Score0to100Schema,
    AspectRatioSchema,
    AIErrorSchema,
    type AIError,
} from './common.schema';

// Analysis Schemas
export {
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
} from './analysis.schema';

// Director Schemas
export {
    BriefAnalysisSchema,
    ClarificationQuestionSchema,
    ClarificationQuestionsSchema,
    StrategySchema,
    MoodboardTileSchema,
    MoodboardDataSchema,
    StoryboardSceneSchema,
    StoryboardDataSchema,
    AISuggestionSchema,
    AISuggestionsSchema,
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
    type MoodboardTile,
    type MoodboardData,
    type StoryboardScene,
    type StoryboardData,
    type AISuggestion,
    type CriticFeedback,
} from './director.schema';

// Prompt-to-Image
export {
    PromptToImageResultSchema,
    type PromptToImageResult,
} from './promptToImage.schema';

// Mockups
export {
    MockupSceneSchema,
    MockupEvaluateSchema,
    type MockupScene,
    type MockupEvaluate,
} from './mockups.schema';
