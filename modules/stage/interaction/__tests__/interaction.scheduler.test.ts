/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { scheduleUpdate, cancelAllUpdates, hasPendingUpdate, resetScheduler, createThrottledCallback, createDebouncedCallback } from '../interaction.scheduler';

describe('Interaction Scheduler', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        resetScheduler();
    });

    afterEach(() => {
        vi.useRealTimers();
        resetScheduler();
    });

    it('should schedule an update', () => {
        const callback = vi.fn();
        scheduleUpdate(callback);

        expect(hasPendingUpdate()).toBe(true);
        expect(callback).not.toHaveBeenCalled();

        vi.runAllTimers(); // Should trigger rAF
        expect(callback).toHaveBeenCalledTimes(1);
        expect(hasPendingUpdate()).toBe(false);
    });

    it('should only execute the last scheduled update in a frame', () => {
        const callback1 = vi.fn();
        const callback2 = vi.fn();

        scheduleUpdate(callback1);
        scheduleUpdate(callback2);

        expect(hasPendingUpdate()).toBe(true);

        vi.runAllTimers();

        expect(callback1).not.toHaveBeenCalled();
        expect(callback2).toHaveBeenCalledTimes(1);
    });

    it('should cancel pending updates', () => {
        const callback = vi.fn();
        scheduleUpdate(callback);

        cancelAllUpdates();

        expect(hasPendingUpdate()).toBe(false);
        vi.runAllTimers();
        expect(callback).not.toHaveBeenCalled();
    });

    it('should throttle callbacks correctly', () => {
        const callback = vi.fn();
        const throttled = createThrottledCallback(callback);

        throttled(1);
        throttled(2);
        throttled(3);

        expect(callback).not.toHaveBeenCalled();

        vi.runAllTimers();

        expect(callback).toHaveBeenCalledTimes(1);
        expect(callback).toHaveBeenCalledWith(3); // Last args
    });

    it('should debounce callbacks correctly', () => {
        const callback = vi.fn();
        const debounced = createDebouncedCallback(callback, 100);

        debounced(1);
        debounced(2);

        expect(callback).not.toHaveBeenCalled();

        vi.advanceTimersByTime(50);
        debounced(3);

        vi.advanceTimersByTime(50);
        expect(callback).not.toHaveBeenCalled(); // Restarted timer

        vi.advanceTimersByTime(100);
        expect(callback).toHaveBeenCalledTimes(1);
        expect(callback).toHaveBeenCalledWith(3);
    });
});
