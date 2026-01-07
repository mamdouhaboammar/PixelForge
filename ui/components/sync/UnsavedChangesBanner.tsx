/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { useSyncStore, syncCoordinator } from '../../../runtime/state-sync/sync.coordinator';
import { Outbox } from '../../../runtime/state-sync/sync.outbox';
import { exportPackService } from '../../../modules/stage/export/exportPack.service';
import { vault } from '../../../modules/stage/vault/StageVault';

export const UnsavedChangesBanner: React.FC = () => {
    const { hasErrors, lastError, pendingCount } = useSyncStore();
    const [isRetrying, setIsRetrying] = React.useState(false);

    if (!hasErrors) return null;

    const handleRetry = async () => {
        setIsRetrying(true);
        await syncCoordinator.processOutbox();
        setIsRetrying(false);
    };

    const handleExportBackup = async () => {
        // Emergency export of everything we can grab
        const project = await vault.getLatestProject();
        if (project) {
            await exportPackService.downloadExportPack(project.id);
        }
    };

    return (
        <div className="fixed bottom-4 right-4 z-50 max-w-md bg-red-900/90 border border-red-500/30 backdrop-blur-md shadow-2xl rounded-lg p-4 text-white animate-in slide-in-from-bottom duration-300">
            <div className="flex items-start gap-3">
                <div className="p-2 bg-red-500/20 rounded-full shrink-0">
                    <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-red-100 mb-1">Unsaved Changes Detected</h3>
                    <p className="text-sm text-red-200/90 mb-3">
                        We couldn't save some of your changes to the database.
                        {lastError && <span className="block mt-1 font-mono text-xs opacity-75">{lastError}</span>}
                    </p>

                    <div className="flex gap-2">
                        <button
                            onClick={handleRetry}
                            disabled={isRetrying}
                            className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded transition-colors disabled:opacity-50"
                        >
                            {isRetrying ? 'Retrying...' : 'Try Again'}
                        </button>
                        <button
                            onClick={handleExportBackup}
                            className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded transition-colors"
                        >
                            Download Backup
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};