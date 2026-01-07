/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { useState, useCallback, useEffect } from 'react';
import { DirectorMode, MoodboardData, StoryboardData, DirectorProject } from '../../types';
import { eventBus } from '../../core/EventBus';
import { EVENTS } from '../../core/EventTypes';
import { saveToVault, getVaultProjects } from '../../services/db';

export const useDirectorModule = () => {
  const [mode, setMode] = useState<DirectorMode>('moodboard');
  const [prompt, setPrompt] = useState('');
  const [isPlanning, setIsPlanning] = useState(false);
  const [currentProject, setCurrentProject] = useState<DirectorProject | null>(null);
  const [vault, setVault] = useState<DirectorProject[]>([]);
  const [pendingAssets, setPendingAssets] = useState<Set<string>>(new Set());

  // Initialization
  useEffect(() => {
    loadVault();
  }, []);

  const loadVault = async () => {
      const items = await getVaultProjects();
      setVault(items);
  };

  const handleGenerateBrief = useCallback(async () => {
      if (!prompt.trim()) return;
      setIsPlanning(true);
      setCurrentProject(null);

      const correlationId = crypto.randomUUID();

      const cleanupSuccess = eventBus.on(EVENTS.DIRECTOR_BRIEF_SUCCESS, (e) => {
          if (e.meta?.correlationId === correlationId) {
             const data = e.payload.result;
             const newProject: DirectorProject = {
                 id: correlationId,
                 type: e.payload.mode,
                 createdAt: Date.now(),
                 prompt,
                 data: data
             };
             setCurrentProject(newProject);
             saveToVault(newProject); // Auto-save outline
             loadVault();
             setIsPlanning(false);
             cleanup();
          }
      });

      const cleanupFail = eventBus.on(EVENTS.DIRECTOR_BRIEF_FAILURE, (e) => {
          if (e.meta?.correlationId === correlationId) {
              console.error(e.payload.error);
              setIsPlanning(false);
              cleanup();
          }
      });

      const cleanup = () => {
          cleanupSuccess();
          cleanupFail();
      };

      eventBus.emit({
          type: EVENTS.DIRECTOR_BRIEF_REQUEST,
          source: 'DirectorUI',
          payload: { prompt, mode },
          meta: { correlationId }
      });

  }, [prompt, mode]);

  const handleGenerateAssets = useCallback(async () => {
      if (!currentProject) return;
      
      const itemsToGen: {id: string, prompt: string, ar: string}[] = [];

      if (currentProject.type === 'moodboard') {
          const data = currentProject.data as MoodboardData;
          data.assets.forEach(a => {
              if (a.status === 'pending') itemsToGen.push({ id: a.id, prompt: a.prompt || '', ar: a.aspectRatio || '1:1' });
          });
      } else {
          const data = currentProject.data as StoryboardData;
          data.frames.forEach(f => {
              if (!f.asset) itemsToGen.push({ id: f.id, prompt: f.visualPrompt, ar: '16:9' });
          });
      }

      itemsToGen.forEach(item => {
          setPendingAssets(prev => new Set(prev).add(item.id));
          
          const correlationId = item.id; // Use item ID as correlation for simplicity in this parallel flow
          
          // One-off listeners for each asset
          const offSuccess = eventBus.on(EVENTS.DIRECTOR_ASSET_SUCCESS, (e) => {
              if (e.payload.id === item.id) {
                  updateProjectAsset(item.id, e.payload.result);
                  setPendingAssets(prev => { const n = new Set(prev); n.delete(item.id); return n; });
                  offSuccess();
                  offFail();
              }
          });
          
           const offFail = eventBus.on(EVENTS.DIRECTOR_ASSET_FAILURE, (e) => {
              if (e.payload.id === item.id) {
                  setPendingAssets(prev => { const n = new Set(prev); n.delete(item.id); return n; });
                  offSuccess();
                  offFail();
              }
          });

          eventBus.emit({
              type: EVENTS.DIRECTOR_ASSET_REQUEST,
              source: 'DirectorUI',
              payload: { id: item.id, prompt: item.prompt, aspectRatio: item.ar },
              meta: { correlationId }
          });
      });

  }, [currentProject]);

  const updateProjectAsset = (id: string, content: string) => {
      setCurrentProject(prev => {
          if (!prev) return null;
          const clone = JSON.parse(JSON.stringify(prev));
          
          if (clone.type === 'moodboard') {
              const data = clone.data as MoodboardData;
              const asset = data.assets.find(a => a.id === id);
              if (asset) {
                  asset.content = content;
                  asset.status = 'done';
              }
          } else {
              const data = clone.data as StoryboardData;
              const frame = data.frames.find(f => f.id === id);
              if (frame) {
                  frame.asset = { id: `asset-${id}`, type: 'image', content, status: 'done' };
              }
          }
          saveToVault(clone); // Persist update
          return clone;
      });
  };

  const loadProject = (p: DirectorProject) => {
      setCurrentProject(p);
      setPrompt(p.prompt);
      setMode(p.type);
  };

  return {
      mode, setMode,
      prompt, setPrompt,
      isPlanning,
      currentProject,
      vault,
      loadProject,
      handleGenerateBrief,
      handleGenerateAssets,
      pendingAssets
  };
};
