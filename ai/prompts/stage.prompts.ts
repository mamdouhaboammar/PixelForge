/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Stage Prompts Registry
 * 
 * Centralized prompts for the Stage tool (3D Scene Rendering).
 * 
 * @module src/ai/prompts/stage.prompts
 */

// ============================================
// Types
// ============================================

export interface SceneContext {
    targetObject: {
        name: string;
        complexityLevel?: 'simple' | 'detailed' | 'complex';
    } | null;
    material: {
        type: string;
        finish: string;
        reflectivity: number;
        transparency: number;
        textureScale: number;
    };
    lighting: {
        source: string;
        intensity: number;
        direction: string;
        mood: string;
        temperature: number;
    };
    camera: {
        distance: string;
        angle: string;
        focus: number;
        fov: number;
    };
    environment: {
        type: string;
        contextName: string;
    };
    design?: {
        type?: string;
    } | null;
}

export interface ObjectGenerationContext {
    prompt: string;
}

// ============================================
// Prompts
// ============================================

export const STAGE_PROMPTS = {
    /**
     * AI Director suggestions prompt
     */
    GET_SUGGESTIONS: (sceneContext: {
        object?: string;
        material?: string;
        lighting?: string;
        designType?: string;
        environment?: string;
    }): string => {
        return `
You are a World-Class Creative Director. Analyze the current mockup scene composition and provide 2-3 brief, professional suggestions or warnings.

Current Scene State: ${JSON.stringify(sceneContext)}

Format the response as a JSON array of objects:
[
  {
    "type": "improvement" | "warning",
    "messageEn": "Brief suggestion in English",
    "messageAr": "نفس الاقتراح بالعربية",
    "impactScore": 0-100
  }
]

Keep messages short and actionable.
Example suggestions:
- "This logo would feel more premium embossed."
- "The lighting is too harsh for lifestyle backgrounds."
- "Consider a wider camera angle to show more context."
`.trim();
    },

    /**
     * Prompt-to-object generation
     */
    GENERATE_OBJECT_FROM_PROMPT: (prompt: string): string => {
        return `
You are a 3D Product Scene Designer. Interpret this request: "${prompt}"

Return a JSON object representing scene parameters:
{
  "object": {
    "name": "Object name or description",
    "complexityLevel": "simple" | "detailed" | "complex"
  },
  "material": {
    "type": "matte" | "glossy" | "metallic" | "fabric" | "glass" | "wood" | "natural",
    "finish": "smooth" | "textured" | "rough" | "polished",
    "reflectivity": 0-100,
    "transparency": 0-100
  },
  "lighting": {
    "source": "studio" | "natural" | "dramatic" | "neon" | "candlelight",
    "mood": "minimal" | "cozy" | "energetic" | "mysterious" | "professional"
  },
  "camera": {
    "distance": "close" | "medium" | "wide",
    "angle": "eye-level" | "high" | "low" | "isometric" | "dutch"
  },
  "environment": {
    "type": "studio" | "outdoor" | "interior" | "abstract" | "lifestyle",
    "contextName": "Description of the environment"
  }
}
`.trim();
    },

    /**
     * Scene render prompt builder
     */
    BUILD_RENDER_PROMPT: (scene: SceneContext, strategyContext?: {
        visualStyle?: string;
        moodKeywords?: string[];
    }): { prompt: string; negative: string } => {
        let prompt = 'Product photography scene: ';

        // Target Object
        if (scene.targetObject) {
            prompt += `${scene.targetObject.name}`;
        } else {
            prompt += 'product mockup';
        }

        // Design Application
        if (scene.design?.type) {
            prompt += ` with ${scene.design.type} design applied`;
        }

        // Material
        prompt += `. ${scene.material.type} ${scene.material.finish} surface`;
        if (scene.material.reflectivity > 50) {
            prompt += ' with visible reflections';
        }
        if (scene.material.transparency > 30) {
            prompt += ' with transparency';
        }

        // Environment
        prompt += `. Set in a ${scene.environment.type} (${scene.environment.contextName})`;

        // Lighting
        prompt += `. Lighting: ${scene.lighting.source}, ${scene.lighting.mood} mood`;
        if (scene.lighting.temperature < 4500) {
            prompt += ', warm tone';
        } else if (scene.lighting.temperature > 6000) {
            prompt += ', cool tone';
        }
        prompt += `, from ${scene.lighting.direction}`;

        // Camera
        prompt += `. ${scene.camera.angle} shot from ${scene.camera.distance} distance`;

        // Strategy Context (if linked to Creative Director)
        if (strategyContext) {
            if (strategyContext.visualStyle) {
                prompt += `. Visual style: ${strategyContext.visualStyle}`;
            }
            if (strategyContext.moodKeywords?.length) {
                prompt += `. Keywords: ${strategyContext.moodKeywords.join(', ')}`;
            }
        }

        prompt += '. Professional product photography, sharp focus, 8K quality.';

        // Negative prompt
        const negative = 'blurry, low quality, distorted, watermark, text overlay, cartoon, illustration, anime';

        return { prompt, negative };
    },

    /**
     * Design analysis prompt
     */
    ANALYZE_DESIGN: `
Analyze this design asset and determine:
1. type: 'Logo' | 'Full Art' | 'Pattern' | 'Photo' | 'Text' | 'Badge'
2. recommendedPlacement: 'center' | 'wrap' | 'tile' | 'stretch'
3. hasTransparency: boolean
4. dominantColors: up to 3 hex codes
5. complexityScore: 0-100

Return only valid JSON.
`.trim(),

    /**
     * Critic evaluation prompt
     */
    CRITIQUE_RENDER: (expectedStyle?: string): string => {
        return `
You are a Senior Art Director reviewing a product render.

Evaluate:
1. Brand Alignment (if style context provided)
2. Technical Quality (lighting, reflections, shadows)
3. Composition
4. Overall Impact

${expectedStyle ? `Expected Style: ${expectedStyle}` : ''}

Return JSON:
{
  "score": 0-100,
  "reasoning": "Brief explanation",
  "suggestions": ["improvement 1", "improvement 2"]
}
`.trim();
    },
} as const;

// ============================================
// Helper Functions
// ============================================

/**
 * Get AI suggestions prompt
 */
export function getSuggestionsPrompt(sceneContext: Parameters<typeof STAGE_PROMPTS.GET_SUGGESTIONS>[0]): string {
    return STAGE_PROMPTS.GET_SUGGESTIONS(sceneContext);
}

/**
 * Get object generation prompt
 */
export function getObjectFromPromptPrompt(prompt: string): string {
    return STAGE_PROMPTS.GENERATE_OBJECT_FROM_PROMPT(prompt);
}

/**
 * Build render prompt for scene
 */
export function buildRenderPrompt(
    scene: SceneContext,
    strategyContext?: Parameters<typeof STAGE_PROMPTS.BUILD_RENDER_PROMPT>[1]
): { prompt: string; negative: string } {
    return STAGE_PROMPTS.BUILD_RENDER_PROMPT(scene, strategyContext);
}

/**
 * Get design analysis prompt
 */
export function getDesignAnalysisPrompt(): string {
    return STAGE_PROMPTS.ANALYZE_DESIGN;
}

/**
 * Get critique prompt
 */
export function getCritiquePrompt(expectedStyle?: string): string {
    return STAGE_PROMPTS.CRITIQUE_RENDER(expectedStyle);
}
