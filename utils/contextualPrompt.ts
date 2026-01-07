/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Contextual Prompt Builder
 * Augments AI prompts with user context, style preferences, and cross-tool memory
 */

import { usePreferencesStore } from '../modules/core/store/preferences.store';

export interface StylePreferences {
    colorTemperature: 'warm' | 'cool' | 'neutral';
    colorIntensity: 'vivid' | 'muted' | 'balanced';
    contrast: 'high' | 'low' | 'balanced';
    mood: 'dramatic' | 'minimal' | 'professional' | 'playful';
    lastEnhancerPreset?: string;
    lastUsedColors?: string[];
}

// Singleton style preferences (persisted in memory)
let currentStylePreferences: StylePreferences = {
    colorTemperature: 'neutral',
    colorIntensity: 'balanced',
    contrast: 'balanced',
    mood: 'professional'
};

/**
 * Get current style preferences
 */
export function getStylePreferences(): StylePreferences {
    return { ...currentStylePreferences };
}

/**
 * Update style preferences based on tool usage
 */
export function updateStylePreferences(updates: Partial<StylePreferences>): void {
    currentStylePreferences = {
        ...currentStylePreferences,
        ...updates
    };
    console.log('[ContextualPrompt] Style preferences updated:', currentStylePreferences);
}

/**
 * Extract style hints from enhancer settings
 */
export function extractStyleFromEnhancer(settings: any): Partial<StylePreferences> {
    const style: Partial<StylePreferences> = {};

    // Detect color temperature from temperature slider
    if (settings.temperature !== undefined) {
        if (settings.temperature > 10) style.colorTemperature = 'warm';
        else if (settings.temperature < -10) style.colorTemperature = 'cool';
        else style.colorTemperature = 'neutral';
    }

    // Detect intensity from saturation/vibrance
    if (settings.saturation !== undefined || settings.vibrance !== undefined) {
        const intensity = (settings.saturation || 0) + (settings.vibrance || 0);
        if (intensity > 20) style.colorIntensity = 'vivid';
        else if (intensity < -20) style.colorIntensity = 'muted';
        else style.colorIntensity = 'balanced';
    }

    // Detect contrast preference
    if (settings.contrast !== undefined) {
        if (settings.contrast > 15) style.contrast = 'high';
        else if (settings.contrast < -15) style.contrast = 'low';
        else style.contrast = 'balanced';
    }

    // Store preset for reference
    if (settings.preset) {
        style.lastEnhancerPreset = settings.preset;

        // Map presets to moods
        const presetMoodMap: Record<string, StylePreferences['mood']> = {
            'cinematic': 'dramatic',
            'editorial': 'professional',
            'nature': 'playful',
            'portrait': 'professional',
            'vintage': 'dramatic'
        };
        if (presetMoodMap[settings.preset]) {
            style.mood = presetMoodMap[settings.preset];
        }
    }

    return style;
}

/**
 * Build context-aware prompt with user preferences
 */
export function buildContextualPrompt(
    basePrompt: string,
    tool: string,
    options: {
        includeStyleContext?: boolean;
        includeCreativeProfile?: boolean;
        customContext?: string;
    } = {}
): string {
    const parts: string[] = [basePrompt];

    // Add style context if enabled
    if (options.includeStyleContext !== false) {
        const styleContext = buildStyleContext();
        if (styleContext) {
            parts.push(`\n[USER STYLE PREFERENCES]: ${styleContext}`);
        }
    }

    // Add creative profile from Zustand store
    if (options.includeCreativeProfile) {
        try {
            const state = usePreferencesStore.getState();
            const profile = state.preferences;
            if (profile) {
                parts.push(`\n[CREATIVE PROFILE]: Preferred tone: ${profile.preferredTone}, Quality priority: ${profile.qualityPriority}`);
            }
        } catch (e) {
            // Store may not be initialized
        }
    }

    // Add custom context
    if (options.customContext) {
        parts.push(`\n[CONTEXT]: ${options.customContext}`);
    }

    return parts.join('\n');
}

/**
 * Build style context string from preferences
 */
function buildStyleContext(): string {
    const style = currentStylePreferences;
    const parts: string[] = [];

    // Only add if not default/neutral
    if (style.colorTemperature !== 'neutral') {
        parts.push(`${style.colorTemperature} color temperature`);
    }

    if (style.colorIntensity !== 'balanced') {
        parts.push(`${style.colorIntensity} colors`);
    }

    if (style.contrast !== 'balanced') {
        parts.push(`${style.contrast} contrast`);
    }

    if (style.mood !== 'professional') {
        parts.push(`${style.mood} mood`);
    }

    if (style.lastEnhancerPreset) {
        parts.push(`based on ${style.lastEnhancerPreset} style`);
    }

    return parts.length > 0 ? `User prefers: ${parts.join(', ')}` : '';
}

/**
 * Get style hint for mockup generation
 */
export function getMockupStyleHint(): string {
    const style = currentStylePreferences;
    const hints: string[] = [];

    if (style.colorTemperature === 'warm') {
        hints.push('Use warm ambient lighting with golden undertones');
    } else if (style.colorTemperature === 'cool') {
        hints.push('Use cool ambient lighting with blue undertones');
    }

    if (style.colorIntensity === 'vivid') {
        hints.push('Vibrant, saturated colors in the environment');
    } else if (style.colorIntensity === 'muted') {
        hints.push('Muted, desaturated tones');
    }

    if (style.mood === 'dramatic') {
        hints.push('Dramatic shadows and high contrast lighting');
    } else if (style.mood === 'minimal') {
        hints.push('Clean, minimal background with soft shadows');
    }

    return hints.length > 0 ? hints.join('. ') + '.' : '';
}
