/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Constants
 * Application constants and defaults
 */

import {
    SceneSpec,
    ProjectSettings,
    StageUIState
} from './types';

// ============================================
// Default Values
// ============================================

export const DEFAULT_PROJECT_SETTINGS: ProjectSettings = {
    autoSave: true,
    defaultEnvironment: 'studio',
    defaultLightingIntensity: 80,
    exportQuality: 'high'
};

export const DEFAULT_SCENE_SPEC: SceneSpec = {
    environmentMode: 'studio',
    environmentContext: 'Minimal Studio',
    lightingIntensity: 80,
    lightingSource: 'studio',
    lightingDirection: 'front',
    lightingMood: 'minimal',
    lightingTemperature: 5000,
    cameraDistance: 'medium',
    cameraAngle: 'eye-level',
    cameraFocus: 50,
    materialType: 'matte',
    materialFinish: 'smooth',
    materialReflectivity: 10,
    materialTransparency: 0,
    constraints: []
};

export const DEFAULT_UI_STATE: StageUIState = {
    activeTab: 'inspector',
    historyDrawerOpen: false,
    catalogModalOpen: false,
    shortcutsModalOpen: false,
    exportModalOpen: false,
    isRendering: false,
    renderProgress: 0,
    inspectorSections: {
        design: true,
        object: true,
        environment: true,
        lighting: false,
        camera: false,
        material: false
    }
};

// ============================================
// Environment Options
// ============================================

export const ENVIRONMENT_OPTIONS = [
    { value: 'studio', label: 'Studio', labelAr: 'استوديو' },
    { value: 'lifestyle', label: 'Lifestyle', labelAr: 'نمط حياة' },
    { value: 'outdoor', label: 'Outdoor', labelAr: 'خارجي' },
    { value: 'abstract', label: 'Abstract', labelAr: 'مجرد' },
    { value: 'solid-color', label: 'Solid Color', labelAr: 'لون ثابت' },
    { value: 'gradient', label: 'Gradient', labelAr: 'تدرج' }
] as const;

export const LIGHTING_SOURCE_OPTIONS = [
    { value: 'studio', label: 'Studio', labelAr: 'استوديو' },
    { value: 'natural', label: 'Natural', labelAr: 'طبيعي' },
    { value: 'softbox', label: 'Softbox', labelAr: 'سوفت بوكس' },
    { value: 'spotlight', label: 'Spotlight', labelAr: 'سبوتلايت' },
    { value: 'ambient', label: 'Ambient', labelAr: 'محيط' }
] as const;

export const LIGHTING_MOOD_OPTIONS = [
    { value: 'vibrant', label: 'Vibrant', labelAr: 'نابض' },
    { value: 'minimal', label: 'Minimal', labelAr: 'بسيط' },
    { value: 'cinematic', label: 'Cinematic', labelAr: 'سينمائي' },
    { value: 'warm', label: 'Warm', labelAr: 'دافئ' },
    { value: 'cool', label: 'Cool', labelAr: 'بارد' }
] as const;

export const CAMERA_DISTANCE_OPTIONS = [
    { value: 'close-up', label: 'Close-up', labelAr: 'قريب' },
    { value: 'medium', label: 'Medium', labelAr: 'متوسط' },
    { value: 'wide', label: 'Wide', labelAr: 'واسع' },
    { value: 'macro', label: 'Macro', labelAr: 'ماكرو' }
] as const;

export const CAMERA_ANGLE_OPTIONS = [
    { value: 'eye-level', label: 'Eye Level', labelAr: 'مستوى العين' },
    { value: 'top-down', label: 'Top Down', labelAr: 'من أعلى' },
    { value: 'low-angle', label: 'Low Angle', labelAr: 'زاوية منخفضة' },
    { value: 'isometric', label: 'Isometric', labelAr: 'أيزومتري' },
    { value: 'perspective', label: 'Perspective', labelAr: 'منظور' }
] as const;

export const MATERIAL_TYPE_OPTIONS = [
    { value: 'matte', label: 'Matte', labelAr: 'مطفي' },
    { value: 'glossy', label: 'Glossy', labelAr: 'لامع' },
    { value: 'metallic', label: 'Metallic', labelAr: 'معدني' },
    { value: 'glass', label: 'Glass', labelAr: 'زجاج' },
    { value: 'plastic', label: 'Plastic', labelAr: 'بلاستيك' },
    { value: 'fabric', label: 'Fabric', labelAr: 'قماش' },
    { value: 'paper', label: 'Paper', labelAr: 'ورق' }
] as const;

// ============================================
// Limits & Constraints
// ============================================

export const LIMITS = {
    MAX_SCENES_PER_PROJECT: 20,
    MAX_OUTPUTS_PER_SCENE: 50,
    MAX_HISTORY_ENTRIES_PER_SCENE: 100,
    MAX_ASSET_SIZE_BYTES: 10 * 1024 * 1024, // 10MB
    MAX_PROJECT_TITLE_LENGTH: 100,
    MAX_SCENE_TITLE_LENGTH: 50,
    MAX_CUSTOM_PROMPT_LENGTH: 500,
    AUTOSAVE_DEBOUNCE_MS: 1000,
    HISTORY_CLEANUP_THRESHOLD: 200
} as const;

// ============================================
// Keyboard Shortcuts
// ============================================

export const STAGE_SHORTCUTS = {
    COMPOSE: { keys: '$mod+Enter', label: 'Compose Scene' },
    UNDO: { keys: '$mod+z', label: 'Undo' },
    REDO: { keys: '$mod+shift+z', label: 'Redo' },
    HISTORY: { keys: 'shift+h', label: 'Toggle History' },
    SHORTCUTS: { keys: '?', label: 'Show Shortcuts' },
    DASHBOARD: { keys: 'shift+d', label: 'Go to Dashboard' },
    SEARCH: { keys: '/', label: 'Focus Search' },
    CLOSE: { keys: 'Escape', label: 'Close Modal' },
    NEW_SCENE: { keys: '$mod+n', label: 'New Scene' },
    EXPORT: { keys: '$mod+e', label: 'Export Pack' }
} as const;

// ============================================
// Status Display
// ============================================

export const SCENE_STATUS_CONFIG = {
    DRAFT: {
        color: 'text-gray-500',
        bg: 'bg-gray-100',
        label: 'Draft',
        labelAr: 'مسودة'
    },
    READY: {
        color: 'text-blue-600',
        bg: 'bg-blue-100',
        label: 'Ready',
        labelAr: 'جاهز'
    },
    RENDERING: {
        color: 'text-amber-600',
        bg: 'bg-amber-100',
        label: 'Rendering',
        labelAr: 'جاري التنفيذ'
    },
    DONE: {
        color: 'text-green-600',
        bg: 'bg-green-100',
        label: 'Done',
        labelAr: 'منجز'
    },
    ERROR: {
        color: 'text-red-600',
        bg: 'bg-red-100',
        label: 'Error',
        labelAr: 'خطأ'
    }
} as const;

