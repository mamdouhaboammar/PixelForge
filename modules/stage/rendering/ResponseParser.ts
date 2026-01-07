/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - AI Response Parser
 * Parses, validates, and repairs AI JSON responses
 */

import { ResponseSchema, ResponseValidator } from './PromptSpec';

// ============================================
// Parse Result Types
// ============================================
export interface ParseResult<T = any> {
    success: boolean;
    data: T | null;
    errors: string[];
    rawResponse: string;
    wasRepaired: boolean;
}

export interface CompositionResponse {
    success: boolean;
    composition: {
        description: string;
        lighting_notes?: string;
        placement_notes?: string;
        style_tags?: string[];
    };
    prompt_for_image: string;
}

// ============================================
// Response Parser
// ============================================
export class ResponseParser {
    /**
     * Parse AI response with automatic repair attempts
     */
    static parse<T = any>(
        rawResponse: string,
        schema?: ResponseSchema
    ): ParseResult<T> {
        const result: ParseResult<T> = {
            success: false,
            data: null,
            errors: [],
            rawResponse,
            wasRepaired: false
        };

        // Step 1: Clean the response
        let cleanedResponse = this.cleanResponse(rawResponse);
        if (cleanedResponse !== rawResponse) {
            result.wasRepaired = true;
        }

        // Step 2: Try to parse JSON
        let parsed: any;
        try {
            parsed = JSON.parse(cleanedResponse);
        } catch (e) {
            // Step 3: Try to repair malformed JSON
            const repaired = this.tryRepairJson(cleanedResponse);
            if (repaired) {
                try {
                    parsed = JSON.parse(repaired);
                    result.wasRepaired = true;
                } catch {
                    result.errors.push('Failed to parse JSON even after repair attempts');
                    return result;
                }
            } else {
                result.errors.push(`Invalid JSON: ${(e as Error).message}`);
                return result;
            }
        }

        // Step 4: Validate against schema if provided
        if (schema) {
            const validation = ResponseValidator.validate(parsed, schema);
            if (!validation.valid) {
                result.errors = validation.errors;
                // Still return partial data for error recovery
                result.data = parsed;
                return result;
            }
        }

        result.success = true;
        result.data = parsed;
        return result;
    }

    /**
     * Parse specifically for composition responses
     */
    static parseComposition(rawResponse: string): ParseResult<CompositionResponse> {
        return this.parse<CompositionResponse>(rawResponse, {
            type: 'scene_composition',
            expectedFields: ['success', 'composition', 'prompt_for_image'],
            validation: {
                success: { type: 'boolean', required: true },
                composition: { type: 'object', required: true },
                prompt_for_image: { type: 'string', required: true }
            }
        });
    }

    // ==========================================
    // Response Cleaning
    // ==========================================

    private static cleanResponse(response: string): string {
        let cleaned = response.trim();

        // Remove markdown code fences
        cleaned = this.stripCodeFences(cleaned);

        // Remove common prefixes
        cleaned = this.stripCommonPrefixes(cleaned);

        // Remove trailing garbage after JSON
        cleaned = this.extractJsonBlock(cleaned);

        return cleaned;
    }

    /**
     * Strip markdown code fences (```json ... ```)
     */
    private static stripCodeFences(text: string): string {
        // Match ```json or ``` at start and ``` at end
        const codeFencePattern = /^```(?:json|JSON)?\s*\n?([\s\S]*?)```\s*$/;
        const match = text.match(codeFencePattern);
        if (match) {
            return match[1].trim();
        }

        // Also try inline fence
        const inlineFencePattern = /```(?:json|JSON)?\s*([\s\S]*?)```/;
        const inlineMatch = text.match(inlineFencePattern);
        if (inlineMatch) {
            return inlineMatch[1].trim();
        }

        return text;
    }

    /**
     * Strip common AI response prefixes
     */
    private static stripCommonPrefixes(text: string): string {
        const prefixPatterns = [
            /^(?:Here'?s?|Here is) (?:the |your )?(?:JSON |response|output)[:\s]*/i,
            /^(?:The )?(?:response|result|output) is[:\s]*/i,
            /^(?:OK,? )?(?:here'?s? )?(?:the )?JSON[:\s]*/i,
            /^Sure[,!]?\s*/i,
            /^Certainly[,!]?\s*/i
        ];

        let cleaned = text;
        for (const pattern of prefixPatterns) {
            cleaned = cleaned.replace(pattern, '');
        }

        return cleaned;
    }

    /**
     * Extract JSON block if there's garbage after it
     */
    private static extractJsonBlock(text: string): string {
        const trimmed = text.trim();

        // If it looks like JSON, find matching brackets
        if (trimmed.startsWith('{')) {
            let depth = 0;
            let inString = false;
            let escape = false;

            for (let i = 0; i < trimmed.length; i++) {
                const char = trimmed[i];

                if (escape) {
                    escape = false;
                    continue;
                }

                if (char === '\\') {
                    escape = true;
                    continue;
                }

                if (char === '"') {
                    inString = !inString;
                    continue;
                }

                if (!inString) {
                    if (char === '{') depth++;
                    if (char === '}') {
                        depth--;
                        if (depth === 0) {
                            return trimmed.slice(0, i + 1);
                        }
                    }
                }
            }
        }

        return trimmed;
    }

    // ==========================================
    // JSON Repair
    // ==========================================

    /**
     * Attempt to repair common JSON errors
     */
    private static tryRepairJson(text: string): string | null {
        let repaired = text;

        // Fix trailing commas before } or ]
        repaired = repaired.replace(/,(\s*[}\]])/g, '$1');

        // Fix single quotes to double quotes (risky but sometimes needed)
        // Only if there are no double quotes at all
        if (!repaired.includes('"') && repaired.includes("'")) {
            repaired = repaired.replace(/'/g, '"');
        }

        // Fix unquoted keys
        repaired = repaired.replace(/(\{|\,)\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":');

        // Fix missing closing brackets
        const openBraces = (repaired.match(/\{/g) || []).length;
        const closeBraces = (repaired.match(/\}/g) || []).length;
        if (openBraces > closeBraces) {
            repaired += '}'.repeat(openBraces - closeBraces);
        }

        const openBrackets = (repaired.match(/\[/g) || []).length;
        const closeBrackets = (repaired.match(/\]/g) || []).length;
        if (openBrackets > closeBrackets) {
            repaired += ']'.repeat(openBrackets - closeBrackets);
        }

        // Verify it's valid now
        try {
            JSON.parse(repaired);
            return repaired;
        } catch {
            return null;
        }
    }

    // ==========================================
    // Retry Prompt Generation
    // ==========================================

    /**
     * Generate a simplified retry prompt when parsing fails
     */
    static generateRetryPrompt(originalPrompt: string, errors: string[]): string {
        return `${originalPrompt}

IMPORTANT: Your previous response had these issues:
${errors.map(e => `- ${e}`).join('\n')}

Please respond with ONLY valid JSON. No markdown, no code fences, no explanations.
Start your response with { and end with }`;
    }
}
