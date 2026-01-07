/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Pipeline Cache
 * Multi-layer caching (Memory + IndexedDB) for AI pipeline results.
 */

import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { CacheConfig, CacheEntry } from './pipeline.types';

interface PipelineDB extends DBSchema {
    pipeline_cache: {
        key: string;
        value: CacheEntry;
        indexes: { 'by_created': number };
    };
}

const DEFAULT_TTL = 1000 * 60 * 60 * 24; // 24 hours
const MAX_MEMORY_ENTRIES = 50;

export class PipelineCache {
    private memoryCache: Map<string, CacheEntry> = new Map();
    private dbPromise: Promise<IDBPDatabase<PipelineDB>> | null = null;
    private config: CacheConfig;

    constructor(config: CacheConfig = {}) {
        this.config = {
            maxMemoryEntries: MAX_MEMORY_ENTRIES,
            defaultTTL: DEFAULT_TTL,
            usePersistence: true,
            dbName: 'pixelforge-pipeline-cache',
            ...config,
        };

        if (this.config.usePersistence && typeof window !== 'undefined') {
            this.initDB();
        }
    }

    private initDB() {
        this.dbPromise = openDB<PipelineDB>(this.config.dbName!, 1, {
            upgrade(db) {
                const store = db.createObjectStore('pipeline_cache', { keyPath: 'key' });
                store.createIndex('by_created', 'createdAt');
            },
        });
    }

    /**
     * Generate a cache key.
     */
    static generateKey(promptHash: string, stageId: string): string {
        return `${stageId}:${promptHash}`;
    }

    /**
     * Simple string hashing for prompt keys.
     */
    static hashString(str: string): string {
        let hash = 0;
        if (str.length === 0) return hash.toString(16);
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash |= 0; // Convert to 32bit integer
        }
        return hash.toString(16);
    }

    /**
     * Set cache entry.
     */
    async set(key: string, data: unknown, stageId: string, customTTL?: number): Promise<void> {
        const ttl = customTTL ?? this.config.defaultTTL!;
        const entry: CacheEntry = {
            key,
            data,
            stageId,
            createdAt: Date.now(),
            expiresAt: Date.now() + ttl,
        };

        // 1. Memory Cache
        if (this.memoryCache.size >= (this.config.maxMemoryEntries || MAX_MEMORY_ENTRIES)) {
            const firstKey = this.memoryCache.keys().next().value;
            if (firstKey) this.memoryCache.delete(firstKey);
        }
        this.memoryCache.set(key, entry);

        // 2. Persistent Cache
        if (this.config.usePersistence && this.dbPromise) {
            try {
                const db = await this.dbPromise;
                await db.put('pipeline_cache', entry);
            } catch (err) {
                console.warn('[PipelineCache] Failed to write to IndexedDB:', err);
            }
        }
    }

    /**
     * Get cache entry.
     */
    async get<T>(key: string): Promise<T | null> {
        const now = Date.now();

        // 1. Check Memory
        const memEntry = this.memoryCache.get(key);
        if (memEntry) {
            if (memEntry.expiresAt > now) {
                return memEntry.data as T;
            } else {
                this.memoryCache.delete(key); // Expired
            }
        }

        // 2. Check Persistence
        if (this.config.usePersistence && this.dbPromise) {
            try {
                const db = await this.dbPromise;
                const entry = await db.get('pipeline_cache', key);

                if (entry) {
                    if (entry.expiresAt > now) {
                        // Hydrate memory cache
                        this.memoryCache.set(key, entry);
                        return entry.data as T;
                    } else {
                        await db.delete('pipeline_cache', key); // Expired
                    }
                }
            } catch (err) {
                console.warn('[PipelineCache] Failed to read from IndexedDB:', err);
            }
        }

        return null;
    }

    /**
     * Clear cache.
     */
    async clear(): Promise<void> {
        this.memoryCache.clear();
        if (this.config.usePersistence && this.dbPromise) {
            const db = await this.dbPromise;
            await db.clear('pipeline_cache');
        }
    }

    /**
     * Prune expired entries.
     */
    async prune(): Promise<void> {
        const now = Date.now();

        // Prune memory
        this.memoryCache.forEach((entry, key) => {
            if (entry.expiresAt <= now) {
                this.memoryCache.delete(key);
            }
        });

        // Prune DB (manual scan or ranged delete if indexed by expiration - simplified here)
        if (this.config.usePersistence && this.dbPromise) {
            const db = await this.dbPromise;
            // Iterating all keys for simplicity, production would use index on expiresAt
            const keys = await db.getAllKeys('pipeline_cache');
            for (const key of keys) {
                const entry = await db.get('pipeline_cache', key);
                if (entry && entry.expiresAt <= now) {
                    await db.delete('pipeline_cache', key);
                }
            }
        }
    }
}

export const pipelineCache = new PipelineCache();
