/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module MockupController
 * @responsibility Handle business logic for Mockup Generation
 * @owner LegacyRefactorTeam
 * @includes Orchestrator, SessionSync
 */

import { useState, useCallback } from 'react';
import { Orchestrator } from '../../../orchestrator/Orchestrator';
import { MockupSettings, MockupContext, Language } from '../../../types';
import { useSessionSync } from '../../../hooks/useSessionSync';
import { UI_TEXT } from '../../../constants';
import { logger } from '../../../utils/logger';

export const useMockupController = (language: Language) => {
    const isEn = language === 'en';

    // State
    const [inputDesign, setInputDesign] = useState<string | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [realismScore, setRealismScore] = useState<number | null>(null);
    const [status, setStatus] = useState("");
    const [context, setContext] = useState<MockupContext | null>(null);

    const [settings, setSettings] = useState<MockupSettings>({
        presetId: 'mug_ceramic',
        customPrompt: '',
        lightingIntensity: 50,
        shadowDepth: 50,
        renderQuality: 'HD',
        aiRefinement: true
    });

    // Session Sync (New feature)
    useSessionSync('mockup', {
        inputDesign,
        resultImage,
        settings,
        context
    }, true);

    // Handlers
    const handleUpload = useCallback(async (base64: string) => {
        setInputDesign(base64);
        setResultImage(null);
        setRealismScore(null);
        setContext(null);

        // Auto Analyze
        setStatus(isEn ? "Analyzing design context..." : "تحليل سياق التصميم...");
        try {
            const ctx = await Orchestrator.analyzeMockupContext(base64, settings.customPrompt, settings.presetId);
            setContext(ctx);
            setStatus("");
        } catch (e: any) {
            console.error(e);
            setStatus("");
        }
    }, [isEn, settings.customPrompt, settings.presetId]);

    const handlePresetChange = useCallback((presetId: string) => {
        setSettings(prev => ({ ...prev, presetId }));
        // Re-trigger analysis if design exists
        if (inputDesign) {
            Orchestrator.analyzeMockupContext(inputDesign, settings.customPrompt, presetId).then(setContext);
        }
    }, [inputDesign, settings.customPrompt]);

    const handleGenerate = useCallback(async () => {
        if (!inputDesign || !context) return;
        setIsProcessing(true);
        setStatus(isEn ? "Rendering photorealistic scene..." : "تصير مشهد واقعي...");

        try {
            const res = await Orchestrator.runMockup(inputDesign, context, settings);
            setResultImage(res.resultImage);
            setRealismScore(res.realismScore);
        } catch (e) {
            logger.mockup.error("Generation failed", e);
            alert("Generation failed"); // Ideally utilize a toaster or error state
        } finally {
            setIsProcessing(false);
            setStatus("");
        }
    }, [inputDesign, context, settings, isEn]);

    return {
        inputDesign, setInputDesign,
        resultImage, setResultImage,
        isProcessing, status,
        realismScore,
        settings, setSettings,
        context,

        handleUpload,
        handleGenerate,
        handlePresetChange
    };
};