/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module GenerateStoreTests
 * @description Regression tests for generate.store.ts
 * @purpose Prevent recurrence of P1 bug: "Cannot read properties of undefined (reading 'slots')"
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useGenerateStore } from '../store/generate.store';

describe('GenerateStore', () => {
    beforeEach(() => {
        // Reset store before each test
        useGenerateStore.getState().reset();
    });

    describe('Default Settings Initialization', () => {
        it('should have settings defined on initial state', () => {
            const { settings } = useGenerateStore.getState();
            expect(settings).toBeDefined();
        });

        it('should have mixLab defined with slots array (P1 regression)', () => {
            const { settings } = useGenerateStore.getState();

            // This was the P1 bug - mixLab was undefined causing runtime crashes
            expect(settings.mixLab).toBeDefined();
            expect(settings.mixLab.slots).toBeDefined();
            expect(Array.isArray(settings.mixLab.slots)).toBe(true);
        });

        it('should have exactly 3 mixLab slots with correct types', () => {
            const { settings } = useGenerateStore.getState();
            const { slots } = settings.mixLab;

            expect(slots).toHaveLength(3);
            expect(slots[0].type).toBe('style');
            expect(slots[1].type).toBe('structure');
            expect(slots[2].type).toBe('content');
        });

        it('should have all required GenerateSettings fields', () => {
            const { settings } = useGenerateStore.getState();

            // Core fields
            expect(settings.prompt).toBeDefined();
            expect(settings.negativePrompt).toBeDefined();
            expect(settings.creativeMode).toBeDefined();
            expect(settings.aspectRatio).toBeDefined();
            expect(settings.stylePreset).toBeDefined();
            expect(settings.lighting).toBeDefined();
            expect(settings.mood).toBeDefined();
            expect(settings.fusionStrength).toBeDefined();
            expect(settings.count).toBeDefined();

            // MixLab (critical for PromptBuilder)
            expect(settings.mixLab).toBeDefined();
            expect(settings.mixLab.blendMode).toBeDefined();
        });

        it('should have sensible default values', () => {
            const { settings } = useGenerateStore.getState();

            expect(settings.prompt).toBe('');
            expect(settings.creativeMode).toBe('quick');
            expect(settings.aspectRatio).toBe('1:1');
            expect(settings.stylePreset).toBe('none');
            expect(settings.mixLab.blendMode).toBe('balanced');
            expect(settings.fusionStrength).toBe(50);
            expect(settings.count).toBe(1);
        });
    });

    describe('Settings Updates', () => {
        it('should preserve mixLab when updating other settings', () => {
            const { updateSettings } = useGenerateStore.getState();

            updateSettings({ prompt: 'A beautiful sunset' });

            const { settings } = useGenerateStore.getState();
            expect(settings.prompt).toBe('A beautiful sunset');
            expect(settings.mixLab).toBeDefined();
            expect(settings.mixLab.slots).toHaveLength(3);
        });

        it('should allow partial mixLab updates without breaking slots', () => {
            const { updateSettings } = useGenerateStore.getState();

            updateSettings({
                mixLab: {
                    ...useGenerateStore.getState().settings.mixLab,
                    blendMode: 'style_dominant'
                }
            });

            const { settings } = useGenerateStore.getState();
            expect(settings.mixLab.blendMode).toBe('style_dominant');
            expect(settings.mixLab.slots).toHaveLength(3);
        });

        it('should update individual slot properties correctly', () => {
            const { settings: initial } = useGenerateStore.getState();
            const { updateSettings } = useGenerateStore.getState();

            // Simulate what PromptBuilder's updateMixLab does
            const newSlots = [...initial.mixLab.slots];
            newSlots[0] = { ...newSlots[0], weight: 75 };

            updateSettings({
                mixLab: { ...initial.mixLab, slots: newSlots }
            });

            const { settings } = useGenerateStore.getState();
            expect(settings.mixLab.slots[0].weight).toBe(75);
            expect(settings.mixLab.slots[1].weight).toBe(50); // Unchanged
        });
    });

    describe('Store Reset', () => {
        it('should restore all defaults including mixLab on reset', () => {
            const { updateSettings, reset } = useGenerateStore.getState();

            // Make changes
            updateSettings({ prompt: 'Test prompt', creativeMode: 'director' });

            // Reset
            reset();

            const { settings } = useGenerateStore.getState();
            expect(settings.prompt).toBe('');
            expect(settings.creativeMode).toBe('quick');
            expect(settings.mixLab).toBeDefined();
            expect(settings.mixLab.slots).toHaveLength(3);
        });
    });

    describe('Slot Structure Safety', () => {
        it('each slot should have required properties', () => {
            const { settings } = useGenerateStore.getState();

            settings.mixLab.slots.forEach((slot, index) => {
                expect(slot.id).toBeDefined();
                expect(slot.type).toBeDefined();
                expect(slot.weight).toBeDefined();
                expect(typeof slot.weight).toBe('number');
                // image can be null, but property must exist
                expect('image' in slot).toBe(true);
            });
        });

        it('slots should be safe to iterate (no undefined access)', () => {
            const { settings } = useGenerateStore.getState();

            // This pattern is used in PromptBuilder.tsx:169
            // If slots is undefined, this would crash
            expect(() => {
                settings.mixLab.slots.map((slot, idx) => ({
                    key: slot.id,
                    type: slot.type,
                    hasImage: !!slot.image,
                    weight: slot.weight
                }));
            }).not.toThrow();
        });
    });
});
