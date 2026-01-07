/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Common AI Output Schemas
 * 
 * Shared Zod schemas for AI response validation.
 * 
 * @module src/ai/schemas/common.schema
 */

import { z } from 'zod';

// ============================================
// Base Types
// ============================================

/**
 * Schema for basic AI response with reasoning
 */
export const BaseAIResponseSchema = z.object({
    reasoning: z.string().optional(),
});

/**
 * Color palette schema
 */
export const ColorPaletteSchema = z.array(
    z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be valid hex color')
).min(1).max(10);

/**
 * Score schema (0-100)
 */
export const Score0to100Schema = z.number().min(0).max(100);

/**
 * Aspect ratio schema
 */
export const AspectRatioSchema = z.enum([
    '1:1', '16:9', '9:16', '4:3', '3:4', '21:9', '9:21',
    '4:5', '5:4', '2:3', '3:2'
]);

// ============================================
// Error Response Schema
// ============================================

export const AIErrorSchema = z.object({
    code: z.string(),
    message: z.string(),
    details: z.string().optional(),
    retryable: z.boolean().optional(),
});

export type AIError = z.infer<typeof AIErrorSchema>;
