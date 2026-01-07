/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { useEffect, useRef, useCallback } from 'react';
import { ToolId } from '../types';
import { SessionManager } from '../core/SessionManager';

// Debounce delay for session saves (ms)
const DEBOUNCE_DELAY = 500;

// Extracts a thumbnail/visual preview from the state if possible
const extractThumbnail = (state: any): string | undefined => {
    if (state.generatedImage) return state.generatedImage;
    if (state.originalImage) return state.originalImage;
    if (state.mixLab?.slots?.[0]?.image) return state.mixLab.slots[0].image;
    return undefined;
};

export const useSessionSync = (
    toolId: ToolId,
    state: any,
    isDirty: boolean = true
) => {
    const stateRef = useRef(state);
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const lastToolIdRef = useRef<ToolId>(toolId);

    useEffect(() => {
        stateRef.current = state;
    }, [state]);

    // Cancel pending save when tool changes
    useEffect(() => {
        if (lastToolIdRef.current !== toolId) {
            // Tool changed - cancel any pending save for old tool
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
            lastToolIdRef.current = toolId;
        }
    }, [toolId]);

    useEffect(() => {
        if (!isDirty) return;

        // Clear any existing debounce timer
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        // Debounce the save operation
        debounceTimerRef.current = setTimeout(() => {
            // Double-check tool hasn't changed during debounce
            if (lastToolIdRef.current === toolId) {
                const thumbnail = extractThumbnail(stateRef.current);
                SessionManager.updateState(toolId, stateRef.current, thumbnail);
            }
            debounceTimerRef.current = null;
        }, DEBOUNCE_DELAY);

        // Cleanup on unmount
        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [state, toolId, isDirty]);
};