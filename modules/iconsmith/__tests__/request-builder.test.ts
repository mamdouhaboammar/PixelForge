/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { describe, expect, it } from 'vitest';
import {
    buildIconSmithRequest,
    assertIconSmithConfig,
    controlsToPromptModifiers,
    IconSmithConfigError,
} from '../iconsmith.request-builder';
import type { IconSettings } from '../types';

describe('iconsmith.request-builder', () => {
    const validSettings: IconSettings = {
        semanticIntent: 'A calendar icon with rings',
        style: 'outline',
        size: '24x24',
        strokeWeight: 'regular',
        cornerRadius: 'rounded',
    };

    describe('buildIconSmithRequest', () => {
        it('builds valid request with correct task type', () => {
            const result = buildIconSmithRequest({
                settings: validSettings,
                isRefinement: false,
                prompt: 'Generate calendar icon',
                systemPrompt: 'You are an icon designer',
            });

            expect(result.task).toBe('text');
            expect(result.toolId).toBe('icon-smith');
            expect(result.prompt).toBe('Generate calendar icon');
        });

        it('uses lower temperature for refinement', () => {
            const result = buildIconSmithRequest({
                settings: validSettings,
                isRefinement: true,
                prompt: 'Make lines thicker',
                systemPrompt: 'You are an icon designer',
            });

            expect(result.temperature).toBe(0.5);
        });

        it('uses higher temperature for generation', () => {
            const result = buildIconSmithRequest({
                settings: validSettings,
                isRefinement: false,
                prompt: 'Generate icon',
                systemPrompt: 'You are an icon designer',
            });

            expect(result.temperature).toBe(0.7);
        });

        it('throws on missing semantic intent', () => {
            const badSettings = { ...validSettings, semanticIntent: '' };
            expect(() => buildIconSmithRequest({
                settings: badSettings,
                isRefinement: false,
                prompt: 'Test',
                systemPrompt: 'Test',
            })).toThrow(IconSmithConfigError);
        });

        it('throws on empty prompt', () => {
            expect(() => buildIconSmithRequest({
                settings: validSettings,
                isRefinement: false,
                prompt: '',
                systemPrompt: 'Test',
            })).toThrow(IconSmithConfigError);
        });

        it('clamps temperature to valid range', () => {
            const result = buildIconSmithRequest({
                settings: validSettings,
                isRefinement: false,
                prompt: 'Test',
                systemPrompt: 'Test',
                temperature: 2.0, // Too high
            });

            expect(result.temperature).toBeLessThanOrEqual(0.9);
        });
    });

    describe('assertIconSmithConfig', () => {
        it('passes with correct config', () => {
            expect(() => assertIconSmithConfig('text', 'icon-smith', 'test')).not.toThrow();
        });

        it('throws on wrong task type', () => {
            expect(() => assertIconSmithConfig('image-generation', 'icon-smith', 'test'))
                .toThrow(IconSmithConfigError);
        });

        it('throws on wrong tool ID', () => {
            expect(() => assertIconSmithConfig('text', 'other-tool', 'test'))
                .toThrow(IconSmithConfigError);
        });
    });

    describe('controlsToPromptModifiers', () => {
        it('translates outline style', () => {
            const modifiers = controlsToPromptModifiers({ ...validSettings, style: 'outline' });
            expect(modifiers.some(m => m.includes('stroke-only'))).toBe(true);
        });

        it('translates filled style', () => {
            const modifiers = controlsToPromptModifiers({ ...validSettings, style: 'filled' });
            expect(modifiers.some(m => m.includes('solid filled'))).toBe(true);
        });

        it('translates thin stroke weight', () => {
            const modifiers = controlsToPromptModifiers({ ...validSettings, strokeWeight: 'thin' });
            expect(modifiers.some(m => m.includes('stroke-width="1"'))).toBe(true);
        });

        it('translates bold stroke weight', () => {
            const modifiers = controlsToPromptModifiers({ ...validSettings, strokeWeight: 'bold' });
            expect(modifiers.some(m => m.includes('stroke-width="2.5"'))).toBe(true);
        });

        it('translates sharp corners', () => {
            const modifiers = controlsToPromptModifiers({ ...validSettings, cornerRadius: 'sharp' });
            expect(modifiers.some(m => m.includes('sharp corners'))).toBe(true);
        });

        it('translates grid size', () => {
            const modifiers = controlsToPromptModifiers({ ...validSettings, gridSize: 32 });
            expect(modifiers.some(m => m.includes('viewBox="0 0 32 32"'))).toBe(true);
        });

        it('translates minimal detail level', () => {
            const modifiers = controlsToPromptModifiers({ ...validSettings, detailLevel: 'minimal' });
            expect(modifiers.some(m => m.includes('3-5 path'))).toBe(true);
        });

        it('translates friendly tone', () => {
            const modifiers = controlsToPromptModifiers({ ...validSettings, tone: 'friendly' });
            expect(modifiers.some(m => m.includes('rounded shapes'))).toBe(true);
        });
    });

    describe('IconSmithConfigError', () => {
        it('formats debug info correctly', () => {
            const error = new IconSmithConfigError('TEST_CODE', 'Test message', { key: 'value' });
            const debug = error.toDebugInfo();

            expect(debug.code).toBe('TEST_CODE');
            expect(debug.message).toBe('Test message');
            expect(debug.details).toContain('key');
        });
    });
});
