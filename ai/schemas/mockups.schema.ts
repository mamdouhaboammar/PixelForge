/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { z } from 'zod';

export const MockupSceneSchema = z.object({
    realismScore: z.number().min(0).max(100).optional(),
    notes: z.string().optional(),
    recommendedFixes: z.array(z.string()).optional(),
});

export const MockupEvaluateSchema = z.object({
    score: z.number().min(0).max(100),
    issues: z.array(z.string()).optional(),
});

export type MockupScene = z.infer<typeof MockupSceneSchema>;
export type MockupEvaluate = z.infer<typeof MockupEvaluateSchema>;
