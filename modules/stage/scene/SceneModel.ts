/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { Language } from '../../../types';

export type StageObjectType = 'preset' | 'prompt' | 'image';

export interface TargetObject {
    id: string;
    type: StageObjectType;
    name: string;
    category?: string;
    prompt?: string; // For prompt-based objects
    baseImage?: string; // For image-based objects (Base64)
    maskImage?: string; // Generated mask for placement
    suggestedAngle?: string;
    suggestedLighting?: string;
    materialProperties?: MaterialLogic;
}

export interface MaterialLogic {
    type: 'matte' | 'glossy' | 'metallic' | 'glass' | 'plastic' | 'fabric' | 'paper';
    finish: 'flat' | 'smooth' | 'textured' | 'embossed' | 'engraved';
    reflectivity: number; // 0-100
    transparency: number; // 0-100
    textureScale: number; // 0-100
}

export interface LightingLogic {
    source: 'studio' | 'natural' | 'softbox' | 'spotlight' | 'ambient';
    intensity: number; // 0-100
    direction: 'front' | 'top' | 'side' | 'back' | 'top-left' | 'top-right';
    mood: 'vibrant' | 'minimal' | 'cinematic' | 'warm' | 'cool';
    temperature: number; // 2000K to 10000K
}

export interface CameraLogic {
    distance: 'close-up' | 'medium' | 'wide' | 'macro';
    angle: 'eye-level' | 'top-down' | 'low-angle' | 'isometric' | 'perspective';
    focus: number; // 0-100 (depth of field)
    fov: number; // Field of view
}

export interface EnvironmentLogic {
    type: 'studio' | 'lifestyle' | 'abstract' | 'outdoor' | 'solid-color' | 'gradient';
    contextName?: string; // e.g. "Marble Table", "Forest", "Modern Office"
    backgroundPrompt?: string; // For AI generated backgrounds
    backgroundColor?: string;
    backgroundGradient?: string;
}

export type DesignAssetType = 'logo' | 'label' | 'screenshot' | 'pattern' | 'artwork';

export interface DesignAsset {
    id: string;
    type: DesignAssetType;
    name: string;
    content: string; // Base64
    placement: {
        x: number; // 0-100
        y: number; // 0-100
        scale: number; // 0-100
        rotation: number; // 0-360
        wrapMode: 'fit' | 'fill' | 'stretch' | 'tile';
        distortStrength: number; // 0-100 (AI aided perspective)
    };
}

export interface Scene {
    id: string;
    name: string;
    createdAt: number;
    updatedAt: number;

    design: DesignAsset | null;
    targetObject: TargetObject | null;
    material: MaterialLogic;
    lighting: LightingLogic;
    camera: CameraLogic;
    environment: EnvironmentLogic;

    status: 'draft' | 'rendering' | 'completed' | 'failed';
    resultImage: string | null; // Final High Res Render
    previewImage: string | null; // Low Res / Real-time preview if possible

    aiSuggestions: AISuggestion[];
    renderHistory: RenderResult[];
}

export interface AISuggestion {
    id: string;
    type: 'improvement' | 'warning' | 'quality';
    messageEn: string;
    messageAr: string;
    action?: () => void; // Function to apply the suggestion if applicable
    impactScore: number; // 0-100
}

export interface RenderResult {
    id: string;
    timestamp: number;
    image: string; // Base64
    settingsSnapshot: any; // Copy of scene settings at render time
}

export interface StageSession {
    id: string;
    activeSceneId: string | null;
    scenes: Scene[];
    globalDesign: DesignAsset | null; // Shared design asset for multi-scene batching
    lastActive: number;
}
