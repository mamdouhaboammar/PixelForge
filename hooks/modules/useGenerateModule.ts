/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { useState, useCallback, useEffect } from 'react';
import { GenerateSettings, ReferenceSettings, GenerationIteration, MixLabSettings } from '../../types';
import { Orchestrator } from '../../orchestrator/Orchestrator';
import { eventBus } from '../../core/EventBus';
import { EVENTS } from '../../core/EventTypes';

export const useGenerateModule = () => {
  // Prompt-to-Image Settings (Studio Engine)
  const [genSettings, setGenSettings] = useState<GenerateSettings>({
    prompt: '', 
    optimizedPrompt: '',
    negativePrompt: '', 
    creativeMode: 'quick',
    stylePreset: 'none', 
    aspectRatio: '1:1',
    lighting: '', 
    mood: '', 
    fusionStrength: 50, 
    count: 1,
    mixLab: {
        blendMode: 'balanced',
        slots: [
            { id: '1', type: 'style', image: null, weight: 80 },
            { id: '2', type: 'structure', image: null, weight: 50 },
            { id: '3', type: 'content', image: null, weight: 50 }
        ]
    }
  });

  // Timeline State
  const [iterations, setIterations] = useState<GenerationIteration[]>([]);
  const [activeIterationId, setActiveIterationId] = useState<string | null>(null);

  // Optimization State
  const [isOptimizing, setIsOptimizing] = useState(false);

  // Reference Settings (Legacy/Simple Tool)
  const [refSettings, setRefSettings] = useState<ReferenceSettings>({
    creativity: 50, styleInfluence: 50, structureRetention: 70,
    lighting: 'natural', mode: 'remix', customPrompt: ''
  });

  const [detectedStyle, setDetectedStyle] = useState<string | null>(null);
  const [isStyleAnalyzing, setIsStyleAnalyzing] = useState(false);

  const analyzeStyle = useCallback(async (img: string) => {
    setIsStyleAnalyzing(true);
    try {
      const style = await Orchestrator.analyzeStyle(img);
      setDetectedStyle(style);
    } catch (e) { console.error("Style Analysis Failed", e); } 
    finally { setIsStyleAnalyzing(false); }
  }, []);

  const handleOptimizePrompt = useCallback(() => {
      if (!genSettings.prompt.trim()) return;
      setIsOptimizing(true);
      const correlationId = crypto.randomUUID();

      const off = eventBus.on(EVENTS.GENERATE_OPTIMIZE_SUCCESS, (e) => {
          if (e.meta?.correlationId === correlationId) {
              setGenSettings(prev => ({ ...prev, optimizedPrompt: e.payload.optimizedPrompt }));
              setIsOptimizing(false);
              off();
          }
      });
      
      // Handle fail case roughly
      setTimeout(() => { setIsOptimizing(false); }, 15000);

      eventBus.emit({
          type: EVENTS.GENERATE_OPTIMIZE_REQUEST,
          source: 'StudioUI',
          payload: { prompt: genSettings.prompt, mode: genSettings.creativeMode },
          meta: { correlationId }
      });
  }, [genSettings.prompt, genSettings.creativeMode]);

  // When a generation is successful (handled in parent useToolProcessor), we add to timeline
  const addIteration = useCallback((image: string) => {
      const newIter: GenerationIteration = {
          id: Date.now().toString(),
          image,
          prompt: genSettings.optimizedPrompt || genSettings.prompt,
          settings: JSON.parse(JSON.stringify(genSettings)), // Deep copy snapshot
          timestamp: Date.now()
      };
      setIterations(prev => [newIter, ...prev]);
      setActiveIterationId(newIter.id);
  }, [genSettings]);

  const loadIteration = useCallback((id: string) => {
      const iter = iterations.find(i => i.id === id);
      if (iter) {
          setActiveIterationId(id);
          // Optional: Restore settings? 
          // setGenSettings(iter.settings); 
      }
  }, [iterations]);

  return {
    genSettings, setGenSettings,
    refSettings, setRefSettings,
    detectedStyle, setDetectedStyle,
    isStyleAnalyzing, analyzeStyle,
    handleOptimizePrompt, isOptimizing,
    addIteration, iterations, activeIterationId, loadIteration
  };
};