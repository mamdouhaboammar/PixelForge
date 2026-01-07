/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Smart Request Manager
 * Implements:
 * 1. Request Deduplication (In-flight coalescing)
 * 2. Short-term Memory Cache (RAM)
 * 3. AbortSignal Management
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class SmartRequestManager {
  private inflight = new Map<string, Promise<any>>();
  private cache = new Map<string, CacheEntry<any>>();
  private readonly CACHE_TTL = 1000 * 60 * 5; // 5 Minutes Cache

  /**
   * Generates a unique key for the request payload
   */
  private generateKey(payload: any): string {
    try {
        // Simple hashing for objects (stable stringify could be better but this is fast)
        return JSON.stringify(payload);
    } catch {
        return String(Date.now());
    }
  }

  /**
   * Executes a request with smart management
   */
  async execute<T>(
    payload: any, 
    operation: (signal?: AbortSignal) => Promise<T>, 
    abortSignal?: AbortSignal,
    skipCache = false
  ): Promise<T> {
    const key = this.generateKey(payload);

    // 1. Check Cache
    if (!skipCache && this.cache.has(key)) {
      const entry = this.cache.get(key)!;
      if (Date.now() - entry.timestamp < this.CACHE_TTL) {
        console.debug('[SmartReq] Cache Hit');
        return entry.data;
      } else {
        this.cache.delete(key);
      }
    }

    // 2. Check In-flight (Deduplication)
    if (this.inflight.has(key)) {
      console.debug('[SmartReq] Deduping request');
      return this.inflight.get(key) as Promise<T>;
    }

    // 3. Execute new request
    const promise = (async () => {
      try {
        if (abortSignal?.aborted) throw new Error("Aborted before start");
        
        const result = await operation(abortSignal);
        
        // Cache success
        if (!skipCache) {
            this.cache.set(key, { data: result, timestamp: Date.now() });
        }
        return result;
      } finally {
        this.inflight.delete(key);
      }
    })();

    this.inflight.set(key, promise);
    return promise;
  }

  clearCache() {
    this.cache.clear();
  }
}

export const requestManager = new SmartRequestManager();