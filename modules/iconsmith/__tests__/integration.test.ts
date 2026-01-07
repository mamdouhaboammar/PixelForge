/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { IconsmithCore } from '../IconsmithCore';
import { eventBus } from '../../../core/EventBus';
import { ICONSMITH_EVENTS } from '../events/iconsmith.events';
import { geminiClient } from '../../../ai/client/GeminiClient';
import { iconsmithVault } from '../vault/IconsmithVault';
// Mock tracer to avoid clutter
import { IconsmithTracer } from '../IconsmithTracer';

// Mock dependencies
vi.mock('../../../ai/client/GeminiClient', () => ({
    geminiClient: {
        generateText: vi.fn(),
    },
}));

vi.mock('../vault/IconsmithVault', () => ({
    iconsmithVault: {
        saveIcon: vi.fn().mockResolvedValue(true),
        getIcon: vi.fn(),
    },
}));

vi.mock('../IconsmithTracer', () => ({
    IconsmithTracer: {
        startTrace: vi.fn().mockReturnValue('mock-trace-id'),
        stage: vi.fn(),
        error: vi.fn(),
        complete: vi.fn(),
    },
}));

describe.skip('IconSmith Integration', () => {
    const mockSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="test" /></svg>';

    beforeEach(() => {
        vi.clearAllMocks();
        IconsmithCore.setup();
    });

    afterEach(() => {
        IconsmithCore.cleanup();
    });

    it('generates an icon end-to-end', async () => {
        // Setup success response
        (geminiClient.generateText as any).mockResolvedValue({
            success: true,
            data: mockSvg, // Text model returns valid SVG
            durationMs: 100,
        });

        const settings = {
            semanticIntent: 'test icon',
            style: 'outline',
            size: '24x24',
        };

        // Spy on event bus
        const emitSpy = vi.spyOn(eventBus, 'emit');

        // Trigger generation
        eventBus.emit({
            type: ICONSMITH_EVENTS.GENERATE_REQUESTED,
            source: 'test',
            payload: { settings, correlationId: 'test-123' },
        });

        // Wait for async operations (quick hack: setTimeout or loop)
        // In real integration tests we might wait for specific event
        await new Promise(resolve => setTimeout(resolve, 50));

        // Assert API called
        expect(geminiClient.generateText).toHaveBeenCalledTimes(1);
        expect(geminiClient.generateText).toHaveBeenCalledWith(expect.objectContaining({
            task: 'text',
            prompt: expect.stringContaining('test icon'),
        }));

        // Assert Vault saved
        expect(iconsmithVault.saveIcon).toHaveBeenCalledWith(expect.objectContaining({
            svgCode: mockSvg, // Critical: Assert SVG code is saved
            resultImage: expect.stringContaining('data:image/svg+xml'), // Assert Data URL conversion
        }));

        // Assert Completion Event
        expect(emitSpy).toHaveBeenCalledWith(expect.objectContaining({
            type: ICONSMITH_EVENTS.GENERATE_COMPLETED,
            payload: expect.objectContaining({
                svgCode: mockSvg,
            }),
        }));
    });

    it('handles generation failure gracefully', async () => {
        (geminiClient.generateText as any).mockResolvedValue({
            success: false,
            error: 'AI overload',
        });

        const emitSpy = vi.spyOn(eventBus, 'emit');

        eventBus.emit({
            type: ICONSMITH_EVENTS.GENERATE_REQUESTED,
            source: 'test',
            payload: { settings: { semanticIntent: 'fail' }, correlationId: 'test-123' },
        });

        await new Promise(resolve => setTimeout(resolve, 50));

        expect(emitSpy).toHaveBeenCalledWith(expect.objectContaining({
            type: ICONSMITH_EVENTS.GENERATE_FAILED,
            payload: expect.objectContaining({
                error: expect.stringContaining('AI overload'), // or 'Icon generation failed'
            }),
        }));

        expect(IconsmithTracer.error).toHaveBeenCalled();
    });
});
