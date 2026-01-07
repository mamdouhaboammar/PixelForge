/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Dexie Storage Adapter for Zustand Persist
 * 
 * Provides IndexedDB persistence through Dexie for Zustand stores.
 * This enables offline-first data persistence that survives page refreshes.
 * 
 * @see https://zustand.docs.pmnd.rs/integrations/persisting-store-data
 */

import { PersistStorage, StorageValue } from 'zustand/middleware';
import { db } from '../../services/db';

/**
 * Creates a Dexie-backed storage adapter for Zustand persist middleware.
 * Compatible with Zustand v5's PersistStorage interface.
 * 
 * @param namespace - Unique identifier for this store's data (e.g., 'creative-director', 'stage')
 * @returns PersistStorage compatible with Zustand persist middleware
 */
export function createDexieStorage<T>(namespace: string): PersistStorage<T> {
    return {
        getItem: async (name: string): Promise<StorageValue<T> | null> => {
            try {
                const key = `${namespace}:${name}`;
                const session = await db.sessions.get(key);

                if (session && typeof session.state === 'object') {
                    // Return in Zustand's StorageValue format
                    return session.state as StorageValue<T>;
                }
                return null;
            } catch (error) {
                console.warn(`[DexieStorage] Failed to get item "${name}":`, error);
                return null;
            }
        },

        setItem: async (name: string, value: StorageValue<T>): Promise<void> => {
            try {
                const key = `${namespace}:${name}`;
                await db.sessions.put({
                    id: key,
                    toolId: namespace as any,
                    state: value, // Store the entire StorageValue object
                    lastActive: Date.now(),
                    autoSaved: true
                });
            } catch (error) {
                console.error(`[DexieStorage] Failed to set item "${name}":`, error);
            }
        },

        removeItem: async (name: string): Promise<void> => {
            try {
                const key = `${namespace}:${name}`;
                await db.sessions.delete(key);
            } catch (error) {
                console.warn(`[DexieStorage] Failed to remove item "${name}":`, error);
            }
        },
    };
}

/**
 * Simple localStorage-based PersistStorage for fallback
 */
export function createLocalStorageFallback<T>(): PersistStorage<T> {
    return {
        getItem: (name: string): StorageValue<T> | null => {
            try {
                const item = localStorage.getItem(name);
                return item ? JSON.parse(item) : null;
            } catch {
                return null;
            }
        },
        setItem: (name: string, value: StorageValue<T>): void => {
            try {
                localStorage.setItem(name, JSON.stringify(value));
            } catch (error) {
                console.warn('[LocalStorage] Failed to save:', error);
            }
        },
        removeItem: (name: string): void => {
            try {
                localStorage.removeItem(name);
            } catch {
                // Ignore
            }
        },
    };
}

/**
 * Creates a hybrid storage that tries Dexie first, falls back to localStorage
 */
export function createHybridStorage<T>(namespace: string): PersistStorage<T> {
    const dexieStorage = createDexieStorage<T>(namespace);
    const localFallback = createLocalStorageFallback<T>();

    return {
        getItem: async (name: string): Promise<StorageValue<T> | null> => {
            try {
                // Try Dexie first
                const value = await dexieStorage.getItem(name);
                if (value !== null) return value;

                // Fallback to localStorage for migration
                return localFallback.getItem(name);
            } catch {
                return localFallback.getItem(name);
            }
        },
        setItem: async (name: string, value: StorageValue<T>): Promise<void> => {
            try {
                await dexieStorage.setItem(name, value);
            } catch {
                localFallback.setItem(name, value);
            }
        },
        removeItem: async (name: string): Promise<void> => {
            try {
                await dexieStorage.removeItem(name);
                localFallback.removeItem(name);
            } catch {
                localFallback.removeItem(name);
            }
        },
    };
}
