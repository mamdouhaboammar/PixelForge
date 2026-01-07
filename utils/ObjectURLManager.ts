/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * ObjectURL Manager v2
 * 
 * Centralized management of object URLs to prevent memory leaks.
 * All createObjectURL calls should go through this manager to ensure
 * proper cleanup when URLs are no longer needed.
 * 
 * Features:
 * - Owner-scoped cleanup (revokeByOwner)
 * - Reference counting
 * - TTL-based auto-cleanup
 * - Dev instrumentation
 * - Hard caps with warnings
 * 
 * Usage:
 * - Use ObjectURLManager.create(blob, ownerKey) instead of URL.createObjectURL()
 * - Use the useObjectUrl hook in React components for auto-cleanup
 */

import { useEffect, useMemo, useRef, useState } from 'react';

// ============================================
// Types
// ============================================

interface TrackedURL {
    url: string;
    ownerKey: string;
    createdAt: number;
    source: string;
    refCount: number;
}

interface ObjectURLManagerConfig {
    /** Time-to-live in milliseconds before auto-cleanup (default: 10 minutes) */
    ttlMs: number;
    /** Check interval for stale URLs (default: 1 minute) */
    checkIntervalMs: number;
    /** Enable debug logging */
    debug: boolean;
    /** Maximum active URLs before warning (default: 50) */
    maxActiveUrls: number;
    /** Maximum URLs per owner before warning (default: 10) */
    maxPerOwner: number;
}

interface CreateRevealEvent {
    type: 'create' | 'revoke';
    url: string;
    ownerKey: string;
    timestamp: number;
}

// ============================================
// ObjectURL Manager Singleton
// ============================================

class ObjectURLManagerClass {
    private urls = new Map<string, TrackedURL>();
    private cleanupInterval: ReturnType<typeof setInterval> | null = null;
    private eventLog: CreateRevealEvent[] = [];
    private maxEventLogSize = 50;

    private config: ObjectURLManagerConfig = {
        ttlMs: 10 * 60 * 1000, // 10 minutes
        checkIntervalMs: 60 * 1000, // 1 minute
        debug: false,
        maxActiveUrls: 50,
        maxPerOwner: 10,
    };

    constructor() {
        // Start cleanup interval
        this.startCleanupInterval();

        // Cleanup on page unload
        if (typeof window !== 'undefined') {
            window.addEventListener('beforeunload', () => this.revokeAll());
        }
    }

    /**
     * Configure the manager
     */
    configure(config: Partial<ObjectURLManagerConfig>) {
        this.config = { ...this.config, ...config };

        // Restart cleanup interval with new config
        this.stopCleanupInterval();
        this.startCleanupInterval();
    }

    /**
     * Create an object URL and track it
     * @param blob - The blob to create URL for
     * @param ownerKey - Identifier for the component/tool that owns this URL
     * @param source - Optional source description for debugging
     */
    create(blob: Blob | File | MediaSource, ownerKey: string, source: string = 'unknown'): string {
        const url = URL.createObjectURL(blob);

        this.urls.set(url, {
            url,
            ownerKey,
            createdAt: Date.now(),
            source,
            refCount: 1,
        });

        // Log event
        this.logEvent('create', url, ownerKey);

        // Check limits
        this.checkLimits(ownerKey);

        if (this.config.debug) {
            console.log(`[ObjectURLManager] Created: ${url} (owner: ${ownerKey}, source: ${source})`);
        }

        return url;
    }

    /**
     * Increment reference count for a URL
     */
    addRef(url: string): void {
        const tracked = this.urls.get(url);
        if (tracked) {
            tracked.refCount++;
            if (this.config.debug) {
                console.log(`[ObjectURLManager] AddRef: ${url} (refCount: ${tracked.refCount})`);
            }
        }
    }

    /**
     * Decrement reference count and revoke if zero
     */
    release(url: string): void {
        const tracked = this.urls.get(url);
        if (!tracked) {
            // URL not tracked by us, revoke anyway to be safe
            try {
                URL.revokeObjectURL(url);
            } catch {
                // Ignore errors
            }
            return;
        }

        tracked.refCount--;

        if (this.config.debug) {
            console.log(`[ObjectURLManager] Release: ${url} (refCount: ${tracked.refCount})`);
        }

        if (tracked.refCount <= 0) {
            this.revoke(url);
        }
    }

    /**
     * Immediately revoke and untrack a URL
     */
    revoke(url: string): void {
        const tracked = this.urls.get(url);
        if (tracked) {
            this.logEvent('revoke', url, tracked.ownerKey);
            this.urls.delete(url);
            URL.revokeObjectURL(url);

            if (this.config.debug) {
                console.log(`[ObjectURLManager] Revoked: ${url}`);
            }
        }
    }

    /**
     * Revoke all URLs owned by a specific owner
     * Use this when a component/tool unmounts
     */
    revokeByOwner(ownerKey: string): void {
        const toRevoke: string[] = [];

        this.urls.forEach((tracked, url) => {
            if (tracked.ownerKey === ownerKey) {
                toRevoke.push(url);
            }
        });

        for (const url of toRevoke) {
            this.revoke(url);
        }

        if (this.config.debug && toRevoke.length > 0) {
            console.log(`[ObjectURLManager] Revoked ${toRevoke.length} URLs for owner: ${ownerKey}`);
        }
    }

    /**
     * Revoke all tracked URLs
     */
    revokeAll(): void {
        const count = this.urls.size;

        const keys = Array.from(this.urls.keys());
        for (const url of keys) {
            URL.revokeObjectURL(url);
        }
        this.urls.clear();

        if (this.config.debug) {
            console.log(`[ObjectURLManager] Revoked all ${count} URLs`);
        }
    }

    /**
     * Get count of active URLs
     */
    getActiveCount(): number {
        return this.urls.size;
    }

    /**
     * Get URLs by owner
     */
    getByOwner(ownerKey: string): string[] {
        const urls: string[] = [];
        this.urls.forEach((tracked, url) => {
            if (tracked.ownerKey === ownerKey) {
                urls.push(url);
            }
        });
        return urls;
    }

    /**
     * Get stats for monitoring
     */
    getStats(): {
        count: number;
        byOwner: Record<string, number>;
        urls: { url: string; age: number; source: string; refCount: number; ownerKey: string }[];
        recentEvents: CreateRevealEvent[];
    } {
        const now = Date.now();
        const byOwner: Record<string, number> = {};

        this.urls.forEach((tracked) => {
            byOwner[tracked.ownerKey] = (byOwner[tracked.ownerKey] || 0) + 1;
        });

        return {
            count: this.urls.size,
            byOwner,
            urls: Array.from(this.urls.values()).map(t => ({
                url: t.url,
                age: now - t.createdAt,
                source: t.source,
                refCount: t.refCount,
                ownerKey: t.ownerKey,
            })),
            recentEvents: [...this.eventLog].reverse(),
        };
    }

    /**
     * Check if limits are exceeded and warn
     */
    private checkLimits(ownerKey: string): void {
        const totalCount = this.urls.size;
        const ownerCount = this.getByOwner(ownerKey).length;

        if (totalCount > this.config.maxActiveUrls) {
            console.warn(
                `[ObjectURLManager] Warning: ${totalCount} active URLs exceeds limit of ${this.config.maxActiveUrls}`
            );
        }

        if (ownerCount > this.config.maxPerOwner) {
            console.warn(
                `[ObjectURLManager] Warning: Owner "${ownerKey}" has ${ownerCount} URLs, exceeds limit of ${this.config.maxPerOwner}`
            );
        }
    }

    /**
     * Log create/revoke event for debugging
     */
    private logEvent(type: 'create' | 'revoke', url: string, ownerKey: string): void {
        this.eventLog.push({
            type,
            url: url.substring(0, 50) + '...', // Truncate for readability
            ownerKey,
            timestamp: Date.now(),
        });

        // Keep log size bounded
        if (this.eventLog.length > this.maxEventLogSize) {
            this.eventLog.shift();
        }
    }

    /**
     * Clean up stale URLs (older than TTL with refCount <= 0)
     */
    private cleanup(): void {
        const now = Date.now();
        const staleUrls: string[] = [];

        this.urls.forEach((tracked, url) => {
            const age = now - tracked.createdAt;
            // Only cleanup if old AND has no active references
            if (age > this.config.ttlMs && tracked.refCount <= 0) {
                staleUrls.push(url);
            }
        });

        for (const url of staleUrls) {
            this.revoke(url);
        }

        if (staleUrls.length > 0 && this.config.debug) {
            console.log(`[ObjectURLManager] Cleaned up ${staleUrls.length} stale URLs`);
        }
    }

    private startCleanupInterval(): void {
        if (typeof window !== 'undefined' && !this.cleanupInterval) {
            this.cleanupInterval = setInterval(
                () => this.cleanup(),
                this.config.checkIntervalMs
            );
        }
    }

    private stopCleanupInterval(): void {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
    }
}

// ============================================
// Singleton Export
// ============================================

export const ObjectURLManager = new ObjectURLManagerClass();

// ============================================
// React Hooks
// ============================================

export interface UseObjectUrlOptions {
    /** Owner key for cleanup scoping (required) */
    ownerKey: string;
    /** Source description for debugging */
    source?: string;
    /** Auto-revoke on unmount (default: true) */
    autoRevoke?: boolean;
}

/**
 * Hook that creates an object URL from a Blob and auto-revokes on unmount
 * 
 * @example
 * ```tsx
 * function ImagePreview({ blob }: { blob: Blob }) {
 *   const url = useObjectUrl(blob, { ownerKey: 'ImagePreview' });
 *   return url ? <img src={url} /> : null;
 * }
 * ```
 */
export function useObjectUrl(
    blob: Blob | File | null | undefined,
    options: UseObjectUrlOptions
): string | null {
    const { ownerKey, source = 'useObjectUrl', autoRevoke = true } = options;
    const [url, setUrl] = useState<string | null>(null);
    const urlRef = useRef<string | null>(null);

    useEffect(() => {
        // Clean up previous URL
        if (urlRef.current) {
            ObjectURLManager.release(urlRef.current);
            urlRef.current = null;
        }

        // Create new URL if blob exists
        if (blob) {
            const newUrl = ObjectURLManager.create(blob, ownerKey, source);
            urlRef.current = newUrl;
            setUrl(newUrl);
        } else {
            setUrl(null);
        }

        // Cleanup on unmount
        return () => {
            if (autoRevoke && urlRef.current) {
                ObjectURLManager.release(urlRef.current);
                urlRef.current = null;
            }
        };
    }, [blob, ownerKey, source, autoRevoke]);

    return url;
}

/**
 * Hook to revoke all URLs for an owner on unmount
 * Use this in tool workspace components
 * 
 * @example
 * ```tsx
 * function IconSmithWorkspace() {
 *   useRevokeOnUnmount('iconsmith');
 *   // ...
 * }
 * ```
 */
export function useRevokeOnUnmount(ownerKey: string): void {
    useEffect(() => {
        return () => {
            ObjectURLManager.revokeByOwner(ownerKey);
        };
    }, [ownerKey]);
}

/**
 * Hook that converts a base64 string to an object URL with auto-cleanup
 * Useful for displaying base64 images without storing large strings in DOM
 * 
 * @example
 * ```tsx
 * function ImageFromBase64({ base64 }: { base64: string }) {
 *   const url = useBase64AsObjectUrl(base64, { ownerKey: 'ImageFromBase64' });
 *   return url ? <img src={url} /> : null;
 * }
 * ```
 */
export function useBase64AsObjectUrl(
    base64: string | null | undefined,
    options: UseObjectUrlOptions
): string | null {
    const blob = useMemo(() => {
        if (!base64) return null;

        try {
            // Handle data URL format
            const dataUrlMatch = base64.match(/^data:([^;]+);base64,(.*)$/);
            if (dataUrlMatch) {
                const mimeType = dataUrlMatch[1];
                const base64Data = dataUrlMatch[2];
                const byteCharacters = atob(base64Data);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                return new Blob([byteArray], { type: mimeType });
            }

            // Handle raw base64
            const byteCharacters = atob(base64);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            return new Blob([byteArray], { type: 'image/png' });
        } catch (e) {
            console.warn('[useBase64AsObjectUrl] Failed to convert base64:', e);
            return null;
        }
    }, [base64]);

    return useObjectUrl(blob, options);
}

export default ObjectURLManager;
