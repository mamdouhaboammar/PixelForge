/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module Core
 * @responsibility Global User Preferences Management
 * @owner Core Team
 * @includes Dark Mode, Language, Tool Preferences
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ToolId } from '../../types';

export interface UserPreferences {
    preferredTone: 'vivid' | 'minimal' | 'balanced';
    colorPreference: 'warm' | 'cool' | 'neutral';
    qualityPriority: 'speed' | 'quality' | 'balanced';
    recentTools: ToolId[];
}

export interface PreferencesState {
    preferences: UserPreferences;

    // Actions
    updatePreference: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void;
    addRecentTool: (tool: ToolId) => void;
}

const defaultUserPreferences: UserPreferences = {
    preferredTone: 'balanced',
    colorPreference: 'neutral',
    qualityPriority: 'balanced',
    recentTools: [],
};

export const usePreferencesStore = create<PreferencesState>()(
    persist(
        (set) => ({
            preferences: defaultUserPreferences,

            updatePreference: (key, value) => set((state) => ({
                preferences: { ...state.preferences, [key]: value }
            })),

            addRecentTool: (tool) => set((state) => {
                const recent = [tool, ...state.preferences.recentTools.filter(t => t !== tool)].slice(0, 5);
                return {
                    preferences: { ...state.preferences, recentTools: recent }
                };
            }),
        }),
        {
            name: 'pixelforge-preferences',
            partialize: (state) => ({ preferences: state.preferences }),
        }
    )
);
