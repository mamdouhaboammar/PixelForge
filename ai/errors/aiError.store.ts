
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import Dexie, { Table } from 'dexie';
import type { AiErrorReport } from './aiError.types';

type Listener = (reports: AiErrorReport[]) => void;

const MAX_REPORTS = 50;
const listeners = new Set<Listener>();
let reports: AiErrorReport[] = [];

class AiErrorDb extends Dexie {
    aiErrors!: Table<AiErrorReport, string>;
    constructor() {
        super('PixelForgeAiErrors');
        /* Fix: Cast this to any to access Dexie's version method */
        (this as any).version(1).stores({
            aiErrors: 'id,timestamp,code,toolId',
        });
    }
}

const db = (typeof indexedDB !== 'undefined') ? new AiErrorDb() : null;

async function persist(report: AiErrorReport): Promise<void> {
    if (!db) return;
    try {
        await db.aiErrors.put(report);
    } catch (error) {
        console.warn('[AiErrorStore] Failed to persist report', error);
    }
}

export function addAiErrorReport(report: AiErrorReport): void {
    reports = [report, ...reports].slice(0, MAX_REPORTS);
    listeners.forEach(l => l(reports));
    void persist(report);
}

export function getAiErrorReports(): AiErrorReport[] {
    return reports;
}

export function subscribeToAiErrors(listener: Listener): () => void {
    listeners.add(listener);
    listener(reports);
    return () => listeners.delete(listener);
}

export async function hydrateAiErrorReports(): Promise<void> {
    if (!db) return;
    try {
        const stored = await db.aiErrors.orderBy('timestamp').reverse().limit(MAX_REPORTS).toArray();
        if (stored.length) {
            reports = stored;
            listeners.forEach(l => l(reports));
        }
    } catch (error) {
        console.warn('[AiErrorStore] Failed to hydrate reports', error);
    }
}
