/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { useSyncStore } from '../../../runtime/state-sync/sync.coordinator';

export const SyncIndicator: React.FC = () => {
    const { pendingCount, hasErrors, isOnline } = useSyncStore();

    if (!isOnline) {
        return (
            <div className="flex items-center gap-2 text-amber-500 text-xs px-2 py-1 rounded bg-amber-500/10 border border-amber-500/20">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Offline
            </div>
        );
    }

    if (hasErrors) {
        return (
            <div className="flex items-center gap-2 text-red-500 text-xs px-2 py-1 rounded bg-red-500/10 border border-red-500/20 font-medium cursor-pointer" title="Click to see details">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                Unsaved Changes
            </div>
        );
    }

    if (pendingCount > 0) {
        return (
            <div className="flex items-center gap-2 text-blue-400 text-xs px-2 py-1">
                <svg className="animate-spin h-3 w-3 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2 text-gray-500 text-xs px-2 py-1 opacity-50 hover:opacity-100 transition-opacity">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            Saved
        </div>
    );
};
