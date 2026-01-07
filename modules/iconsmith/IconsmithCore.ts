/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { eventBus } from '../../core/EventBus';
import type { AppEvent } from '../../core/EventTypes';
import { ICONSMITH_EVENTS } from './events/iconsmith.events';
import { generateIcon, refineIcon } from './api';
import { iconsmithVault } from './vault/IconsmithVault';
import { syncCoordinator } from '../../runtime/state-sync/sync.coordinator';
import { IconsmithTracer } from './IconsmithTracer';
import { ObjectURLManager } from '../../utils/ObjectURLManager';
import type { GenerateIconPayload, RefineIconPayload, ExportIconPayload, IconHistoryEntry } from './types';

// Verify IconsmithTracer loaded
if (typeof IconsmithTracer === 'undefined') {
  console.error('[IconsmithCore] CRITICAL: IconsmithTracer is undefined after import!');
} else {
  console.log('[IconsmithCore] IconsmithTracer successfully imported');
}

/**
 * IconSmith Core orchestrator
 * Handles all business logic and coordinates between API, vault, and UI
 */
export class IconsmithCore {
  private static isSetup = false;
  private static activeJobs = new Map<string, AbortController>();

  static setup() {
    if (this.isSetup) return;

    console.log('[IconsmithCore] Setting up event listeners...');

    eventBus.on(ICONSMITH_EVENTS.GENERATE_REQUESTED, (e) => IconsmithCore.handleGenerate(e));
    eventBus.on(ICONSMITH_EVENTS.REFINE_REQUESTED, (e) => IconsmithCore.handleRefine(e));
    eventBus.on(ICONSMITH_EVENTS.EXPORT_REQUESTED, (e) => IconsmithCore.handleExport(e));

    this.isSetup = true;
    console.log('[IconsmithCore] Setup complete ✓');
  }

  static cleanup() {
    // Cancel all active jobs
    this.activeJobs.forEach(controller => controller.abort());
    this.activeJobs.clear();
    this.isSetup = false;
  }

  static cancelJob(jobId: string) {
    const controller = this.activeJobs.get(jobId);
    if (controller) {
      controller.abort();
      this.activeJobs.delete(jobId);
    }
  }

  /**
   * Handle icon generation request
   */
  private static async handleGenerate(event: AppEvent) {
    console.log('[IconsmithCore] handleGenerate called with:', event.payload);

    const { settings, correlationId } = event.payload as GenerateIconPayload;
    const jobId = crypto.randomUUID();
    const controller = new AbortController();

    this.activeJobs.set(jobId, controller);

    // START TRACE
    const traceId = IconsmithTracer.startTrace('generate', correlationId, settings);
    IconsmithTracer.stage('job_started', { jobId });

    try {
      console.log('[IconsmithCore] Emitting GENERATE_STARTED...');
      eventBus.emit({
        type: ICONSMITH_EVENTS.GENERATE_STARTED,
        source: 'IconsmithCore',
        payload: { jobId },
        meta: { correlationId },
      });

      // Generate icon via API
      console.log('[IconsmithCore] Calling generateIcon API...');
      IconsmithTracer.stage('api_call_start');
      const result = await generateIcon(settings, controller.signal);
      IconsmithTracer.stage('api_call_complete', { duration: result.durationMs });

      // Save to vault via SyncCoordinator (Reliable persistence)
      IconsmithTracer.stage('saving_to_vault');
      const historyEntry: IconHistoryEntry = {
        id: result.id,
        promptText: settings.semanticIntent,
        settings,
        resultImage: result.image,
        svgCode: result.svgCode,
        metadata: settings,
        createdAt: result.createdAt,
        updatedAt: result.createdAt,
        version: result.version,
      };

      // Optimistic commit: we permit UI to proceed, but SyncCoordinator handles failure/retry
      await syncCoordinator.commit({
        entityType: 'icon',
        entityId: result.id,
        payload: historyEntry,
        optimistic: true
      });

      // Create managed object URL for UI
      const imageUrl = this.createImageUrl(result.image);

      IconsmithTracer.complete({ success: true, id: result.id });

      eventBus.emit({
        type: ICONSMITH_EVENTS.GENERATE_COMPLETED,
        source: 'IconsmithCore',
        payload: {
          id: result.id,
          imageUrl,
          svgCode: result.svgCode,
          metadata: settings,
          durationMs: result.durationMs,
        },
        meta: { correlationId },
      });

    } catch (error: any) {
      console.error('[IconsmithCore] Generation error:', error);
      IconsmithTracer.error(error);

      if (controller.signal.aborted) {
        eventBus.emit({
          type: ICONSMITH_EVENTS.GENERATE_CANCELLED,
          source: 'IconsmithCore',
          payload: { jobId },
          meta: { correlationId, isError: true },
        });
      } else {
        eventBus.emit({
          type: ICONSMITH_EVENTS.GENERATE_FAILED,
          source: 'IconsmithCore',
          payload: { error: error.message },
          meta: { correlationId, isError: true },
        });
      }
    } finally {
      this.activeJobs.delete(jobId);
    }
  }

  /**
   * Handle icon refinement request
   */
  private static async handleRefine(event: AppEvent) {
    const { parentId, feedback, settings, correlationId } = event.payload as RefineIconPayload;
    const jobId = crypto.randomUUID();
    const controller = new AbortController();

    this.activeJobs.set(jobId, controller);

    // START TRACE
    IconsmithTracer.startTrace('refine', correlationId, { ...settings, feedback });
    IconsmithTracer.stage('refine_started', { parentId });

    try {
      eventBus.emit({
        type: ICONSMITH_EVENTS.REFINE_STARTED,
        source: 'IconsmithCore',
        payload: { jobId, parentId },
        meta: { correlationId },
      });

      // Get parent icon from vault
      const parentIcon = await iconsmithVault.getIcon(parentId);
      if (!parentIcon) {
        throw new Error('Parent icon not found');
      }

      // Refine icon via API
      IconsmithTracer.stage('api_call_start', { parentVersion: parentIcon.version });
      const result = await refineIcon(
        parentIcon.resultImage,
        settings,
        feedback,
        parentId,
        parentIcon.version,
        controller.signal
      );
      IconsmithTracer.stage('api_call_complete');

      // Save to vault via SyncCoordinator
      const historyEntry: IconHistoryEntry = {
        id: result.id,
        promptText: feedback,
        settings,
        resultImage: result.image,
        svgCode: result.svgCode,
        metadata: settings,
        createdAt: result.createdAt,
        updatedAt: result.createdAt,
        version: result.version,
        parentId,
      };

      await syncCoordinator.commit({
        entityType: 'icon',
        entityId: result.id,
        payload: historyEntry,
        optimistic: true
      });

      // Create managed object URL for UI
      const imageUrl = this.createImageUrl(result.image);

      IconsmithTracer.complete({ success: true, id: result.id });

      eventBus.emit({
        type: ICONSMITH_EVENTS.REFINE_COMPLETED,
        source: 'IconsmithCore',
        payload: {
          id: result.id,
          imageUrl,
          svgCode: result.svgCode,
          metadata: settings,
          durationMs: result.durationMs,
        },
        meta: { correlationId },
      });

    } catch (error: any) {
      IconsmithTracer.error(error);
      if (controller.signal.aborted) {
        eventBus.emit({
          type: ICONSMITH_EVENTS.REFINE_CANCELLED,
          source: 'IconsmithCore',
          payload: { jobId },
          meta: { correlationId, isError: true },
        });
      } else {
        eventBus.emit({
          type: ICONSMITH_EVENTS.REFINE_FAILED,
          source: 'IconsmithCore',
          payload: { error: error.message },
          meta: { correlationId, isError: true },
        });
      }
    } finally {
      this.activeJobs.delete(jobId);
    }
  }

  /**
   * Handle export request
   */
  private static async handleExport(event: AppEvent) {
    const { id, format, sizes, filename } = event.payload as ExportIconPayload;
    const correlationId = event.meta?.correlationId || crypto.randomUUID();

    try {
      const icon = await iconsmithVault.getIcon(id);
      if (!icon) {
        throw new Error('Icon not found');
      }

      eventBus.emit({
        type: ICONSMITH_EVENTS.EXPORT_COMPLETED,
        source: 'IconsmithCore',
        payload: { id, format, filename },
        meta: { correlationId },
      });

    } catch (error: any) {
      eventBus.emit({
        type: ICONSMITH_EVENTS.EXPORT_FAILED,
        source: 'IconsmithCore',
        payload: { error: error.message },
        meta: { correlationId, isError: true },
      });
    }
  }

  /**
   * Convert base64 to tracked object URL using ObjectURLManager
   */
  private static createImageUrl(base64Data: string): string {
    try {
      const parts = base64Data.split(',');
      const meta = parts[0];
      const byteString = atob(parts[1]);
      const arrayBuffer = new ArrayBuffer(byteString.length);
      const uint8Array = new Uint8Array(arrayBuffer);

      for (let i = 0; i < byteString.length; i++) {
        uint8Array[i] = byteString.charCodeAt(i);
      }

      // Extract mime type from data URL if present
      const mimeMatch = meta.match(/data:([^;]+);/);
      const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';

      const blob = new Blob([uint8Array], { type: mimeType });

      // Use manager for tracking and leak prevention
      return ObjectURLManager.create(blob, 'iconsmith-core');
    } catch (e) {
      console.error('Failed to create object URL', e);
      return '';
    }
  }

  /**
   * Load history from vault
   */
  static async loadHistory(limit = 50) {
    const history = await iconsmithVault.listHistory(limit);

    eventBus.emit({
      type: ICONSMITH_EVENTS.HISTORY_LOADED,
      source: 'IconsmithCore',
      payload: { history, count: history.length },
    });

    return history;
  }

  /**
   * Get icon chain (refinement history)
   */
  static async getIconChain(id: string) {
    return await iconsmithVault.getIconChain(id);
  }
}