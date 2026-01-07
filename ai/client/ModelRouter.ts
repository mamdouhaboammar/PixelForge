/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

const SUPPORTED_MODELS = [
    'models/gemini-3-pro-preview',
    'models/gemini-3-pro-image-preview',
];

export type TaskType = 'text' | 'json' | 'image' | 'analysis' | 'structured' | 'image-generation' | 'image-edit' | 'reasoning';
export type GeminiModel = typeof SUPPORTED_MODELS[number];

export const GeminiModels = {
    TEXT: 'models/gemini-3-pro-preview' as const,
    JSON: 'models/gemini-3-pro-preview' as const,
    ANALYSIS: 'models/gemini-3-pro-preview' as const,
    IMAGE: 'models/gemini-3-pro-image-preview' as const,
};

const DEFAULT_ROUTING: Record<TaskType, string> = {
    text: GeminiModels.TEXT,
    json: GeminiModels.JSON,
    analysis: GeminiModels.ANALYSIS,
    image: GeminiModels.IMAGE,
    structured: GeminiModels.JSON,
    'image-generation': GeminiModels.IMAGE,
    'image-edit': GeminiModels.IMAGE,
    reasoning: GeminiModels.TEXT,
};

export class ModelRouter {
    static resolve(task: TaskType, requested?: string): string {
        if (requested && this.isSupported(requested)) return requested;
        return DEFAULT_ROUTING[task] || DEFAULT_ROUTING.text;
    }

    static isSupported(model: string): boolean {
        return SUPPORTED_MODELS.includes(model);
    }

    static list(): string[] {
        return SUPPORTED_MODELS;
    }

    static getModelForTool(_toolId: string, task: TaskType): string {
        return this.resolve(task);
    }
}
