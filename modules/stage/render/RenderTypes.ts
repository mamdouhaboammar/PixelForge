/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { StageScene } from '../core/types';

export interface RenderRequest {
    id: string;
    sceneId: string;
    projectId: string;

    // Core Prompting
    prompt: string;
    negativePrompt?: string;

    // Creative Director Context
    strategyContext?: {
        visualStyle: string;
        moodboardValues: string[];
    };

    // Technical Settings
    width: number;
    height: number;
    steps?: number;
    guidanceScale?: number;
    seed?: number;
}

export interface RenderResult {
    id: string;
    requestId: string;
    imageUrl: string;
    status: 'COMPLETED' | 'FAILED' | 'REJECTED_BY_CRITIC';

    // Metadata
    durationMs: number;
    criticScore?: number;
    criticFeedback?: string;

    // Technical Used
    seedUsed: number;
    modelUsed: string;
}

export interface RenderEngineAdapter {
    generate(request: RenderRequest): Promise<RenderResult>;
}

export interface CriticResponse {
    score: number; // 0-100
    isApproved: boolean; // Score >= 70 usually
    reasoning: string;
    improvementSuggestions?: string;
}
