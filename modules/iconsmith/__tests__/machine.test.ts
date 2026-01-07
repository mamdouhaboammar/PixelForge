/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { describe, expect, it } from 'vitest';
import { createActor, fromCallback } from 'xstate';
import { iconsmithMachine } from '../state/iconsmith.machine';
import { IconError } from '../state/iconsmith.types';

const settings = { semanticIntent: 'shield', style: 'minimal', size: '24x24' } as any;

describe('iconsmith machine', () => {
  it('goes to ready on successful submit', async () => {
    const machine = iconsmithMachine.provide({
      actors: {
        iconPipeline: fromCallback(({ sendBack }) => {
          setTimeout(() => {
            sendBack({
              type: 'SUCCESS',
              svgCode: '<svg viewBox="0 0 24 24"></svg>',
              imageUrl: 'data:image/svg+xml;base64,PHN2Zw==',
              historyId: 'h1',
              version: 1,
            });
          }, 10);
        }),
      },
    });
    const actor = createActor(machine);
    actor.start();
    actor.send({ type: 'SUBMIT', prompt: 'shield', settings });
    await new Promise((r) => setTimeout(r, 80));
    expect(actor.getSnapshot().matches('ready')).toBe(true);
  });

  it('transitions to error on pipeline failure', async () => {
    const machine = iconsmithMachine.provide({
      actors: {
        iconPipeline: fromCallback(({ sendBack }) => {
          const err: IconError = { code: 'SVG_EXTRACTION_FAILED', messageUser: 'fail' };
          sendBack({ type: 'FAIL', error: err });
        }),
      },
    });
    const actor = createActor(machine);
    actor.start();
    actor.send({ type: 'SUBMIT', prompt: 'shield', settings });
    await new Promise((r) => setTimeout(r, 80));
    expect(actor.getSnapshot().matches('error')).toBe(true);
  });

  it('handles cancel back to idle', async () => {
    const machine = iconsmithMachine.provide({
      actors: {
        iconPipeline: fromCallback(() => {
          return () => undefined;
        }),
      },
    });
    const actor = createActor(machine);
    actor.start();
    actor.send({ type: 'SUBMIT', prompt: 'shield', settings });
    actor.send({ type: 'CANCEL' });
    expect(actor.getSnapshot().matches('idle')).toBe(true);
  });
});
