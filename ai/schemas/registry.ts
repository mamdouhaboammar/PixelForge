/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { z } from 'zod';
import { MockupContextSchema } from './analysis.schema';
import { PromptToImageResultSchema } from './promptToImage.schema';
import { MockupSceneSchema, MockupEvaluateSchema } from './mockups.schema';

const registry: Record<string, z.ZodSchema> = {
    'mockup:context': MockupContextSchema,
    'mockup:scene': MockupSceneSchema,
    'mockup:evaluate': MockupEvaluateSchema,
    'prompt:image': PromptToImageResultSchema,
};

export function getSchemaById(id: string): z.ZodSchema | undefined {
    return registry[id];
}
