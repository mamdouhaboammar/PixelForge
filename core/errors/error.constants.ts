/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

export const ERROR_REPORT_VERSION = '1.0.0';
export const ERROR_STORE_LIMIT = 20;
export const DEFAULT_EVENT_REPLAY = 150;
export const MAX_EVENT_REPLAY = 500;
export const LARGE_STRING_THRESHOLD = 1200;
export const BLOB_PLACEHOLDER = '[REDACTED_BLOB]';
export const SECRET_PLACEHOLDER = '[REDACTED_SECRET]';

export const SEVERITY = {
    P0: 'P0',
    P1: 'P1',
    P2: 'P2',
} as const;

export const DEFAULT_REPRO_HINTS: string[] = [
    'Confirm the steps you took immediately before the crash.',
    'Try the same action in a fresh tool session to see if it reproduces.',
    'Share the last user/system events if the stack trace is unclear.',
];
