/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { lookupTaxonomy } from './aiError.taxonomy';
import type { AiErrorCode, AiErrorDetails } from './aiError.types';

interface NormalizeParams {
    error: unknown;
    status?: number;
    responseBody?: any;
    hintCode?: AiErrorCode;
    isAbort?: boolean;
    stage?: 'request' | 'transport' | 'response';
}

function resolveCode(params: NormalizeParams): AiErrorCode {
    if (params.hintCode) return params.hintCode;
    const message = (params.error as Error)?.message || String(params.error);

    if (params.isAbort || message.includes('aborted')) return 'AI_PIPELINE_CANCELLED';

    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'AI_NET_OFFLINE';
    if (/ENOTFOUND|DNS/i.test(message)) return 'AI_NET_DNS';
    if (/timeout|timed out|ETIMEDOUT/i.test(message)) return 'AI_NET_TIMEOUT';
    if (/ECONNRESET|socket hang up|connection reset/i.test(message)) return 'AI_NET_CONNECTION_RESET';

    if (params.status === 401) return 'AI_AUTH_INVALID_KEY';
    if (params.status === 403) return 'AI_AUTH_FORBIDDEN';

    if (params.status === 429) return 'AI_LIMIT_RATE';
    if (params.status === 503 && /overload|busy|unavailable/i.test(message)) return 'AI_SRV_OVERLOADED';
    if (params.status === 503) return 'AI_SRV_MAINTENANCE';
    if (params.status && params.status >= 500) return 'AI_SRV_5XX';

    if (/quota/i.test(message)) return 'AI_LIMIT_QUOTA';
    if (/concurrency/i.test(message)) return 'AI_LIMIT_CONCURRENCY';

    if (/model/i.test(message) && /invalid|unknown|unsupported/i.test(message)) return 'AI_REQ_INVALID_MODEL';
    if (/mime/i.test(message) || /unsupported media/i.test(message)) return 'AI_REQ_INVALID_MIME';
    if (/too large|payload too large|413/i.test(message)) return 'AI_REQ_PAYLOAD_TOO_LARGE';
    if (/parameter|missing/i.test(message)) return 'AI_REQ_BAD_PARAMETERS';

    if (/safety/i.test(message) || /blocked/i.test(message)) return 'AI_SAFE_BLOCKED';
    if (/refus/i.test(message)) return 'AI_SAFE_UNKNOWN';

    if (/json/i.test(message) && /parse/i.test(message)) return 'AI_RES_INVALID_JSON';
    if (/schema/i.test(message)) return 'AI_RES_SCHEMA_MISMATCH';
    if (/empty response|no content/i.test(message)) return 'AI_RES_EMPTY';

    if (params.stage === 'response' && params.status === 200 && !params.responseBody) {
        return 'AI_RES_EMPTY';
    }

    if (/serialize/i.test(message)) return 'AI_CLIENT_SERIALIZE_FAIL';

    return 'AI_CLIENT_UNKNOWN';
}

export function normalizeAiError(params: NormalizeParams): AiErrorDetails {
    const code = resolveCode(params);
    const entry = lookupTaxonomy(code);
    const message = (params.error as Error)?.message || String(params.error);

    return {
        category: entry.category,
        code: entry.code,
        severity: entry.severity,
        message: entry.userMessage,
        developerMessage: `${entry.developerMessage} :: ${message}`,
        recommendedAction: entry.recommendedAction,
        rawError: params.error,
    };
}
