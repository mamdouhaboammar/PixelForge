/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Storage Warning Modal Component
 * Shows when storage is critical and prompts user action
 */

import React, { useEffect, useState } from 'react';
import {
    getStorageStatus,
    formatBytes,
    StorageStatus,
} from '../../../runtime/storage';
import {
    getGCPreview as getVaultGCPreview,
    runGC as runVaultGC,
    requestVaultPersistence,
} from '../vault/StageVaultGC';
import './StorageWarningModal.css';

interface StorageWarningModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCleanupComplete?: (freedBytes: number) => void;
}

type ModalStep = 'warning' | 'preview' | 'cleaning' | 'complete' | 'error';

export const StorageWarningModal: React.FC<StorageWarningModalProps> = ({
    isOpen,
    onClose,
    onCleanupComplete,
}) => {
    const [step, setStep] = useState<ModalStep>('warning');
    const [status, setStatus] = useState<StorageStatus | null>(null);
    const [preview, setPreview] = useState<{
        count: number;
        bytesToFree: number;
    } | null>(null);
    const [result, setResult] = useState<{
        success: boolean;
        freedBytes: number;
        message: string;
    } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            loadStatus();
            setStep('warning');
            setResult(null);
        }
    }, [isOpen]);

    const loadStatus = async () => {
        try {
            const storageStatus = await getStorageStatus();
            setStatus(storageStatus);
        } catch (error) {
            console.error('Failed to load storage status', error);
        }
    };

    const handlePreview = async () => {
        setIsLoading(true);
        try {
            const gcPreview = await getVaultGCPreview();
            setPreview({
                count: gcPreview.totalAssetsToDelete,
                bytesToFree: gcPreview.totalBytesToFree,
            });
            setStep('preview');
        } catch (error) {
            console.error('Failed to get GC preview', error);
            setResult({
                success: false,
                freedBytes: 0,
                message: 'Failed to analyze storage',
            });
            setStep('error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCleanup = async () => {
        setStep('cleaning');
        try {
            const gcResult = await runVaultGC({ mode: 'manual' });

            if (gcResult.success) {
                setResult({
                    success: true,
                    freedBytes: gcResult.freedBytes,
                    message: `Freed ${formatBytes(gcResult.freedBytes)} by removing ${gcResult.deletedCount} items`,
                });
                setStep('complete');
                onCleanupComplete?.(gcResult.freedBytes);
            } else {
                setResult({
                    success: false,
                    freedBytes: gcResult.freedBytes,
                    message: gcResult.errors[0]?.message || 'Cleanup failed',
                });
                setStep('error');
            }
        } catch (error) {
            setResult({
                success: false,
                freedBytes: 0,
                message: 'Cleanup failed unexpectedly',
            });
            setStep('error');
        }
    };

    const handleRequestPersistence = async () => {
        setIsLoading(true);
        try {
            const { granted, message } = await requestVaultPersistence();
            if (granted) {
                await loadStatus();
            }
            alert(message);
        } catch (error) {
            console.error('Failed to request persistence', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    const usagePercent = status ? Math.round(status.usageRatio * 100) : 0;

    return (
        <div className="storage-modal-overlay" onClick={onClose}>
            <div
                className="storage-modal"
                onClick={(e) => e.stopPropagation()}
            >
                {step === 'warning' && (
                    <>
                        <div className="storage-modal__header">
                            <span className="storage-modal__icon">⚠️</span>
                            <h2 className="storage-modal__title">Storage Almost Full</h2>
                        </div>

                        <div className="storage-modal__body">
                            <p>
                                Your storage is at <strong>{usagePercent}%</strong> capacity.
                                New saves may fail until space is freed.
                            </p>

                            <div className="storage-modal__progress">
                                <div
                                    className="storage-modal__progress-bar"
                                    style={{ width: `${usagePercent}%` }}
                                />
                            </div>

                            <div className="storage-modal__options">
                                <div className="storage-modal__option">
                                    <h4>🧹 Clean Up Old Drafts</h4>
                                    <p>Remove drafts older than 7 days that haven't been pinned or exported.</p>
                                    <button
                                        className="storage-modal__button storage-modal__button--primary"
                                        onClick={handlePreview}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? 'Analyzing...' : 'Preview Cleanup'}
                                    </button>
                                </div>

                                {!status?.isPersisted && (
                                    <div className="storage-modal__option">
                                        <h4>🔒 Enable Persistence</h4>
                                        <p>Prevent browser from clearing your data under memory pressure.</p>
                                        <button
                                            className="storage-modal__button"
                                            onClick={handleRequestPersistence}
                                            disabled={isLoading}
                                        >
                                            Request Persistence
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="storage-modal__footer">
                            <button className="storage-modal__button" onClick={onClose}>
                                Dismiss
                            </button>
                        </div>
                    </>
                )}

                {step === 'preview' && preview && (
                    <>
                        <div className="storage-modal__header">
                            <span className="storage-modal__icon">🧹</span>
                            <h2 className="storage-modal__title">Cleanup Preview</h2>
                        </div>

                        <div className="storage-modal__body">
                            {preview.count > 0 ? (
                                <>
                                    <p>
                                        <strong>{preview.count}</strong> items can be removed,
                                        freeing <strong>{formatBytes(preview.bytesToFree)}</strong>.
                                    </p>
                                    <p className="storage-modal__note">
                                        📌 Pinned and exported items will not be affected.
                                    </p>
                                </>
                            ) : (
                                <p>
                                    No items are eligible for cleanup. All your assets are either
                                    pinned, recently used, or exported.
                                </p>
                            )}
                        </div>

                        <div className="storage-modal__footer">
                            <button
                                className="storage-modal__button"
                                onClick={() => setStep('warning')}
                            >
                                Back
                            </button>
                            {preview.count > 0 && (
                                <button
                                    className="storage-modal__button storage-modal__button--primary"
                                    onClick={handleCleanup}
                                >
                                    Clean Up Now
                                </button>
                            )}
                        </div>
                    </>
                )}

                {step === 'cleaning' && (
                    <>
                        <div className="storage-modal__header">
                            <span className="storage-modal__icon storage-modal__icon--spin">⏳</span>
                            <h2 className="storage-modal__title">Cleaning Up...</h2>
                        </div>

                        <div className="storage-modal__body">
                            <p>Please wait while we free up space...</p>
                            <div className="storage-modal__spinner" />
                        </div>
                    </>
                )}

                {step === 'complete' && result && (
                    <>
                        <div className="storage-modal__header">
                            <span className="storage-modal__icon">✅</span>
                            <h2 className="storage-modal__title">Cleanup Complete</h2>
                        </div>

                        <div className="storage-modal__body">
                            <p>{result.message}</p>
                        </div>

                        <div className="storage-modal__footer">
                            <button
                                className="storage-modal__button storage-modal__button--primary"
                                onClick={onClose}
                            >
                                Done
                            </button>
                        </div>
                    </>
                )}

                {step === 'error' && result && (
                    <>
                        <div className="storage-modal__header">
                            <span className="storage-modal__icon">❌</span>
                            <h2 className="storage-modal__title">Cleanup Failed</h2>
                        </div>

                        <div className="storage-modal__body">
                            <p>{result.message}</p>
                        </div>

                        <div className="storage-modal__footer">
                            <button className="storage-modal__button" onClick={onClose}>
                                Close
                            </button>
                            <button
                                className="storage-modal__button storage-modal__button--primary"
                                onClick={() => setStep('warning')}
                            >
                                Try Again
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default StorageWarningModal;
