/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Director Schemas
 * 
 * Zod schemas for Creative Director AI responses.
 * 
 * @module src/ai/schemas/director.schema
 */

import { z } from 'zod';
import { Score0to100Schema, ColorPaletteSchema } from './common.schema';

// ============================================
// Brief Analysis
// ============================================

export const BriefAnalysisSchema = z.object({
    intent: z.string().min(1),
    brandArchetype: z.string().min(1),
    emotionalTone: z.string().min(1),
    audienceMindset: z.string().min(1),
    ambiguityScore: Score0to100Schema,
    risks: z.array(z.string()),
    confidence: Score0to100Schema,
});

export type BriefAnalysis = z.infer<typeof BriefAnalysisSchema>;

/**
 * Parse with fallback for BriefAnalysis
 */
export function parseBriefAnalysis(raw: unknown): BriefAnalysis {
    const result = BriefAnalysisSchema.safeParse(raw);
    if (result.success) return result.data;

    console.warn('[Schema] BriefAnalysis validation failed:', result.error.message);
    return {
        intent: 'Could not analyze brief',
        brandArchetype: 'Unknown',
        emotionalTone: 'Neutral',
        audienceMindset: 'General',
        ambiguityScore: 100,
        risks: ['AI Analysis Failed'],
        confidence: 0,
    };
}

// ============================================
// Clarification Questions
// ============================================

export const ClarificationQuestionSchema = z.object({
    question: z.string().min(1),
});

export const ClarificationQuestionsSchema = z.array(ClarificationQuestionSchema);

export type ClarificationQuestion = z.infer<typeof ClarificationQuestionSchema>;

/**
 * Parse with fallback for Clarifications
 */
export function parseClarifications(raw: unknown): ClarificationQuestion[] {
    const result = ClarificationQuestionsSchema.safeParse(raw);
    if (result.success) return result.data;

    console.warn('[Schema] ClarificationQuestions validation failed:', result.error.message);
    return [];
}

// ============================================
// Strategy
// ============================================

export const StrategySchema = z.object({
    coreIdea: z.object({
        title: z.string().min(1),
        description: z.string().min(1),
    }),
    visualLanguage: z.object({
        style: z.string().min(1),
        keywords: z.array(z.string()),
    }),
    themes: z.array(z.string()),
    executionApproach: z.string().optional(),
});

export type Strategy = z.infer<typeof StrategySchema>;

/**
 * Parse with fallback for Strategy
 */
export function parseStrategy(raw: unknown): Strategy {
    const result = StrategySchema.safeParse(raw);
    if (result.success) return result.data;

    console.warn('[Schema] Strategy validation failed:', result.error.message);
    return {
        coreIdea: {
            title: 'Creative Direction',
            description: 'Strategy generation failed',
        },
        visualLanguage: {
            style: 'Modern',
            keywords: [],
        },
        themes: [],
    };
}

// ============================================
// Moodboard
// ============================================

export const MoodboardTileSchema = z.object({
    prompt: z.string().min(1),
    caption: z.string().optional(),
});

export const MoodboardDataSchema = z.object({
    title: z.string().min(1),
    tiles: z.array(MoodboardTileSchema).min(1).max(12),
    colorPalette: ColorPaletteSchema.optional(),
    typography: z.object({
        primary: z.string(),
        secondary: z.string().optional(),
    }).optional(),
    moodKeywords: z.array(z.string()).optional(),
    trends: z.array(z.string()).optional(),
});

export type MoodboardTile = z.infer<typeof MoodboardTileSchema>;
export type MoodboardData = z.infer<typeof MoodboardDataSchema>;

/**
 * Parse with fallback for MoodboardData
 */
export function parseMoodboardData(raw: unknown): MoodboardData {
    const result = MoodboardDataSchema.safeParse(raw);
    if (result.success) return result.data;

    console.warn('[Schema] MoodboardData validation failed:', result.error.message);
    return {
        title: 'Moodboard',
        tiles: [],
    };
}

// ============================================
// Storyboard
// ============================================

export const StoryboardSceneSchema = z.object({
    sceneNumber: z.number().positive(),
    prompt: z.string().min(1),
    camera: z.string().optional(),
    lighting: z.string().optional(),
    action: z.string().optional(),
    dialogue: z.string().optional(),
});

export const StoryboardDataSchema = z.object({
    title: z.string().min(1),
    scenes: z.array(StoryboardSceneSchema).min(1).max(20),
    overallMood: z.string().optional(),
    visualStyle: z.string().optional(),
});

export type StoryboardScene = z.infer<typeof StoryboardSceneSchema>;
export type StoryboardData = z.infer<typeof StoryboardDataSchema>;

/**
 * Parse with fallback for StoryboardData
 */
export function parseStoryboardData(raw: unknown): StoryboardData {
    const result = StoryboardDataSchema.safeParse(raw);
    if (result.success) return result.data;

    console.warn('[Schema] StoryboardData validation failed:', result.error.message);
    return {
        title: 'Storyboard',
        scenes: [],
    };
}

// ============================================
// AI Suggestions (Stage)
// ============================================

export const AISuggestionSchema = z.object({
    type: z.enum(['improvement', 'warning']),
    messageEn: z.string().min(1),
    messageAr: z.string().optional(),
    impactScore: Score0to100Schema,
});

export const AISuggestionsSchema = z.array(AISuggestionSchema);

export type AISuggestion = z.infer<typeof AISuggestionSchema>;

/**
 * Parse with fallback for AISuggestions
 */
export function parseAISuggestions(raw: unknown): AISuggestion[] {
    const result = AISuggestionsSchema.safeParse(raw);
    if (result.success) return result.data;

    console.warn('[Schema] AISuggestions validation failed:', result.error.message);
    return [];
}

// ============================================
// Critic Feedback
// ============================================

export const CriticFeedbackSchema = z.object({
    score: Score0to100Schema,
    reasoning: z.string().min(1),
    suggestions: z.array(z.string()).optional(),
});

export type CriticFeedback = z.infer<typeof CriticFeedbackSchema>;

/**
 * Parse with fallback for CriticFeedback
 */
export function parseCriticFeedback(raw: unknown): CriticFeedback {
    const result = CriticFeedbackSchema.safeParse(raw);
    if (result.success) return result.data;

    console.warn('[Schema] CriticFeedback validation failed:', result.error.message);
    return {
        score: 70,
        reasoning: 'Critique unavailable',
    };
}
