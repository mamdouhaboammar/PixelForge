/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { requestManager } from "./smartRequest";
import { geminiRateLimiter } from "./RateLimiter";
import { geminiCircuitBreaker, CircuitOpenError } from "./CircuitBreaker";

const GEMINI_API_KEY = process.env.API_KEY;

class DirectGeminiClient {
  private readonly REST_SAFETY_SETTINGS = [
    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
    { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
    { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
    { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
  ];

  async generateContent(params: {
    model: string;
    contents: any;
    config?: any;
  }): Promise<any> {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY || '' });
    
    const response = await ai.models.generateContent({
      model: params.model,
      contents: params.contents,
      config: {
        ...params.config,
        safetySettings: this.REST_SAFETY_SETTINGS,
      }
    });

    return response;
  }
}

const geminiClient = new DirectGeminiClient();

export const getClient = () => {
  return {
    models: {
      generateContent: (params: any) => geminiClient.generateContent(params)
    }
  };
};

export const cleanBase64 = (data: string) => {
  if (data.includes(',')) {
    return data.split(',')[1];
  }
  return data;
};

export const getMimeType = (data: string) => {
  const match = data.match(/^data:(image\/[a-zA-Z+.-]+);base64,/);
  return match ? match[1] : 'image/png';
};

export const PERMISSIVE_SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
];

export const validateGeminiResponse = (response: any) => {
  const candidate = response.candidates?.[0];
  if (!candidate) {
    throw new Error("The AI refused to process this specific request.");
  }
  return candidate;
};

export const runGeminiRequest = async <T>(
  operation: (signal?: AbortSignal) => Promise<T>,
  payloadForKey?: any,
  signal?: AbortSignal,
  retries = 3
): Promise<T> => {
  return geminiRateLimiter.execute(async () => {
    return geminiCircuitBreaker.execute(async () => {
      const retryWrapper = async (innerSignal?: AbortSignal) => {
        let lastError: any;
        const baseDelay = 1000;

        for (let i = 0; i < retries; i++) {
          if (innerSignal?.aborted || signal?.aborted) {
            throw new Error("Request Aborted");
          }

          try {
            return await operation(innerSignal || signal);
          } catch (error: any) {
            lastError = error;
            if (error.name === 'AbortError' || error.message?.includes('Aborted')) {
              throw error;
            }
            if (error instanceof CircuitOpenError) {
              throw error;
            }
            const delay = baseDelay * Math.pow(2, i);
            await new Promise(resolve => setTimeout(resolve, delay));
          }
        }
        throw lastError;
      };

      if (payloadForKey) {
        return requestManager.execute(payloadForKey, retryWrapper, signal);
      } else {
        return retryWrapper(signal);
      }
    });
  });
};
