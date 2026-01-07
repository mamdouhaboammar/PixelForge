/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module GenerateController
 * @responsibility Handle business logic for AI Image Generation
 * @owner LegacyRefactorTeam
 * @includes useGenerateStore, Orchestrator, EventBus
 */

import { useState, useCallback, useRef, useEffect, useTransition } from 'react';
import { useGenerateStore } from '../store/generate.store';
import { Orchestrator } from '../../../orchestrator/Orchestrator';
import { eventBus } from '../../../core/EventBus';
import { EVENTS } from '../../../core/EventTypes';
import { useSessionSync } from '../../../hooks/useSessionSync';
import { ToolConfig, GenerationIteration } from '../../../types';
import { saveToDb } from '../../../services/db';

export const useGenerateController = (tool: ToolConfig, onSaveHistory: (orig: string | undefined, gen: string) => void) => {
    // Store
    const store = useGenerateStore();
    const { settings, updateSettings, isGenerating, setGenerating, error, setError, resultImage, setResultImage, variations, addVariation } = store;

    // Ephemeral State (Timeline / Iterations) - could be moved to store in V3
    const [iterations, setIterations] = useState<GenerationIteration[]>([]);
    const [activeIterationId, setActiveIterationId] = useState<string | null>(null);
    const [isOptimizing, setIsOptimizing] = useState(false);

    // Legacy Reference Settings (for "reference" tool mode compatibility)
    // Ideally this should be a separate store or integrated, keeping local for now
    const [refSettings, setRefSettings] = useState<any>({});

    const abortControllerRef = useRef<AbortController | null>(null);

    // Sync
    useSessionSync('generate', {
        generatedImage: resultImage,
        generateSettings: settings
    }, true);

    // --- Optimization Logic ---
    const handleOptimizePrompt = useCallback(() => {
        if (!settings.prompt.trim()) return;
        setIsOptimizing(true);
        const correlationId = crypto.randomUUID();

        const off = eventBus.on(EVENTS.GENERATE_OPTIMIZE_SUCCESS, (e) => {
            if (e.meta?.correlationId === correlationId) {
                // Update store directly
                updateSettings({ optimizedPrompt: e.payload.optimizedPrompt } as any);
                setIsOptimizing(false);
                off();
            }
        });

        setTimeout(() => { setIsOptimizing(false); off(); }, 15000);

        eventBus.emit({
            type: EVENTS.GENERATE_OPTIMIZE_REQUEST,
            source: 'StudioUI',
            payload: { prompt: settings.prompt, mode: (settings as any).creativeMode || 'quick' },
            meta: { correlationId }
        });
    }, [settings.prompt]);


    // --- Process Logic ---
    const handleProcess = useCallback(async () => {
        // Validate
        if (!settings.prompt.trim()) {
            setError('Prompt is required');
            return;
        }

        if (abortControllerRef.current) abortControllerRef.current.abort();
        const abortController = new AbortController();
        abortControllerRef.current = abortController;

        setGenerating(true);
        setError(null);
        setResultImage(null);

        try {
            const result = await Orchestrator.runGeneration(settings, abortController.signal);

            if (abortController.signal.aborted) return;

            setResultImage(result);
            addVariation(result);

            // Add to Timeline
            const newIter: GenerationIteration = {
                id: Date.now().toString(),
                image: result,
                prompt: (settings as any).optimizedPrompt || settings.prompt,
                settings: JSON.parse(JSON.stringify(settings)),
                timestamp: Date.now()
            };
            setIterations(prev => [newIter, ...prev]);
            setActiveIterationId(newIter.id);

            onSaveHistory(undefined, result);
            saveToDb({
                id: Date.now().toString(),
                toolId: 'generate',
                generatedImage: result,
                timestamp: Date.now()
            });

        } catch (err: any) {
            if (err.name !== 'AbortError') {
                setError(err.message || 'Generation failed');
            }
        } finally {
            if (!abortController.signal.aborted) {
                setGenerating(false);
            }
            abortControllerRef.current = null;
        }
    }, [settings, onSaveHistory]);

    const handleCancel = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            setGenerating(false);
        }
    }, []);

    // Timeline actions
    const loadIteration = useCallback((id: string) => {
        const iter = iterations.find(i => i.id === id);
        if (iter) {
            setActiveIterationId(id);
            setResultImage(iter.image);
            // Optional: updateSettings(iter.settings);
        }
    }, [iterations]);

    return {
        // State
        settings, resultImage, isGenerating, error, variations,
        iterations, activeIterationId, isOptimizing,

        // Actions
        updateSettings,
        handleProcess, handleCancel,
        handleOptimizePrompt,
        loadIteration,

        // Reference support stub (if strictly needed)
        refSettings, setRefSettings
    };
};
