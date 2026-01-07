# AI Layer

© OpenOps Studio
Created by Mamdouh Aboammar
LinkedIn: <https://www.linkedin.com/in/mamdouh-aboammar>

---

## Purpose

The unified AI layer provides a single interface for all Gemini AI operations across PixelForge Studio.

## Directory Structure

```
ai/
├── client/              # Core AI client, model routing, retry policies
│   ├── GeminiClient.ts  # Main Gemini client wrapper
│   ├── aiClient.ts      # Generic AI client
│   ├── ModelRouter.ts   # Model selection by task type
│   ├── RateLimiter.ts   # Request rate limiting
│   └── RetryPolicy.ts   # Retry with exponential backoff
├── errors/              # AI-specific error handling
│   ├── aiError.normalizer.ts
│   ├── aiError.reporter.ts
│   └── aiError.types.ts
├── prompts/             # Centralized prompt registry
│   ├── director.prompts.ts
│   ├── enhancer.prompts.ts
│   ├── generator.prompts.ts
│   ├── mockup.prompts.ts
│   ├── stage.prompts.ts
│   └── upscaler.prompts.ts
└── schemas/             # Zod validation schemas
    ├── analysis.schema.ts
    ├── common.schema.ts
    └── director.schema.ts
```

## Usage

```typescript
import { geminiClient, getUpscalePrompt, parseImageAnalysis } from './ai';

// Text generation with schema validation
const result = await geminiClient.generateText({
  task: 'analysis',
  prompt: getAnalyzeQualityPrompt(),
  image: base64Image,
  schema: ImageAnalysisSchema,
});

// Image generation
const imageResult = await geminiClient.generateImage({
  task: 'image-edit',
  prompt: getUpscalePrompt({ scale: '2x', preset: 'photo' }),
  image: base64Image,
});
```

## Contracts

- **All AI calls go through `geminiClient`** - Never call Gemini APIs directly
- **All responses must be validated** - Use Zod schemas for structured output
- **Rate limiting is automatic** - Client handles request throttling
- **Retries are automatic** - Transient failures are retried with backoff

## Do / Don't

| Do | Don't |
|----|-------|
| Use `geminiClient.generateText()` for analysis | Call fetch() directly to Gemini |
| Import prompts from `./prompts` | Hardcode prompts in components |
| Use schema validation for AI responses | Trust AI output without validation |
| Handle AI errors gracefully | Let AI errors crash the app |

## Failure Modes

| Error | Cause | Resolution |
|-------|-------|------------|
| `RATE_LIMITED` | Too many requests | Wait and retry (automatic) |
| `SAFETY_BLOCKED` | Content blocked by filters | Adjust prompt |
| `VALIDATION_ERROR` | AI output didn't match schema | Check schema or prompt |
| `AUTH_ERROR` | Missing/invalid API key | Check VITE_GEMINI_API_KEY |
