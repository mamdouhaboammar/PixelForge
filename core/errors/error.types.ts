/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { z } from 'zod';

export const StackFrameSchema = z.object({
    file: z.string().optional(),
    line: z.number().optional(),
    column: z.number().optional(),
    method: z.string().optional(),
    raw: z.string().optional(),
    isAppCode: z.boolean().optional(),
    feature: z.string().optional(),
    component: z.string().optional(),
});

export type StackFrame = z.infer<typeof StackFrameSchema>;

export const LikelyComponentSchema = z.object({
    name: z.string(),
    path: z.string().optional(),
    feature: z.string().optional(),
    confidence: z.number(),
});

export type LikelyComponent = z.infer<typeof LikelyComponentSchema>;

export const EventSnapshotSchema = z.object({
    id: z.string().optional(),
    type: z.string(),
    channel: z.string().optional(),
    ts: z.number().optional(),
    source: z.string().optional(),
    payload: z.unknown().optional(),
    meta: z.record(z.string(), z.any()).optional(),
    redactions: z.number().optional(),
});

export type EventSnapshot = z.infer<typeof EventSnapshotSchema>;

export const ErrorReportSchema = z.object({
    id: z.string(),
    timestamp: z.string(),
    route: z.string(),
    tool: z.string().optional(),
    feature: z.string().optional(),
    error: z.object({
        name: z.string(),
        message: z.string(),
    }),
    stack: z.object({
        raw: z.string().optional(),
        parsed: z.array(StackFrameSchema),
        componentStack: z.string().optional(),
    }),
    likelyComponents: z.array(LikelyComponentSchema),
    lastEvents: z.array(EventSnapshotSchema),
    appVersion: z.string(),
    build: z.string().optional(),
    browser: z.object({
        userAgent: z.string().optional(),
        language: z.string().optional(),
        platform: z.string().optional(),
        viewport: z.string().optional(),
    }),
    reproHints: z.array(z.string()),
    severity: z.union([z.literal('P0'), z.literal('P1'), z.literal('P2')]),
    redactedKeysCount: z.number(),
    context: z.record(z.string(), z.any()).optional(),
});

export type ErrorReport = z.infer<typeof ErrorReportSchema>;

export interface NormalizedError {
    name: string;
    message: string;
    stack?: string;
    frames: StackFrame[];
}

export type Severity = 'P0' | 'P1' | 'P2';
