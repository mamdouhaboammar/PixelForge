/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module Enhancer
 * @responsibility Image Enhancer Tool State Management
 * @owner AI Team
 * @includes Enhancement Settings (Brightness, Contrast, etc.)
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface EnhanceSettings {
    brightness: number;
    contrast: number;
    saturation: number;
    sharpness: number;
    preset: 'auto' | 'portrait' | 'landscape' | 'product';
}

export interface EnhanceState {
    settings: EnhanceSettings;
    isProcessing: boolean;
    error: string | null;
    resultImage: string | null;

    // Actions
    updateSettings: (settings: Partial<EnhanceSettings>) => void;
    setProcessing: (processing: boolean) => void;
    setError: (error: string | null) => void;
    setResultImage: (image: string | null) => void;
    reset: () => void;
}


const defaultSettings: EnhanceSettings = {
    brightness: 0,
    contrast: 0,
    saturation: 0,
    sharpness: 0,
    preset: 'auto',
};

export const useEnhanceStore = create<EnhanceState>()(
    devtools(
        (set) => ({
            settings: defaultSettings,
            isProcessing: false,
            error: null,
            resultImage: null,

            updateSettings: (settings) => set((state) => ({
                settings: { ...state.settings, ...settings }
            })),

            setProcessing: (isProcessing) => set({ isProcessing }),

            setError: (error) => set({ error }),

            setResultImage: (resultImage) => set({ resultImage }),

            reset: () => set({
                settings: defaultSettings,
                isProcessing: false,
                error: null,
                resultImage: null
            }),
        }),
        { name: 'EnhanceStore' }
    )
);
