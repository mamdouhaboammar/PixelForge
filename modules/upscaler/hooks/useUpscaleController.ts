/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module UpscaleController
 * @responsibility Handle business logic for image upscaling (state, actions, orchestration)
 * @owner LegacyRefactorTeam
 * @includes useUpscaleStore, Orchestrator
 */

import { useState, useCallback, useRef, useEffect, useTransition } from 'react';
import { useUpscaleStore } from '../store/upscale.store';
import { Orchestrator } from '../../../orchestrator/Orchestrator';
import { queueProcessor } from '../../../services/queueProcessor';
import { useSessionSync } from '../../../hooks/useSessionSync';
import { ToolConfig } from '../../../types';
import { getQueue, saveToDb } from '../../../services/db';

export const useUpscaleController = (tool: ToolConfig, onSaveHistory: (orig: string | undefined, gen: string) => void) => {
    // Store
    const store = useUpscaleStore();
    const { settings, setSettings, analysis, setAnalysis, benchmark, setBenchmark, queue, setQueue, batchMode, setBatchMode } = store;

    // React State for ephemeral UI feedback
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const abortControllerRef = useRef<AbortController | null>(null);

    // Sync Session
    useSessionSync('upscale', {
        originalImage,
        generatedImage,
        upscaleSettings: settings
    }, true);

    // Init Queue
    useEffect(() => {
        getQueue().then(q => {
            queueProcessor.setQueue(q);
            setQueue(q);
        });
        return queueProcessor.subscribe(() => setQueue(queueProcessor.getQueue()));
    }, [setQueue]);

    // Handlers
    const handleUpload = useCallback((base64: string, file?: File) => {
        if (batchMode === 'batch') {
            store.addToQueue(base64, file);
            return;
        }

        startTransition(() => {
            setOriginalImage(base64);
            setGeneratedImage(null);
            setError(null);
            setBenchmark(null);
            setAnalysis(null);
        });

        // Smart Analysis Trigger
        store.runAnalysis(base64);
    }, [batchMode, store, setBenchmark, setAnalysis]);

    const handleProcess = useCallback(async () => {
        if (!originalImage) return;

        // Abort previous
        if (abortControllerRef.current) abortControllerRef.current.abort();
        const abortController = new AbortController();
        abortControllerRef.current = abortController;

        setLoading(true);
        setError(null);
        setBenchmark(null);
        const start = Date.now();

        try {
            const result = await Orchestrator.runUpscale(originalImage, settings, abortController.signal);

            if (abortController.signal.aborted) return;

            const duration = Date.now() - start;
            setGeneratedImage(result);
            setBenchmark({
                processingTimeMs: duration,
                finalResolution: settings.scale === '2x' ? '2K' : '4K',
                improvementScore: analysis?.qualityScore ? Math.min(100, analysis.qualityScore + 30) : undefined
            });

            onSaveHistory(originalImage, result);
            saveToDb({
                id: Date.now().toString(),
                toolId: 'upscale',
                originalImage: originalImage,
                generatedImage: result,
                timestamp: Date.now()
            });

        } catch (err: any) {
            if (err.name !== 'AbortError') {
                setError(err.message || 'Upscaling failed');
            }
        } finally {
            if (!abortController.signal.aborted) {
                setLoading(false);
            }
            abortControllerRef.current = null;
        }
    }, [originalImage, settings, analysis, onSaveHistory]);

    const handleCancel = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            setLoading(false);
        }
    }, []);

    const processBatchQueue = useCallback(() => {
        store.processQueue(tool.promptTemplate);
    }, [store, tool.promptTemplate]);

    return {
        // State
        originalImage, setOriginalImage,
        generatedImage, setGeneratedImage,
        loading, error, settings, analysis, benchmark,
        batchMode, queue, isProcessingQueue: store.isProcessingQueue,

        // Actions
        setSettings, setBatchMode,
        handleUpload, handleProcess, handleCancel,
        handleAnalyzeQuality: () => originalImage && store.runAnalysis(originalImage),
        processBatchQueue,
        handleClearQueue: store.handleClearQueue,
        handleRemoveJob: store.handleRemoveJob,
        loadFromHistory: (orig: string, gen: string) => {
            setOriginalImage(orig);
            setGeneratedImage(gen);
        }
    };
};
