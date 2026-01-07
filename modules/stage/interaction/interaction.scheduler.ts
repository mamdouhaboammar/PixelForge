/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Interaction Layer - rAF Scheduler
 * 
 * Batches visual updates using requestAnimationFrame to ensure
 * we only apply one update per frame, regardless of how many
 * pointer events fire.
 */

import type { ScheduledCallback, SchedulerState } from './interaction.types';

// ============================================
// Scheduler State
// ============================================

const schedulerState: SchedulerState = {
    pendingCallback: null,
    frameId: null,
    lastFrameTime: 0,
};

// Metrics tracking (for dev mode)
let rafApplyCount = 0;
let onApplyCallback: (() => void) | null = null;

// ============================================
// Core Scheduler API
// ============================================

/**
 * Schedule a callback to run on the next animation frame
 * If multiple calls happen before the frame, only the latest callback runs
 * 
 * @param callback - Function to execute on next frame
 */
export function scheduleUpdate(callback: ScheduledCallback): void {
    // Store the latest callback (overwrites previous)
    schedulerState.pendingCallback = callback;

    // Only request a new frame if we don't have one pending
    if (schedulerState.frameId === null) {
        schedulerState.frameId = requestAnimationFrame(executeFrame);
    }
}

/**
 * Execute the pending callback on animation frame
 */
function executeFrame(timestamp: number): void {
    // Calculate frame time for metrics
    const frameTime = schedulerState.lastFrameTime > 0
        ? timestamp - schedulerState.lastFrameTime
        : 16.67;
    schedulerState.lastFrameTime = timestamp;

    // Clear frame ID before executing (allows new schedules during callback)
    schedulerState.frameId = null;

    // Execute the pending callback
    const callback = schedulerState.pendingCallback;
    schedulerState.pendingCallback = null;

    if (callback) {
        try {
            callback();
            rafApplyCount++;

            // Notify metrics tracker
            if (onApplyCallback) {
                onApplyCallback();
            }
        } catch (e) {
            console.error('[InteractionScheduler] Error in scheduled callback:', e);
        }
    }
}

/**
 * Cancel any pending scheduled updates
 */
export function cancelAllUpdates(): void {
    if (schedulerState.frameId !== null) {
        cancelAnimationFrame(schedulerState.frameId);
        schedulerState.frameId = null;
    }
    schedulerState.pendingCallback = null;
}

/**
 * Check if there's a pending update scheduled
 * 
 * @returns Whether an update is pending
 */
export function hasPendingUpdate(): boolean {
    return schedulerState.pendingCallback !== null;
}

// ============================================
// Metrics API (Dev Only)
// ============================================

/**
 * Get the count of rAF applies since startup
 * 
 * @returns Number of rAF callbacks executed
 */
export function getRafApplyCount(): number {
    return rafApplyCount;
}

/**
 * Reset the rAF apply counter
 */
export function resetRafApplyCount(): void {
    rafApplyCount = 0;
}

/**
 * Set a callback to be invoked on each rAF apply
 * Used for metrics tracking
 * 
 * @param callback - Callback to invoke
 */
export function setOnApplyCallback(callback: (() => void) | null): void {
    onApplyCallback = callback;
}

// ============================================
// Utility: Throttled Callback Factory
// ============================================

/**
 * Create a throttled version of a callback that only executes once per frame
 * 
 * @param callback - The callback to throttle
 * @returns Throttled callback function
 */
export function createThrottledCallback<T extends (...args: any[]) => void>(
    callback: T
): (...args: Parameters<T>) => void {
    let latestArgs: Parameters<T> | null = null;
    let frameId: number | null = null;

    const executeThrottled = () => {
        frameId = null;
        if (latestArgs !== null) {
            callback(...latestArgs);
            latestArgs = null;
        }
    };

    return (...args: Parameters<T>) => {
        latestArgs = args;
        if (frameId === null) {
            frameId = requestAnimationFrame(executeThrottled);
        }
    };
}

/**
 * Create a debounced callback for low-priority updates
 * 
 * @param callback - The callback to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced callback function
 */
export function createDebouncedCallback<T extends (...args: any[]) => void>(
    callback: T,
    delay: number
): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return (...args: Parameters<T>) => {
        if (timeoutId !== null) {
            clearTimeout(timeoutId);
        }
        timeoutId = setTimeout(() => {
            callback(...args);
            timeoutId = null;
        }, delay);
    };
}

// ============================================
// Reset (for testing)
// ============================================

/**
 * Reset the scheduler state (for testing)
 */
export function resetScheduler(): void {
    cancelAllUpdates();
    schedulerState.lastFrameTime = 0;
    rafApplyCount = 0;
    onApplyCallback = null;
}
