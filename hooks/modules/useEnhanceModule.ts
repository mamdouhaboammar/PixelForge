/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { useState, useCallback } from 'react';
import { EnhancerSettings, EnhancerAnalysis } from '../../types';
import { Orchestrator } from '../../orchestrator/Orchestrator';

export const useEnhanceModule = () => {
  const [settings, setSettings] = useState<EnhancerSettings>({
    exposure: 0, contrast: 0, highlights: 0, shadows: 0,
    saturation: 0, temperature: 0, tint: 0, vibrance: 0,
    sharpness: 0, clarity: 0, noiseReduction: 0, texture: 0,
    preset: 'manual', autoEnhance: false
  });

  const [analysis, setAnalysis] = useState<EnhancerAnalysis | null>(null);

  const runAnalysis = useCallback(async (img: string) => {
    try {
      const result = await Orchestrator.analyzeEnhancement(img);
      setAnalysis(result);
    } catch (e) { console.error("Enhance Analysis Failed", e); }
  }, []);

  return {
    settings, setSettings,
    analysis, setAnalysis,
    runAnalysis
  };
};