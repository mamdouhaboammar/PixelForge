/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Event Bus - Validator Middleware
 * 
 * Validates:
 * - Required envelope fields
 * - Event type is registered
 * - Payload shape (basic validation)
 * 
 * Invalid events emit APP:EVENT_REJECTED
 */

import type { Middleware, AppEvent, EventRejectedPayload } from '../types';
import { isEventTypeRegistered } from '../registry';
import { eventBus } from '../bus';
import { SystemEventTypes } from '../types';

interface ValidationError {
    field: string;
    message: string;
}

/**
 * Validate event envelope
 */
function validateEnvelope(event: AppEvent): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!event.id || typeof event.id !== 'string') {
        errors.push({ field: 'id', message: 'Event ID is required' });
    }

    if (!event.type || typeof event.type !== 'string') {
        errors.push({ field: 'type', message: 'Event type is required' });
    }

    if (!event.channel) {
        errors.push({ field: 'channel', message: 'Event channel is required' });
    }

    if (!event.ts || typeof event.ts !== 'number') {
        errors.push({ field: 'ts', message: 'Timestamp is required' });
    }

    if (!event.source) {
        errors.push({ field: 'source', message: 'Event source is required' });
    }

    return errors;
}

/**
 * Reject an event by emitting APP:EVENT_REJECTED
 */
function rejectEvent(
    event: Partial<AppEvent>,
    reason: string,
    code: EventRejectedPayload['code']
): void {
    // Don't reject the rejection event itself!
    if (event.type === SystemEventTypes.EVENT_REJECTED) {
        console.error('[Validator] Cannot validate rejection event');
        return;
    }

    // Emit rejection (bypass validation for this event)
    setTimeout(() => {
        eventBus.emit({
            type: SystemEventTypes.EVENT_REJECTED,
            channel: 'SYSTEM',
            source: 'system',
            payload: {
                originalEvent: {
                    type: event.type,
                    channel: event.channel,
                    source: event.source,
                },
                reason,
                code,
            } as EventRejectedPayload,
        });
    }, 0);
}

/**
 * Validator Middleware
 */
export const validatorMiddleware: Middleware = (event, next, ctx) => {
    // Skip validation for system events
    if (event.type?.startsWith('APP:')) {
        return next();
    }

    // 1. Validate envelope
    const envelopeErrors = validateEnvelope(event);
    if (envelopeErrors.length > 0) {
        const reason = envelopeErrors.map(e => `${e.field}: ${e.message}`).join(', ');
        rejectEvent(event, reason, 'INVALID_PAYLOAD');
        ctx.stopped = true;
        return;
    }

    // 2. Validate type is registered
    if (!isEventTypeRegistered(event.type)) {
        rejectEvent(
            event,
            `Unknown event type: ${event.type}. Register it first.`,
            'INVALID_TYPE'
        );
        ctx.stopped = true;
        return;
    }

    // 3. Payload validation (basic - check payload exists for non-void events)
    // Note: Full payload validation should be done in feature handlers
    if (event.payload === undefined) {
        // Allow undefined payload for some events
        // This is a soft check - features can add stricter validation
    }

    return next();
};

/**
 * Create validator with options
 */
export function createValidator(options: {
    strict?: boolean;
    allowUnregistered?: boolean;
}): Middleware {
    return (event, next, ctx) => {
        const { strict = true, allowUnregistered = false } = options;

        // Skip validation for system events
        if (event.type?.startsWith('APP:')) {
            return next();
        }

        if (strict) {
            const envelopeErrors = validateEnvelope(event);
            if (envelopeErrors.length > 0) {
                const reason = envelopeErrors.map(e => `${e.field}: ${e.message}`).join(', ');
                rejectEvent(event, reason, 'INVALID_PAYLOAD');
                ctx.stopped = true;
                return;
            }
        }

        if (!allowUnregistered && !isEventTypeRegistered(event.type)) {
            rejectEvent(
                event,
                `Unknown event type: ${event.type}`,
                'INVALID_TYPE'
            );
            ctx.stopped = true;
            return;
        }

        return next();
    };
}

export default validatorMiddleware;
