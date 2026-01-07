/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Interaction Layer - Metrics Tracker
 * 
 * Development-only performance metrics for monitoring interaction
 * performance. Tracks move events, rAF applies, and frame timing.
 */

import type { InteractionMetrics, MetricsSnapshot } from './interaction.types';
import { setOnApplyCallback } from './interaction.scheduler';

// ============================================
// Metrics State
// ============================================

let metrics: InteractionMetrics = createInitialMetrics();
let isTracking = false;
let frameTimes: number[] = [];
let lastFrameTime = 0;

function createInitialMetrics(): InteractionMetrics {
    return {
        moveEventsCount: 0,
        rafAppliesCount: 0,
        commitsCount: 0,
        avgFrameTime: 16.67,
        maxFrameTime: 0,
        startedAt: 0,
    };
}

// ============================================
// Metrics API
// ============================================

/**
 * Start tracking interaction metrics
 */
export function startMetricsTracking(): void {
    if (isTracking) return;

    metrics = createInitialMetrics();
    metrics.startedAt = performance.now();
    frameTimes = [];
    lastFrameTime = performance.now();
    isTracking = true;

    // Hook into the rAF scheduler
    setOnApplyCallback(recordRafApply);

    if (import.meta.env?.DEV) {
        console.debug('[InteractionMetrics] Tracking started');
    }
}

/**
 * Stop tracking interaction metrics
 */
export function stopMetricsTracking(): void {
    if (!isTracking) return;

    isTracking = false;
    setOnApplyCallback(null);

    if (import.meta.env?.DEV) {
        console.debug('[InteractionMetrics] Tracking stopped');
    }
}

/**
 * Check if metrics tracking is active
 */
export function isMetricsTrackingActive(): boolean {
    return isTracking;
}

/**
 * Record a move event (called on every pointermove)
 */
export function recordMoveEvent(): void {
    if (!isTracking) return;
    metrics.moveEventsCount++;
}

/**
 * Record a rAF apply (called by scheduler)
 */
function recordRafApply(): void {
    if (!isTracking) return;

    const now = performance.now();
    const frameTime = now - lastFrameTime;
    lastFrameTime = now;

    metrics.rafAppliesCount++;

    // Track frame times for average calculation
    frameTimes.push(frameTime);
    if (frameTimes.length > 60) {
        frameTimes.shift(); // Keep last 60 samples
    }

    // Update max frame time
    if (frameTime > metrics.maxFrameTime) {
        metrics.maxFrameTime = frameTime;
    }

    // Calculate average
    metrics.avgFrameTime = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
}

/**
 * Record a commit event
 */
export function recordCommit(): void {
    if (!isTracking) return;
    metrics.commitsCount++;
}

/**
 * Get a snapshot of current metrics
 */
export function getMetricsSnapshot(): MetricsSnapshot {
    const duration = isTracking ? performance.now() - metrics.startedAt : 0;
    const seconds = duration / 1000;

    return {
        ...metrics,
        duration,
        moveEventsPerSecond: seconds > 0 ? metrics.moveEventsCount / seconds : 0,
        rafAppliesPerSecond: seconds > 0 ? metrics.rafAppliesCount / seconds : 0,
    };
}

/**
 * Reset all metrics
 */
export function resetMetrics(): void {
    metrics = createInitialMetrics();
    frameTimes = [];
    lastFrameTime = performance.now();
}

// ============================================
// Metrics Display Component Data
// ============================================

/**
 * Format metrics for display
 */
export function formatMetricsForDisplay(): {
    moveEvents: string;
    rafApplies: string;
    commits: string;
    avgFrameTime: string;
    maxFrameTime: string;
    efficiency: string;
} {
    const snapshot = getMetricsSnapshot();

    // Calculate efficiency (lower is better - fewer rAF applies per move event)
    const efficiency = snapshot.moveEventsCount > 0
        ? ((snapshot.rafAppliesCount / snapshot.moveEventsCount) * 100).toFixed(1)
        : '0';

    return {
        moveEvents: `${Math.round(snapshot.moveEventsPerSecond)}/s`,
        rafApplies: `${Math.round(snapshot.rafAppliesPerSecond)}/s`,
        commits: `${snapshot.commitsCount}`,
        avgFrameTime: `${snapshot.avgFrameTime.toFixed(1)}ms`,
        maxFrameTime: `${snapshot.maxFrameTime.toFixed(1)}ms`,
        efficiency: `${efficiency}%`,
    };
}

// ============================================
// Console Logging
// ============================================

/**
 * Log current metrics to console (dev only)
 */
export function logMetricsToConsole(): void {
    if (!import.meta.env?.DEV) return;

    const snapshot = getMetricsSnapshot();

    console.group('[Interaction Metrics]');
    console.log('Duration:', Math.round(snapshot.duration), 'ms');
    console.log('Move Events:', snapshot.moveEventsCount);
    console.log('Move Events/s:', Math.round(snapshot.moveEventsPerSecond));
    console.log('rAF Applies:', snapshot.rafAppliesCount);
    console.log('rAF Applies/s:', Math.round(snapshot.rafAppliesPerSecond));
    console.log('Commits:', snapshot.commitsCount);
    console.log('Avg Frame Time:', snapshot.avgFrameTime.toFixed(2), 'ms');
    console.log('Max Frame Time:', snapshot.maxFrameTime.toFixed(2), 'ms');
    console.groupEnd();
}

// ============================================
// Performance Warnings
// ============================================

/**
 * Check for performance issues and log warnings
 */
export function checkPerformanceIssues(): string[] {
    const snapshot = getMetricsSnapshot();
    const issues: string[] = [];

    // Check for low rAF efficiency (should be batching well)
    if (snapshot.moveEventsCount > 0) {
        const ratio = snapshot.rafAppliesCount / snapshot.moveEventsCount;
        if (ratio > 0.5) {
            issues.push('High rAF/move ratio - batching may not be effective');
        }
    }

    // Check for frame drops (frames taking longer than 32ms - missing 30fps)
    if (snapshot.maxFrameTime > 32) {
        issues.push(`Frame drop detected - max frame time ${snapshot.maxFrameTime.toFixed(1)}ms`);
    }

    // Check for excessive commits (should be 1 per interaction)
    if (snapshot.duration > 0 && snapshot.commitsCount > snapshot.duration / 100) {
        issues.push('High commit rate - interactions may not be batched correctly');
    }

    return issues;
}