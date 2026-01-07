/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState } from 'react';
import { Download, Copy, Check, Package, Loader2, Layers } from 'lucide-react';
import { useIconsmithStore } from '../store/iconsmith.store';
import { iconsmithVault } from '../vault/IconsmithVault';
import { copyToClipboard, downloadBlob, renderPngAtSize } from '../utils/export.utils';
import { Button } from '../../../ui/components/Button';
import { removeBackgroundInWorker, type ProgressUpdate } from '../../../runtime/workers/core';

interface IconControlsProps {
  iconId: string;
}

/**
 * Remove background using worker (does not block main thread)
 */
async function removeBackgroundWithWorker(
  imageDataUrl: string,
  onProgress?: (message: string) => void
): Promise<string> {
  const result = await removeBackgroundInWorker(
    imageDataUrl,
    onProgress ? (update: ProgressUpdate) => onProgress(update.message) : undefined
  );
  return result.transparentDataUrl;
}

/**
 * Convert data URL to Blob
 */
async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}

export function IconControls({ iconId }: IconControlsProps) {
  const { settings } = useIconsmithStore();
  const [copied, setCopied] = useState(false);
  const [exportMode, setExportMode] = useState<'single' | 'pack' | 'platforms'>('single');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');

  const handleDownloadPng = async () => {
    const icon = await iconsmithVault.getIcon(iconId);
    if (!icon) return;

    setIsProcessing(true);
    setProcessingStatus('Enhancing & Removing background...');

    try {
      // Remove background in worker (non-blocking)
      const transparentDataUrl = await removeBackgroundWithWorker(
        icon.resultImage,
        (msg) => setProcessingStatus(msg)
      );
      const transparentBlob = await dataUrlToBlob(transparentDataUrl);

      const filename = (settings.semanticIntent || icon.promptText || 'icon')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      downloadBlob(transparentBlob, `${filename}.png`);
    } catch (error) {
      console.error('Background removal failed:', error);
      // Fallback: download with white background
      const response = await fetch(icon.resultImage);
      const blob = await response.blob();
      const filename = (settings.semanticIntent || icon.promptText || 'icon')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      downloadBlob(blob, `${filename}.png`);
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  const handleDownloadPack = async () => {
    const icon = await iconsmithVault.getIcon(iconId);
    if (!icon) return;

    setIsProcessing(true);
    setProcessingStatus('Analyzing & Processing...');

    try {
      // Remove background in worker (non-blocking)
      const transparentDataUrl = await removeBackgroundWithWorker(
        icon.resultImage,
        (msg) => setProcessingStatus(msg)
      );

      setProcessingStatus('Generating optimized sizes...');

      // Dynamically import JSZip
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();

      const sizes = [16, 24, 32, 48, 64, 128, 512];
      const filename = (settings.semanticIntent || icon.promptText || 'icon')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      // Create resized versions from transparent image
      // Note: renderPngAtSize now uses the optimized step-down + sharpening logic
      await Promise.all(sizes.map(async (size) => {
        try {
          const resizedBlob = await renderPngAtSize(transparentDataUrl, size);
          zip.file(`${filename}-${size}x${size}.png`, resizedBlob);
        } catch (error) {
          console.error(`Failed to resize to ${size}x${size}:`, error);
        }
      }));

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, `${filename}-pack.zip`);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  const handleDownloadPlatforms = async () => {
    const icon = await iconsmithVault.getIcon(iconId);
    if (!icon) return;

    setIsProcessing(true);
    setProcessingStatus('Processing assets...');

    try {
      // Remove background in worker (non-blocking)
      const transparentDataUrl = await removeBackgroundWithWorker(
        icon.resultImage,
        (msg) => setProcessingStatus(msg)
      );

      setProcessingStatus('Generating platform assets...');

      // Dynamically import JSZip
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();

      // Platform standard sizes
      const platformSizes = [
        { name: 'favicon.ico', size: 32 },
        { name: 'apple-touch-icon.png', size: 180 },
        { name: 'android-chrome-192x192.png', size: 192 },
        { name: 'android-chrome-512x512.png', size: 512 },
        { name: 'icon-1024.png', size: 1024 }, // App store
      ];

      for (const item of platformSizes) {
        try {
          const resizedBlob = await renderPngAtSize(transparentDataUrl, item.size);
          zip.file(item.name, resizedBlob);
        } catch (error) {
          console.error(`Failed to resize for ${item.name}:`, error);
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, `app-assets.zip`);
    } catch (error) {
      console.error('Platform export failed:', error);
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  const handleCopyImage = async () => {
    const icon = await iconsmithVault.getIcon(iconId);
    if (!icon) return;

    setIsProcessing(true);
    setProcessingStatus('Optimizing for clipboard...');

    try {
      // Remove background in worker (non-blocking)
      const transparentDataUrl = await removeBackgroundWithWorker(
        icon.resultImage,
        (msg) => setProcessingStatus(msg)
      );

      const success = await copyToClipboard(transparentDataUrl);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (error) {
      console.error('Copy failed:', error);
      // Fallback: copy original
      const success = await copyToClipboard(icon.resultImage);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {/* Processing Status */}
        {isProcessing && (
          <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-700 dark:text-blue-300 text-sm animate-in fade-in slide-in-from-top-1">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{processingStatus || 'Processing...'}</span>
          </div>
        )}

        {/* Export Mode Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Output Format
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setExportMode('single')}
              disabled={isProcessing}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${exportMode === 'single'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-blue-500'
                } disabled:opacity-50`}
            >
              PNG
            </button>
            <button
              onClick={() => setExportMode('pack')}
              disabled={isProcessing}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${exportMode === 'pack'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-blue-500'
                } disabled:opacity-50`}
            >
              Sizes
            </button>
            <button
              onClick={() => setExportMode('platforms')}
              disabled={isProcessing}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${exportMode === 'platforms'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-blue-500'
                } disabled:opacity-50`}
            >
              App/Web
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <Button
            onClick={() => {
              if (exportMode === 'single') handleDownloadPng();
              else if (exportMode === 'pack') handleDownloadPack();
              else handleDownloadPlatforms();
            }}
            disabled={isProcessing}
            isLoading={isProcessing}
            variant="primary"
            fullWidth
            leftIcon={
              exportMode === 'single' ? <Download className="w-5 h-5" /> :
                exportMode === 'pack' ? <Package className="w-5 h-5" /> :
                  <Layers className="w-5 h-5" />
            }
          >
            {exportMode === 'single' ? 'Download Transparent PNG' :
              exportMode === 'pack' ? 'Download Size Pack (ZIP)' :
                'Download Platform Assets'}
          </Button>

          <Button
            onClick={handleCopyImage}
            disabled={isProcessing}
            variant="secondary"
            fullWidth
            leftIcon={copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          >
            {copied ? 'Copied!' : 'Copy Transparent PNG'}
          </Button>
        </div>

        {/* Info */}
        <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
          {exportMode === 'platforms'
            ? 'Includes: favicon.ico, apple-touch-icon, android-chrome icons'
            : exportMode === 'pack'
              ? 'ZIP includes: 16, 24, 32, 48, 64, 128, 512px optimized variants'
              : 'High-quality transparent PNG with background removal'}
        </p>
      </div>
    </div>
  );
}