/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * IconSmith Request Builder
 * 
 * Dedicated request builder for IconSmith AI that ensures payload parity
 * with what works in Google AI Studio. Includes runtime assertions to
 * prevent model/task mismatches.
 */

import type { IconSettings } from './types';

// Expected configuration for IconSmith requests
const ICONSMITH_CONFIG = {
    expectedTask: 'text',
    expectedModel: 'models/gemini-3-pro-preview',
    toolId: 'icon-smith',
    maxTemperature: 0.9,
    minTemperature: 0.3,
} as const;

export interface IconSmithRequestOptions {
    settings: IconSettings;
    isRefinement: boolean;
    prompt: string;
    systemPrompt: string;
    temperature?: number;
}

export interface ValidatedRequest {
    task: 'text';
    prompt: string;
    systemPrompt: string;
    toolId: string;
    temperature: number;
}

/**
 * Build and validate a request for IconSmith
 * Throws a visible error if configuration is invalid
 */
export function buildIconSmithRequest(options: IconSmithRequestOptions): ValidatedRequest {
    const { settings, isRefinement, prompt, systemPrompt, temperature } = options;

    // Validate settings
    if (!settings.semanticIntent || !settings.semanticIntent.trim()) {
        throw new IconSmithConfigError(
            'MISSING_INTENT',
            'Semantic intent is required for icon generation',
            { field: 'semanticIntent' }
        );
    }

    // Validate prompt
    if (!prompt || !prompt.trim()) {
        throw new IconSmithConfigError(
            'MISSING_PROMPT',
            'Prompt text is required',
            { isRefinement }
        );
    }

    // Clamp temperature
    const finalTemperature = Math.max(
        ICONSMITH_CONFIG.minTemperature,
        Math.min(ICONSMITH_CONFIG.maxTemperature, temperature ?? (isRefinement ? 0.5 : 0.7))
    );

    return {
        task: ICONSMITH_CONFIG.expectedTask,
        prompt,
        systemPrompt,
        toolId: ICONSMITH_CONFIG.toolId,
        temperature: finalTemperature,
    };
}

/**
 * Runtime assertion to validate IconSmith request matches expected configuration
 * Call this before any AI call to ensure no misconfiguration
 */
export function assertIconSmithConfig(
    actualTask: string,
    actualToolId: string,
    callerContext: string
): void {
    const errors: string[] = [];

    if (actualTask !== ICONSMITH_CONFIG.expectedTask) {
        errors.push(
            `Task mismatch: expected '${ICONSMITH_CONFIG.expectedTask}', got '${actualTask}'. ` +
            `This will route to wrong model and break SVG generation.`
        );
    }

    if (actualToolId !== ICONSMITH_CONFIG.toolId) {
        errors.push(
            `Tool ID mismatch: expected '${ICONSMITH_CONFIG.toolId}', got '${actualToolId}'.`
        );
    }

    if (errors.length > 0) {
        throw new IconSmithConfigError(
            'CONFIG_ASSERTION_FAILED',
            `IconSmith configuration assertion failed in ${callerContext}`,
            { errors, actualTask, actualToolId }
        );
    }
}

/**
 * Get expected model for IconSmith
 * Used for debugging and validation
 */
export function getExpectedModel(): string {
    return ICONSMITH_CONFIG.expectedModel;
}

/**
 * Error class for IconSmith configuration issues
 * Designed to be visible in UI debug panel
 */
export class IconSmithConfigError extends Error {
    public readonly code: string;
    public readonly details: Record<string, unknown>;

    constructor(code: string, message: string, details: Record<string, unknown> = {}) {
        super(message);
        this.name = 'IconSmithConfigError';
        this.code = code;
        this.details = details;

        // Log immediately for debugging
        console.error(`[IconSmith Config Error] ${code}: ${message}`, details);
    }

    /**
     * Format for display in UI debug panel
     */
    toDebugInfo(): { code: string; message: string; details: string } {
        return {
            code: this.code,
            message: this.message,
            details: JSON.stringify(this.details, null, 2),
        };
    }
}

/**
 * Translate advanced controls to deterministic prompt modifiers
 * No vague adjectives - explicit rules only
 */
export function controlsToPromptModifiers(settings: IconSettings): string[] {
    const modifiers: string[] = [];

    // Style
    switch (settings.style) {
        case 'outline':
            modifiers.push('Use stroke-only paths, no fills');
            break;
        case 'filled':
            modifiers.push('Use solid filled shapes, no strokes');
            break;
        case 'duotone':
            modifiers.push('Use two-tone design with primary and secondary fills');
            break;
        case 'minimal':
            modifiers.push('Reduce to absolute minimum paths, maximum simplicity');
            break;
        case 'material':
            modifiers.push('Follow Material Design icon guidelines: 24x24 grid, 2px stroke');
            break;
        case 'ios':
            modifiers.push('Follow SF Symbols style: thin strokes, rounded corners');
            break;
    }

    // Stroke weight
    switch (settings.strokeWeight) {
        case 'thin':
            modifiers.push('stroke-width="1" or 1.5');
            break;
        case 'regular':
            modifiers.push('stroke-width="2"');
            break;
        case 'bold':
            modifiers.push('stroke-width="2.5" or 3');
            break;
    }

    // Corner radius
    switch (settings.cornerRadius) {
        case 'sharp':
            modifiers.push('Use sharp corners, no rx/ry on rectangles');
            break;
        case 'rounded':
            modifiers.push('Use rounded corners with rx/ry="2" or similar');
            break;
        case 'pill':
            modifiers.push('Use heavily rounded corners, rx/ry equal to half height');
            break;
    }

    // Grid size
    if (settings.gridSize) {
        modifiers.push(`viewBox="0 0 ${settings.gridSize} ${settings.gridSize}"`);
    }

    // Detail level
    switch (settings.detailLevel) {
        case 'minimal':
            modifiers.push('Maximum 3-5 path elements');
            break;
        case 'balanced':
            modifiers.push('5-10 path elements for balanced detail');
            break;
        case 'detailed':
            modifiers.push('Allow up to 15 path elements for complex icons');
            break;
    }

    // Tone
    switch (settings.tone) {
        case 'friendly':
            modifiers.push('Prefer rounded shapes, approachable geometry');
            break;
        case 'serious':
            modifiers.push('Prefer sharp, precise geometry');
            break;
        case 'technical':
            modifiers.push('Prefer geometric precision, mathematical proportions');
            break;
    }

    return modifiers;
}
