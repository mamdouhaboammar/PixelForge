/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

// ============================================
// SlideSmith Types
// ============================================

export type SlideFormat = 'single-slide' | 'infographic-panel';
export type Audience = 'executives' | 'clients' | 'public' | 'internal';
export type Tone = 'corporate' | 'bold' | 'educational' | 'minimal' | 'editorial' | 'startup';
export type Medium = 'powerpoint' | 'keynote' | 'infographic' | 'report' | 'social-carousel';
export type LayoutStyle = 'auto' | 'grid' | 'split-screen' | 'timeline' | 'radial' | 'typography-heavy';

/**
 * Settings for slide generation
 */
export interface SlideSettings {
    /** Raw plain text content to transform into a slide */
    rawContent: string;
    /** Target audience for the slide */
    audience: Audience;
    /** Visual tone/style of the slide */
    tone: Tone;
    /** Target medium/format */
    medium: Medium;
    /** Slide format type */
    format: SlideFormat;
    /** Content language - used for RTL detection */
    language: 'en' | 'ar';
    /** Optional constraints (e.g., "icon-based only", "no illustrations") */
    constraints?: string;
    
    // --- v2.0 Upgrades ---
    /** Base64 image to mimic style/layout from */
    referenceImage?: string;
    /** Force a specific layout structure */
    layoutStyle: LayoutStyle;
    /** Custom primary color override (optional) */
    primaryColor?: string;
    /** Strictness of style mimicry (0-100) */
    mimicryStrength: number;
}

/**
 * AI analysis of the content structure
 */
export interface SlideAnalysis {
    /** Single sentence core message */
    coreMessage: string;
    /** Key supporting points */
    supportingPoints: string[];
    /** Information priority order */
    priority: string[];
    /** Explanation of visual strategy */
    visualStrategy: string;
    /** Description of layout and composition */
    layoutDescription: string;
    /** Practical notes for the designer */
    designerNotes: string;
}

/**
 * Result of slide generation
 */
export interface SlideResult {
    /** Unique identifier */
    id: string;
    /** Base64 PNG image from Gemini */
    image: string;
    /** Settings used for generation */
    settings: SlideSettings;
    /** AI content analysis */
    analysis: SlideAnalysis;
    /** Generation timestamp */
    createdAt: number;
    /** Processing duration in ms */
    durationMs: number;
}

/**
 * Default settings for new slides
 */
export const DEFAULT_SLIDE_SETTINGS: SlideSettings = {
    rawContent: '',
    audience: 'clients',
    tone: 'corporate',
    medium: 'powerpoint',
    format: 'single-slide',
    language: 'en',
    constraints: '',
    layoutStyle: 'auto',
    mimicryStrength: 85,
};
