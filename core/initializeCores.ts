/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Core Initialization v2
 * 
 * Initializes all v2 Core modules with the unified AI layer.
 * Import this file once at app startup.
 * 
 * @module core/initializeCores
 */

import { UpscalerCoreV2 } from '../modules/upscaler/UpscalerCore';
import { EnhancerCoreV2 } from '../modules/enhancer/EnhancerCore';
import { GeneratorCoreV2 } from '../modules/generator/GeneratorCore';
import { ReferenceCoreV2 } from '../modules/reference/ReferenceCore';
import { ConceptsCoreV2 } from '../modules/concepts/ConceptsCore';
import { IconsmithCore } from '../modules/iconsmith/IconsmithCore';
import { MockupsSpacesCore } from '../modules/mockups-spaces/MockupsSpacesCore';
import { MockupCoreV2 } from '../modules/mockup/MockupCore';
import { logger } from '../utils/logger';

// ============================================
// Initialization State
// ============================================

let isInitialized = false;

// ============================================
// Public API
// ============================================

/**
 * Initialize all v2 Core modules 
 * Call this once at app startup (e.g., in main.tsx or App.tsx useEffect)
 */
export function initializeAllCores(): void {
    if (isInitialized) {
        logger.core.debug('Already initialized, skipping');
        return;
    }

    logger.core.info('Initializing all Core modules...');

    // Setup all cores
    UpscalerCoreV2.setup();
    EnhancerCoreV2.setup();
    GeneratorCoreV2.setup();
    ReferenceCoreV2.setup();
    ConceptsCoreV2.setup();
    IconsmithCore.setup();
    MockupsSpacesCore.setup();
    MockupCoreV2.setup();

    isInitialized = true;
    logger.core.info('All Core modules initialized ✓');
}

/**
 * Cleanup all v2 Core modules
 * Call this on app unmount for proper cleanup
 */
export function cleanupAllCores(): void {
    if (!isInitialized) {
        logger.core.debug('Not initialized, nothing to cleanup');
        return;
    }

    logger.core.info('Cleaning up all Core modules...');

    UpscalerCoreV2.cleanup();
    EnhancerCoreV2.cleanup();
    GeneratorCoreV2.cleanup();
    ReferenceCoreV2.cleanup();
    ConceptsCoreV2.cleanup();
    IconsmithCore.cleanup();
    MockupsSpacesCore.cleanup();
    MockupCoreV2.cleanup();

    isInitialized = false;
    logger.core.info('All Core modules cleaned up ✓');
}

/**
 * Check if cores are initialized
 */
export function areCoresInitialized(): boolean {
    return isInitialized;
}

// ============================================
// Export individual cores for direct access
// ============================================

export {
    UpscalerCoreV2,
    EnhancerCoreV2,
    GeneratorCoreV2,
    ReferenceCoreV2,
    ConceptsCoreV2,
    IconsmithCore,
    MockupsSpacesCore,
    MockupCoreV2,
};

// ============================================
// Export events from all cores
// ============================================

export { UPSCALER_EVENTS } from '../modules/upscaler/UpscalerCore';
export { ENHANCER_EVENTS } from '../modules/enhancer/EnhancerCore';
export { GENERATOR_EVENTS } from '../modules/generator/GeneratorCore';
export { REFERENCE_EVENTS } from '../modules/reference/ReferenceCore';
export { CONCEPTS_EVENTS } from '../modules/concepts/ConceptsCore';
export { ICONSMITH_EVENTS } from '../modules/iconsmith/events/iconsmith.events';
export { MOCKUPS_SPACES_EVENTS } from '../modules/mockups-spaces/events/events';
export { MOCKUP_EVENTS } from '../modules/mockup/MockupCore';