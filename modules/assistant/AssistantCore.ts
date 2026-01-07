/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { eventBus } from '../../core/EventBus';
import { EVENTS } from '../../core/EventTypes';
import * as API from './api';

export class AssistantCore {
  static setup() {
    eventBus.on(EVENTS.ASSISTANT_REQUEST, this.handleAsk.bind(this));
  }

  private static async handleAsk(event: any) {
    const params = event.payload;
    const correlationId = event.meta?.correlationId;

    try {
      const response = await API.askAssistant(params);
      eventBus.emit({
        type: EVENTS.ASSISTANT_RESPONSE,
        source: 'AssistantCore',
        payload: { response },
        meta: { correlationId }
      });
    } catch (error: any) {
      eventBus.emit({
        type: EVENTS.ASSISTANT_FAILURE,
        source: 'AssistantCore',
        payload: { error: error.message },
        meta: { correlationId, isError: true, errorMessage: error.message }
      });
    }
  }
}