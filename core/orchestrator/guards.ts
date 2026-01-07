/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Orchestrator - Guards
 * 
 * Guards determine if an event should be processed.
 * They can block events and emit rejection reasons.
 */

import type { AppEvent, OrchestratorContext } from './context';

// ============================================
// Guard Types
// ============================================
export interface GuardResult {
    allowed: boolean;
    reason?: string;
}

export type Guard = (
    event: AppEvent,
    ctx: OrchestratorContext
) => GuardResult | Promise<GuardResult>;

export interface GuardRegistration {
    guard: Guard;
    types?: string[];        // Specific types to guard (empty = all)
    channels?: string[];     // Specific channels to guard
    feature?: string;        // Feature that registered this guard
}

// ============================================
// Guard Registry
// ============================================
const guards: GuardRegistration[] = [];

/**
 * Register a guard
 */
export function registerGuard(registration: GuardRegistration): () => void {
    guards.push(registration);
    return () => {
        const index = guards.indexOf(registration);
        if (index > -1) {
            guards.splice(index, 1);
        }
    };
}

/**
 * Run all applicable guards for an event
 */
export async function runGuards(
    event: AppEvent,
    ctx: OrchestratorContext
): Promise<GuardResult> {
    for (const reg of guards) {
        // Check if guard applies to this event
        if (reg.types && reg.types.length > 0 && !reg.types.includes(event.type)) {
            continue;
        }
        if (reg.channels && reg.channels.length > 0 && event.channel && !reg.channels.includes(event.channel)) {
            continue;
        }

        try {
            const result = await reg.guard(event, ctx);
            if (!result.allowed) {
                return result;
            }
        } catch (error) {
            console.error(`[Guards] Error in guard:`, error);
            return {
                allowed: false,
                reason: `Guard error: ${(error as Error).message}`,
            };
        }
    }

    return { allowed: true };
}

/**
 * Clear guards for a feature
 */
export function clearFeatureGuards(feature: string): void {
    for (let i = guards.length - 1; i >= 0; i--) {
        if (guards[i].feature === feature) {
            guards.splice(i, 1);
        }
    }
}

/**
 * Clear all guards (for testing)
 */
export function clearAllGuards(): void {
    guards.length = 0;
}

// ============================================
// Built-in Guards
// ============================================

/**
 * Guard that requires a project ID
 */
export const requireProjectGuard: Guard = (event, ctx) => {
    const projectId = event.meta?.projectId || ctx.getProjectId();
    if (!projectId) {
        return {
            allowed: false,
            reason: 'Project ID is required for this action',
        };
    }
    return { allowed: true };
};

/**
 * Guard that requires a tool ID
 */
export const requireToolGuard: Guard = (event, ctx) => {
    const toolId = event.meta?.toolId || ctx.getToolId();
    if (!toolId) {
        return {
            allowed: false,
            reason: 'Tool ID is required for this action',
        };
    }
    return { allowed: true };
};

/**
 * Guard that checks for duplicate pending operations
 */
export function createNoDuplicatePendingGuard(getKey: (event: AppEvent) => string): Guard {
    const pending = new Set<string>();

    return (event, ctx) => {
        const key = getKey(event);

        if (pending.has(key)) {
            return {
                allowed: false,
                reason: `Operation already in progress: ${key}`,
            };
        }

        // Mark as pending (should be cleared on COMPLETED/FAILED)
        pending.add(key);

        // Auto-clear after timeout (failsafe)
        setTimeout(() => pending.delete(key), 60000);

        return { allowed: true };
    };
}

/**
 * Create a cooldown guard
 */
export function createCooldownGuard(
    cooldownMs: number,
    getKey: (event: AppEvent) => string = (e) => e.type
): Guard {
    const lastExecution = new Map<string, number>();

    return (event, ctx) => {
        const key = getKey(event);
        const now = Date.now();
        const last = lastExecution.get(key);

        if (last && (now - last) < cooldownMs) {
            return {
                allowed: false,
                reason: `Please wait ${Math.ceil((cooldownMs - (now - last)) / 1000)}s before trying again`,
            };
        }

        lastExecution.set(key, now);
        return { allowed: true };
    };
}
