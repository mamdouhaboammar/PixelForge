/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { eventBus } from '../../core/EventBus';
import { MOCKUPS_SPACES_EVENTS } from './events/events';
import { generateMockup } from './ai/gemini.mockup';
import { logger } from '../../utils/logger';

export class MockupsSpacesCore {
    private static isSetup = false;
    private static activeJobs = new Map<string, AbortController>();

    static setup() {
        if (this.isSetup) return;

        eventBus.on(MOCKUPS_SPACES_EVENTS.GENERATE_REQUESTED, MockupsSpacesCore.handleGenerate);

        this.isSetup = true;
        logger.mockupsSpaces.info('Mockups Spaces Core Initialized');
    }

    static cleanup() {
        this.activeJobs.forEach(c => c.abort());
        this.activeJobs.clear();
        this.isSetup = false;
    }

    private static async handleGenerate(event: any) {
        const { id, prompt, logoUrl, settings } = event.payload;
        const correlationId = event.meta?.correlationId;
        const jobId = id;

        const controller = new AbortController();
        MockupsSpacesCore.activeJobs.set(jobId, controller);

        try {
            eventBus.emit({
                type: MOCKUPS_SPACES_EVENTS.GENERATE_STARTED,
                source: 'MockupsSpacesCore',
                payload: { id },
                meta: { correlationId }
            });

            // Call AI
            const resultUrl = await generateMockup(prompt, logoUrl, settings, controller.signal);

            eventBus.emit({
                type: MOCKUPS_SPACES_EVENTS.GENERATE_COMPLETED,
                source: 'MockupsSpacesCore',
                payload: { id, resultUrl },
                meta: { correlationId }
            });

        } catch (error: any) {
            if (error.name === 'AbortError') return;

            logger.mockupsSpaces.error('Generation failed', error);
            eventBus.emit({
                type: MOCKUPS_SPACES_EVENTS.GENERATE_FAILED,
                source: 'MockupsSpacesCore',
                payload: { id, error: error.message },
                meta: { correlationId, isError: true }
            });
        } finally {
            MockupsSpacesCore.activeJobs.delete(jobId);
        }
    }
}
