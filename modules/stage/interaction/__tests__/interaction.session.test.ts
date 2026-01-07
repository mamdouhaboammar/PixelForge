/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { startSession, getSession, updateSessionTransform, commitSession, cancelSession, hasActiveSession } from '../interaction.session';
import { Transform2D } from '../interaction.types';

describe('Interaction Session', () => {
    const initialTransform: Transform2D = {
        position: { x: 0, y: 0 },
        rotation: 0,
        scale: 1
    };

    beforeEach(() => {
        if (hasActiveSession()) {
            cancelSession();
        }
    });

    it('should start a session correctly', () => {
        const session = startSession({
            objectId: 'obj-1',
            type: 'drag',
            initialTransform,
            initialPointer: { x: 100, y: 100 }
        });

        expect(session).toBeDefined();
        expect(session.objectId).toBe('obj-1');
        expect(session.isActive).toBe(true);
        expect(hasActiveSession()).toBe(true);
    });

    it('should update session transform', () => {
        startSession({
            objectId: 'obj-1',
            type: 'drag',
            initialTransform,
            initialPointer: { x: 0, y: 0 }
        });

        const newTransform: Transform2D = { ...initialTransform, position: { x: 50, y: 50 } };
        updateSessionTransform(newTransform);

        const session = getSession();
        expect(session?.currentTransform).toEqual(newTransform);
    });

    it('should commit session and return payload', () => {
        startSession({
            objectId: 'obj-1',
            type: 'drag',
            initialTransform,
            initialPointer: { x: 0, y: 0 }
        });

        const newTransform: Transform2D = { ...initialTransform, position: { x: 100, y: 100 } };
        updateSessionTransform(newTransform);

        const payload = commitSession();

        expect(payload).toBeDefined();
        expect(payload?.objectId).toBe('obj-1');
        expect(payload?.finalTransform).toEqual(newTransform);
        expect(hasActiveSession()).toBe(false);
    });

    it('should cancel session without payload', () => {
        startSession({
            objectId: 'obj-1',
            type: 'drag',
            initialTransform,
            initialPointer: { x: 0, y: 0 }
        });

        cancelSession();

        expect(hasActiveSession()).toBe(false);
        expect(getSession()).toBeNull();
    });
});
