/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

export type ToolId = 'enhance' | 'upscale' | 'reference' | 'generate' | 'concept-expander' | 'mockups-spaces' | 'icon-smith' | 'slide-smith' | 'mockup';

export interface ToolConfig {
  id: ToolId;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  icon: string;
  promptTemplate: string;
  requiresInputImage: boolean;
}

export interface HistoryItem {
  id: string;
  toolId: ToolId;
  originalImage?: string; // Base64
  generatedImage: string; // Base64
  timestamp: number;
  concepts?: Concept[]; // For Concept Expander history
}

export type Language = 'en' | 'ar';

export interface AppState {
  language: Language;
  toggleLanguage: () => void;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: number;
}

// --- SESSION MEMORY LAYER ---
export interface SessionData {
  id: string;
  toolId: ToolId;
  state: any; // JSON Snapshot of the tool state
  thumbnail?: string; // Visual cue
  lastActive: number;
  autoSaved: boolean;
}

// Upscaler 3.0 Specific Types
export interface ImageAnalysis {
  type: 'Photo' | 'UI/Web' | 'Illustration' | 'Text' | 'Unknown';
  qualityScore: number; // 0-100
  noiseLevel: 'Low' | 'Medium' | 'High';
  compressionArtifacts: 'None' | 'Mild' | 'Severe';
  recommendedScale: '2x' | '4x' | '8x';
  reasoning: string;
}

export interface BenchmarkResult {
  processingTimeMs: number;
  finalResolution?: string;
  improvementScore?: number;
}

export interface UpscaleSettings {
  mode: 'auto' | 'custom';
  preset: 'universal' | 'photo' | 'ui' | 'illustration' | 'text';
  scale: '2x' | '4x' | '8x';
  enhancements: {
    texture: number; // 0-100
    sharpness: number; // 0-100
    lighting: number; // 0-100
    denoise: number; // 0-100
  };
  artifactGuard: boolean;
  preserveMetadata: boolean;
}

// Batch Queue Types
export type QueueStatus = 'pending' | 'processing' | 'done' | 'error';

/** Job priority for queue scheduling */
export type JobPriority = 'urgent' | 'normal' | 'background';

export interface UpscaleJob {
  id: string;
  fileName: string;
  originalImage: string; // Base64
  resultImage?: string; // Base64
  status: QueueStatus;
  settings: UpscaleSettings;
  error?: string;
  timestamp: number;
  /** Job priority for scheduling - defaults to 'normal' */
  priority: JobPriority;
  /** Creation timestamp for FIFO within same priority */
  createdAt: number;
}

// Enhancer 3.0 Specific Types
export interface EnhancerAnalysis {
  sceneType: string; // e.g., 'Portrait', 'Landscape', 'Product'
  lightingCondition: 'Under' | 'Over' | 'Balanced' | 'Low Light' | 'High Contrast';
  colorTemp: 'Warm' | 'Cool' | 'Neutral';
  noiseProfile: 'Clean' | 'Grainy' | 'Digital Noise';
  dynamicRange: 'High' | 'Low' | 'Clipped';
  reasoning: string;
  suggestedPreset: string;
}

export interface EnhancerSettings {
  // Light
  exposure: number; // -100 to 100
  contrast: number; // -100 to 100
  highlights: number; // -100 to 100
  shadows: number; // -100 to 100

  // Color
  saturation: number; // -100 to 100
  temperature: number; // -100 to 100
  tint: number; // -100 to 100
  vibrance: number; // -100 to 100

  // Details
  sharpness: number; // 0 to 100
  clarity: number; // 0 to 100
  noiseReduction: number; // 0 to 100
  texture: number; // 0 to 100

  // Smart Modes
  preset: string; // 'manual', 'editorial', 'portrait', 'nature', 'cinematic'
  autoEnhance: boolean;
  styleReference?: string; // base64
}

// Reference Generator Specific Types
export interface ReferenceSettings {
  creativity: number; // 0 to 100
  styleInfluence: number; // 0 to 100
  structureRetention: number; // 0 to 100
  lighting: 'soft' | 'dramatic' | 'natural' | 'studio';
  mode: 'preservation' | 'remix' | 'abstract';
  customPrompt: string;
}

// --- PIXELFORGE STUDIO ENGINE TYPES ---

export type CreativeMode = 'quick' | 'studio' | 'director';

export interface MixLabSettings {
  slots: {
    id: string;
    type: 'style' | 'structure' | 'content';
    image: string | null; // Base64
    weight: number; // 0-100
  }[];
  blendMode: 'balanced' | 'style_dominant' | 'structure_dominant';
}

export interface GenerateSettings {
  prompt: string;
  optimizedPrompt?: string; // The AI enhanced version
  negativePrompt: string;

  // Studio Controls
  creativeMode: CreativeMode;
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

  // Advanced Params
  stylePreset: string;
  lighting: string;
  mood: string;

  // MixLab (Fusion 2.0)
  mixLab: MixLabSettings;

  // Legacy/Fallback (for simple reference)
  referenceImage?: string;
  fusionStrength: number;
  count: number;
}

export interface GenerationIteration {
  id: string;
  image: string;
  prompt: string;
  settings: GenerateSettings;
  timestamp: number;
}

// --- Concept Expander / Director Mode Types ---

export interface ConceptSettings {
  prompt: string;
  conceptCount: number; // 2-4
  styleMode: 'balanced' | 'creative' | 'experimental';
}

export interface Concept {
  id: string;
  name: string;
  description: string;
  visualKeywords: string[];
  colorPalette: string[];
  styleTags: string[];
  rationale: string;
  visualPrompts: {
    logo: string;
    hero: string;
    packaging: string;
    moodboard: string;
  };
  visuals?: {
    logo?: string;
    hero?: string;
    packaging?: string;
    moodboard?: string;
  };
}

// Director Mode Types (Project Based)

export type DirectorMode = 'moodboard' | 'storyboard';

export interface CreativeAsset {
  id: string;
  type: 'image' | 'color' | 'text';
  prompt?: string;
  content: string; // Image Base64 or Color Hex or Text
  aspectRatio?: string;
  label?: string;
  status: 'pending' | 'generating' | 'done' | 'error';
}

export interface MoodboardData {
  title: string;
  theme: string;
  palette: string[];
  layout: 'grid-3x3' | 'collage' | 'asymmetric';
  assets: CreativeAsset[];
  rationale: string;
}

export interface StoryboardFrame {
  id: string;
  sceneNumber: number;
  description: string;
  visualPrompt: string;
  cameraAngle: string;
  lighting: string;
  caption: string;
  asset: CreativeAsset | null;
}

export interface StoryboardData {
  title: string;
  narrativeArc: string;
  frames: StoryboardFrame[];
}

export interface DirectorProject {
  id: string;
  type: DirectorMode;
  createdAt: number;
  prompt: string;
  data: MoodboardData | StoryboardData;
}

// Mockup Engine Types
export interface MockupSettings {
  presetId: string;
  customPrompt: string;
  lightingIntensity: number;
  shadowDepth: number;
  renderQuality: 'SD' | 'HD' | 'Ultra';
  aiRefinement: boolean;
}

export interface MockupPreset {
  id: string;
  name: string;
  category: string;
  object: string;
  environment: string;
  angle: string;
  lighting: string;
  thumbnail: string;
}

export interface MockupContext {
    objectType: string;
    surface: string;
    environment: string;
    lighting: string;
    angle: string;
    mood: string;
}