/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { IconSettings } from '../types';

export type IconsmithStage =
  | 'idle'
  | 'validating'
  | 'queued'
  | 'generating'
  | 'postprocess'
  | 'ready'
  | 'error';

export interface StatusLine {
  stage: string;
  message: string;
  timestamp: number;
  detail?: string;
  requestId?: string;
}

export interface IconsmithContext {
  jobId: string;
  requestId?: string;
  prompt: string;
  refinementPrompt: string | null;
  settings: IconSettings;
  progress: number;
  stage: IconsmithStage;
  progressStage?: string;
  statusLines: StatusLine[];
  currentIconCode: string | null; // The SVG code
  currentIconUrl: string | null;  // The Blob URL
  lastIconCode: string | null;    // For refinement context
  lastIconUrl: string | null;
  lastPngUrl?: string | null;
  historyId: string | null;
  version?: number;
  error: IconError | null;
  controller: AbortController | null;
  jobRequestId?: string;
  timings?: Record<string, number>;
}

export interface IconError {
  code: string;
  messageUser: string;
  messageDev?: string;
  devMessage?: string;
  stage?: string;
  requestId?: string;
  suggestion?: string;
  promptSnapshot?: string;
}

export type IconsmithEvent =
  | { type: 'SUBMIT'; prompt: string; settings: IconSettings; requestId?: string }
  | { type: 'REFINE'; prompt: string; settings: IconSettings; parentId: string; lastSvg: string; parentVersion?: number; requestId?: string }
  | { type: 'CANCEL' }
  | { type: 'KEEP_WORKING' }
  | { type: 'RESET' }
  | { type: 'PROGRESS'; stage: string; message: string; progress: number; detail?: string; requestId?: string }
  | { type: 'SUCCESS'; svgCode: string; imageUrl: string; historyId: string; parentId?: string; version?: number; requestId?: string; timings?: Record<string, number> }
  | { type: 'FAIL'; error: IconError };

export const MACHINE_ID = 'iconsmith';
