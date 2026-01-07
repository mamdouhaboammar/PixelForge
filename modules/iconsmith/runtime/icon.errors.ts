/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { IconError } from '../state/iconsmith.types';

export enum IconErrorCode {
    NETWORK_TIMEOUT = 'NETWORK_TIMEOUT',
    API_KEY_MISSING = 'API_KEY_MISSING',
    MODEL_UNAVAILABLE = 'MODEL_UNAVAILABLE',
    RATE_LIMIT = 'RATE_LIMIT',
    INVALID_RESPONSE = 'INVALID_RESPONSE',
    SVG_EXTRACTION_FAILED = 'SVG_EXTRACTION_FAILED',
    SVG_VALIDATION_FAILED = 'SVG_VALIDATION_FAILED',
    UNKNOWN = 'UNKNOWN',
}

export class IconSmithError extends Error {
    public readonly code: IconErrorCode;
    public readonly devMessage?: string;
    public readonly stack?: string;
    public readonly stage?: string;
    public readonly requestId?: string;
    public readonly promptSnapshot?: string;
    public readonly messageUser: string;

    constructor(payload: {
        code: IconErrorCode,
        message: string,
        messageUser?: string,
        devMessage?: string,
        stage?: string,
        requestId?: string,
        promptSnapshot?: string,
    }) {
        super(payload.message);
        this.code = payload.code;
        this.devMessage = payload.devMessage;
        this.stage = payload.stage;
        this.requestId = payload.requestId;
        this.promptSnapshot = payload.promptSnapshot;
        this.messageUser = payload.messageUser || payload.message;
        this.name = 'IconSmithError';
    }

    toIconError(): IconError {
        return {
            code: this.code,
            messageUser: this.messageUser,
            messageDev: this.message,
            devMessage: this.devMessage,
            stage: this.stage,
            requestId: this.requestId,
            promptSnapshot: this.promptSnapshot,
        };
    }
}

export function createError(
    code: IconErrorCode,
    message: string,
    stage?: string,
    devMessage?: string,
    promptSnapshot?: string,
    messageUser?: string,
    requestId?: string,
): IconSmithError {
    return new IconSmithError({
        code,
        message,
        stage,
        devMessage,
        promptSnapshot,
        messageUser: messageUser || message,
        requestId,
    });
}
