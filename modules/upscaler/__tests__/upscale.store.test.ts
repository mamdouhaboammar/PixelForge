/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module UpscaleStoreTests
 * @description Regression tests for upscale.store.ts
 * @purpose Prevent recurrence of P0 bug: "Cannot read properties of undefined (reading 'sharpness')"
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useUpscaleStore } from '../store/upscale.store';

describe('UpscaleStore', () => {
    beforeEach(() => {
        // Reset store before each test
        useUpscaleStore.getState().reset();
    });

    describe('Default Settings Initialization', () => {
        it('should have settings defined on initial state', () => {
            const { settings } = useUpscaleStore.getState();
            expect(settings).toBeDefined();
        });

        it('should have enhancements defined with all properties (P0 regression)', () => {
            const { settings } = useUpscaleStore.getState();

            // This was the P0 bug - enhancements was undefined causing runtime crashes
            expect(settings.enhancements).toBeDefined();
            expect(settings.enhancements.sharpness).toBeDefined();
            expect(settings.enhancements.texture).toBeDefined();
            expect(settings.enhancements.lighting).toBeDefined();
            expect(settings.enhancements.denoise).toBeDefined();
        });

        it('should have all required UpscaleSettings fields', () => {
            const { settings } = useUpscaleStore.getState();

            expect(settings.mode).toBeDefined();
            expect(settings.preset).toBeDefined();
            expect(settings.scale).toBeDefined();
            expect(settings.enhancements).toBeDefined();
            expect(settings.artifactGuard).toBeDefined();
            expect(settings.preserveMetadata).toBeDefined();
        });

        it('should have sensible default values', () => {
            const { settings } = useUpscaleStore.getState();

            expect(settings.mode).toBe('auto');
            expect(settings.preset).toBe('universal');
            expect(settings.scale).toBe('2x');
            expect(settings.artifactGuard).toBe(true);
            expect(settings.preserveMetadata).toBe(true);
        });

        it('should have valid enhancement values in 0-100 range', () => {
            const { settings } = useUpscaleStore.getState();
            const { enhancements } = settings;

            Object.values(enhancements).forEach(value => {
                expect(value).toBeGreaterThanOrEqual(0);
                expect(value).toBeLessThanOrEqual(100);
            });
        });
    });

    describe('Settings Updates', () => {
        it('should preserve enhancements when updating other settings', () => {
            const { updateSettings } = useUpscaleStore.getState();

            updateSettings({ scale: '4x' });

            const { settings } = useUpscaleStore.getState();
            expect(settings.scale).toBe('4x');
            expect(settings.enhancements).toBeDefined();
            expect(settings.enhancements.sharpness).toBeDefined();
        });

        it('should allow partial enhancement updates', () => {
            const { updateSettings } = useUpscaleStore.getState();

            updateSettings({
                enhancements: {
                    ...useUpscaleStore.getState().settings.enhancements,
                    sharpness: 75
                }
            });

            const { settings } = useUpscaleStore.getState();
            expect(settings.enhancements.sharpness).toBe(75);
            expect(settings.enhancements.texture).toBe(50); // Unchanged
        });

        it('should switch mode to custom when updating settings', () => {
            const { updateSettings } = useUpscaleStore.getState();
            const initialMode = useUpscaleStore.getState().settings.mode;

            expect(initialMode).toBe('auto');

            updateSettings({ mode: 'custom', scale: '8x' });

            const { settings } = useUpscaleStore.getState();
            expect(settings.mode).toBe('custom');
        });
    });

    describe('Store Reset', () => {
        it('should restore all defaults including enhancements on reset', () => {
            const { updateSettings, reset } = useUpscaleStore.getState();

            // Make changes
            updateSettings({
                mode: 'custom',
                scale: '8x',
                enhancements: { texture: 100, sharpness: 100, lighting: 100, denoise: 100 }
            });

            // Reset
            reset();

            const { settings } = useUpscaleStore.getState();
            expect(settings.mode).toBe('auto');
            expect(settings.scale).toBe('2x');
            expect(settings.enhancements).toBeDefined();
            expect(settings.enhancements.sharpness).toBe(50);
        });
    });

    describe('Enhancement Safety', () => {
        it('enhancements object should be safe to access directly', () => {
            const { settings } = useUpscaleStore.getState();

            // This pattern is used in UpscaleSettings.tsx Pro Controls tab
            expect(() => {
                const values = {
                    sharpness: settings.enhancements.sharpness,
                    denoise: settings.enhancements.denoise,
                    texture: settings.enhancements.texture,
                    lighting: settings.enhancements.lighting,
                };
            }).not.toThrow();
        });

        it('should be safe to iterate over enhancement keys', () => {
            const { settings } = useUpscaleStore.getState();

            // Pattern used in UpscaleSettings.tsx:209
            const keys = ['sharpness', 'denoise', 'texture', 'lighting'] as const;

            expect(() => {
                keys.forEach(key => {
                    const value = settings.enhancements[key];
                    expect(typeof value).toBe('number');
                });
            }).not.toThrow();
        });
    });
});
