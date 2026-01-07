/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { ExportFormat } from './types';
import { base64ToBlob, downloadBlob, renderPngAtSize, renderSvgToPngDataUrl, sanitizeFilename } from './utils/export.utils';

/**
 * Export icon in requested format(s)
 */
export async function exportIcon(
  svgCode: string,
  semanticIntent: string,
  format: ExportFormat,
  sizes?: number[]
): Promise<void> {
  const baseFilename = sanitizeFilename(semanticIntent);

  if (format === 'png' || format === 'both') {
    const pngUrl = await renderSvgToPngDataUrl(svgCode, 128);
    const blob = base64ToBlob(pngUrl);
    downloadBlob(blob, `${baseFilename}.png`);
  }

  if (format === 'svg' || format === 'both') {
    const svgBlob = new Blob([svgCode], { type: 'image/svg+xml' });
    downloadBlob(svgBlob, `${baseFilename}.svg`);
  }

  if (format === 'zip' && sizes && sizes.length > 0) {
    await exportMultipleSizes(svgCode, baseFilename, sizes);
  }
}

/**
 * Export icon at multiple sizes as ZIP
 */
export async function exportMultipleSizes(
  svgCode: string,
  baseFilename: string,
  sizes: number[]
): Promise<void> {
  // Dynamically import JSZip to reduce bundle size
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();

  // Render each size
  for (const size of sizes) {
    try {
      const pngUrl = await renderSvgToPngDataUrl(svgCode, size);
      const blob = await renderPngAtSize(pngUrl, size);
      zip.file(`${baseFilename}-${size}x${size}.png`, blob);
    } catch (error) {
      console.error(`Failed to render ${size}x${size}:`, error);
    }
  }

  // Generate and download ZIP
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(zipBlob, `${baseFilename}-pack.zip`);
}
