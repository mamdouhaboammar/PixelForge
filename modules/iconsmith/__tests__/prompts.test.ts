/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { describe, it, expect } from 'vitest';
import { getGenerateIconPrompt, getRefineIconPrompt, ICON_DESIGNER_SYSTEM_PROMPT } from '../../../ai/prompts/iconsmith.prompts';
import { IconSettings } from '../types';

describe('IconSmith Prompts', () => {
    const defaultSettings: IconSettings = {
        semanticIntent: 'A secure shield',
        style: 'outline',
        size: '24x24',
        strokeWeight: 'regular',
        cornerRadius: 'rounded',
    };

    describe('ICON_DESIGNER_SYSTEM_PROMPT', () => {
        it('defines 4-layer architecture', () => {
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('LAYER 1: INTENT LOCK');
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('LAYER 2: SHAPE-FIRST GENERATION');
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('LAYER 3: STYLE APPLICATION');
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('LAYER 4: VERIFICATION GATE');
        });

        it('demands SVG output', () => {
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('Return ONLY raw SVG code');
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('xmlns="http://www.w3.org/2000/svg"');
        });

        it('enforces shape-first rules', () => {
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('Primary silhouette that is INSTANTLY recognizable');
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('Works as a 16px thumbnail');
        });

        it('includes verification gate', () => {
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('VERIFICATION GATE');
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('Is the icon recognizable at 16px');
        });

        it('includes geographic icon rules', () => {
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('GEOGRAPHIC ICONS');
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('ACCURATE geographic silhouette');
        });

        it('lists forbidden items', () => {
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('FORBIDDEN');
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('Illustrations');
            expect(ICON_DESIGNER_SYSTEM_PROMPT).toContain('Abstract geometry');
        });
    });

    describe('getGenerateIconPrompt', () => {
        it('includes semantic intent with intent lock', () => {
            const prompt = getGenerateIconPrompt(defaultSettings);
            expect(prompt).toContain('INTENT (LOCKED): "A secure shield"');
        });

        it('includes style and size specs', () => {
            const prompt = getGenerateIconPrompt(defaultSettings);
            expect(prompt).toContain('Style: outline');
            expect(prompt).toContain('Size: 24x24');
        });

        it('explicitly requests raw SVG output', () => {
            const prompt = getGenerateIconPrompt(defaultSettings);
            expect(prompt).toContain('Return ONLY raw SVG code');
        });

        it('includes shape requirements', () => {
            const prompt = getGenerateIconPrompt(defaultSettings);
            expect(prompt).toContain('SHAPE REQUIREMENTS');
            expect(prompt).toContain('Use ONE clear visual metaphor only');
        });

        it('detects geographic requests and adds constraints', () => {
            const geoSettings: IconSettings = {
                ...defaultSettings,
                semanticIntent: 'Saudi Arabia map icon',
            };
            const prompt = getGenerateIconPrompt(geoSettings);
            expect(prompt).toContain('GEOGRAPHIC REQUIREMENTS');
            expect(prompt).toContain('ACCURATE geographic silhouette');
        });

        it('does not add geographic constraints for non-map icons', () => {
            const prompt = getGenerateIconPrompt(defaultSettings);
            expect(prompt).not.toContain('GEOGRAPHIC REQUIREMENTS');
        });
    });

    describe('getRefineIconPrompt', () => {
        it('includes feedback', () => {
            const prompt = getRefineIconPrompt(defaultSettings, 'Make lines thicker');
            expect(prompt).toContain('Refine this icon based on feedback: "Make lines thicker"');
        });

        it('preserves context', () => {
            const prompt = getRefineIconPrompt(defaultSettings, 'Make lines thicker');
            expect(prompt).toContain('Original intent: A secure shield');
        });
    });
});

