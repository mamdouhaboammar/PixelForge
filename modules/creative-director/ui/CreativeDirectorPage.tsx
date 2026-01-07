/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useCallback, useEffect } from 'react';
import { useDirectorStore } from '../store/director.store';
import { BriefIntelligenceScreen } from './Brief/BriefIntelligenceScreen';
import { StrategyDashboard } from './Strategy/StrategyDashboard';
import { MoodboardCanvas } from './Moodboard/MoodboardCanvas';
import { StoryboardBuilder } from './Storyboard/StoryboardBuilder';
import { TimeTravelParams } from './History/TimeTravelParams';
import { ArrowLeft, ArrowRight, Save, RotateCcw } from 'lucide-react';
import { CreativeStep } from '../core/types';
import { useDirectorEmit, useEventBus } from '../../../hooks/useEventBus';
import { DirectorEventTypes } from '../events/director.events';

export const CreativeDirectorPage: React.FC = () => {
    const { session, setStep, resetSession } = useDirectorStore();
    const { emit } = useEventBus();

    // Emit tool opened event on mount
    useEffect(() => {
        emit(DirectorEventTypes.ToolOpened, {
            sessionId: session.id,
            isResuming: false,
        });

        return () => {
            emit(DirectorEventTypes.ToolClosed, { sessionId: session.id });
        };
    }, []);

    // Navigation handlers
    const handleNext = () => {
        const steps: CreativeStep[] = ['BRIEF', 'STRATEGY', 'MOODBOARD', 'STORYBOARD', 'EXPORT'];
        const currentIdx = steps.indexOf(session.currentStep);
        if (currentIdx < steps.length - 1) {
            setStep(steps[currentIdx + 1]);
        }
    };

    const handleBack = () => {
        const steps: CreativeStep[] = ['BRIEF', 'STRATEGY', 'MOODBOARD', 'STORYBOARD', 'EXPORT'];
        const currentIdx = steps.indexOf(session.currentStep);
        if (currentIdx > 0) {
            setStep(steps[currentIdx - 1]);
        }
    };

    return (
        <div className="h-full w-full flex flex-col bg-surface-50 text-foreground overflow-hidden">
            {/* Header / Navigation Bar */}
            <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-surface">
                <div className="flex items-center gap-3">
                    <h2 className="font-display font-bold text-xl">Creative Director</h2>
                    <span className="px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-mono">v2.0</span>
                </div>

                {/* Progress Steps */}
                <div className="flex bg-surface-100 p-1 rounded-lg">
                    {(['BRIEF', 'STRATEGY', 'MOODBOARD', 'STORYBOARD'] as CreativeStep[]).map((step, idx) => {
                        const currentStepIndex = ['BRIEF', 'STRATEGY', 'MOODBOARD', 'STORYBOARD'].indexOf(session.currentStep);
                        const isActive = session.currentStep === step;
                        const isPast = idx < currentStepIndex;

                        return (
                            <button
                                key={step}
                                onClick={() => setStep(step)}
                                className={`
                                   px-4 py-1.5 rounded-md text-sm font-medium transition-all
                                   ${isActive ? 'bg-white shadow-sm text-primary-600' : isPast ? 'text-foreground' : 'text-muted-foreground'}
                                `}
                            >
                                {step.charAt(0) + step.slice(1).toLowerCase()}
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center gap-2">
                    <button onClick={resetSession} className="p-2 hover:bg-surface-100 rounded-lg text-muted-foreground" title="Reset Session">
                        <RotateCcw size={18} />
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-bold shadow-sm transition-colors">
                        <Save size={16} />
                        Save Project
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-hidden relative">
                {session.currentStep === 'BRIEF' && <BriefIntelligenceScreen onNext={handleNext} />}
                {session.currentStep === 'STRATEGY' && <StrategyDashboard onNext={handleNext} onBack={handleBack} />}
                {session.currentStep === 'MOODBOARD' && <MoodboardCanvas />}
                {session.currentStep === 'STORYBOARD' && <StoryboardBuilder />}
            </div>

            {/* Navigation Footer */}
            <div className="h-16 border-t border-border bg-surface flex items-center justify-between px-8">
                <button
                    onClick={handleBack}
                    disabled={session.currentStep === 'BRIEF'}
                    className="flex items-center gap-2 text-sm font-medium disabled:opacity-30 hover:text-primary-600 transition-colors"
                >
                    <ArrowLeft size={16} />
                    Back
                </button>

                <TimeTravelParams />

                <button
                    onClick={handleNext}
                    disabled={session.currentStep === 'STORYBOARD'}
                    className="flex items-center gap-2 text-sm font-medium disabled:opacity-30 hover:text-primary-600 transition-colors"
                >
                    Next Step
                    <ArrowRight size={16} />
                </button>
            </div>
        </div>
    );
};