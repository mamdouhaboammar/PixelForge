/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * EngineMetrics - Centralized Performance Monitoring
 * Tracks timing, success rates, and provides decorators for automatic instrumentation
 */

import { eventBus } from './EventBus';

export interface MetricEntry {
    id: string;
    module: string;
    operation: string;
    durationMs: number;
    success: boolean;
    timestamp: number;
    metadata?: Record<string, any>;
}

export interface MetricStats {
    totalCalls: number;
    successCount: number;
    failureCount: number;
    successRate: number;
    avgDurationMs: number;
    minDurationMs: number;
    maxDurationMs: number;
    p50DurationMs: number;
    p95DurationMs: number;
    p99DurationMs: number;
}

export interface ModuleStats {
    module: string;
    operations: Record<string, MetricStats>;
    overall: MetricStats;
}

class EngineMetricsService {
    private buffer: MetricEntry[] = [];
    private readonly MAX_BUFFER_SIZE = 1000;
    private readonly FLUSH_INTERVAL = 60000; // 1 minute
    private flushTimer: ReturnType<typeof setInterval> | null = null;

    constructor() {
        // Start periodic flush
        if (typeof window !== 'undefined') {
            this.flushTimer = setInterval(() => this.flush(), this.FLUSH_INTERVAL);
        }
    }

    /**
     * Track a metric entry
     */
    track(
        module: string,
        operation: string,
        durationMs: number,
        success = true,
        metadata?: Record<string, any>
    ): void {
        const entry: MetricEntry = {
            id: crypto.randomUUID(),
            module,
            operation,
            durationMs,
            success,
            timestamp: Date.now(),
            metadata
        };

        this.buffer.push(entry);

        // Emit event for real-time monitoring
        eventBus.emit({
            type: 'ENGINE_METRIC',
            source: 'EngineMetrics',
            payload: entry,
            meta: { priority: 'low' }
        });

        // Prevent unbounded growth
        if (this.buffer.length > this.MAX_BUFFER_SIZE) {
            this.buffer = this.buffer.slice(-this.MAX_BUFFER_SIZE / 2);
        }

        // Log significant events
        if (!success) {
            console.warn(`[EngineMetrics] ${module}.${operation} failed after ${durationMs.toFixed(0)}ms`);
        } else if (durationMs > 5000) {
            console.log(`[EngineMetrics] ${module}.${operation} slow: ${durationMs.toFixed(0)}ms`);
        }
    }

    /**
     * Get statistics for a specific module or operation
     */
    getStats(module?: string, operation?: string): MetricStats {
        let entries = this.buffer;

        if (module) {
            entries = entries.filter(e => e.module === module);
        }
        if (operation) {
            entries = entries.filter(e => e.operation === operation);
        }

        if (entries.length === 0) {
            return this.emptyStats();
        }

        const durations = entries.map(e => e.durationMs).sort((a, b) => a - b);
        const successCount = entries.filter(e => e.success).length;

        return {
            totalCalls: entries.length,
            successCount,
            failureCount: entries.length - successCount,
            successRate: (successCount / entries.length) * 100,
            avgDurationMs: durations.reduce((a, b) => a + b, 0) / durations.length,
            minDurationMs: durations[0],
            maxDurationMs: durations[durations.length - 1],
            p50DurationMs: this.percentile(durations, 50),
            p95DurationMs: this.percentile(durations, 95),
            p99DurationMs: this.percentile(durations, 99)
        };
    }

    /**
     * Get stats per module
     */
    getModuleStats(): ModuleStats[] {
        const modules = [...new Set(this.buffer.map(e => e.module))];

        return modules.map(module => {
            const moduleEntries = this.buffer.filter(e => e.module === module);
            const operations = [...new Set(moduleEntries.map(e => e.operation))];

            const operationStats: Record<string, MetricStats> = {};
            operations.forEach(op => {
                operationStats[op] = this.getStats(module, op);
            });

            return {
                module,
                operations: operationStats,
                overall: this.getStats(module)
            };
        });
    }

    /**
     * Get all entries for debugging
     */
    getEntries(limit = 100): MetricEntry[] {
        return this.buffer.slice(-limit);
    }

    /**
     * Flush metrics (send to analytics, clear buffer if needed)
     */
    flush(): void {
        if (this.buffer.length === 0) return;

        // Emit summary event
        eventBus.emit({
            type: 'ENGINE_METRICS_FLUSH',
            source: 'EngineMetrics',
            payload: {
                entryCount: this.buffer.length,
                modules: this.getModuleStats()
            },
            meta: { priority: 'low' }
        });

        console.log(`[EngineMetrics] Flushed ${this.buffer.length} entries`);

        // Keep last 100 entries for recent history
        this.buffer = this.buffer.slice(-100);
    }

    /**
     * Clear all metrics
     */
    clear(): void {
        this.buffer = [];
    }

    /**
     * Create a timed wrapper for async functions
     */
    timed<T>(module: string, operation: string) {
        return (fn: () => Promise<T>): (() => Promise<T>) => {
            return async (): Promise<T> => {
                const start = performance.now();
                try {
                    const result = await fn();
                    this.track(module, operation, performance.now() - start, true);
                    return result;
                } catch (e) {
                    this.track(module, operation, performance.now() - start, false);
                    throw e;
                }
            };
        };
    }

    /**
     * Decorator-style function for wrapping calls with timing
     */
    async measure<T>(
        module: string,
        operation: string,
        fn: () => Promise<T>,
        metadata?: Record<string, any>
    ): Promise<T> {
        const start = performance.now();
        try {
            const result = await fn();
            this.track(module, operation, performance.now() - start, true, metadata);
            return result;
        } catch (e) {
            this.track(module, operation, performance.now() - start, false, metadata);
            throw e;
        }
    }

    private percentile(sortedArray: number[], p: number): number {
        if (sortedArray.length === 0) return 0;
        const index = Math.ceil((p / 100) * sortedArray.length) - 1;
        return sortedArray[Math.max(0, index)];
    }

    private emptyStats(): MetricStats {
        return {
            totalCalls: 0,
            successCount: 0,
            failureCount: 0,
            successRate: 0,
            avgDurationMs: 0,
            minDurationMs: 0,
            maxDurationMs: 0,
            p50DurationMs: 0,
            p95DurationMs: 0,
            p99DurationMs: 0
        };
    }

    /**
     * Cleanup on destroy
     */
    destroy(): void {
        if (this.flushTimer) {
            clearInterval(this.flushTimer);
            this.flushTimer = null;
        }
        this.flush();
    }
}

// Singleton export
export const EngineMetrics = new EngineMetricsService();

// Convenience decorator function
export function withMetrics<T>(
    module: string,
    operation: string
) {
    return function (fn: () => Promise<T>): () => Promise<T> {
        return async () => {
            const start = performance.now();
            try {
                const result = await fn();
                EngineMetrics.track(module, operation, performance.now() - start, true);
                return result;
            } catch (e) {
                EngineMetrics.track(module, operation, performance.now() - start, false);
                throw e;
            }
        };
    };
}
