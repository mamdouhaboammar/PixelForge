/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module IconsmithController
 * @responsibility Iconsmith Logic & State Machine Controller
 * @owner AI Team
 * @includes State Machine, Event Listeners, Action Handlers
 */

import { useState, useEffect, useCallback } from 'react';
import { useMachine } from '@xstate/react';
import { fromCallback } from 'xstate';
import { iconsmithMachine } from '../state/iconsmith.machine';
import { runIconPipeline } from '../runtime/icon.pipeline';
import { useIconsmithStore } from '../store/iconsmith.store';
import { eventBus } from '../../../core/EventBus';
import { ICONSMITH_EVENTS } from '../events/iconsmith.events';
import { iconsmithVault } from '../vault/IconsmithVault';
import { enhancePrompt } from '../api';

export function useIconsmithController() {
    // Global Store
    const settings = useIconsmithStore((s) => s.settings);
    const setSettings = useIconsmithStore((s) => s.setSettings);
    const setGeneratingFlag = useIconsmithStore((s) => s.setGenerating);
    const setRefiningFlag = useIconsmithStore((s) => s.setRefining);

    // Local UI State
    const [isEnhancing, setIsEnhancing] = useState(false);
    const [optimisticUrl, setOptimisticUrl] = useState<string | null>(null);
    const [qualityStatus, setQualityStatus] = useState<'idle' | 'running' | 'completed'>('idle');
    const [suggestionsReady, setSuggestionsReady] = useState(false);

    // State Machine
    const [snapshot, sendEvent] = useMachine(iconsmithMachine.provide({
        actors: {
            iconPipeline: fromCallback(({ input, sendBack }: any) => {
                const { prompt, settings, signal, refinementContext, requestId } = input;
                runIconPipeline(
                    {
                        prompt,
                        settings,
                        signal,
                        refinementContext,
                        requestId,
                        onOptimisticPreview: (url) => {
                            eventBus.emit({
                                type: 'ICONSMITH_OPTIMISTIC_PREVIEW',
                                source: 'IconsmithController',
                                payload: { url },
                                meta: { correlationId: requestId }
                            });

                            sendBack({ type: 'OPTIMISTIC_PREVIEW', url });

                            eventBus.emit({
                                type: ICONSMITH_EVENTS.GENERATE_PROGRESS,
                                source: 'IconsmithController',
                                payload: { stage: 'preview_ready', message: 'Quality checks running...', progress: 100 },
                                meta: { correlationId: requestId }
                            });
                        }
                    },
                    (stage, message, progress, detail, requestId) => {
                        sendBack({ type: 'PROGRESS', stage, message, progress, detail, requestId });
                        eventBus.emit({
                            type: ICONSMITH_EVENTS.GENERATE_PROGRESS,
                            source: 'IconsmithController',
                            payload: { stage, message, progress, detail },
                            meta: { correlationId: requestId },
                        });
                    }
                )
                    .then((output) => {
                        sendBack({ type: 'SUCCESS', ...output });
                        eventBus.emit({
                            type: refinementContext ? ICONSMITH_EVENTS.REFINE_COMPLETED : ICONSMITH_EVENTS.GENERATE_COMPLETED,
                            source: 'IconsmithController',
                            payload: { id: output.historyId, stage: 'ready' },
                            meta: { correlationId: output.requestId || requestId },
                        });
                    })
                    .catch((error: any) => {
                        if (error?.name === 'AbortError') return;
                        const iconError = error?.toIconError
                            ? error.toIconError()
                            : {
                                code: 'UNKNOWN',
                                messageUser: error?.message || 'Generation failed. See details in console.',
                                messageDev: error?.stack || error?.message,
                                stage: 'generating',
                            };
                        sendBack({ type: 'FAIL', error: iconError });
                        eventBus.emit({
                            type: refinementContext ? ICONSMITH_EVENTS.REFINE_FAILED : ICONSMITH_EVENTS.GENERATE_FAILED,
                            source: 'IconsmithController',
                            payload: { error: iconError.messageUser || iconError.messageDev },
                            meta: { correlationId: requestId },
                        });
                    });
            }),
        },
    }));

    // Derived State
    const { historyId, error: _error, version } = snapshot.context;
    const isGenerating = snapshot.matches('generating' as const) || snapshot.matches('queued' as const) || snapshot.matches('validating' as const);
    const isRefining = !!snapshot.context.refinementPrompt;

    // Effects
    useEffect(() => {
        if (snapshot.matches('ready' as const) || snapshot.matches('idle' as const)) {
            setOptimisticUrl(null);
        }
    }, [snapshot.value]);

    useEffect(() => {
        const offOptimistic = eventBus.on('ICONSMITH_OPTIMISTIC_PREVIEW', (e) => {
            if (e.payload?.url) setOptimisticUrl(e.payload.url);
        });

        const offProgress = eventBus.on(ICONSMITH_EVENTS.GENERATE_PROGRESS, (e) => {
            if (e.payload.stage === 'criticChecks') {
                if (e.payload.progress === 100) {
                    setQualityStatus('completed');
                    setSuggestionsReady(true);
                } else {
                    setQualityStatus('running');
                }
            }
        });

        const offRequest = eventBus.on(ICONSMITH_EVENTS.GENERATE_REQUESTED, () => {
            setQualityStatus('idle');
            setSuggestionsReady(false);
            setOptimisticUrl(null);
        });

        const offRefineRequest = eventBus.on(ICONSMITH_EVENTS.REFINE_REQUESTED, () => {
            setQualityStatus('idle');
            setSuggestionsReady(false);
            setOptimisticUrl(null);
        });

        return () => {
            offOptimistic();
            offProgress();
            offRequest();
            offRefineRequest();
        };
    }, []);

    useEffect(() => {
        setGeneratingFlag(isGenerating);
        setRefiningFlag(isRefining);
    }, [isGenerating, isRefining, setGeneratingFlag, setRefiningFlag]);

    useEffect(() => {
        if (snapshot.matches('ready' as const) && historyId) {
            useIconsmithStore.getState().addToHistory(historyId);
            iconsmithVault.listHistory(50).then((history) => {
                useIconsmithStore.getState().setHistoryIds(history.map((h) => h.id));
            });
        }
    }, [snapshot.value, historyId]);

    useEffect(() => {
        iconsmithVault.listHistory(50)
            .then((history) => useIconsmithStore.getState().setHistoryIds(history.map((h) => h.id)))
            .catch(() => undefined);
    }, []);

    useEffect(() => {
        const off = eventBus.on(ICONSMITH_EVENTS.HISTORY_RESTORED, async (evt) => {
            const iconId = evt.payload.iconId;
            const icon = await iconsmithVault.getIcon(iconId);
            if (!icon) return;
            sendEvent({
                type: 'SUCCESS',
                svgCode: icon.resultImage ?? '',
                imageUrl: icon.resultImage,
                historyId: icon.id,
                version: icon.version,
                requestId: evt.meta?.correlationId,
            });
        });
        return () => { off(); };
    }, [sendEvent]);

    // Handlers
    const handleGenerate = useCallback(() => {
        if (!settings.semanticIntent.trim()) return;
        const correlationId = crypto.randomUUID();
        eventBus.emit({
            type: ICONSMITH_EVENTS.GENERATE_REQUESTED,
            source: 'IconsmithController',
            payload: { prompt: settings.semanticIntent, settings },
            meta: { correlationId },
        });
        sendEvent({ type: 'SUBMIT', prompt: settings.semanticIntent, settings, requestId: correlationId });
    }, [settings, sendEvent]);

    const handleEnhancePrompt = useCallback(async () => {
        if (!settings.semanticIntent.trim()) return;
        setIsEnhancing(true);
        try {
            const enhanced = await enhancePrompt(settings.semanticIntent, settings.styleReference);
            setSettings({ semanticIntent: enhanced });
        } catch (error) {
            console.error("Failed to enhance prompt", error);
        } finally {
            setIsEnhancing(false);
        }
    }, [settings, setSettings]);

    const handleRefine = useCallback((feedback: string) => {
        if (!snapshot.context.currentIconCode || !historyId) return;
        const correlationId = crypto.randomUUID();
        eventBus.emit({
            type: ICONSMITH_EVENTS.REFINE_REQUESTED,
            source: 'IconsmithController',
            payload: { feedback, settings, parentId: historyId },
            meta: { correlationId },
        });
        sendEvent({
            type: 'REFINE',
            prompt: feedback,
            settings,
            parentId: historyId,
            lastSvg: snapshot.context.currentIconCode,
            parentVersion: version,
            requestId: correlationId,
        });
    }, [snapshot.context.currentIconCode, historyId, version, settings, sendEvent]);

    const handleRetry = useCallback(() => {
        const { refinementPrompt, lastIconCode, historyId, prompt, settings: ctxSettings } = snapshot.context;
        const correlationId = crypto.randomUUID();

        if (refinementPrompt && lastIconCode && historyId) {
            eventBus.emit({
                type: ICONSMITH_EVENTS.REFINE_REQUESTED,
                source: 'IconsmithController',
                payload: { feedback: refinementPrompt, settings: ctxSettings, parentId: historyId },
                meta: { correlationId },
            });
            sendEvent({
                type: 'REFINE',
                prompt: refinementPrompt,
                settings: ctxSettings,
                parentId: historyId,
                lastSvg: lastIconCode,
                requestId: correlationId,
            });
            return;
        }

        eventBus.emit({
            type: ICONSMITH_EVENTS.GENERATE_REQUESTED,
            source: 'IconsmithController',
            payload: { prompt, settings: ctxSettings },
            meta: { correlationId },
        });
        sendEvent({ type: 'SUBMIT', prompt, settings: ctxSettings, requestId: correlationId });
    }, [snapshot.context, sendEvent]);

    const handleCancel = useCallback(() => {
        sendEvent({ type: 'CANCEL' });
    }, [sendEvent]);

    return {
        // State
        snapshot,
        settings,
        isEnhancing,
        optimisticUrl,
        qualityStatus,
        suggestionsReady,
        isGenerating,
        isRefining,

        // Actions
        setSettings,
        sendEvent,
        handlers: {
            handleGenerate,
            handleEnhancePrompt,
            handleRefine,
            handleRetry,
            handleCancel,
            sendEvent,
        }
    };
}
