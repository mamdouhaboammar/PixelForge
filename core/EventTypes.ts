/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

export interface AppEvent<T = any> {
  id: string;
  type: string;
  source: string;
  payload?: T;
  timestamp: number;
  meta?: {
    correlationId?: string;
    priority?: 'low' | 'normal' | 'high';
    isError?: boolean;
    errorMessage?: string;
  };
}

export type EventCallback<T = any> = (event: AppEvent<T>) => void;

// Event Type Constants
export const EVENTS = {
  // Global
  APP_INIT: 'app:init',
  // AI Lifecycle
  AI_REQUESTED: 'AI:REQUESTED',
  AI_STARTED: 'AI:STARTED',
  AI_COMPLETED: 'AI:COMPLETED',
  AI_FAILED: 'AI:FAILED',
  AI_RETRY: 'AI:RETRY',
  
  // Upscaler
  UPSCALE_REQUEST: 'upscale:request',
  UPSCALE_SUCCESS: 'upscale:success',
  UPSCALE_FAILURE: 'upscale:failure',
  UPSCALE_ANALYSIS_REQUEST: 'upscale:analysis:request',
  UPSCALE_ANALYSIS_SUCCESS: 'upscale:analysis:success',

  // Enhancer
  ENHANCE_REQUEST: 'enhance:request',
  ENHANCE_SUCCESS: 'enhance:success',
  ENHANCE_FAILURE: 'enhance:failure',
  ENHANCE_ANALYSIS_REQUEST: 'enhance:analysis:request',
  ENHANCE_ANALYSIS_SUCCESS: 'enhance:analysis:success',

  // Generator (Studio Engine)
  GENERATE_REQUEST: 'generate:request',
  GENERATE_SUCCESS: 'generate:success',
  GENERATE_FAILURE: 'generate:failure',
  GENERATE_OPTIMIZE_REQUEST: 'generate:optimize:request',
  GENERATE_OPTIMIZE_SUCCESS: 'generate:optimize:success',
  GENERATE_OPTIMIZE_FAILURE: 'generate:optimize:failure',

  // Reference
  REFERENCE_REQUEST: 'reference:request',
  REFERENCE_SUCCESS: 'reference:success',
  REFERENCE_FAILURE: 'reference:failure',
  REFERENCE_STYLE_REQUEST: 'reference:style:request',
  REFERENCE_STYLE_SUCCESS: 'reference:style:success',

  // Concepts / Director (Deprecated 'concepts' in favor of 'director' but keeping for compat)
  CONCEPTS_REQUEST: 'concepts:request',
  CONCEPTS_SUCCESS: 'concepts:success',
  CONCEPTS_FAILURE: 'concepts:failure',
  CONCEPT_VISUAL_REQUEST: 'concept:visual:request',
  CONCEPT_VISUAL_SUCCESS: 'concept:visual:success',

  // Director Mode
  DIRECTOR_BRIEF_REQUEST: 'director:brief:request',
  DIRECTOR_BRIEF_SUCCESS: 'director:brief:success',
  DIRECTOR_BRIEF_FAILURE: 'director:brief:failure',
  DIRECTOR_ASSET_REQUEST: 'director:asset:request',
  DIRECTOR_ASSET_SUCCESS: 'director:asset:success',
  DIRECTOR_ASSET_FAILURE: 'director:asset:failure',
  
  // Mockup Engine
  MOCKUP_REQUEST: 'mockup:request',
  MOCKUP_SUCCESS: 'mockup:success',
  MOCKUP_FAILURE: 'mockup:failure',
  MOCKUP_ANALYZE_REQUEST: 'mockup:analyze:request',
  MOCKUP_ANALYZE_SUCCESS: 'mockup:analyze:success',

  // Mockups Spaces
  MOCKUPS_SPACES_GENERATE_REQUEST: 'mockups_spaces:generate:request',
  MOCKUPS_SPACES_GENERATE_SUCCESS: 'mockups_spaces:generate:success',
  MOCKUPS_SPACES_GENERATE_FAILURE: 'mockups_spaces:generate:failure',

  // Assistant
  ASSISTANT_REQUEST: 'assistant:request',
  ASSISTANT_RESPONSE: 'assistant:response',
  ASSISTANT_FAILURE: 'assistant:failure',

  // System
  OBSERVER_ALERT: 'observer:alert',
};