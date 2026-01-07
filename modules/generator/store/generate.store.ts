/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module ImageGenerator
 * @responsibility AI Image Generation State Management
 * @owner AI Team
 * @includes Generation Settings (Prompt, Style, etc.)
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { GenerateSettings, MixLabSettings } from '../../../types';

/**
 * Default MixLab configuration with all required slots
 * This prevents "Cannot read properties of undefined (reading 'slots')" errors
 */
const DEFAULT_MIXLAB: MixLabSettings = {
    slots: [
        { id: '1', type: 'style', image: null, weight: 50 },
        { id: '2', type: 'structure', image: null, weight: 50 },
        { id: '3', type: 'content', image: null, weight: 50 },
    ],
    blendMode: 'balanced',
};

export interface GenerateState {
    settings: GenerateSettings;
    isGenerating: boolean;
    error: string | null;
    resultImage: string | null;
    variations: string[];

    // Actions
    updateSettings: (settings: Partial<GenerateSettings>) => void;
    setGenerating: (isGenerating: boolean) => void;
    setError: (error: string | null) => void;
    setResultImage: (image: string | null) => void;
    addVariation: (image: string) => void;
    reset: () => void;
}


const defaultSettings: GenerateSettings = {
    prompt: '',
    optimizedPrompt: '',
    negativePrompt: '',
    creativeMode: 'quick',
    aspectRatio: '1:1',
    stylePreset: 'none',
    lighting: '',
    mood: '',
    mixLab: DEFAULT_MIXLAB,
    fusionStrength: 50,
    count: 1,
};

export const useGenerateStore = create<GenerateState>()(
    devtools(
        (set) => ({
            settings: defaultSettings,
            isGenerating: false,
            error: null,
            resultImage: null,
            variations: [],

            updateSettings: (settings) => set((state) => ({
                settings: { ...state.settings, ...settings }
            })),

            setGenerating: (isGenerating) => set({ isGenerating }),

            setError: (error) => set({ error }),

            setResultImage: (resultImage) => set({ resultImage }),

            addVariation: (image) => set((state) => ({
                variations: [image, ...state.variations].slice(0, 10)
            })),

            reset: () => set({
                settings: defaultSettings,
                isGenerating: false,
                error: null,
                resultImage: null,
                variations: []
            }),
        }),
        { name: 'GenerateStore' }
    )
);
