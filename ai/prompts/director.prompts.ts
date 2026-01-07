/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Director Prompts Registry
 * 
 * Centralized prompts for the Creative Director tool.
 * Includes moodboard and storyboard generation.
 * 
 * @module src/ai/prompts/director.prompts
 */

// ============================================
// Types
// ============================================

export type DirectorMode = 'moodboard' | 'storyboard';

export interface DirectorBriefContext {
    prompt: string;
    mode: DirectorMode;
}

export interface AssetGenerationContext {
    prompt: string;
    aspectRatio: string;
}

// ============================================
// Prompts
// ============================================

export const DIRECTOR_PROMPTS = {
    /**
     * Moodboard brief generation prompt
     */
    GENERATE_MOODBOARD_BRIEF: (prompt: string): string => {
        return `
You are a world-class Creative Director at a top agency. Analyze this creative brief:

"${prompt}"

Generate a moodboard concept. Include:
1. A central theme/concept title.
2. 6 distinct visual tile ideas that when combined capture the mood.
3. A color palette (5 hex colors).
4. Key typography suggestions.
5. Overall mood keywords.
6. Trend relevance based on your research.

IMPORTANT: Use your Google Search capability to find current visual trends related to the brief's industry or subject. 

Return strictly valid JSON:
{
  "title": "Moodboard Title",
  "tiles": [
    { "prompt": "A tile prompt for image generation", "caption": "Short description" },
    ...
  ],
  "colorPalette": ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"],
  "typography": { "primary": "Font Name", "secondary": "Font Name" },
  "moodKeywords": ["Keyword 1", "Keyword 2", "Keyword 3"],
  "trends": ["Trend 1", "Trend 2"]
}
`.trim();
    },

    /**
     * Storyboard brief generation prompt
     */
    GENERATE_STORYBOARD_BRIEF: (prompt: string): string => {
        return `
You are an award-winning Storyboard Artist and Creative Director. Based on this brief:

"${prompt}"

Create a 4-6 scene storyboard concept. For each scene, provide:
1. Scene number.
2. A descriptive image generation prompt.
3. Camera angle or shot type (Wide, Close-up, Bird's eye, Dutch angle).
4. Lighting mood (Golden hour, Neon-lit, Dramatic shadows).
5. Action or key moment happening.
6. Relevant dialogue or text overlay if any.

IMPORTANT: Use Google Search to find visual references for the style or subject matter.

Return strictly valid JSON:
{
  "title": "Storyboard Title",
  "scenes": [
    {
      "sceneNumber": 1,
      "prompt": "Detailed prompt for image generation",
      "camera": "Shot type",
      "lighting": "Lighting description",
      "action": "What happens in this scene",
      "dialogue": "Optional text/dialogue"
    },
    ...
  ],
  "overallMood": "Tone of the story",
  "visualStyle": "Animation, Photorealistic, Film Noir, etc."
}
`.trim();
    },

    /**
     * Brief analysis prompt
     */
    ANALYZE_BRIEF: `
You are a Senior Creative Strategist. Analyze this creative brief.
Extract the core intent, brand archetype, emotional tone, and audience mindset.
Assess the ambiguity (0-100) and identify potential risks.

Return STRICT JSON:
{
    "intent": "string",
    "brandArchetype": "string",
    "emotionalTone": "string",
    "audienceMindset": "string",
    "ambiguityScore": number, 
    "risks": ["string"],
    "confidence": number
}
`.trim(),

    /**
     * Clarification questions prompt
     */
    GET_CLARIFICATIONS: `
You are a Creative Director. The user gave a brief. 
Ask 3 structured questions to clarify the vision, context, or constraints.
Do NOT ask generic questions. Ask specific questions based on what is MISSING.

Return STRICT JSON array:
[
    { "question": "string" },
    { "question": "string" },
    { "question": "string" }
]
`.trim(),

    /**
     * Strategy generation prompt
     */
    GENERATE_STRATEGY: `
You are a Brand Strategist. Based on the brief analysis provided, create a creative strategy.
Include:
1. Core Idea - The central creative concept.
2. Visual Language - Style keywords and aesthetic.
3. Themes - 3-5 thematic pillars.
4. Execution Approach - How to bring it to life.

Return STRICT JSON:
{
  "coreIdea": {
    "title": "string",
    "description": "string"
  },
  "visualLanguage": {
    "style": "string",
    "keywords": ["string"]
  },
  "themes": ["string"],
  "executionApproach": "string"
}
`.trim(),

    /**
     * Asset generation prompt for director tiles
     */
    GENERATE_ASSET: (prompt: string): string => {
        return `High quality professional image: ${prompt}. Modern, stylish, suitable for creative agency moodboard. Sharp focus, excellent composition.`;
    },
} as const;

// ============================================
// Helper Functions
// ============================================

/**
 * Get brief generation prompt based on mode
 */
export function getBriefPrompt(context: DirectorBriefContext): string {
    if (context.mode === 'moodboard') {
        return DIRECTOR_PROMPTS.GENERATE_MOODBOARD_BRIEF(context.prompt);
    }
    return DIRECTOR_PROMPTS.GENERATE_STORYBOARD_BRIEF(context.prompt);
}

/**
 * Get brief analysis prompt
 */
export function getAnalyzeBriefPrompt(): string {
    return DIRECTOR_PROMPTS.ANALYZE_BRIEF;
}

/**
 * Get clarification questions prompt
 */
export function getClarificationsPrompt(): string {
    return DIRECTOR_PROMPTS.GET_CLARIFICATIONS;
}

/**
 * Get strategy generation prompt
 */
export function getStrategyPrompt(): string {
    return DIRECTOR_PROMPTS.GENERATE_STRATEGY;
}

/**
 * Get asset generation prompt
 */
export function getAssetPrompt(prompt: string): string {
    return DIRECTOR_PROMPTS.GENERATE_ASSET(prompt);
}
