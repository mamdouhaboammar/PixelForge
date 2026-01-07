/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Storage Indicator Component
 * Shows current storage usage with visual feedback
 */

import React, { useEffect, useState } from 'react';
import {
    getStorageStatus,
    getUsageColor,
    getStatusText,
    getStatusSummary,
    StorageStatus,
} from '../../../runtime/storage';
import { getVaultStorageStats } from '../vault/StageVaultGC';
import './StorageIndicator.css';

interface StorageIndicatorProps {
    /** Show expanded view with breakdown */
    expanded?: boolean;
    /** Callback when user wants to cleanup */
    onCleanupClick?: () => void;
    /** Callback when user wants to view settings */
    onSettingsClick?: () => void;
}

export const StorageIndicator: React.FC<StorageIndicatorProps> = ({
    expanded = false,
    onCleanupClick,
    onSettingsClick,
}) => {
    const [status, setStatus] = useState<StorageStatus | null>(null);
    const [vaultStats, setVaultStats] = useState<{
        assetCount: number;
        totalBytes: number;
    } | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadStatus = async () => {
            try {
                const [storageStatus, stats] = await Promise.all([
                    getStorageStatus(),
                    getVaultStorageStats(),
                ]);
                setStatus(storageStatus);
                setVaultStats({
                    assetCount: stats.assetCount,
                    totalBytes: stats.totalBytes,
                });
            } catch (error) {
                console.warn('Failed to load storage status', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadStatus();

        // Refresh periodically
        const interval = setInterval(loadStatus, 60000); // Every minute
        return () => clearInterval(interval);
    }, []);

    if (isLoading || !status) {
        return (
            <div className="storage-indicator storage-indicator--loading">
                <span className="storage-indicator__icon">💾</span>
                <span className="storage-indicator__text">Loading...</span>
            </div>
        );
    }

    const summary = getStatusSummary(status);
    const color = getUsageColor(status.usageRatio);
    const statusText = getStatusText(status);

    if (!expanded) {
        // Compact mode - just show percentage with color
        return (
            <div
                className={`storage-indicator storage-indicator--compact ${status.isCriticalSpace ? 'storage-indicator--critical' : ''
                    } ${status.isLowSpace ? 'storage-indicator--warning' : ''}`}
                style={{ '--status-color': color } as React.CSSProperties}
                title={`${summary.used} / ${summary.total}`}
            >
                <div
                    className="storage-indicator__bar"
                    style={{ width: `${summary.percent}%` }}
                />
                <span className="storage-indicator__text">
                    {summary.percent}%
                </span>
            </div>
        );
    }

    // Expanded mode - full details
    return (
        <div
            className={`storage-indicator storage-indicator--expanded ${status.isCriticalSpace ? 'storage-indicator--critical' : ''
                } ${status.isLowSpace ? 'storage-indicator--warning' : ''}`}
        >
            <div className="storage-indicator__header">
                <span className="storage-indicator__icon">💾</span>
                <span className="storage-indicator__title">Storage</span>
                {status.isPersisted && (
                    <span className="storage-indicator__badge" title="Persistent storage enabled">
                        🔒
                    </span>
                )}
            </div>

            <div className="storage-indicator__progress">
                <div
                    className="storage-indicator__progress-bar"
                    style={{
                        width: `${summary.percent}%`,
                        backgroundColor: color,
                    }}
                />
            </div>

            <div className="storage-indicator__details">
                <div className="storage-indicator__row">
                    <span>Used</span>
                    <span>{summary.used}</span>
                </div>
                <div className="storage-indicator__row">
                    <span>Available</span>
                    <span>{summary.free}</span>
                </div>
                {vaultStats && (
                    <div className="storage-indicator__row">
                        <span>Assets</span>
                        <span>{vaultStats.assetCount} items</span>
                    </div>
                )}
                <div className="storage-indicator__row">
                    <span>Status</span>
                    <span>{summary.persistenceStatus}</span>
                </div>
            </div>

            {(status.isLowSpace || status.isCriticalSpace) && (
                <div className="storage-indicator__alert">
                    {status.isCriticalSpace
                        ? '⚠️ Storage almost full. Clean up to continue.'
                        : '💡 Storage running low. Consider cleaning up.'}
                </div>
            )}

            <div className="storage-indicator__actions">
                {onCleanupClick && (
                    <button
                        className="storage-indicator__action storage-indicator__action--primary"
                        onClick={onCleanupClick}
                    >
                        Free Up Space
                    </button>
                )}
                {onSettingsClick && (
                    <button
                        className="storage-indicator__action"
                        onClick={onSettingsClick}
                    >
                        Settings
                    </button>
                )}
            </div>
        </div>
    );
};

export default StorageIndicator;
