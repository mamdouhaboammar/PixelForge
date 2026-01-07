/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { commitInteraction, hasSignificantChange } from '../interaction.commit';
import { InteractionCommitPayload } from '../interaction.types';

// Hoist mocks to ensure they are available to the factory
const mocks = vi.hoisted(() => ({
    setTransform: vi.fn(),
    publish: vi.fn(),
    logInfo: vi.fn()
}));

vi.mock('../../canvas/CanvasStore', () => ({
    useCanvasStore: {
        getState: () => ({
            setTransform: mocks.setTransform
        })
    }
}));

vi.mock('../../core/StageEvents', () => ({
    stageEventBus: {
        publish: mocks.publish
    },
    StageEventType: {
        DESIGN_TRANSFORMED: 'DESIGN:TRANSFORMED'
    }
}));

vi.mock('../../../utils/logger', () => ({
    logger: {
        stage: { info: mocks.logInfo }
    }
}));

describe('Interaction Commit', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    const basePayload: InteractionCommitPayload = {
        objectId: 'obj-1',
        interactionType: 'drag',
        initialTransform: { position: { x: 0, y: 0 }, scale: 1, rotation: 0 },
        finalTransform: { position: { x: 10, y: 10 }, scale: 1, rotation: 0 },
        duration: 100,
        snapUsed: false
    };

    it('should update store and emit event on commit', () => {
        commitInteraction(basePayload);

        expect(mocks.setTransform).toHaveBeenCalledWith('obj-1', expect.objectContaining({
            position: { x: 10, y: 10 }
        }));

        expect(mocks.publish).toHaveBeenCalledWith(
            'DESIGN:TRANSFORMED',
            expect.objectContaining({ sceneId: 'obj-1' }),
            expect.any(Object)
        );
    });

    it('should detect significant changes', () => {
        // No change
        expect(hasSignificantChange({
            ...basePayload,
            finalTransform: { ...basePayload.initialTransform }
        })).toBe(false);

        // Position change
        expect(hasSignificantChange({
            ...basePayload,
            finalTransform: { ...basePayload.initialTransform, position: { x: 0, y: 2 } }
        })).toBe(true);

        // Scale change
        expect(hasSignificantChange({
            ...basePayload,
            finalTransform: { ...basePayload.initialTransform, scale: 1.1 }
        })).toBe(true);
    });
});
