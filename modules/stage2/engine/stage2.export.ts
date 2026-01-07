/**
 * Stage2 Engine - Export Functions
 * 
 * Export canvas to PNG, JSON, (optional SVG).
 */

import type Konva from 'konva';
import type { Stage2Scene, Stage2ExportOptions } from './stage2.types';

// ============================================
// PNG Export
// ============================================

export async function exportToPng(
    stageRef: React.RefObject<Konva.Stage>,
    options: Partial<Stage2ExportOptions> = {}
): Promise<string> {
    const stage = stageRef.current;
    if (!stage) {
        throw new Error('Stage reference is not available');
    }

    const { pixelRatio = 2, backgroundColor } = options;

    // Get data URL from Konva stage
    const dataUrl = stage.toDataURL({
        pixelRatio,
        mimeType: 'image/png',
        ...(backgroundColor && { backgroundColor }),
    });

    return dataUrl;
}

export function downloadPng(
    dataUrl: string,
    filename: string = 'stage-export.png'
): void {
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

export async function exportAndDownloadPng(
    stageRef: React.RefObject<Konva.Stage>,
    filename?: string,
    options?: Partial<Stage2ExportOptions>
): Promise<void> {
    const dataUrl = await exportToPng(stageRef, options);
    downloadPng(dataUrl, filename);
}

// ============================================
// JSON Export/Import
// ============================================

export function exportToJson(scene: Stage2Scene): string {
    const exportData = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        scene: {
            ...scene,
            // Don't include runtime-only data
            selectedId: null,
        },
    };
    return JSON.stringify(exportData, null, 2);
}

export function downloadJson(
    jsonString: string,
    filename: string = 'stage-export.json'
): void {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = filename;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function exportAndDownloadJson(
    scene: Stage2Scene,
    filename?: string
): void {
    const json = exportToJson(scene);
    downloadJson(json, filename);
}

export function importFromJson(jsonString: string): Stage2Scene {
    try {
        const data = JSON.parse(jsonString);

        // Validate structure
        if (!data.scene || !Array.isArray(data.scene.objects)) {
            throw new Error('Invalid scene format');
        }

        // Basic validation of scene properties
        const scene = data.scene as Stage2Scene;
        if (!scene.id) scene.id = crypto.randomUUID();
        if (!scene.canvasSize) scene.canvasSize = { width: 800, height: 600 };
        if (!scene.backgroundColor) scene.backgroundColor = '#ffffff';
        if (typeof scene.zoom !== 'number') scene.zoom = 1;
        scene.selectedId = null;

        return scene;
    } catch (error) {
        throw new Error(`Failed to parse scene JSON: ${(error as Error).message}`);
    }
}

// ============================================
// SVG Export (Optional - v2)
// ============================================

export async function exportToSvg(
    _stageRef: React.RefObject<Konva.Stage>
): Promise<string> {
    // TODO: Implement with react-konva-to-svg in v2
    throw new Error('SVG export not yet implemented. Coming in v2.');
}
