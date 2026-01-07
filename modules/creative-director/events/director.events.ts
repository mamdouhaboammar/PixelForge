/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Creative Director - Event Definitions
 * 
 * All typed events for the Creative Director feature.
 */

import type { AppEvent } from '../../../core/orchestrator/context';

// ============================================
// Event Type Constants
// ============================================
export const DirectorEventTypes = {
    // Tool lifecycle
    ToolOpened: 'DIRECTOR:TOOL_OPENED',
    ToolClosed: 'DIRECTOR:TOOL_CLOSED',

    // Brief management
    BriefSubmitted: 'DIRECTOR:BRIEF_SUBMITTED',
    BriefUpdated: 'DIRECTOR:BRIEF_UPDATED',

    // Clarification flow
    ClarificationRequested: 'DIRECTOR:CLARIFICATION_REQUESTED',
    ClarificationStarted: 'DIRECTOR:CLARIFICATION_STARTED',
    ClarificationCompleted: 'DIRECTOR:CLARIFICATION_COMPLETED',
    ClarificationFailed: 'DIRECTOR:CLARIFICATION_FAILED',

    // Strategy flow
    StrategyRequested: 'DIRECTOR:STRATEGY_REQUESTED',
    StrategyStarted: 'DIRECTOR:STRATEGY_STARTED',
    StrategyCompleted: 'DIRECTOR:STRATEGY_COMPLETED',
    StrategyFailed: 'DIRECTOR:STRATEGY_FAILED',
    StrategyLocked: 'DIRECTOR:STRATEGY_LOCKED',

    // Moodboard flow
    MoodboardRequested: 'DIRECTOR:MOODBOARD_REQUESTED',
    MoodboardStarted: 'DIRECTOR:MOODBOARD_STARTED',
    MoodboardProgress: 'DIRECTOR:MOODBOARD_PROGRESS',
    MoodboardCompleted: 'DIRECTOR:MOODBOARD_COMPLETED',
    MoodboardFailed: 'DIRECTOR:MOODBOARD_FAILED',

    // Asset generation
    AssetRequested: 'DIRECTOR:ASSET_REQUESTED',
    AssetStarted: 'DIRECTOR:ASSET_STARTED',
    AssetCompleted: 'DIRECTOR:ASSET_COMPLETED',
    AssetFailed: 'DIRECTOR:ASSET_FAILED',

    // Session management
    SessionSaved: 'DIRECTOR:SESSION_SAVED',
    SessionRestored: 'DIRECTOR:SESSION_RESTORED',
} as const;

export type DirectorEventType = typeof DirectorEventTypes[keyof typeof DirectorEventTypes];

// ============================================
// Event Payloads
// ============================================

export interface ToolOpenedPayload {
    sessionId: string;
    isResuming: boolean;
}

export interface BriefSubmittedPayload {
    sessionId: string;
    brief: string;
    projectType?: string;
}

export interface ClarificationRequestedPayload {
    sessionId: string;
    brief: string;
}

export interface ClarificationCompletedPayload {
    sessionId: string;
    questions: string[];
}

export interface StrategyRequestedPayload {
    sessionId: string;
    briefWithAnswers: string;
}

export interface StrategyCompletedPayload {
    sessionId: string;
    strategy: {
        direction: string;
        colorPalette: string[];
        typography: string;
        moodKeywords: string[];
    };
}

export interface StrategyLockedPayload {
    sessionId: string;
    strategy: StrategyCompletedPayload['strategy'];
}

export interface MoodboardRequestedPayload {
    sessionId: string;
    strategy: StrategyCompletedPayload['strategy'];
}

export interface MoodboardProgressPayload {
    sessionId: string;
    progress: number;
    currentStep: string;
}

export interface MoodboardCompletedPayload {
    sessionId: string;
    images: Array<{
        id: string;
        url: string;
        prompt: string;
    }>;
}

export interface AssetRequestedPayload {
    sessionId: string;
    assetType: 'logo' | 'mockup' | 'pattern' | 'illustration';
    prompt: string;
}

export interface AssetCompletedPayload {
    sessionId: string;
    assetId: string;
    assetType: string;
    url: string;
}

export interface SessionSavedPayload {
    sessionId: string;
    savedAt: number;
}

export interface SessionRestoredPayload {
    sessionId: string;
    phase: 'brief' | 'clarification' | 'strategy' | 'moodboard' | 'assets';
}

// ============================================
// Discriminated Union
// ============================================
export type DirectorEvent = AppEvent & (
    | { type: typeof DirectorEventTypes.ToolOpened; payload: ToolOpenedPayload }
    | { type: typeof DirectorEventTypes.ToolClosed; payload: { sessionId: string } }
    | { type: typeof DirectorEventTypes.BriefSubmitted; payload: BriefSubmittedPayload }
    | { type: typeof DirectorEventTypes.BriefUpdated; payload: BriefSubmittedPayload }
    | { type: typeof DirectorEventTypes.ClarificationRequested; payload: ClarificationRequestedPayload }
    | { type: typeof DirectorEventTypes.ClarificationStarted; payload: { sessionId: string } }
    | { type: typeof DirectorEventTypes.ClarificationCompleted; payload: ClarificationCompletedPayload }
    | { type: typeof DirectorEventTypes.ClarificationFailed; payload: { sessionId: string; error: string } }
    | { type: typeof DirectorEventTypes.StrategyRequested; payload: StrategyRequestedPayload }
    | { type: typeof DirectorEventTypes.StrategyStarted; payload: { sessionId: string } }
    | { type: typeof DirectorEventTypes.StrategyCompleted; payload: StrategyCompletedPayload }
    | { type: typeof DirectorEventTypes.StrategyFailed; payload: { sessionId: string; error: string } }
    | { type: typeof DirectorEventTypes.StrategyLocked; payload: StrategyLockedPayload }
    | { type: typeof DirectorEventTypes.MoodboardRequested; payload: MoodboardRequestedPayload }
    | { type: typeof DirectorEventTypes.MoodboardStarted; payload: { sessionId: string } }
    | { type: typeof DirectorEventTypes.MoodboardProgress; payload: MoodboardProgressPayload }
    | { type: typeof DirectorEventTypes.MoodboardCompleted; payload: MoodboardCompletedPayload }
    | { type: typeof DirectorEventTypes.MoodboardFailed; payload: { sessionId: string; error: string } }
    | { type: typeof DirectorEventTypes.AssetRequested; payload: AssetRequestedPayload }
    | { type: typeof DirectorEventTypes.AssetStarted; payload: { sessionId: string; assetType: string } }
    | { type: typeof DirectorEventTypes.AssetCompleted; payload: AssetCompletedPayload }
    | { type: typeof DirectorEventTypes.AssetFailed; payload: { sessionId: string; assetType: string; error: string } }
    | { type: typeof DirectorEventTypes.SessionSaved; payload: SessionSavedPayload }
    | { type: typeof DirectorEventTypes.SessionRestored; payload: SessionRestoredPayload }
);
