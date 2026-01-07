/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import type { StatusLine } from '../state/iconsmith.types';

interface IconActivityLogProps {
    logs: StatusLine[];
}

export function IconActivityLog({ logs }: IconActivityLogProps) {
    if (!logs || logs.length === 0) return null;

    const recentLogs = logs.slice(-6);

    return (
        <div className="bg-slate-900/5 dark:bg-black/20 rounded-lg p-3 border border-slate-200 dark:border-slate-800 font-mono text-xs">
            <div className="space-y-1">
                {recentLogs.map((log, i) => {
                    const time = new Date(log.timestamp).toLocaleTimeString();
                    return (
                        <div key={`${log.stage}-${i}`} className="text-slate-600 dark:text-slate-400 animate-in fade-in slide-in-from-left-1">
                            <span className="opacity-50 mr-2">{time}</span>
                            <span className="font-semibold">{log.stage}</span>: {log.message}
                            {log.detail ? <span className="opacity-75"> - {log.detail}</span> : null}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
