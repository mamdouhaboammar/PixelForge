/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Creative Director 2.0 - Core Types
 * Complete data model for the 5-layer intelligence engine
 */

export type CreativeEngineMode = 'EXPLORE' | 'REFINE' | 'LOCK';
export type CreativeStep = 'BRIEF' | 'STRATEGY' | 'MOODBOARD' | 'STORYBOARD' | 'EXPORT';

// ============================================
// 1. Brief Intelligence Layer
// ============================================

export interface CreativeBrief {
    rawText: string;
    attachments: BriefAttachment[];
    clarifications: BriefClarification[];
    analysis: BriefAnalysis | null;
}

export interface BriefAttachment {
    id: string;
    type: 'IMAGE' | 'URL' | 'TEXT';
    content: string; // URL or text content
}

export interface BriefClarification {
    id: string;
    question: string;
    answer: string | null;
    isScripted: boolean; // true if predefined, false if AI generated
}

export interface BriefAnalysis {
    intent: string;
    brandArchetype: string;
    emotionalTone: string;
    audienceMindset: string;
    ambiguityScore: number; // 0-100
    risks: string[];
    confidence: number;
}

// ============================================
// 2. Strategy Engine Layer
// ============================================

export interface CreativeStrategy {
    coreIdea: {
        headline: string;
        description: string;
    };
    themes: string[]; // Supporting themes
    differentiation: string; // "How is this unique?"
    visualLanguage: {
        style: string;
        keywords: string[];
    };
    avoid: string[]; // "What to avoid"
    status: CreativeEngineMode;
}

// ============================================
// 3. Moodboard Intelligence Layer
// ============================================

export interface MoodboardSpec {
    id: string;
    colorLogic: MoodboardElement[];
    materials: MoodboardElement[];
    lighting: MoodboardElement[];
    typography: MoodboardElement[];
    composition: MoodboardElement[];
    references: MoodboardReference[];
    status: CreativeEngineMode;
}

export interface MoodboardElement {
    id: string;
    category: 'COLOR' | 'MATERIAL' | 'LIGHTING' | 'TYPOGRAPHY' | 'COMPOSITION';
    name: string;
    value: string; // Hex, description, or preset ID
    reason: string; // "Why this choice?"
    locked: boolean;
}

export interface MoodboardReference {
    id: string;
    imageUrl: string;
    promptUsed: string;
    relevance: string;
}

// ============================================
// 4. Storyboard Intelligence Layer
// ============================================

export interface StoryboardSpec {
    id: string;
    type: 'STATIC' | 'MOTION' | 'SOCIAL' | 'CAMPAIGN';
    frames: StoryboardFrame[];
    narrativeArc: string;
    status: CreativeEngineMode;
}

export interface StoryboardFrame {
    id: string;
    order: number;
    intent: string; // "Opening", "Focus", "CTA"
    visualDescription: string;
    cameraLogic: string;
    emotionalBeat: string;
    assetTypeNeeded: 'IMAGE' | 'VIDEO' | 'MOCKUP' | 'TEXT';
    generatedImageUrl?: string;
}

// ============================================
// 5. Creative Session (State Root)
// ============================================

export interface CreativeSession {
    id: string;
    createdAt: number;
    updatedAt: number;

    // Workflow State
    currentStep: CreativeStep;
    mode: CreativeEngineMode;

    // Data Layers
    brief: CreativeBrief;
    strategy: CreativeStrategy | null;
    moodboard: MoodboardSpec | null;
    storyboard: StoryboardSpec | null;

    // History & Meta
    history: CreativeHistoryEntry[];
    version: number;
}

export interface CreativeHistoryEntry {
    id: string;
    timestamp: number;
    step: CreativeStep;
    action: string;
    snapshot: Partial<CreativeSession>; // Minimal delta or snapshot
}
