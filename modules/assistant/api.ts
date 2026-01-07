/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { getClient, cleanBase64, getMimeType, runGeminiRequest } from "../../utils/gemini";

// Upgrading to the most capable model for reasoning and grounding
const CHAT_MODEL = "gemini-3-pro-preview";

export const askAssistant = async ({ toolId, text, image, currentSettings, analysis }: any): Promise<string> => {
  const ai = getClient();
  
  // Dynamic System Instruction based on context
  let systemInstruction = `You are the PixelForge AI Design Assistant (Version 3.0). 
  Your goal is to help users create stunning visuals using our tools (Upscaler, Enhancer, Generator).
  
  - Be concise, professional, and helpful.
  - You have access to Google Search to check for latest design trends (2025+).
  - If the user asks about settings, refer to the provided JSON settings.
  - If the user provides an image, use the visual context to give specific advice.
  `;

  if (analysis) {
      systemInstruction += `\n\nImage Analysis Data: ${JSON.stringify(analysis)}`;
  }

  const parts: any[] = [];
  
  if (image) {
    parts.push({
      inlineData: {
        mimeType: getMimeType(image),
        data: cleanBase64(image),
      },
    });
  }
  
  let userMessage = text;
  if (currentSettings) {
      userMessage += `\n\n[Current Tool Settings]: ${JSON.stringify(currentSettings)}`;
  }
  
  parts.push({ text: userMessage });

  // Use Smart Request Wrapper for caching and retries
  // Create a unique cache key based on message + tool context
  const requestPayload = { toolId, text, imageHash: image ? image.slice(0, 100) : 'none', settingsHash: JSON.stringify(currentSettings) };

  return runGeminiRequest(async (signal) => {
      const response = await ai.models.generateContent({
        model: CHAT_MODEL,
        contents: { parts: parts },
        config: { 
            systemInstruction,
            tools: [{ googleSearch: {} }], // Enable Grounding
            thinkingConfig: { thinkingBudget: 1024 } // Enable Thinking Mode for deeper reasoning
        }
      });
      
      let text = response.text || "I couldn't generate a response.";

      // Extract Grounding Chunks (Mandatory when using Google Search)
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
          const sources = chunks.map((c: any) => c.web?.uri).filter(Boolean);
          if (sources.length > 0) {
              text += "\n\nSources:\n" + sources.map((s: string) => `- ${s}`).join("\n");
          }
      }

      return text;
  }, requestPayload);
};