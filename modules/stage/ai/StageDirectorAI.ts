/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Stage Director AI v2
 * 
 * AI-powered scene composition suggestions using the unified AI layer.
 * 
 * @module modules/stage/ai/StageDirectorAI.v2
 */

import { geminiClient, parseAISuggestions } from '../../../ai';
import { getSuggestionsPrompt, getObjectFromPromptPrompt, buildRenderPrompt, getDesignAnalysisPrompt, type SceneContext } from '../../../ai/prompts';
import type { Scene, AISuggestion, TargetObject, MaterialLogic, LightingLogic, CameraLogic, EnvironmentLogic } from '../scene/SceneModel';

// ============================================
// API Functions
// ============================================

/**
 * Get AI composition suggestions for the current scene
 */
export async function getSuggestions(scene: Scene): Promise<AISuggestion[]> {
    const sceneContext = {
        object: scene.targetObject?.name,
        material: scene.material?.type,
        lighting: scene.lighting?.mood,
        designType: scene.design?.type,
        environment: scene.environment?.type,
    };

    const result = await geminiClient.generateText({
        task: 'reasoning',
        prompt: getSuggestionsPrompt(sceneContext),
        toolId: 'stage',
        temperature: 0.6,
    });

    if (!result.success || !result.data) {
        console.warn('[StageDirectorAI.v2] Suggestions failed, returning empty');
        return [];
    }

    // Parse the response
    try {
        const parsed = typeof result.data === 'string'
            ? JSON.parse(result.data.match(/\[[\s\S]*\]/)?.[0] || '[]')
            : result.data;

        const suggestions = parseAISuggestions(parsed);

        // Add IDs to suggestions
        return suggestions.map((s) => ({
            id: crypto.randomUUID(),
            type: s.type,
            messageEn: s.messageEn,
            messageAr: s.messageAr || s.messageEn,
            impactScore: s.impactScore,
        }));
    } catch (e) {
        console.warn('[StageDirectorAI.v2] Failed to parse suggestions:', e);
        return [];
    }
}

/**
 * Generate scene parameters from a text prompt
 */
export async function generateSceneFromPrompt(prompt: string): Promise<Partial<Scene> | null> {
    const result = await geminiClient.generateText({
        task: 'structured',
        prompt: getObjectFromPromptPrompt(prompt),
        toolId: 'stage',
        temperature: 0.7,
    });

    if (!result.success || !result.data) {
        console.warn('[StageDirectorAI.v2] Scene generation from prompt failed');
        return null;
    }

    try {
        const parsed = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
        return mapAIResponseToScene(parsed);
    } catch (e) {
        console.error('[StageDirectorAI.v2] Failed to parse scene response:', e);
        return null;
    }
}

/**
 * Build render prompt for the scene
 */
export function buildSceneRenderPrompt(
    scene: Scene,
    strategyContext?: { visualStyle?: string; moodKeywords?: string[] }
): { prompt: string; negative: string } {
    const sceneContext: SceneContext = {
        targetObject: scene.targetObject ? {
            name: scene.targetObject.name,
        } : null,
        material: {
            type: scene.material.type,
            finish: scene.material.finish,
            reflectivity: scene.material.reflectivity,
            transparency: scene.material.transparency,
            textureScale: scene.material.textureScale,
        },
        lighting: {
            source: scene.lighting.source,
            intensity: scene.lighting.intensity,
            direction: scene.lighting.direction,
            mood: scene.lighting.mood,
            temperature: scene.lighting.temperature,
        },
        camera: {
            distance: scene.camera.distance,
            angle: scene.camera.angle,
            focus: scene.camera.focus,
            fov: scene.camera.fov,
        },
        environment: {
            type: scene.environment.type,
            contextName: scene.environment.contextName || 'Studio',
        },
        design: scene.design ? { type: scene.design.type } : null,
    };

    return buildRenderPrompt(sceneContext, strategyContext);
}

/**
 * Analyze uploaded design
 */
export async function analyzeDesign(imageBase64: string) {
    const result = await geminiClient.generateText({
        task: 'analysis',
        prompt: getDesignAnalysisPrompt(),
        image: imageBase64,
        toolId: 'stage',
        temperature: 0.3,
    });

    if (!result.success || !result.data) {
        return {
            type: 'logo' as const,
            recommendedPlacement: 'center' as const,
            hasTransparency: false,
            complexityScore: 50,
        };
    }

    try {
        return typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
    } catch {
        return {
            type: 'logo' as const,
            recommendedPlacement: 'center' as const,
            hasTransparency: false,
            complexityScore: 50,
        };
    }
}

// ============================================
// Helpers
// ============================================

function mapAIResponseToScene(aiResponse: any): Partial<Scene> {
    const result: Partial<Scene> = {};

    if (aiResponse.object) {
        result.targetObject = {
            id: crypto.randomUUID(),
            type: 'prompt',
            name: aiResponse.object.name || 'Product',
        };
    }

    if (aiResponse.material) {
        result.material = {
            type: aiResponse.material.type || 'matte',
            finish: aiResponse.material.finish || 'smooth',
            reflectivity: aiResponse.material.reflectivity || 30,
            transparency: aiResponse.material.transparency || 0,
            textureScale: 100,
        };
    }

    if (aiResponse.lighting) {
        result.lighting = {
            source: aiResponse.lighting.source || 'studio',
            mood: aiResponse.lighting.mood || 'vibrant',
            intensity: 70,
            direction: 'front',
            temperature: 5500,
        };
    }

    if (aiResponse.camera) {
        result.camera = {
            distance: aiResponse.camera.distance || 'medium',
            angle: aiResponse.camera.angle || 'eye-level',
            focus: 80,
            fov: 35,
        };
    }

    if (aiResponse.environment) {
        result.environment = {
            type: aiResponse.environment.type || 'studio',
            contextName: aiResponse.environment.contextName || 'Clean studio',
        };
    }

    return result;
}

// ============================================
// Legacy Compatibility Export
// ============================================

export class StageDirectorAIV2 {
    public static getSuggestions = getSuggestions;
    public static generateSceneFromPrompt = generateSceneFromPrompt;
    public static buildSceneRenderPrompt = buildSceneRenderPrompt;
    public static analyzeDesign = analyzeDesign;
}

// Alias for backward compatibility
export { StageDirectorAIV2 as StageDirectorAI };
