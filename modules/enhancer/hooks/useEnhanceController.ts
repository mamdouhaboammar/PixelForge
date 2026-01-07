/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module EnhanceController
 * @responsibility Handle business logic for image enhancement
 * @owner LegacyRefactorTeam
 * @includes useEnhanceStore, Orchestrator
 */

import { useState, useCallback, useRef, useTransition } from 'react';
import { useEnhanceStore } from '../store/enhance.store';
import { Orchestrator } from '../../../orchestrator/Orchestrator';
import { useSessionSync } from '../../../hooks/useSessionSync';
import { ToolConfig } from '../../../types';
import { saveToDb } from '../../../services/db';

export const useEnhanceController = (tool: ToolConfig, onSaveHistory: (orig: string | undefined, gen: string) => void) => {
    // Store
    const store = useEnhanceStore();
    const { settings, updateSettings, analysis, setAnalysis } = store as any; // Cast as any if store types are not fully updated with analysis yet

    // Ephemeral State
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const abortControllerRef = useRef<AbortController | null>(null);

    // Sync
    useSessionSync('enhance', {
        originalImage,
        generatedImage: resultImage,
        enhancerSettings: settings
    }, true);

    const handleUpload = useCallback((base64: string) => {
        startTransition(() => {
            setOriginalImage(base64);
            setResultImage(null);
            setError(null);
            if (setAnalysis) setAnalysis(null);
        });

        // Trigger Analysis
        if (store.runAnalysis) store.runAnalysis(base64);
    }, [store]);

    const handleProcess = useCallback(async () => {
        if (!originalImage) return;

        if (abortControllerRef.current) abortControllerRef.current.abort();
        const abortController = new AbortController();
        abortControllerRef.current = abortController;

        setLoading(true);
        setError(null);

        try {
            const result = await Orchestrator.runEnhance(originalImage, settings, abortController.signal);

            if (abortController.signal.aborted) return;

            setResultImage(result);

            onSaveHistory(originalImage, result);
            saveToDb({
                id: Date.now().toString(),
                toolId: 'enhance',
                originalImage: originalImage,
                generatedImage: result,
                timestamp: Date.now()
            });

        } catch (err: any) {
            if (err.name !== 'AbortError') {
                setError(err.message || 'Enhancement failed');
            }
        } finally {
            if (!abortController.signal.aborted) {
                setLoading(false);
            }
            abortControllerRef.current = null;
        }
    }, [originalImage, settings, onSaveHistory]);

    const handleCancel = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            setLoading(false);
        }
    }, []);

    return {
        originalImage, setOriginalImage,
        resultImage, setResultImage,
        loading, error,
        settings, updateSettings,
        analysis,
        handleUpload, handleProcess, handleCancel,
        handleAnalyze: () => originalImage && store.runAnalysis && store.runAnalysis(originalImage),
        loadFromHistory: (orig: string, gen: string) => {
            setOriginalImage(orig);
            setResultImage(gen);
        }
    };
};
