/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Check, Loader2, Circle, Clock } from 'lucide-react';

export interface TimelineStage {
    id: string;
    label: string;
    status: 'pending' | 'running' | 'completed' | 'error' | 'skipped';
    durationMs?: number;
}

interface PipelineTimelineProps {
    stages: TimelineStage[];
    className?: string;
}

/**
 * Horizontal timeline showing pipeline stages visually.
 * Each node shows status with icon. Completed stages show duration.
 */
export function PipelineTimeline({ stages, className = '' }: PipelineTimelineProps) {
    if (!stages.length) return null;

    const getStatusIcon = (status: TimelineStage['status']) => {
        switch (status) {
            case 'completed':
                return <Check className="w-3 h-3 text-white" />;
            case 'running':
                return <Loader2 className="w-3 h-3 text-white animate-spin" />;
            case 'error':
                return <span className="text-white text-[10px] font-bold">!</span>;
            case 'skipped':
                return <Circle className="w-2 h-2 text-slate-400" />;
            default:
                return <Circle className="w-2 h-2 text-slate-400" />;
        }
    };

    const getStatusColor = (status: TimelineStage['status']) => {
        switch (status) {
            case 'completed':
                return 'bg-emerald-500';
            case 'running':
                return 'bg-blue-500';
            case 'error':
                return 'bg-red-500';
            case 'skipped':
                return 'bg-slate-300 dark:bg-slate-600';
            default:
                return 'bg-slate-200 dark:bg-slate-700';
        }
    };

    const formatDuration = (ms?: number) => {
        if (!ms) return '';
        if (ms < 1000) return `${ms}ms`;
        return `${(ms / 1000).toFixed(1)}s`;
    };

    return (
        <div className={`w-full ${className}`}>
            <div className="flex items-center justify-between relative">
                {/* Connector line */}
                <div className="absolute top-3 left-4 right-4 h-0.5 bg-slate-200 dark:bg-slate-700 z-0" />

                {stages.map((stage, idx) => (
                    <motion.div
                        key={stage.id}
                        className="flex flex-col items-center z-10"
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                    >
                        {/* Node */}
                        <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center ${getStatusColor(stage.status)} transition-colors duration-200`}
                        >
                            {getStatusIcon(stage.status)}
                        </div>

                        {/* Label */}
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 max-w-[60px] text-center truncate">
                            {stage.label}
                        </span>

                        {/* Duration */}
                        {stage.status === 'completed' && stage.durationMs && (
                            <span className="text-[9px] text-slate-400 flex items-center gap-0.5">
                                <Clock className="w-2 h-2" />
                                {formatDuration(stage.durationMs)}
                            </span>
                        )}
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
