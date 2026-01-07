/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

export { getTaxonomy, lookupTaxonomy } from './aiError.taxonomy';
export { normalizeAiError } from './aiError.normalizer';
export { summarizeInput, summarizeResponse, redactRawError } from './aiError.redactor';
export { reportAiError, buildAiErrorReport } from './aiError.reporter';
export { buildAiRootFixPrompt } from './aiError.aiPrompt.builder';
export { getUiHint } from './aiError.uiHints';
export {
    addAiErrorReport,
    getAiErrorReports,
    subscribeToAiErrors,
    hydrateAiErrorReports,
} from './aiError.store';
export type {
    AiErrorReport,
    AiErrorCode,
    AiErrorCategory,
    AiSeverity,
} from './aiError.types';
