/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Creative Director - Feature Registration
 * 
 * Registers all Director event handlers and guards with the orchestrator.
 */

import { createFeatureRegistrar, registerGuard, createCooldownGuard } from '../../../core/orchestrator';
import { DirectorEventTypes } from './director.events';
import {
    handleToolOpened,
    handleToolClosed,
    handleBriefSubmitted,
    handleClarificationRequested,
    handleStrategyRequested,
    handleStrategyLocked,
    handleMoodboardRequested,
} from './director.handlers';

const FEATURE_NAME = 'creative-director';

// ============================================
// Guards
// ============================================

/**
 * Minimum brief length guard
 */
const briefLengthGuard = (event: any) => {
    if (event.type === DirectorEventTypes.BriefSubmitted) {
        const brief = event.payload?.brief || '';
        if (brief.length < 10) {
            return {
                allowed: false,
                reason: 'Brief must be at least 10 characters',
            };
        }
    }
    return { allowed: true };
};

/**
 * Session ID required guard
 */
const sessionRequiredGuard = (event: any) => {
    const sessionId = event.payload?.sessionId;
    if (!sessionId) {
        return {
            allowed: false,
            reason: 'Session ID is required',
        };
    }
    return { allowed: true };
};

// ============================================
// Registration
// ============================================

/**
 * Register the Creative Director feature
 */
export function registerDirectorFeature(): () => void {
    console.log(`[Director] Registering feature...`);

    // Create feature registrar
    const registrar = createFeatureRegistrar(FEATURE_NAME);

    // Register guards
    const unregisterGuards: (() => void)[] = [];

    // Session guard for all Director events
    unregisterGuards.push(registerGuard({
        guard: sessionRequiredGuard,
        types: Object.values(DirectorEventTypes),
        feature: FEATURE_NAME,
    }));

    // Brief length guard
    unregisterGuards.push(registerGuard({
        guard: briefLengthGuard,
        types: [DirectorEventTypes.BriefSubmitted],
        feature: FEATURE_NAME,
    }));

    // AI cooldown guards (5 seconds between calls)
    unregisterGuards.push(registerGuard({
        guard: createCooldownGuard(5000, (e) => `ai:${(e.payload as { sessionId?: string })?.sessionId}`),
        types: [
            DirectorEventTypes.ClarificationRequested,
            DirectorEventTypes.StrategyRequested,
            DirectorEventTypes.MoodboardRequested,
        ],
        feature: FEATURE_NAME,
    }));

    // Register handlers
    registrar.on(DirectorEventTypes.ToolOpened, handleToolOpened);
    registrar.on(DirectorEventTypes.ToolClosed, handleToolClosed);
    registrar.on(DirectorEventTypes.BriefSubmitted, handleBriefSubmitted);
    registrar.on(DirectorEventTypes.ClarificationRequested, handleClarificationRequested);
    registrar.on(DirectorEventTypes.StrategyRequested, handleStrategyRequested);
    registrar.on(DirectorEventTypes.StrategyLocked, handleStrategyLocked);
    registrar.on(DirectorEventTypes.MoodboardRequested, handleMoodboardRequested);

    console.log(`[Director] Feature registered with ${Object.keys(DirectorEventTypes).length} event types`);

    // Return unregister function
    return () => {
        unregisterGuards.forEach(fn => fn());
        registrar.unregister();
        console.log(`[Director] Feature unregistered`);
    };
}

// ============================================
// Re-export for convenience
// ============================================
export { DirectorEventTypes } from './director.events';
export type { DirectorEvent } from './director.events';
