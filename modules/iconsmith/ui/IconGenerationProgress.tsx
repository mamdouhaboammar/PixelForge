/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 */

import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle2, CircleDashed, Sparkles } from 'lucide-react';

interface GenerationStepProps {
    label: string;
    status: 'pending' | 'active' | 'completed';
}

/* Fix: Used React.FC for the component definition to correctly handle standard React props like 'key' */
const GenerationStep: React.FC<GenerationStepProps> = ({ label, status }) => {
    return (
        <div className={`flex items-center gap-3 transition-all duration-300 ${status === 'pending' ? 'opacity-40' : 'opacity-100'
            }`}>
            {status === 'active' && (
                <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
            )}
            {status === 'completed' && (
                <CheckCircle2 className="w-5 h-5 text-green-500" />
            )}
            {status === 'pending' && (
                <CircleDashed className="w-5 h-5 text-slate-400" />
            )}
            <span className={`text-sm font-medium ${status === 'active'
                    ? 'text-blue-600 dark:text-blue-400'
                    : status === 'completed'
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-slate-500 dark:text-slate-400'
                }`}>
                {label}
            </span>
        </div>
    );
};

const STEPS = [
    { id: 'parse', label: 'Analyzing your prompt...' },
    { id: 'draft', label: 'Creating vector shapes...' },
    { id: 'optimize', label: 'Optimizing SVG paths...' },
    { id: 'validate', label: 'Validating design...' },
];

export function IconGenerationProgress() {
    const [currentStepIndex, setCurrentStepIndex] = useState(0);

    useEffect(() => {
        // Simulate progression through steps
        const interval = setInterval(() => {
            setCurrentStepIndex(prev => {
                if (prev < STEPS.length - 1) return prev + 1;
                return prev;
            });
        }, 2000); // Move to next step every 2s

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="w-full max-w-xs space-y-4 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm p-5 rounded-xl border border-blue-200 dark:border-blue-800 shadow-lg">
            {/* Header */}
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-700">
                <Sparkles className="w-5 h-5 text-blue-500 animate-pulse" />
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    IconSmith AI is working...
                </span>
            </div>

            {/* Steps */}
            <div className="space-y-3">
                {STEPS.map((step, index) => {
                    let status: 'pending' | 'active' | 'completed' = 'pending';
                    if (index < currentStepIndex) status = 'completed';
                    else if (index === currentStepIndex) status = 'active';

                    return (
                        <GenerationStep
                            key={step.id}
                            label={step.label}
                            status={status}
                        />
                    );
                })}
            </div>

            {/* Footer note */}
            <p className="text-xs text-slate-400 dark:text-slate-500 text-center pt-2 border-t border-slate-200 dark:border-slate-700">
                This usually takes 10-30 seconds
            </p>
        </div>
    );
}