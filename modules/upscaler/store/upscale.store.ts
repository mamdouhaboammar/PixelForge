/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module Upscaler
 * @responsibility Upscaling Tool State Management
 * @owner AI Team
 * @includes Upscale Settings, Processing State
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { UpscaleSettings } from '../../../types';

/**
 * Default enhancement settings for upscaling
 * This prevents "Cannot read properties of undefined (reading 'sharpness')" errors
 */
const DEFAULT_ENHANCEMENTS = {
    texture: 50,
    sharpness: 50,
    lighting: 30,
    denoise: 20,
};

export interface UpscaleState {
    settings: UpscaleSettings;
    isProcessing: boolean;
    error: string | null;
    resultImage: string | null;

    // Actions
    updateSettings: (settings: Partial<UpscaleSettings>) => void;
    setProcessing: (processing: boolean) => void;
    setError: (error: string | null) => void;
    setResultImage: (image: string | null) => void;
    reset: () => void;
}


const defaultSettings: UpscaleSettings = {
    mode: 'auto',
    preset: 'universal',
    scale: '2x',
    enhancements: DEFAULT_ENHANCEMENTS,
    artifactGuard: true,
    preserveMetadata: true,
};

export const useUpscaleStore = create<UpscaleState>()(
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
        { name: 'UpscaleStore' }
    )
);
