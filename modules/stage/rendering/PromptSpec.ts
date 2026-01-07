/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - AI Prompt Spec
 * Structured prompt building for AI scene composition
 */

import { StageScene, SceneSpec, TargetObjectConfig } from '../core/types';

// ============================================
// Prompt Spec Types
// ============================================
export interface PromptSpec {
    /** System instructions for the AI */
    systemPrompt: string;

    /** User prompt with scene details */
    userPrompt: string;

    /** Expected JSON response schema */
    responseSchema: ResponseSchema;

    /** Temperature for generation */
    temperature: number;

    /** Max tokens */
    maxTokens: number;
}

export interface ResponseSchema {
    type: 'image_generation' | 'scene_composition' | 'style_transfer';
    expectedFields: string[];
    validation: Record<string, SchemaField>;
}

export interface SchemaField {
    type: 'string' | 'number' | 'boolean' | 'array' | 'object';
    required: boolean;
    enum?: string[];
    min?: number;
    max?: number;
}

// ============================================
// Prompt Builder
// ============================================
export class PromptBuilder {
    private static readonly SYSTEM_PROMPT = `You are an expert 3D product visualization AI. Your task is to compose photorealistic mockup scenes.

CRITICAL RULES:
1. Always respond with valid JSON only, no markdown or code fences
2. Focus on commercial product photography aesthetics
3. Consider lighting, shadows, reflections, and materials
4. Ensure the design placement looks natural on the target object
5. Generate descriptions that are deterministic and reproducible`;

    private static readonly TEMPERATURE = 0.7;
    private static readonly MAX_TOKENS = 2048;

    /**
     * Build a prompt spec from a scene
     */
    static buildFromScene(scene: StageScene, designDescription?: string): PromptSpec {
        const parts: string[] = [];

        // Target object description
        if (scene.targetObject) {
            parts.push(this.buildObjectSection(scene.targetObject));
        }

        // Scene spec
        parts.push(this.buildSceneSpecSection(scene.sceneSpec));

        // Design description if provided
        if (designDescription) {
            parts.push(`\n## Design to Apply\n${designDescription}`);
        }

        // Output format instructions
        parts.push(this.buildOutputInstructions());

        return {
            systemPrompt: this.SYSTEM_PROMPT,
            userPrompt: parts.join('\n\n'),
            responseSchema: this.getDefaultResponseSchema(),
            temperature: this.TEMPERATURE,
            maxTokens: this.MAX_TOKENS
        };
    }

    /**
     * Build simplified prompt for retry
     */
    static buildSimplifiedPrompt(originalPrompt: PromptSpec): PromptSpec {
        return {
            ...originalPrompt,
            userPrompt: `${originalPrompt.userPrompt}\n\nIMPORTANT: Respond with simple, valid JSON only. No explanations.`,
            temperature: 0.3  // Lower temperature for more deterministic output
        };
    }

    private static buildObjectSection(target: TargetObjectConfig): string {
        const lines = [
            '## Target Object',
            `- Type: ${target.name}`,
            `- Category: ${target.category || 'general'}`
        ];

        if (target.type === 'CUSTOM' && target.prompt) {
            lines.push(`- Custom description: ${target.prompt}`);
        }

        if (target.presetId) {
            lines.push(`- Preset: ${target.presetId}`);
        }

        return lines.join('\n');
    }

    private static buildSceneSpecSection(spec: SceneSpec): string {
        const sections: string[] = ['## Scene Configuration'];

        // Lighting
        sections.push(`### Lighting
- Intensity: ${spec.lightingIntensity}%
- Source: ${spec.lightingSource}
- Direction: ${spec.lightingDirection}
- Mood: ${spec.lightingMood}
- Temperature: ${spec.lightingTemperature}`);

        // Camera
        sections.push(`### Camera
- Distance: ${spec.cameraDistance}
- Angle: ${spec.cameraAngle}
- Focus: ${spec.cameraFocus}`);

        // Environment
        sections.push(`### Environment
- Mode: ${spec.environmentMode}
${spec.environmentContext ? `- Context: ${spec.environmentContext}` : ''}
${spec.backgroundHint ? `- Background: ${spec.backgroundHint}` : ''}`);

        // Material
        sections.push(`### Material
- Type: ${spec.materialType}
- Finish: ${spec.materialFinish}
- Reflectivity: ${spec.materialReflectivity}%
- Transparency: ${spec.materialTransparency}%`);

        // Constraints
        if (spec.constraints.length > 0) {
            sections.push(`### Constraints\n${spec.constraints.map(c => `- ${c}`).join('\n')}`);
        }

        return sections.join('\n\n');
    }

    private static buildOutputInstructions(): string {
        return `## Output Requirements

Generate a JSON response with:
{
  "success": true,
  "composition": {
    "description": "Detailed description of the composed scene",
    "lighting_notes": "How lighting was applied",
    "placement_notes": "How the design was placed on the object",
    "style_tags": ["tag1", "tag2"]
  },
  "prompt_for_image": "A single detailed prompt for image generation"
}`;
    }

    private static getDefaultResponseSchema(): ResponseSchema {
        return {
            type: 'scene_composition',
            expectedFields: ['success', 'composition', 'prompt_for_image'],
            validation: {
                success: { type: 'boolean', required: true },
                composition: { type: 'object', required: true },
                prompt_for_image: { type: 'string', required: true }
            }
        };
    }
}

// ============================================
// JSON Response Validator
// ============================================
export class ResponseValidator {
    /**
     * Validate AI response against schema
     */
    static validate(response: any, schema: ResponseSchema): { valid: boolean; errors: string[] } {
        const errors: string[] = [];

        if (!response || typeof response !== 'object') {
            return { valid: false, errors: ['Response is not an object'] };
        }

        // Check expected fields
        for (const field of schema.expectedFields) {
            if (!(field in response)) {
                errors.push(`Missing required field: ${field}`);
            }
        }

        // Validate field types
        for (const [field, config] of Object.entries(schema.validation)) {
            if (config.required && !(field in response)) {
                continue; // Already caught above
            }

            if (field in response) {
                const value = response[field];
                const expectedType = config.type;

                if (expectedType === 'array' && !Array.isArray(value)) {
                    errors.push(`Field ${field} should be an array`);
                } else if (expectedType !== 'array' && typeof value !== expectedType) {
                    errors.push(`Field ${field} should be ${expectedType}, got ${typeof value}`);
                }

                // Enum validation
                if (config.enum && !config.enum.includes(value)) {
                    errors.push(`Field ${field} must be one of: ${config.enum.join(', ')}`);
                }

                // Range validation for numbers
                if (expectedType === 'number') {
                    if (config.min !== undefined && value < config.min) {
                        errors.push(`Field ${field} must be >= ${config.min}`);
                    }
                    if (config.max !== undefined && value > config.max) {
                        errors.push(`Field ${field} must be <= ${config.max}`);
                    }
                }
            }
        }

        return { valid: errors.length === 0, errors };
    }
}
