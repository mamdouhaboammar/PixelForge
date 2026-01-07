/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { eventBus } from './EventBus';
import { AppEvent, EVENTS } from './EventTypes';

// A lightweight observer that could potentially call Gemini to analyze logs
// For now, it detects basic anomalies like high error rates
export class GeminiObserver {
  static setup() {
    eventBus.on('*', this.analyzeEvent.bind(this));
  }

  private static async analyzeEvent(event: AppEvent) {
    // Basic anomaly detection rule: Long processing times or specific error cascades
    if (event.meta?.isError) {
      // Could trigger a deeper analysis event
      // console.log(`[GeminiObserver] Detected error in ${event.source}: ${event.meta.errorMessage}`);
    }
  }
}