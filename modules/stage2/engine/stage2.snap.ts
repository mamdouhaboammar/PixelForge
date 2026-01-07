/**
 * Stage2 Engine - Snap Guides
 * 
 * Minimal snap-to-grid and snap-to-object implementation.
 * Only center and edge snapping.
 */

import type { Stage2Object, Stage2SnapLine, Stage2CanvasSize, Stage2Transform } from './stage2.types';

const SNAP_THRESHOLD = 5; // pixels

interface SnapResult {
    x: number;
    y: number;
    guides: Stage2SnapLine[];
}

/**
 * Calculate snap position and guides for a dragged object.
 */
export function calculateSnap(
    dragging: Stage2Transform,
    objects: Stage2Object[],
    canvasSize: Stage2CanvasSize,
    draggedId: string
): SnapResult {
    const guides: Stage2SnapLine[] = [];
    let snapX = dragging.x;
    let snapY = dragging.y;

    // Dragged object bounds
    const dragCenter = {
        x: dragging.x + dragging.width / 2,
        y: dragging.y + dragging.height / 2,
    };
    const dragRight = dragging.x + dragging.width;
    const dragBottom = dragging.y + dragging.height;

    // Canvas center
    const canvasCenterX = canvasSize.width / 2;
    const canvasCenterY = canvasSize.height / 2;

    // Check canvas center snapping
    if (Math.abs(dragCenter.x - canvasCenterX) < SNAP_THRESHOLD) {
        snapX = canvasCenterX - dragging.width / 2;
        guides.push({ orientation: 'vertical', position: canvasCenterX, type: 'center' });
    }
    if (Math.abs(dragCenter.y - canvasCenterY) < SNAP_THRESHOLD) {
        snapY = canvasCenterY - dragging.height / 2;
        guides.push({ orientation: 'horizontal', position: canvasCenterY, type: 'center' });
    }

    // Check canvas edge snapping
    if (Math.abs(dragging.x) < SNAP_THRESHOLD) {
        snapX = 0;
        guides.push({ orientation: 'vertical', position: 0, type: 'edge' });
    }
    if (Math.abs(dragRight - canvasSize.width) < SNAP_THRESHOLD) {
        snapX = canvasSize.width - dragging.width;
        guides.push({ orientation: 'vertical', position: canvasSize.width, type: 'edge' });
    }
    if (Math.abs(dragging.y) < SNAP_THRESHOLD) {
        snapY = 0;
        guides.push({ orientation: 'horizontal', position: 0, type: 'edge' });
    }
    if (Math.abs(dragBottom - canvasSize.height) < SNAP_THRESHOLD) {
        snapY = canvasSize.height - dragging.height;
        guides.push({ orientation: 'horizontal', position: canvasSize.height, type: 'edge' });
    }

    // Check snapping to other objects
    for (const obj of objects) {
        if (obj.id === draggedId) continue;

        const objCenter = {
            x: obj.transform.x + obj.transform.width / 2,
            y: obj.transform.y + obj.transform.height / 2,
        };
        const objRight = obj.transform.x + obj.transform.width;
        const objBottom = obj.transform.y + obj.transform.height;

        // Center to center
        if (Math.abs(dragCenter.x - objCenter.x) < SNAP_THRESHOLD) {
            snapX = objCenter.x - dragging.width / 2;
            guides.push({ orientation: 'vertical', position: objCenter.x, type: 'center' });
        }
        if (Math.abs(dragCenter.y - objCenter.y) < SNAP_THRESHOLD) {
            snapY = objCenter.y - dragging.height / 2;
            guides.push({ orientation: 'horizontal', position: objCenter.y, type: 'center' });
        }

        // Edge to edge
        if (Math.abs(dragging.x - objRight) < SNAP_THRESHOLD) {
            snapX = objRight;
            guides.push({ orientation: 'vertical', position: objRight, type: 'edge' });
        }
        if (Math.abs(dragRight - obj.transform.x) < SNAP_THRESHOLD) {
            snapX = obj.transform.x - dragging.width;
            guides.push({ orientation: 'vertical', position: obj.transform.x, type: 'edge' });
        }
        if (Math.abs(dragging.y - objBottom) < SNAP_THRESHOLD) {
            snapY = objBottom;
            guides.push({ orientation: 'horizontal', position: objBottom, type: 'edge' });
        }
        if (Math.abs(dragBottom - obj.transform.y) < SNAP_THRESHOLD) {
            snapY = obj.transform.y - dragging.height;
            guides.push({ orientation: 'horizontal', position: obj.transform.y, type: 'edge' });
        }
    }

    return { x: snapX, y: snapY, guides };
}
