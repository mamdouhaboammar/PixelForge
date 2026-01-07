/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { processImageWithGemini, ImageProcessingOptions } from '../../../utils/ai';
import { Scene } from '../scene/SceneModel';

export interface RenderOptions {
    quality: 'preview' | 'standard' | 'high';
}

export class SceneRenderer {
    /**
     * Generates a photorealistic mockup render using Gemini's image editing capabilities.
     * Builds a detailed prompt from scene configuration and uses AI to compose final image.
     */
    public static async render(scene: Scene, options: RenderOptions = { quality: 'standard' }): Promise<string> {
        if (!scene.design?.content) {
            throw new Error('Cannot render scene without a design asset.');
        }

        const prompt = this.buildRenderPrompt(scene);
        console.log('[SceneRenderer] Rendering with prompt:', prompt.substring(0, 200) + '...');

        const processingOptions: ImageProcessingOptions = {
            operation: 'edit',
            prompt,
            image: scene.design.content,
            settings: {
                quality: options.quality
            }
        };

        const result = await processImageWithGemini(processingOptions);
        return result;
    }

    /**
     * Builds a comprehensive, structured prompt for the AI image generation model
     * based on all the scene configuration parameters.
     */
    private static buildRenderPrompt(scene: Scene): string {
        const { targetObject, material, lighting, camera, environment, design } = scene;

        const objectDescription = targetObject
            ? `A ${targetObject.name} (${targetObject.category || 'product'})`
            : 'A premium product';

        const materialDesc = `${material.finish} ${material.type} surface with ${material.reflectivity}% reflectivity${material.transparency > 0 ? ` and ${material.transparency}% transparency` : ''}`;

        const lightingDesc = `Professional ${lighting.source} lighting, ${lighting.mood} mood, ${lighting.intensity}% intensity, light coming from ${lighting.direction}, color temperature ${lighting.temperature}K`;

        const cameraDesc = `${camera.distance} shot, ${camera.angle} angle, depth of field at ${camera.focus}%`;

        const envDesc = environment.type === 'studio'
            ? `Clean ${environment.contextName || 'minimal'} studio background`
            : `${environment.type} setting: ${environment.contextName || environment.backgroundPrompt || 'stylized environment'}`;

        const designDesc = design
            ? `Place this design/logo on the ${objectDescription}. The design is a ${design.type}, ${design.placement.wrapMode === 'tile' ? 'tiled across the surface' : `scaled to ${design.placement.scale}% and rotated ${design.placement.rotation} degrees`}. Apply realistic perspective distortion matching the object's curvature.`
            : '';

        return `
Create a photorealistic product mockup.

PRODUCT: ${objectDescription}
MATERIAL: ${materialDesc}
LIGHTING: ${lightingDesc}
CAMERA: ${cameraDesc}
ENVIRONMENT: ${envDesc}

DESIGN PLACEMENT: ${designDesc}

STYLE:
- Ultra photorealistic, professional commercial photography
- Sharp focus on product, natural shadows and reflections
- High-end advertising aesthetic
- Design seamlessly integrated on product surface
- No watermarks or text overlays
        `.trim();
    }

    /**
     * Generates a quick, lower-quality preview render for real-time feedback.
     */
    public static async preview(scene: Scene): Promise<string> {
        return this.render(scene, { quality: 'preview' });
    }
}
