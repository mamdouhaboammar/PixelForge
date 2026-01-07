/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ValidationIssue } from './utils/svgValidator';

export type IconStyle = 'minimal' | 'outline' | 'filled' | 'duotone' | 'material' | 'ios';
export type IconSize = '16x16' | '24x24' | '32x32' | '48x48' | '64x64';
export type StrokeWeight = 'thin' | 'regular' | 'bold';
export type CornerRadius = 'sharp' | 'rounded' | 'pill';
export type ExportFormat = 'png' | 'svg' | 'both' | 'zip';
export type DetailLevel = 'minimal' | 'balanced' | 'detailed';
export type Tone = 'neutral' | 'friendly' | 'serious' | 'technical';
export type ColorMode = 'monochrome' | 'user-palette' | 'ai-palette';

export interface IconSettings {
  semanticIntent: string;
  visualMetaphor?: string;
  style: IconStyle;
  size: IconSize;
  primaryColor?: string;
  colorMode?: ColorMode;           // Color mode: monochrome, user-palette, ai-palette
  colorPalette?: string[];         // Up to 3 hex colors for user-palette mode
  strokeWeight?: StrokeWeight;
  cornerRadius?: CornerRadius;
  gridSize?: number;
  detailLevel?: DetailLevel;
  tone?: Tone;
  constraints?: string;
  styleReference?: string;         // Base64 reference image to mimic
}

export interface IconResult {
  id: string;
  image: string; // base64 PNG from Gemini
  svgCode?: string; // Converted/extracted SVG
  metadata: IconSettings;
  durationMs: number;
  createdAt: number;
  version: number;
  parentId?: string; // For refinement chains
  validationIssues?: ValidationIssue[];
}

export interface IconHistoryEntry {
  id: string;
  projectId?: string;
  promptText: string;
  settings: IconSettings;
  resultImage: string; // base64 PNG
  svgCode?: string;
  metadata: IconSettings;
  createdAt: number;
  updatedAt: number;
  version: number;
  parentId?: string;
  validationIssues?: ValidationIssue[];
}

export interface IconAssetBlob {
  id: string;
  blob: Blob;
  mimeType: string;
  size: number;
  createdAt: number;
}

export interface GenerateIconPayload {
  settings: IconSettings;
  correlationId: string;
}

export interface IconGeneratedPayload {
  id: string;
  imageUrl: string; // Object URL
  svgCode?: string;
  metadata: IconSettings;
  durationMs: number;
  validationIssues?: ValidationIssue[];
}

export interface RefineIconPayload {
  parentId: string;
  feedback: string;
  settings: IconSettings;
  correlationId: string;
}

export interface ExportIconPayload {
  id: string;
  format: ExportFormat;
  sizes?: number[];
  filename?: string;
}