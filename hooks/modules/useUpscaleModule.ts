/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { useState, useCallback } from 'react';
import { UpscaleSettings, ImageAnalysis, BenchmarkResult, UpscaleJob } from '../../types';
import { Orchestrator } from '../../orchestrator/Orchestrator';
import { queueProcessor } from '../../services/queueProcessor';
import { addJobToQueue, clearQueue } from '../../services/db';

export const useUpscaleModule = (originalImage: string | null) => {
  const [settings, setSettings] = useState<UpscaleSettings>({
    mode: 'auto', preset: 'universal', scale: '4x',
    enhancements: { texture: 50, lighting: 20, sharpness: 50, denoise: 20 },
    artifactGuard: true, preserveMetadata: true
  });

  const [analysis, setAnalysis] = useState<ImageAnalysis | null>(null);
  const [benchmark, setBenchmark] = useState<BenchmarkResult | null>(null);
  const [batchMode, setBatchMode] = useState<'single' | 'batch'>('single');
  const [queue, setQueue] = useState<UpscaleJob[]>([]);
  const [isProcessingQueue, setIsProcessingQueue] = useState(false);

  // Analysis Logic
  const runAnalysis = useCallback(async (img: string) => {
    try {
      const result = await Orchestrator.analyzeQuality(img);
      setAnalysis(result);
    } catch (e) { console.error("Upscale Analysis Failed", e); }
  }, []);

  // Queue Logic
  const addToQueue = useCallback((base64: string, file?: File) => {
    const now = Date.now();
    const newJob: UpscaleJob = {
      id: now.toString() + Math.random().toString(),
      fileName: file?.name || `Image ${queue.length + 1}`,
      originalImage: base64,
      status: 'pending',
      settings: settings,
      timestamp: now,
      priority: 'normal',
      createdAt: now
    };
    queueProcessor.setQueue([...queue, newJob]);
    addJobToQueue(newJob);
  }, [queue, settings]);

  const processQueue = useCallback(async (promptTemplate: string) => {
    setIsProcessingQueue(true);
    await queueProcessor.start(promptTemplate);
    setIsProcessingQueue(false);
  }, []);

  const handleClearQueue = useCallback(async () => {
    await clearQueue();
    queueProcessor.setQueue([]);
  }, []);

  const handleRemoveJob = useCallback((id: string) => {
    const newQueue = queue.filter(j => j.id !== id);
    queueProcessor.setQueue(newQueue);
  }, [queue]);

  return {
    settings, setSettings,
    analysis, setAnalysis, runAnalysis,
    benchmark, setBenchmark,
    batchMode, setBatchMode,
    queue, setQueue,
    isProcessingQueue,
    addToQueue, processQueue, handleClearQueue, handleRemoveJob
  };
};