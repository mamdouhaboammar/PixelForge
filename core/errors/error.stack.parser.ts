/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { LikelyComponent, StackFrame } from './error.types';

const STACK_LINE_REGEX = /^\s*at\s+(.*?)\s+\(?(.+?):(\d+):(\d+)\)?$/;

function deriveComponentFromMethod(method?: string): string | undefined {
    if (!method) return undefined;
    if (method.includes('.')) {
        const parts = method.split('.');
        return parts[parts.length - 1] || method;
    }
    return method;
}

function extractFeature(path?: string): string | undefined {
    if (!path) return undefined;
    const match = path.match(/(?:features|modules)\/([^/]+)/);
    if (match?.[1]) return match[1];
    return undefined;
}

export function parseStack(stack?: string): StackFrame[] {
    if (!stack) return [];

    return stack
        .split('\n')
        .map(line => line.trim())
        .map(line => {
            const match = line.match(STACK_LINE_REGEX);
            if (!match) {
                return { raw: line, isAppCode: false } as StackFrame;
            }

            const [, method, file, lineNum, colNum] = match;
            const isAppCode = file.includes('/src/') || file.includes('\\src\\') || file.startsWith('src/');

            return {
                raw: line,
                file,
                line: Number(lineNum),
                column: Number(colNum),
                method,
                isAppCode,
                component: deriveComponentFromMethod(method),
                feature: extractFeature(file),
            };
        });
}

export function inferLikelyComponents(frames: StackFrame[]): LikelyComponent[] {
    const appFrames = frames.filter(frame => frame.isAppCode);

    if (appFrames.length === 0) {
        return [{
            name: 'unknown',
            confidence: 0.25,
        }];
    }

    return appFrames.slice(0, 3).map((frame, index) => ({
        name: frame.component || frame.method || frame.file || 'unknown',
        path: frame.file,
        feature: frame.feature,
        confidence: Math.max(0.3, 0.9 - index * 0.2),
    }));
}
