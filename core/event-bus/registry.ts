/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Event Bus - Event Registry
 * 
 * Central registry of all valid event types.
 * Used by validator middleware to reject unknown events.
 */

import { SystemEventTypes } from './types';

// ============================================
// Registry Storage
// ============================================
const registeredEventTypes = new Set<string>();

// ============================================
// Register System Events
// ============================================
Object.values(SystemEventTypes).forEach(type => {
    registeredEventTypes.add(type);
});

// ============================================
// Registration Functions
// ============================================

/**
 * Register a single event type
 */
export function registerEventType(type: string): void {
    registeredEventTypes.add(type);
}

/**
 * Register multiple event types from an object
 */
export function registerEventTypes(types: Record<string, string>): void {
    Object.values(types).forEach(type => {
        registeredEventTypes.add(type);
    });
}

/**
 * Check if an event type is registered
 */
export function isEventTypeRegistered(type: string): boolean {
    return registeredEventTypes.has(type);
}

/**
 * Get all registered event types
 */
export function getRegisteredEventTypes(): string[] {
    return Array.from(registeredEventTypes);
}

/**
 * Clear registry (for testing)
 */
export function clearRegistry(): void {
    registeredEventTypes.clear();
    // Re-add system events
    Object.values(SystemEventTypes).forEach(type => {
        registeredEventTypes.add(type);
    });
}
