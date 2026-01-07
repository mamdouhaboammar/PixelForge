/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { generateWithGemini, GEMINI_MODELS } from '../../../utils/ai';
import { TargetObject, MaterialLogic, LightingLogic, CameraLogic, EnvironmentLogic } from '../scene/SceneModel';

export interface GeneratedSceneSpecs {
    object: TargetObject;
    material: MaterialLogic;
    lighting: LightingLogic;
    camera: CameraLogic;
    environment: EnvironmentLogic;
}

const STAGE_OBJECT_SCHEMA = {
    objectName: 'string',
    category: 'string',
    material: {
        type: 'matte | glossy | metallic | glass | plastic | fabric | paper',
        finish: 'flat | smooth | textured | embossed | engraved',
        reflectivity: 'number (0-100)',
        transparency: 'number (0-100)'
    },
    lighting: {
        source: 'studio | natural | softbox | spotlight | ambient',
        intensity: 'number (0-100)',
        direction: 'front | top | side | back | top-left | top-right',
        mood: 'vibrant | minimal | cinematic | warm | cool'
    },
    camera: {
        distance: 'close-up | medium | wide | macro',
        angle: 'eye-level | top-down | low-angle | isometric | perspective'
    },
    environment: {
        type: 'studio | lifestyle | abstract | outdoor',
        contextDescription: 'string'
    },
    rationale: 'string'
};

export class PromptObjectGenerator {
    public static async generateFromPrompt(prompt: string): Promise<GeneratedSceneSpecs> {
        const systemPrompt = `
      You are a Creative Director for a professional visual studio. 
      Your task is to take a user's prompt for a mockup object and detail all the technical specs needed for a high-end render.
      Return a JSON object matching this schema: ${JSON.stringify(STAGE_OBJECT_SCHEMA)}.
      Focus on realism and aesthetic quality.
    `;

        const response = await generateWithGemini(prompt, {
            model: GEMINI_MODELS.FLASH,
            systemPrompt,
            temperature: 0.4
        });

        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (!jsonMatch) throw new Error('No JSON found in response');

            const data = JSON.parse(jsonMatch[0]);

            const object: TargetObject = {
                id: crypto.randomUUID(),
                type: 'prompt',
                name: data.objectName || 'Generated Object',
                category: data.category,
                prompt: prompt,
                suggestedAngle: data.camera?.angle,
                suggestedLighting: data.lighting?.source
            };

            const material: MaterialLogic = {
                type: data.material?.type || 'matte',
                finish: data.material?.finish || 'smooth',
                reflectivity: data.material?.reflectivity || 10,
                transparency: data.material?.transparency || 0,
                textureScale: 50
            };

            const lighting: LightingLogic = {
                source: data.lighting?.source || 'studio',
                intensity: data.lighting?.intensity || 80,
                direction: data.lighting?.direction || 'front',
                mood: data.lighting?.mood || 'minimal',
                temperature: 5000
            };

            const camera: CameraLogic = {
                distance: data.camera?.distance || 'medium',
                angle: data.camera?.angle || 'eye-level',
                focus: 50,
                fov: 45
            };

            const environment: EnvironmentLogic = {
                type: data.environment?.type || 'studio',
                contextName: data.environment?.contextDescription || 'Minimal Studio'
            };

            return { object, material, lighting, camera, environment };
        } catch (error) {
            console.error('[PromptObjectGenerator] Failed to parse AI response:', error);
            throw new Error('Failed to generate object specs. Please try a different prompt.');
        }
    }
}
