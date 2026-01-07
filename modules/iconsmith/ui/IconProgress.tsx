/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface IconProgressProps {
    progress: number; // 0-100
    stage: string;
}

export function IconProgress({ progress, stage }: IconProgressProps) {
    // Smooth the progress visually
    const [displayProgress, setDisplayProgress] = useState(0);

    useEffect(() => {
        setDisplayProgress(progress);
    }, [progress]);

    const stageLabelMap: Record<string, string> = {
        validateInput: 'Validating input',
        buildPrompt: 'Building prompt',
        requestAI: 'Requesting AI',
        decodeOutput: 'Decoding output',
        extractSVG: 'Extracting SVG',
        sanitizeSVG: 'Sanitizing SVG',
        validateSVG: 'Validating SVG',
        renderPreview: 'Rendering preview',
        saveHistory: 'Saving',
        ready: 'Ready',
    };

    const label = stageLabelMap[stage] || (stage || 'in_progress').replace(/_/g, ' ');

    return (
        <div className="w-full space-y-2">
            <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <span>{label}</span>
                <span>{Math.round(displayProgress)}%</span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${displayProgress}%` }}
                    transition={{ type: 'spring', stiffness: 50, damping: 15 }}
                    className="h-full bg-blue-500 rounded-full"
                />
            </div>
        </div>
    );
}
