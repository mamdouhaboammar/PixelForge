/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { lookupTaxonomy } from './aiError.taxonomy';
import type { AiErrorCode } from './aiError.types';

export function getUiHint(code: AiErrorCode): string {
    const entry = lookupTaxonomy(code);
    switch (code) {
        case 'AI_REQ_PAYLOAD_TOO_LARGE':
            return 'Reduce image size or switch to 1024px preview before retrying.';
        case 'AI_LIMIT_RATE':
            return 'Slow down consecutive runs; queue jobs instead of firing in bursts.';
        case 'AI_SAFE_BLOCKED':
            return 'Remove sensitive content and try a safer rephrase.';
        case 'AI_RES_INVALID_JSON':
            return 'Switch to strict JSON prompt template and enable validation logs.';
        default:
            return entry.recommendedAction;
    }
}
