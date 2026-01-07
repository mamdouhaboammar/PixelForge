
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import Dexie, { Table } from 'dexie';
import { ERROR_STORE_LIMIT } from './error.constants';
import { ErrorReport } from './error.types';

type Listener = (reports: ErrorReport[]) => void;

let reports: ErrorReport[] = [];
const listeners = new Set<Listener>();

class ErrorReportDb extends Dexie {
    reports!: Table<ErrorReport, string>;

    constructor() {
        super('PixelForgeErrorReports');
        /* Fix: Cast this to any to access Dexie's version method */
        (this as any).version(1).stores({
            reports: 'id,timestamp',
        });
    }
}

const db = (import.meta.env?.DEV && typeof indexedDB !== 'undefined') ? new ErrorReportDb() : null;

async function persistReport(report: ErrorReport): Promise<void> {
    if (!db) return;
    try {
        await db.reports.put(report);
    } catch (error) {
        console.warn('[ErrorStore] Failed to persist report to Dexie', error);
    }
}

export function getReports(): ErrorReport[] {
    return reports;
}

export function getLatestReport(): ErrorReport | null {
    return reports[0] || null;
}

export function addErrorReport(report: ErrorReport): void {
    reports = [report, ...reports].slice(0, ERROR_STORE_LIMIT);
    listeners.forEach(listener => listener(reports));
    void persistReport(report);
}

export function subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export async function hydrateFromDexie(): Promise<void> {
    if (!db) return;
    try {
        const saved = await db.reports.orderBy('timestamp').reverse().limit(ERROR_STORE_LIMIT).toArray();
        if (saved.length) {
            reports = saved;
            listeners.forEach(listener => listener(reports));
        }
    } catch (error) {
        console.warn('[ErrorStore] Failed to hydrate from Dexie', error);
    }
}
