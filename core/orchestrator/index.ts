/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Orchestrator - Main Export
 * 
 * This is the ONLY wiring file for the orchestrator.
 */

// Core
export { orchestrator } from './orchestrator';
export { router, registerHandlers, createFeatureRegistrar, type EventHandler, type HandlerRegistration } from './router';
export {
    createContext,
    getContext,
    setCurrentEvent,
    type OrchestratorContext,
    type SnapshotRepository,
    type Snapshot,
    type AIService,
    type EmitFn,
    type AppEvent,
    type EventChannel,
} from './context';

// Guards
export {
    registerGuard,
    runGuards,
    clearFeatureGuards,
    clearAllGuards,
    requireProjectGuard,
    requireToolGuard,
    createNoDuplicatePendingGuard,
    createCooldownGuard,
    type Guard,
    type GuardResult,
    type GuardRegistration,
} from './guards';

// Effects
export {
    shouldSnapshot,
    createSnapshot,
    restoreSnapshot,
    logEvent,
    logError,
    debouncedSave,
    onNotification,
    showNotification,
    showSuccess,
    showError,
    type Notification,
    type NotificationType,
} from './effects';
