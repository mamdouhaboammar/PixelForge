/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { z } from 'zod';

export const PromptToImageResultSchema = z.object({
    imageUrl: z.string().url().or(z.string().regex(/^data:image\//)),
    seedUsed: z.number().optional(),
    safety: z.object({
        blocked: z.boolean().optional(),
        reason: z.string().optional(),
    }).optional(),
    tokens: z.object({
        input: z.number().optional(),
        output: z.number().optional(),
    }).optional(),
});

export type PromptToImageResult = z.infer<typeof PromptToImageResultSchema>;
