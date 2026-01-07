/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { describe, it, expect } from 'vitest';
import { sanitizeSvg } from '../runtime/icon.sanitizer';
import { validateSvg } from '../runtime/icon.validators';
import { iconsmithMachine } from '../state/iconsmith.machine';
import { createActor, fromCallback } from 'xstate';

describe('IconSmith Runtime', () => {
    describe('Sanitizer', () => {
        it('should remove white backgrounds', () => {
            const input = '<svg><rect width="100%" height="100%" fill="white" /><path d="..."/></svg>';
            const output = sanitizeSvg(input, true);
            expect(output).not.toContain('fill="white"');
            expect(output).toContain('<path');
        });

        it('should ensure viewBox', () => {
            const input = '<svg><path d="..."/></svg>';
            const output = sanitizeSvg(input);
            expect(output).toContain('viewBox="0 0 24 24"');
        });
    });

    describe('Validator', () => {
        it('should fail if missing viewBox', () => {
            const input = '<svg><path/></svg>';
            const result = validateSvg(input);
            expect(result.valid).toBe(false);
            expect(result.issues).toContain('Missing viewBox attribute');
        });
    });

    describe('State Machine', () => {
        it('should transition through queued and generate to ready on SUBMIT', async () => {
            const machine = iconsmithMachine.provide({
                actors: {
                    iconPipeline: fromCallback(({ sendBack }) => {
                        sendBack({ type: 'PROGRESS', stage: 'generating', message: 'working', progress: 30 });
                        sendBack({
                            type: 'SUCCESS',
                            svgCode: '<svg viewBox="0 0 24 24"></svg>',
                            imageUrl: 'data:image/svg+xml;base64,PHN2Zw==',
                            historyId: 'h-1',
                            version: 1,
                        });
                    }),
                },
            });
            const actor = createActor(machine);
            actor.start();
            actor.send({
                type: 'SUBMIT',
                prompt: 'test',
                settings: { semanticIntent: 'test', style: 'minimal', size: '24x24' }
            });
            await new Promise((r) => setTimeout(r, 60));
            expect(actor.getSnapshot().value).toBe('ready');
            expect(actor.getSnapshot().context.prompt).toBe('test');
        });

        it('should go to error if prompt empty', () => {
            const machine = iconsmithMachine.provide({
                actors: {
                    iconPipeline: fromCallback(() => {}),
                },
            });
            const actor = createActor(machine);
            actor.start();
            actor.send({
                type: 'SUBMIT',
                prompt: '',
                settings: { semanticIntent: '', style: 'minimal', size: '24x24' }
            });
            expect(actor.getSnapshot().value).toBe('error');
            expect(actor.getSnapshot().context.error?.code).toBe('SVG_VALIDATION_FAILED');
        });
    });
});
