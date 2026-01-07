/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist, devtools } from 'zustand/middleware';
import { createDexieStorage } from '../../../core/storage/DexieStorageAdapter';
import {
    CreativeSession,
    CreativeStep,
    CreativeEngineMode,
    CreativeBrief,
    BriefClarification,
    CreativeStrategy,
    MoodboardSpec,
    StoryboardSpec
} from '../core/types';

interface DirectorState {
    session: CreativeSession;

    // Actions
    setStep: (step: CreativeStep) => void;
    setMode: (mode: CreativeEngineMode) => void;

    // Brief Actions
    updateBriefText: (text: string) => void;
    addClarification: (question: string, isScripted?: boolean) => void;
    answerClarification: (id: string, answer: string) => void;
    setBriefAnalysis: (analysis: CreativeBrief['analysis']) => void;

    // Strategy Actions
    setStrategy: (strategy: CreativeStrategy) => void;

    // Moodboard Actions
    setMoodboard: (moodboard: MoodboardSpec) => void;

    // Storyboard Actions
    setStoryboard: (storyboard: StoryboardSpec) => void;

    // Reset
    resetSession: () => void;
}

const INITIAL_SESSION: CreativeSession = {
    id: '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    currentStep: 'BRIEF',
    mode: 'EXPLORE',
    version: 1,
    history: [],
    brief: {
        rawText: '',
        attachments: [],
        clarifications: [],
        analysis: null
    },
    strategy: null,
    moodboard: null,
    storyboard: null
};

export const useDirectorStore = create<DirectorState>()(
    devtools(
        persist(
            immer((set) => ({
                session: { ...INITIAL_SESSION, id: crypto.randomUUID() },

                setStep: (step) => set((state) => {
                    state.session.currentStep = step;
                    state.session.updatedAt = Date.now();
                }),

                setMode: (mode) => set((state) => {
                    state.session.mode = mode;
                    state.session.updatedAt = Date.now();
                }),

                updateBriefText: (text) => set((state) => {
                    state.session.brief.rawText = text;
                    state.session.updatedAt = Date.now();
                }),

                addClarification: (question, isScripted = false) => set((state) => {
                    state.session.brief.clarifications.push({
                        id: crypto.randomUUID(),
                        question,
                        answer: null,
                        isScripted
                    });
                }),

                answerClarification: (id, answer) => set((state) => {
                    const clarification = state.session.brief.clarifications.find(c => c.id === id);
                    if (clarification) {
                        clarification.answer = answer;
                        state.session.updatedAt = Date.now();
                    }
                }),

                setBriefAnalysis: (analysis) => set((state) => {
                    state.session.brief.analysis = analysis;
                    state.session.updatedAt = Date.now();
                }),

                setStrategy: (strategy) => set((state) => {
                    state.session.strategy = strategy;
                    state.session.updatedAt = Date.now();
                }),

                setMoodboard: (moodboard) => set((state) => {
                    state.session.moodboard = moodboard;
                    state.session.updatedAt = Date.now();
                }),

                setStoryboard: (storyboard) => set((state) => {
                    state.session.storyboard = storyboard;
                    state.session.updatedAt = Date.now();
                }),

                resetSession: () => set((state) => {
                    state.session = { ...INITIAL_SESSION, id: crypto.randomUUID() };
                })
            })),
            {
                name: 'creative-director-session',
                storage: createDexieStorage<Pick<DirectorState, 'session'>>('creative-director'),
            }
        ),
        { name: 'CreativeDirector' }
    )
);
