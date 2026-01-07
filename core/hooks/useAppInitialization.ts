/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module AppInitialization
 * @responsibility Global Application Initialization
 * @owner Core Team
 * @includes AI Cores Init, Storage GC, Shortcuts Engine
 */

import { useEffect } from 'react';
import { initializeAllCores, cleanupAllCores } from '../initializeCores';
import { logger } from '../../utils/logger';
import { useShortcutOrchestrator } from '../shortcuts/ShortcutOrchestrator';
import { useOrchestrator } from '../../hooks/useOrchestrator';

export function useAppInitialization() {
    // Initialize Shortcuts Engine
    useShortcutOrchestrator();

    // Initialize Event Bus Orchestrator
    const orchestratorStatus = useOrchestrator();

    // Initialize V2 Unified AI Layer Cores and Storage GC
    useEffect(() => {
        initializeAllCores();
        logger.core.info('V2 AI Cores initialized');

        // Initialize Storage GC scheduler
        import('../../modules/stage/vault/StageVaultGC').then(({ startScheduledGC, stopScheduledGC }) => {
            startScheduledGC();
            logger.storage?.info('Storage GC scheduler started');

            // Store cleanup reference
            (window as any).__stopStorageGC = stopScheduledGC;
        }).catch(err => {
            logger.storage?.warn('Failed to initialize storage GC', err);
        });

        return () => {
            cleanupAllCores();
            logger.core.info('V2 AI Cores cleaned up');

            // Cleanup GC scheduler
            if ((window as any).__stopStorageGC) {
                (window as any).__stopStorageGC();
                delete (window as any).__stopStorageGC;
            }
        };
    }, []);

    // Log orchestrator status in dev
    useEffect(() => {
        if (orchestratorStatus.initialized) {
            logger.core.info('Orchestrator ready', orchestratorStatus);
        }
    }, [orchestratorStatus.initialized]);

    return { orchestratorStatus };
}
