/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { setup, assign } from 'xstate';
import type { IconsmithContext, IconsmithEvent, IconError, StatusLine } from './iconsmith.types';

const appendStatus = (lines: StatusLine[], entry: StatusLine) => {
    const next = [...lines, entry];
    return next.slice(-6);
};

export const iconsmithMachine = setup({
    types: {
        context: {} as IconsmithContext,
        events: {} as IconsmithEvent,
    },
    actions: {
        resetContext: assign({
            jobId: () => crypto.randomUUID(),
            requestId: () => undefined,
            prompt: () => '',
            refinementPrompt: () => null,
            progress: () => 0,
            stage: () => 'idle',
            progressStage: () => undefined,
            statusLines: () => [],
            currentIconCode: () => null,
            currentIconUrl: () => null,
            lastIconCode: () => null,
            lastIconUrl: () => null,
            lastPngUrl: () => null,
            historyId: () => null,
            version: () => 1,
            error: () => null,
            controller: () => null,
            timings: () => ({}),
        }),
        initializeJob: assign(({ context, event }) => {
            if (event.type !== 'SUBMIT' && event.type !== 'REFINE') return {};
            const controller = new AbortController();
            const requestId = event.requestId || crypto.randomUUID();
            return {
                jobId: crypto.randomUUID(),
                requestId,
                prompt: event.prompt,
                refinementPrompt: event.type === 'REFINE' ? event.prompt : null,
                settings: event.settings,
                lastIconCode: context.currentIconCode, // keep last stable as fallback
                lastIconUrl: context.currentIconUrl,
                version: event.type === 'REFINE' ? (event.parentVersion || context.version || 1) : context.version || 1,
                controller,
                progress: 0,
                stage: 'validating',
                progressStage: 'validateInput',
                statusLines: appendStatus(context.statusLines, {
                    stage: 'validateInput',
                    message: 'Validating request...',
                    timestamp: Date.now(),
                    requestId,
                }),
                error: null,
                timings: {},
            };
        }),
        updateProgress: assign(({ context, event }) => {
            if (event.type !== 'PROGRESS') return {};
            return {
                progress: event.progress,
                progressStage: event.stage,
                statusLines: appendStatus(context.statusLines, {
                    stage: event.stage,
                    message: event.message,
                    timestamp: Date.now(),
                    detail: event.detail,
                    requestId: event.requestId ?? context.requestId,
                }),
            };
        }),
        handleSuccess: assign(({ context, event }) => {
            if (event.type !== 'SUCCESS') return {};
            return {
                currentIconCode: event.svgCode,
                currentIconUrl: event.imageUrl,
                lastIconCode: event.svgCode,
                lastIconUrl: event.imageUrl,
                historyId: event.historyId,
                version: event.version ?? context.version ?? 1,
                progress: 100,
                stage: 'ready',
                progressStage: 'ready',
                requestId: event.requestId ?? context.requestId,
                timings: event.timings ?? context.timings,
                statusLines: appendStatus(context.statusLines, {
                    stage: 'ready',
                    message: 'Ready',
                    timestamp: Date.now(),
                }),
            };
        }),
        handleError: assign(({ context, event }) => {
            if (event.type !== 'FAIL') return {};
            return {
                error: event.error,
                stage: 'error',
                statusLines: appendStatus(context.statusLines, {
                    stage: event.error.stage || 'error',
                    message: event.error.messageUser,
                    timestamp: Date.now(),
                }),
            };
        }),
        abortJob: ({ context }) => {
            context.controller?.abort();
        },
        keepWorking: assign(({ context }) => ({
            // Transition to ready but keep existing preview while background completes
            stage: 'ready' as const,
            progress: 100,
            statusLines: context.statusLines.concat([{
                stage: 'ready',
                message: 'Working in background...',
                timestamp: Date.now(),
            }]).slice(-6),
        })),
    },
    actors: {
        iconPipeline: {} as any,
    },
}).createMachine({
    id: 'iconsmith',
    initial: 'idle',
    context: {
        jobId: '',
        prompt: '',
        refinementPrompt: null,
        settings: { semanticIntent: '', style: 'minimal', size: '24x24', gridSize: 24, detailLevel: 'balanced', tone: 'neutral' },
        progress: 0,
        stage: 'idle',
        progressStage: undefined,
        statusLines: [],
        currentIconCode: null,
        currentIconUrl: null,
        lastIconCode: null,
        lastIconUrl: null,
        lastPngUrl: null,
        historyId: null,
        version: 1,
        error: null,
        controller: null,
        timings: {},
    },
    states: {
        idle: {
            on: {
                SUBMIT: { target: 'validating' as const, actions: 'initializeJob' },
                REFINE: { target: 'validating' as const, actions: 'initializeJob' },
            },
        },
        validating: {
            entry: assign(({ context }) => ({
                stage: 'validating' as const,
                statusLines: appendStatus(context.statusLines, {
                    stage: 'validating',
                    message: 'Validating input...',
                    timestamp: Date.now(),
                }),
            })),
            on: {
                CANCEL: { target: 'idle' as const, actions: 'abortJob' },
            },
            always: [
                {
                    guard: ({ context }) => !context.prompt || context.prompt.trim().length === 0,
                    target: 'error' as const,
                    actions: assign({
                        error: () =>
                        ({
                            code: 'SVG_VALIDATION_FAILED',
                            messageUser: 'Prompt cannot be empty.',
                            stage: 'validating',
                        } as IconError),
                    }),
                },
                { target: 'queued' as const },
            ],
        },
        queued: {
            entry: assign(({ context }) => ({
                stage: 'queued' as const,
                statusLines: appendStatus(context.statusLines, {
                    stage: 'queued',
                    message: 'Queued...',
                    timestamp: Date.now(),
                }),
            })),
            on: {
                CANCEL: { target: 'idle' as const, actions: 'abortJob' },
            },
            after: {
                50: 'generating' as const,
            },
        },
        generating: {
            entry: assign(() => ({
                stage: 'generating' as const,
            })),
            on: {
                CANCEL: {
                    target: 'idle' as const,
                    actions: 'abortJob',
                },
                KEEP_WORKING: {
                    target: 'ready' as const,
                    actions: 'keepWorking',
                },
                PROGRESS: {
                    actions: 'updateProgress',
                },
                SUCCESS: {
                    target: 'postprocess' as const,
                    actions: 'handleSuccess',
                },
                FAIL: {
                    target: 'error' as const,
                    actions: 'handleError',
                },
            },
            invoke: {
                src: 'iconPipeline',
                input: ({ context }: { context: IconsmithContext }) => ({
                    prompt: context.prompt,
                    settings: context.settings,
                    signal: context.controller?.signal,
                    requestId: context.requestId,
                    refinementContext: context.refinementPrompt
                        ? {
                            svg: context.lastIconCode || undefined,
                            parentId: context.historyId || undefined,
                            parentVersion: context.version,
                        }
                        : undefined,
                }),
            },
        },
        postprocess: {
            entry: assign(({ context }) => ({
                statusLines: appendStatus(context.statusLines, {
                    stage: 'postprocess',
                    message: 'Finalizing output...',
                    timestamp: Date.now(),
                }),
            })),
            always: {
                target: 'ready' as const,
            },
        },
        ready: {
            on: {
                SUBMIT: { target: 'validating' as const, actions: 'initializeJob' },
                REFINE: { target: 'validating' as const, actions: 'initializeJob' },
                RESET: { target: 'idle' as const, actions: 'resetContext' },
            },
        },
        error: {
            on: {
                SUBMIT: { target: 'validating' as const, actions: 'initializeJob' },
                REFINE: { target: 'validating' as const, actions: 'initializeJob' },
                RESET: { target: 'idle' as const, actions: 'resetContext' },
            },
        },
    },
});
