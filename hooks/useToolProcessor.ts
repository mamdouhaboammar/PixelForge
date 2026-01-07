/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { useState, useEffect, useCallback, useMemo, useTransition, useRef } from 'react';
import { ToolConfig } from '../types';
import { saveToDb, getQueue, getLastSession } from '../services/db';
import { queueProcessor } from '../services/queueProcessor';
import { Orchestrator } from '../orchestrator/Orchestrator';
import { useSearchParams } from 'react-router-dom';
import { db } from '../services/db';
import { useSessionSync } from './useSessionSync';
import { processImageWithGemini, generateWithGemini } from '../utils/ai';

// Import Modular Hooks
import { useUpscaleModule } from './modules/useUpscaleModule';
import { useEnhanceModule } from './modules/useEnhanceModule';
import { useGenerateModule } from './modules/useGenerateModule';

interface UseToolProcessorProps {
  tool: ToolConfig;
  onSaveHistory: (original: string | undefined, generated: string) => void;
}

export const useToolProcessor = ({ tool, onSaveHistory }: UseToolProcessorProps) => {
  // --- URL Params for Restore ---
  const [searchParams] = useSearchParams();
  const restoreId = searchParams.get('restore');

  // --- Performance: Concurrency Control ---
  const [isPending, startTransition] = useTransition();

  // --- Request Cancellation Ref ---
  const abortControllerRef = useRef<AbortController | null>(null);

  // --- Shared State (Common base) ---
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [variations, setVariations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // --- Modules Composition ---
  const upscaler = useUpscaleModule(originalImage);
  const enhancer = useEnhanceModule();
  const generator = useGenerateModule();

  // --- Initialization & Lifecycle ---
  useEffect(() => {
    Orchestrator.setup();

    // Restore Session Logic
    if (restoreId) {
      db.sessions.get(restoreId).then(session => {
        if (session && session.toolId === tool.id && session.state) {
          const s = session.state;
          startTransition(() => {
            if (s.originalImage) setOriginalImage(s.originalImage);
            if (s.generatedImage) setGeneratedImage(s.generatedImage);

            // Module Specific Restoration
            if (tool.id === 'upscale' && s.upscaleSettings) upscaler.setSettings(s.upscaleSettings);
            if (tool.id === 'enhance' && s.enhancerSettings) enhancer.setSettings(s.enhancerSettings);
            if (tool.id === 'generate' && s.generateSettings) generator.setGenSettings(s.generateSettings);
            if (tool.id === 'reference' && s.referenceSettings) generator.setRefSettings(s.referenceSettings);
          });
        }
      });
    }

    // Upscaler specific init
    let unsubscribeQueue: (() => void) | null = null;
    if (tool.id === 'upscale') {
      getQueue().then(initialQueue => {
        queueProcessor.setQueue(initialQueue);
        upscaler.setQueue(initialQueue);
      });
      unsubscribeQueue = queueProcessor.subscribe(() => upscaler.setQueue(queueProcessor.getQueue()));
    }

    // UNIFIED CLEANUP: Always abort pending requests + optional queue unsubscribe
    // This fixes the issue where early return in upscaler block prevented abort cleanup
    return () => {
      // Always abort any pending requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        console.log('[useToolProcessor] Aborted pending requests on cleanup');
      }
      // Unsubscribe from queue if applicable
      if (unsubscribeQueue) {
        unsubscribeQueue();
      }
    };
  }, [tool.id, restoreId]);

  // --- Session Sync ---
  // Construct the holistic state object
  const currentFullState = useMemo(() => ({
    originalImage,
    generatedImage,
    upscaleSettings: tool.id === 'upscale' ? upscaler.settings : undefined,
    enhancerSettings: tool.id === 'enhance' ? enhancer.settings : undefined,
    generateSettings: tool.id === 'generate' ? generator.genSettings : undefined,
    referenceSettings: tool.id === 'reference' ? generator.refSettings : undefined,
  }), [originalImage, generatedImage, upscaler.settings, enhancer.settings, generator.genSettings, generator.refSettings, tool.id]);

  // Use the sync hook
  useSessionSync(tool.id, currentFullState, !restoreId); // Don't sync immediately on restore to avoid overwriting

  // --- Unified Handlers ---

  // 1. Upload Handler with Concurrency
  const handleUpload = useCallback((base64: string, file?: File) => {
    if (tool.id === 'upscale' && upscaler.batchMode === 'batch') {
      upscaler.addToQueue(base64, file);
      return;
    }

    startTransition(() => {
      setOriginalImage(base64);
      setGeneratedImage(null);
      setVariations([]);
      setError(null);

      upscaler.setBenchmark(null);
      upscaler.setAnalysis(null);
      enhancer.setAnalysis(null);
      generator.setDetectedStyle(null);
    });

    // Smart Analysis Trigger (Non-blocking)
    if (tool.id === 'upscale') upscaler.runAnalysis(base64);
    if (tool.id === 'enhance') enhancer.runAnalysis(base64);

  }, [tool.id, upscaler.batchMode, upscaler.addToQueue, upscaler.runAnalysis, enhancer.runAnalysis]);


  // 2. Main Process Handler
  const handleProcess = useCallback(async () => {
    // 1. Cancel previous pending request if exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    // 2. Create new controller
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setLoading(true);
    setLoadingStatus('Processing with Smart Event Bus...');
    setError(null);
    upscaler.setBenchmark(null);
    const start = Date.now();

    try {
      let result = "";

      if (abortController.signal.aborted) throw new Error("Cancelled");

      if (tool.id === 'upscale' && originalImage) {
        // Use Orchestrator for upscaling (works with Gemini 3)
        setLoadingStatus('Upscaling image...');
        result = await Orchestrator.runUpscale(originalImage, upscaler.settings, abortController.signal);
      } else if (tool.id === 'enhance' && originalImage) {
        // Use Orchestrator for enhancement
        setLoadingStatus('Enhancing image...');
        result = await Orchestrator.runEnhance(originalImage, enhancer.settings, abortController.signal);
      } else if (tool.id === 'generate') {
        // Use Orchestrator for generation
        if (!generator.genSettings.prompt) throw new Error("Prompt is required");
        setLoadingStatus('Generating image...');
        result = await Orchestrator.runGeneration(generator.genSettings, abortController.signal);
      } else if (tool.id === 'reference' && originalImage) {
        // Use Orchestrator for reference-based editing
        setLoadingStatus('Processing reference...');
        result = await Orchestrator.runReference(originalImage, generator.refSettings, abortController.signal);
      } else {
        throw new Error("Invalid tool context or missing input.");
      }

      if (abortController.signal.aborted) return; // Ignore result if aborted

      const duration = Date.now() - start;

      // Handle Success
      if (typeof result === 'string') {
        setGeneratedImage(result);

        if (tool.id === 'upscale') {
          upscaler.setBenchmark({
            processingTimeMs: duration,
            finalResolution: upscaler.settings.scale === '2x' ? '2K' : '4K',
            improvementScore: upscaler.analysis?.qualityScore ? Math.min(100, upscaler.analysis.qualityScore + 30) : undefined
          });
        }
        if (tool.id === 'reference' || tool.id === 'generate') {
          setVariations(prev => [result, ...prev]);
        }

        onSaveHistory(originalImage || undefined, result);
        saveToDb({
          id: Date.now().toString(),
          toolId: tool.id,
          originalImage: originalImage || undefined,
          generatedImage: result,
          timestamp: Date.now()
        });
      }

    } catch (err: any) {
      if (err.message === 'Cancelled' || err.name === 'AbortError') {
        console.log('Request cancelled by user');
        return;
      }
      console.error(err);
      setError(err.message || "Processing failed");
    } finally {
      if (!abortController.signal.aborted) {
        setLoading(false);
        setLoadingStatus('');
      }
      abortControllerRef.current = null;
    }
  }, [tool.id, originalImage, upscaler.settings, enhancer.settings, generator.genSettings, generator.refSettings, onSaveHistory]);


  // --- Facade Return ---
  return useMemo(() => ({
    // Common
    originalImage, setOriginalImage,
    generatedImage, setGeneratedImage,
    variations, setVariations,
    loading, loadingStatus, error,
    isPending,

    // Upscaler Module
    upscaleSettings: upscaler.settings,
    setUpscaleSettings: upscaler.setSettings,
    analysis: upscaler.analysis,
    handleAnalyzeQuality: () => originalImage && upscaler.runAnalysis(originalImage),
    benchmark: upscaler.benchmark,
    batchMode: upscaler.batchMode,
    setBatchMode: upscaler.setBatchMode,
    queue: upscaler.queue,
    isProcessingQueue: upscaler.isProcessingQueue,
    processBatchQueue: () => upscaler.processQueue(tool.promptTemplate),
    handleClearQueue: upscaler.handleClearQueue,
    handleRemoveJob: upscaler.handleRemoveJob,

    // Enhancer Module
    enhancerSettings: enhancer.settings,
    setEnhancerSettings: enhancer.setSettings,
    enhancerAnalysis: enhancer.analysis,
    handleAnalyzeEnhancement: () => originalImage && enhancer.runAnalysis(originalImage),

    // Generator Module
    generateSettings: generator.genSettings,
    setGenerateSettings: generator.setGenSettings,
    referenceSettings: generator.refSettings,
    setReferenceSettings: generator.setRefSettings,
    detectedStyle: generator.detectedStyle,
    isStyleAnalyzing: generator.isStyleAnalyzing,
    handleAnalyzeStyle: () => originalImage && generator.analyzeStyle(originalImage),
    // Pass specific generation hooks needed for UI
    addIteration: generator.addIteration,
    iterations: generator.iterations,
    activeIterationId: generator.activeIterationId,
    loadIteration: generator.loadIteration,
    handleOptimizePrompt: generator.handleOptimizePrompt,
    isOptimizing: generator.isOptimizing,

    // Shared Actions
    handleUpload,
    handleProcess,
    handleCancel: () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        setLoading(false);
        setLoadingStatus('Cancelled');
      }
    },
    loadFromHistory: (orig: string, gen: string) => {
      startTransition(() => {
        setOriginalImage(orig);
        setGeneratedImage(gen);
        if (tool.id === 'reference' || tool.id === 'generate') setVariations([gen]);
      });
    },

    isAnalyzing: tool.id === 'upscale' ? false : (tool.id === 'enhance' ? false : generator.isStyleAnalyzing)
  }), [
    originalImage, generatedImage, variations, loading, loadingStatus, error, isPending,
    upscaler, enhancer, generator,
    handleUpload, handleProcess, tool.id, tool.promptTemplate
  ]);
};