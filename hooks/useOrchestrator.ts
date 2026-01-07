/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge - useOrchestrator Hook
 * 
 * Initializes the orchestrator once per app.
 * Call this at the app root level.
 */

import { useEffect, useRef, useState } from 'react';
import { orchestrator } from '../core/orchestrator';
import { snapshotsRepo } from '../data/repos/snapshots.repo';
import { registerStageFeature } from '../modules/stage/events/stage.register';
import { registerDirectorFeature } from '../modules/creative-director/events/director.register';
import { logger } from '../utils/logger';

export interface OrchestratorStatus {
    initialized: boolean;
    features: string[];
    stats: {
        types: number;
        handlers: number;
    };
}

/**
 * Initialize the orchestrator
 * Call this once at the app root level
 */
export function useOrchestrator(): OrchestratorStatus {
    const initializedRef = useRef(false);
    const unregisterFnsRef = useRef<(() => void)[]>([]);
    const [status, setStatus] = useState<OrchestratorStatus>({
        initialized: false,
        features: [],
        stats: { types: 0, handlers: 0 },
    });

    useEffect(() => {
        if (initializedRef.current) {
            return;
        }

        // Initialize orchestrator with repos
        orchestrator.initialize({
            snapshots: snapshotsRepo,
        });

        // Register features
        const features: string[] = [];

        try {
            unregisterFnsRef.current.push(registerStageFeature());
            features.push('stage');
        } catch (e) {
            logger.core.error('Failed to register Stage', e);
        }

        try {
            unregisterFnsRef.current.push(registerDirectorFeature());
            features.push('creative-director');
        } catch (e) {
            logger.core.error('Failed to register Director', e);
        }

        // Update status
        const orchestratorStats = orchestrator.getStats();
        setStatus({
            initialized: true,
            features,
            stats: {
                types: orchestratorStats.router.types,
                handlers: orchestratorStats.router.handlers,
            },
        });

        initializedRef.current = true;

        logger.core.info('Orchestrator initialization complete', {
            features,
            ...orchestratorStats,
        });

        // Cleanup on unmount (unlikely for app root)
        return () => {
            unregisterFnsRef.current.forEach(fn => fn());
            orchestrator.dispose();
            initializedRef.current = false;
        };
    }, []);

    return status;
}

/**
 * Get orchestrator status without initializing
 */
export function useOrchestratorStatus(): OrchestratorStatus {
    const stats = orchestrator.getStats();
    return {
        initialized: orchestrator.isInitialized(),
        features: [],
        stats: {
            types: stats.router.types,
            handlers: stats.router.handlers,
        },
    };
}

export default useOrchestrator;
