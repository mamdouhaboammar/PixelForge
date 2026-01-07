/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Creative Director - Event Handlers
 * 
 * Business logic handlers for Director events.
 * These handlers call services and emit lifecycle events.
 */

import type { OrchestratorContext } from '../../../core/orchestrator';
import { DirectorEventTypes, type DirectorEvent } from './director.events';
import { BriefIntelligence } from '../ai/BriefIntelligence';
import { logger } from '../../../utils/logger';

// ============================================
// Tool Lifecycle
// ============================================

export async function handleToolOpened(
    event: DirectorEvent & { type: typeof DirectorEventTypes.ToolOpened },
    ctx: OrchestratorContext
): Promise<void> {
    const { sessionId, isResuming } = event.payload;
    logger.director.info(`Tool opened - Session: ${sessionId}, Resuming: ${isResuming}`);
}

export async function handleToolClosed(
    event: DirectorEvent & { type: typeof DirectorEventTypes.ToolClosed },
    ctx: OrchestratorContext
): Promise<void> {
    const { sessionId } = event.payload;
    logger.director.info(`Tool closed - Session: ${sessionId}`);
}

// ============================================
// Brief Handlers
// ============================================

export async function handleBriefSubmitted(
    event: DirectorEvent & { type: typeof DirectorEventTypes.BriefSubmitted },
    ctx: OrchestratorContext
): Promise<void> {
    const { sessionId, brief } = event.payload;
    logger.director.info(`Brief submitted - Session: ${sessionId}`);

    // Emit started event
    ctx.emit(DirectorEventTypes.ClarificationStarted, 'DIRECTOR', { sessionId });

    try {
        // Call AI service for analysis and questions in parallel
        const [analysis, questions] = await Promise.all([
            BriefIntelligence.analyzeBrief(brief),
            BriefIntelligence.getClarificationQuestions(brief),
        ]);

        // Emit completion event with results
        ctx.emit(DirectorEventTypes.ClarificationCompleted, 'DIRECTOR', {
            sessionId,
            questions: questions.map(q => q.question),
            analysis,
        });

        logger.director.info(`Brief analysis complete - ${questions.length} questions generated`);
    } catch (error) {
        logger.director.error('Brief analysis failed:', error);
        ctx.emit(DirectorEventTypes.ClarificationFailed, 'DIRECTOR', {
            sessionId,
            error: (error as Error).message,
        });
    }
}

// ============================================
// Clarification Handlers
// ============================================

export async function handleClarificationRequested(
    event: DirectorEvent & { type: typeof DirectorEventTypes.ClarificationRequested },
    ctx: OrchestratorContext
): Promise<void> {
    const { sessionId, brief } = event.payload;
    logger.director.info(` Clarification requested for session: ${sessionId}`);

    ctx.emit(DirectorEventTypes.ClarificationStarted, 'DIRECTOR', { sessionId });

    try {
        const questions = await BriefIntelligence.getClarificationQuestions(brief);

        ctx.emit(DirectorEventTypes.ClarificationCompleted, 'DIRECTOR', {
            sessionId,
            questions: questions.map(q => q.question),
        });
    } catch (error) {
        ctx.emit(DirectorEventTypes.ClarificationFailed, 'DIRECTOR', {
            sessionId,
            error: (error as Error).message,
        });
    }
}

// ============================================
// Strategy Handlers
// ============================================

export async function handleStrategyRequested(
    event: DirectorEvent & { type: typeof DirectorEventTypes.StrategyRequested },
    ctx: OrchestratorContext
): Promise<void> {
    const { sessionId, briefWithAnswers } = event.payload;
    logger.director.info(` Strategy requested for session: ${sessionId}`);

    ctx.emit(DirectorEventTypes.StrategyStarted, 'DIRECTOR', { sessionId });

    try {
        // Import dynamically to avoid circular deps
        const { StrategyEngine } = await import('../ai/StrategyEngine');

        // First analyze the brief to get analysis for strategy generation
        const analysis = await BriefIntelligence.analyzeBrief(briefWithAnswers);
        const strategy = await StrategyEngine.generateStrategy(briefWithAnswers, analysis);

        ctx.emit(DirectorEventTypes.StrategyCompleted, 'DIRECTOR', {
            sessionId,
            strategy: {
                direction: strategy.coreIdea?.description || 'Creative direction',
                colorPalette: strategy.visualLanguage?.keywords || [],
                typography: strategy.visualLanguage?.style || 'Modern',
                moodKeywords: strategy.themes || [],
            },
        });

        logger.director.info(` Strategy generated for session: ${sessionId}`);
    } catch (error) {
        logger.director.error(' Strategy generation failed:', error);
        ctx.emit(DirectorEventTypes.StrategyFailed, 'DIRECTOR', {
            sessionId,
            error: (error as Error).message,
        });
    }
}

export async function handleStrategyLocked(
    event: DirectorEvent & { type: typeof DirectorEventTypes.StrategyLocked },
    ctx: OrchestratorContext
): Promise<void> {
    const { sessionId, strategy } = event.payload;
    logger.director.info(` Strategy locked for session: ${sessionId}`);

    // Trigger snapshot for undo/redo
    ctx.data.snapshotState = {
        sessionId,
        strategy,
        action: 'strategy_locked',
        timestamp: Date.now(),
    };
}

// ============================================
// Moodboard Handlers
// ============================================

export async function handleMoodboardRequested(
    event: DirectorEvent & { type: typeof DirectorEventTypes.MoodboardRequested },
    ctx: OrchestratorContext
): Promise<void> {
    const { sessionId, strategy } = event.payload;
    logger.director.info(` Moodboard requested for session: ${sessionId}`);

    ctx.emit(DirectorEventTypes.MoodboardStarted, 'DIRECTOR', { sessionId });

    try {
        // Import unified AI layer dynamically to avoid circular deps
        const { geminiClient, getAssetPrompt } = await import('../../../ai');

        // Generate moodboard images using prompts based on strategy
        const prompts = strategy.moodKeywords.map((keyword: string) =>
            getAssetPrompt(`${strategy.direction}, ${keyword}, professional photography, high quality`)
        );

        const images: Array<{ id: string; url: string; prompt: string }> = [];

        // Generate images sequentially with progress updates
        for (let i = 0; i < prompts.length; i++) {
            ctx.emit(DirectorEventTypes.MoodboardProgress, 'DIRECTOR', {
                sessionId,
                progress: Math.round(((i + 1) / prompts.length) * 100),
                currentStep: `Generating image ${i + 1} of ${prompts.length}`,
            });

            try {
                // Generate REAL image using unified AI layer
                const result = await geminiClient.generateImage({
                    task: 'image-generation',
                    prompt: prompts[i],
                    toolId: 'creative-director',
                });

                if (result.success && result.data) {
                    images.push({
                        id: crypto.randomUUID(),
                        url: result.data,
                        prompt: prompts[i],
                    });
                } else {
                    logger.director.warn(` Image ${i + 1} failed: ${result.error}`);
                    // Push placeholder for failed image
                    images.push({
                        id: crypto.randomUUID(),
                        url: '',
                        prompt: prompts[i],
                    });
                }
            } catch (imgError) {
                logger.director.warn(` Image ${i + 1} generation error:`, imgError);
                images.push({
                    id: crypto.randomUUID(),
                    url: '',
                    prompt: prompts[i],
                });
            }
        }

        ctx.emit(DirectorEventTypes.MoodboardCompleted, 'DIRECTOR', {
            sessionId,
            images,
        });

        logger.director.info(` Moodboard complete - ${images.filter(i => i.url).length}/${images.length} images generated`);
    } catch (error) {
        logger.director.error(' Moodboard generation failed:', error);
        ctx.emit(DirectorEventTypes.MoodboardFailed, 'DIRECTOR', {
            sessionId,
            error: (error as Error).message,
        });
    }
}

