/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { Loader2 } from 'lucide-react';

interface IconStatusBarProps {
    state: 'idle' | 'validating' | 'queued' | 'generating' | 'postprocess' | 'ready' | 'error';
    meta?: string;
}

export function IconStatusBar({ state, meta }: IconStatusBarProps) {
    if (state === 'idle' || state === 'ready') return null;

    let color = 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
    let label = 'Working...';
    let icon = <Loader2 className="w-3.5 h-3.5 animate-spin" />;

    if (state === 'validating') {
        label = 'Checking requirements...';
    } else if (state === 'queued') {
        label = 'Queued...';
    } else if (state === 'generating') {
        label = meta || 'Designing icon...';
    } else if (state === 'postprocess') {
        label = 'Finalizing output...';
    } else if (state === 'error') {
        color = 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
        label = 'Error';
        icon = null;
    }

    return (
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border border-transparent ${color} animate-in fade-in slide-in-from-top-1`}>
            {icon}
            <span>{label}</span>
        </div>
    );
}
