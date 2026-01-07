/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { TargetObject, MaterialLogic, LightingLogic, CameraLogic, EnvironmentLogic } from '../scene/SceneModel';

export interface PresetObject {
    id: string;
    object: TargetObject;
    material: MaterialLogic;
    lighting: LightingLogic;
    camera: CameraLogic;
    environment: EnvironmentLogic;
    thumbnail?: string;
    tags: string[];
}

export interface PresetCategory {
    id: string;
    nameEn: string;
    nameAr: string;
    icon: string;
    presets: PresetObject[];
}

// Helper to create presets with defaults
const createPreset = (
    id: string,
    name: string,
    category: string,
    overrides: Partial<{
        material: Partial<MaterialLogic>;
        lighting: Partial<LightingLogic>;
        camera: Partial<CameraLogic>;
        environment: Partial<EnvironmentLogic>;
    }> = {},
    tags: string[] = []
): PresetObject => ({
    id,
    object: {
        id,
        type: 'preset',
        name,
        category,
        suggestedAngle: overrides.camera?.angle || 'eye-level',
        suggestedLighting: overrides.lighting?.source || 'studio'
    },
    material: {
        type: 'matte',
        finish: 'smooth',
        reflectivity: 10,
        transparency: 0,
        textureScale: 50,
        ...overrides.material
    },
    lighting: {
        source: 'studio',
        intensity: 80,
        direction: 'front',
        mood: 'minimal',
        temperature: 5000,
        ...overrides.lighting
    },
    camera: {
        distance: 'medium',
        angle: 'eye-level',
        focus: 50,
        fov: 45,
        ...overrides.camera
    },
    environment: {
        type: 'studio',
        contextName: 'Minimal Studio',
        ...overrides.environment
    },
    tags
});

export const PRESET_CATEGORIES: PresetCategory[] = [
    {
        id: 'packaging',
        nameEn: 'Packaging',
        nameAr: 'التغليف',
        icon: 'package',
        presets: [
            createPreset('box-luxury', 'Luxury Gift Box', 'Packaging', {
                material: { type: 'paper', finish: 'embossed', reflectivity: 5 },
                lighting: { mood: 'warm', direction: 'top-left' },
                environment: { type: 'studio', contextName: 'Velvet Background' }
            }, ['box', 'gift', 'luxury', 'premium']),

            createPreset('bottle-cosmetic', 'Cosmetic Bottle', 'Packaging', {
                material: { type: 'glass', finish: 'smooth', reflectivity: 80, transparency: 60 },
                lighting: { source: 'softbox', mood: 'minimal', intensity: 90 },
                camera: { angle: 'eye-level', distance: 'close-up' }
            }, ['bottle', 'cosmetic', 'skincare', 'serum']),

            createPreset('tube-cream', 'Cream Tube', 'Packaging', {
                material: { type: 'plastic', finish: 'smooth', reflectivity: 30 },
                lighting: { mood: 'cool', direction: 'front' }
            }, ['tube', 'cream', 'cosmetic', 'lotion']),

            createPreset('jar-cosmetic', 'Cosmetic Jar', 'Packaging', {
                material: { type: 'glass', finish: 'smooth', reflectivity: 70, transparency: 50 },
                lighting: { source: 'softbox', mood: 'vibrant' },
                camera: { angle: 'isometric' }
            }, ['jar', 'cream', 'cosmetic', 'beauty']),

            createPreset('pouch-stand', 'Stand-Up Pouch', 'Packaging', {
                material: { type: 'plastic', finish: 'smooth', reflectivity: 20 },
                lighting: { mood: 'vibrant' },
                environment: { type: 'lifestyle', contextName: 'Kitchen Counter' }
            }, ['pouch', 'food', 'coffee', 'snack'])
        ]
    },
    {
        id: 'drinkware',
        nameEn: 'Drinkware',
        nameAr: 'أكواب ومشروبات',
        icon: 'coffee',
        presets: [
            createPreset('mug-ceramic', 'Ceramic Mug', 'Drinkware', {
                material: { type: 'matte', finish: 'smooth', reflectivity: 15 },
                lighting: { mood: 'warm', direction: 'top-left' },
                environment: { type: 'lifestyle', contextName: 'Cozy Desk' }
            }, ['mug', 'coffee', 'ceramic', 'cup']),

            createPreset('tumbler-metal', 'Metal Tumbler', 'Drinkware', {
                material: { type: 'metallic', finish: 'smooth', reflectivity: 90 },
                lighting: { source: 'studio', mood: 'cool', intensity: 85 },
                camera: { angle: 'eye-level' }
            }, ['tumbler', 'travel', 'metal', 'water']),

            createPreset('bottle-water', 'Water Bottle', 'Drinkware', {
                material: { type: 'plastic', finish: 'smooth', reflectivity: 40, transparency: 30 },
                lighting: { mood: 'vibrant' },
                environment: { type: 'outdoor', contextName: 'Gym Setting' }
            }, ['bottle', 'water', 'sport', 'fitness']),

            createPreset('glass-wine', 'Wine Glass', 'Drinkware', {
                material: { type: 'glass', finish: 'smooth', reflectivity: 85, transparency: 80 },
                lighting: { source: 'spotlight', mood: 'cinematic', direction: 'back' },
                camera: { distance: 'close-up' }
            }, ['glass', 'wine', 'elegant', 'drink'])
        ]
    },
    {
        id: 'apparel',
        nameEn: 'Apparel',
        nameAr: 'ملابس',
        icon: 'shirt',
        presets: [
            createPreset('tshirt-flat', 'Flat T-Shirt', 'Apparel', {
                material: { type: 'fabric', finish: 'textured', reflectivity: 5 },
                lighting: { source: 'natural', mood: 'minimal', direction: 'top' },
                camera: { angle: 'top-down', distance: 'wide' }
            }, ['tshirt', 'shirt', 'clothing', 'fashion']),

            createPreset('hoodie-ghost', 'Ghost Hoodie', 'Apparel', {
                material: { type: 'fabric', finish: 'textured', reflectivity: 5 },
                lighting: { source: 'studio', mood: 'cool' },
                camera: { angle: 'eye-level' },
                environment: { type: 'studio', contextName: 'Clean White' }
            }, ['hoodie', 'clothing', 'streetwear', 'fashion']),

            createPreset('cap-snapback', 'Snapback Cap', 'Apparel', {
                material: { type: 'fabric', finish: 'textured' },
                lighting: { mood: 'vibrant' },
                camera: { angle: 'isometric', distance: 'close-up' }
            }, ['cap', 'hat', 'snapback', 'fashion'])
        ]
    },
    {
        id: 'tech',
        nameEn: 'Tech & Devices',
        nameAr: 'أجهزة تقنية',
        icon: 'smartphone',
        presets: [
            createPreset('phone-iphone', 'Smartphone', 'Tech', {
                material: { type: 'glass', finish: 'smooth', reflectivity: 60 },
                lighting: { source: 'studio', mood: 'minimal', intensity: 85 },
                camera: { angle: 'isometric', distance: 'close-up' }
            }, ['phone', 'iphone', 'mobile', 'app']),

            createPreset('laptop-macbook', 'Laptop', 'Tech', {
                material: { type: 'metallic', finish: 'smooth', reflectivity: 50 },
                lighting: { mood: 'cool' },
                camera: { angle: 'perspective', distance: 'medium' },
                environment: { type: 'lifestyle', contextName: 'Modern Desk' }
            }, ['laptop', 'macbook', 'computer', 'web']),

            createPreset('tablet-ipad', 'Tablet', 'Tech', {
                material: { type: 'glass', finish: 'smooth', reflectivity: 55 },
                lighting: { source: 'softbox', mood: 'minimal' },
                camera: { angle: 'isometric' }
            }, ['tablet', 'ipad', 'app', 'screen'])
        ]
    },
    {
        id: 'stationery',
        nameEn: 'Stationery',
        nameAr: 'قرطاسية',
        icon: 'pen-tool',
        presets: [
            createPreset('card-business', 'Business Card', 'Stationery', {
                material: { type: 'paper', finish: 'embossed', reflectivity: 10 },
                lighting: { mood: 'minimal', direction: 'top-left' },
                camera: { angle: 'isometric', distance: 'close-up' }
            }, ['card', 'business', 'branding', 'identity']),

            createPreset('letterhead-a4', 'A4 Letterhead', 'Stationery', {
                material: { type: 'paper', finish: 'flat' },
                lighting: { source: 'natural', mood: 'warm' },
                camera: { angle: 'top-down', distance: 'medium' }
            }, ['letterhead', 'paper', 'branding', 'document']),

            createPreset('envelope-dl', 'DL Envelope', 'Stationery', {
                material: { type: 'paper', finish: 'smooth' },
                lighting: { mood: 'minimal' },
                camera: { angle: 'isometric' }
            }, ['envelope', 'mail', 'branding', 'stationery'])
        ]
    },
    {
        id: 'signage',
        nameEn: 'Signage & Outdoor',
        nameAr: 'لافتات وإعلانات',
        icon: 'rectangle-horizontal',
        presets: [
            createPreset('billboard-large', 'Billboard', 'Signage', {
                material: { type: 'matte', finish: 'flat' },
                lighting: { source: 'natural', mood: 'vibrant', intensity: 100 },
                camera: { angle: 'low-angle', distance: 'wide' },
                environment: { type: 'outdoor', contextName: 'City Street' }
            }, ['billboard', 'outdoor', 'advertising', 'large']),

            createPreset('sign-storefront', 'Storefront Sign', 'Signage', {
                material: { type: 'metallic', finish: 'embossed', reflectivity: 40 },
                lighting: { source: 'natural', mood: 'warm' },
                camera: { angle: 'eye-level' },
                environment: { type: 'outdoor', contextName: 'Shop Exterior' }
            }, ['sign', 'store', 'shop', 'retail']),

            createPreset('banner-roll', 'Roll-Up Banner', 'Signage', {
                material: { type: 'plastic', finish: 'smooth' },
                lighting: { source: 'studio', mood: 'vibrant' },
                camera: { angle: 'eye-level', distance: 'medium' }
            }, ['banner', 'rollup', 'exhibition', 'event'])
        ]
    }
];

export const getAllPresets = (): PresetObject[] =>
    PRESET_CATEGORIES.flatMap(cat => cat.presets);

export const searchPresets = (query: string): PresetObject[] => {
    const lowerQuery = query.toLowerCase();
    return getAllPresets().filter(preset =>
        preset.object.name.toLowerCase().includes(lowerQuery) ||
        preset.tags.some(tag => tag.includes(lowerQuery))
    );
};

export const getPresetById = (id: string): PresetObject | undefined =>
    getAllPresets().find(p => p.id === id);
