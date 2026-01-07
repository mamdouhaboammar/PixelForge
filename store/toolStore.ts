/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Tool Store - Zustand-based State Management
 * Replaces complex AetherCore state management with 2025 industry standard
 * 
 * @see https://github.com/pmndrs/zustand
 */

/**
 * @deprecated This store is deprecated. Use module-specific stores (e.g., useUpscaleStore, useEnhanceStore) instead.
 */
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// Types
export type ToolId = 'upscale' | 'enhance' | 'generate' | 'reference' | 'mockup' | 'concepts' | 'assistant' | 'icon-smith';

export interface UpscaleSettings {
    scale: '2x' | '4x';
    enhanceDetails: boolean;
    denoiseLevel: number;
}

export interface EnhanceSettings {
    brightness: number;
    contrast: number;
    saturation: number;
    sharpness: number;
    preset: 'auto' | 'portrait' | 'landscape' | 'product';
}

export interface GenerateSettings {
    prompt: string;
    style: string;
    aspectRatio: '1:1' | '16:9' | '9:16' | '4:3';
}

export interface ToolState {
    // Current tool
    currentTool: ToolId | null;

    // Image state
    originalImage: string | null;
    generatedImage: string | null;
    variations: string[];

    // Processing state
    loading: boolean;
    loadingStatus: string;
    error: string | null;

    // Tool-specific settings
    upscaleSettings: UpscaleSettings;
    enhanceSettings: EnhanceSettings;
    generateSettings: GenerateSettings;

    // User preferences (persisted)
    userPreferences: {
        preferredTone: 'vivid' | 'minimal' | 'balanced';
        colorPreference: 'warm' | 'cool' | 'neutral';
        qualityPriority: 'speed' | 'quality' | 'balanced';
        recentTools: ToolId[];
    };
}

export interface ToolActions {
    // Tool navigation
    setCurrentTool: (tool: ToolId) => void;

    // Image actions
    setOriginalImage: (image: string | null) => void;
    setGeneratedImage: (image: string | null) => void;
    addVariation: (image: string) => void;
    clearVariations: () => void;

    // Processing state
    setLoading: (loading: boolean, status?: string) => void;
    setError: (error: string | null) => void;

    // Settings updates
    updateUpscaleSettings: (settings: Partial<UpscaleSettings>) => void;
    updateEnhanceSettings: (settings: Partial<EnhanceSettings>) => void;
    updateGenerateSettings: (settings: Partial<GenerateSettings>) => void;

    // User preferences
    updatePreference: <K extends keyof ToolState['userPreferences']>(
        key: K,
        value: ToolState['userPreferences'][K]
    ) => void;
    addRecentTool: (tool: ToolId) => void;

    // Reset
    reset: () => void;
    resetImages: () => void;
}

// Default values
const defaultUpscaleSettings: UpscaleSettings = {
    scale: '2x',
    enhanceDetails: true,
    denoiseLevel: 0.3,
};

const defaultEnhanceSettings: EnhanceSettings = {
    brightness: 0,
    contrast: 0,
    saturation: 0,
    sharpness: 0,
    preset: 'auto',
};

const defaultGenerateSettings: GenerateSettings = {
    prompt: '',
    style: 'realistic',
    aspectRatio: '1:1',
};

const defaultUserPreferences: ToolState['userPreferences'] = {
    preferredTone: 'balanced',
    colorPreference: 'neutral',
    qualityPriority: 'balanced',
    recentTools: [],
};

const initialState: ToolState = {
    currentTool: null,
    originalImage: null,
    generatedImage: null,
    variations: [],
    loading: false,
    loadingStatus: '',
    error: null,
    upscaleSettings: defaultUpscaleSettings,
    enhanceSettings: defaultEnhanceSettings,
    generateSettings: defaultGenerateSettings,
    userPreferences: defaultUserPreferences,
};

/**
 * Main Tool Store
 * Uses Zustand with devtools and persistence middleware
 */
export const useToolStore = create<ToolState & ToolActions>()(
    devtools(
        persist(
            (set, get) => ({
                ...initialState,

                // Tool navigation
                setCurrentTool: (tool) => {
                    set({ currentTool: tool, error: null }, false, 'setCurrentTool');
                    get().addRecentTool(tool);
                },

                // Image actions
                setOriginalImage: (image) => set({
                    originalImage: image,
                    generatedImage: null,
                    error: null
                }, false, 'setOriginalImage'),

                setGeneratedImage: (image) => set({
                    generatedImage: image
                }, false, 'setGeneratedImage'),

                addVariation: (image) => set((state) => ({
                    variations: [image, ...state.variations].slice(0, 10) // Keep max 10
                }), false, 'addVariation'),

                clearVariations: () => set({ variations: [] }, false, 'clearVariations'),

                // Processing state
                setLoading: (loading, status = '') => set({
                    loading,
                    loadingStatus: status,
                    error: loading ? null : get().error
                }, false, 'setLoading'),

                setError: (error) => set({
                    error,
                    loading: false,
                    loadingStatus: ''
                }, false, 'setError'),

                // Settings updates
                updateUpscaleSettings: (settings) => set((state) => ({
                    upscaleSettings: { ...state.upscaleSettings, ...settings }
                }), false, 'updateUpscaleSettings'),

                updateEnhanceSettings: (settings) => set((state) => ({
                    enhanceSettings: { ...state.enhanceSettings, ...settings }
                }), false, 'updateEnhanceSettings'),

                updateGenerateSettings: (settings) => set((state) => ({
                    generateSettings: { ...state.generateSettings, ...settings }
                }), false, 'updateGenerateSettings'),

                // User preferences
                updatePreference: (key, value) => set((state) => ({
                    userPreferences: { ...state.userPreferences, [key]: value }
                }), false, 'updatePreference'),

                addRecentTool: (tool) => set((state) => {
                    const recent = [tool, ...state.userPreferences.recentTools.filter(t => t !== tool)].slice(0, 5);
                    return {
                        userPreferences: { ...state.userPreferences, recentTools: recent }
                    };
                }, false, 'addRecentTool'),

                // Reset
                reset: () => set(initialState, false, 'reset'),

                resetImages: () => set({
                    originalImage: null,
                    generatedImage: null,
                    variations: [],
                    error: null
                }, false, 'resetImages'),
            }),
            {
                name: 'pixelforge-tool-store',
                // Only persist user preferences
                partialize: (state) => ({
                    userPreferences: state.userPreferences,
                    upscaleSettings: state.upscaleSettings,
                    enhanceSettings: state.enhanceSettings,
                }),
            }
        ),
        { name: 'PixelForge' }
    )
);

// Selector hooks for optimized re-renders
export const useCurrentTool = () => useToolStore((state) => state.currentTool);
export const useImages = () => useToolStore((state) => ({
    original: state.originalImage,
    generated: state.generatedImage,
    variations: state.variations,
}));
export const useProcessingState = () => useToolStore((state) => ({
    loading: state.loading,
    status: state.loadingStatus,
    error: state.error,
}));
export const useUpscaleSettings = () => useToolStore((state) => state.upscaleSettings);
export const useEnhanceSettings = () => useToolStore((state) => state.enhanceSettings);
export const useGenerateSettings = () => useToolStore((state) => state.generateSettings);
export const useUserPreferences = () => useToolStore((state) => state.userPreferences);
