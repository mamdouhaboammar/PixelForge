/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { UpscaleJob } from '../types';
import { updateJobStatus } from './db';
import { Orchestrator } from '../orchestrator/Orchestrator';

// Adaptive Concurrency
const MAX_CONCURRENT_JOBS = typeof navigator !== 'undefined' && navigator.hardwareConcurrency
  ? Math.max(1, Math.min(navigator.hardwareConcurrency - 1, 4))
  : 2;

// Queue Backpressure - prevent unbounded memory growth
const MAX_QUEUE_SIZE = 50;

console.log(`[QueueProcessor] Initialized with ${MAX_CONCURRENT_JOBS} concurrent workers, max queue: ${MAX_QUEUE_SIZE}`);

export const fileToBase64 = (file: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

export class QueueProcessor {
  private queue: UpscaleJob[] = [];
  private activeJobs = 0;
  private isProcessing = false;
  private listeners: (() => void)[] = [];

  constructor() { }

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  /**
   * Set the queue with backpressure check
   * @throws Error if queue exceeds MAX_QUEUE_SIZE
   */
  setQueue(jobs: UpscaleJob[]) {
    if (jobs.length > MAX_QUEUE_SIZE) {
      console.warn(`[QueueProcessor] Queue overflow: ${jobs.length} > ${MAX_QUEUE_SIZE}. Truncating.`);
      this.queue = jobs.slice(0, MAX_QUEUE_SIZE);
    } else {
      this.queue = jobs;
    }
    this.notify();
  }

  /**
   * Add a single job with backpressure check
   * @returns boolean - true if added, false if queue full
   */
  addJob(job: UpscaleJob): boolean {
    if (this.queue.length >= MAX_QUEUE_SIZE) {
      console.warn(`[QueueProcessor] Queue full, rejecting job: ${job.id}`);
      return false;
    }
    this.queue.push(job);
    this.notify();
    return true;
  }

  /**
   * Get queue health metrics
   */
  getQueueHealth() {
    return {
      size: this.queue.length,
      maxSize: MAX_QUEUE_SIZE,
      utilization: (this.queue.length / MAX_QUEUE_SIZE) * 100,
      activeJobs: this.activeJobs,
      isProcessing: this.isProcessing
    };
  }

  getQueue() {
    return this.queue;
  }

  async start(promptTemplate: string) {
    if (this.isProcessing) return;
    this.isProcessing = true;
    this.notify();
    await this.processNext();
    this.isProcessing = false;
    this.notify();
  }

  private async processNext() {
    // Priority Order: urgent (0) > normal (1) > background (2)
    const priorityOrder: Record<string, number> = {
      urgent: 0,
      normal: 1,
      background: 2
    };

    // Get pending jobs sorted by priority, then by creation time (FIFO)
    const pending = this.queue
      .filter(j => j.status === 'pending')
      .sort((a, b) => {
        const aPriority = priorityOrder[a.priority] ?? 1;
        const bPriority = priorityOrder[b.priority] ?? 1;

        // Sort by priority first
        if (aPriority !== bPriority) {
          return aPriority - bPriority;
        }

        // FIFO within same priority (earlier createdAt first)
        return (a.createdAt || a.timestamp) - (b.createdAt || b.timestamp);
      });

    if (pending.length === 0 && this.activeJobs === 0) return;

    while (this.activeJobs < MAX_CONCURRENT_JOBS && pending.length > 0) {
      const job = pending.shift();
      if (job) {
        this.activeJobs++;
        console.log(`[QueueProcessor] Starting ${job.priority || 'normal'} priority job: ${job.id}`);
        this.runJob(job);
      }
    }
  }

  private async runJob(job: UpscaleJob) {
    this.updateJobLocal(job.id, { status: 'processing' });
    await updateJobStatus(job.id, 'processing');
    this.notify();

    try {
      const result = await Orchestrator.runUpscale(job.originalImage, job.settings);

      // MEMORY OPTIMIZATION:
      // Once the job is done and saved to DB (which handles persistence), 
      // we don't need the heavy Base64 'originalImage' string in the RAM queue anymore.
      // We keep the result for the UI to show the checkmark/download.

      this.updateJobLocal(job.id, {
        status: 'done',
        resultImage: result,
        // Explicitly clear original image from memory queue to prevent bloat
        originalImage: '' // Clearing this frees ~5-15MB per 4K image
      });

      await updateJobStatus(job.id, 'done', result);
    } catch (error) {
      console.error(`Job ${job.id} failed`, error);
      this.updateJobLocal(job.id, { status: 'error', error: 'Failed' });
      await updateJobStatus(job.id, 'error', undefined, 'Failed');
    } finally {
      this.activeJobs--;
      this.processNext();
      this.notify();
    }
  }

  private updateJobLocal(id: string, updates: Partial<UpscaleJob>) {
    this.queue = this.queue.map(j => j.id === id ? { ...j, ...updates } : j);
  }

  stop() {
    this.isProcessing = false;
  }
}

export const queueProcessor = new QueueProcessor();