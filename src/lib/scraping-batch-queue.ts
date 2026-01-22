/**
 * Scraping Batch Queue - Hybrid Sequential-Concurrent Processing
 * Handles batch processing with concurrent requests within batches and delays between batches
 */

export interface BatchResult {
  batchId: number;
  itemIds: number[];
  results: Array<{ id: number; success: boolean; duration: number; error?: string }>;
  startTime: number;
  endTime: number;
  successCount: number;
  failureCount: number;
  failureRate: number;
}

export interface BatchQueueOptions {
  maxConcurrent: number;
  delayBetweenBatches: number;
  adaptiveDelay: boolean;
  failureThreshold: number; // Max failure rate per batch (0-1)
  onBatchComplete?: (result: BatchResult) => void;
  onBatchStart?: (batchId: number, itemIds: number[]) => void;
  onItemComplete?: (itemId: number, success: boolean, duration: number) => void;
}

export class ScrapingBatchQueue {
  private queue: number[] = [];
  private currentBatch: number[] = [];
  private batchId = 0;
  private activeWorkers = 0;
  private isProcessing = false;
  private options: BatchQueueOptions;

  constructor(options: Partial<BatchQueueOptions>) {
    this.options = {
      maxConcurrent: 1,
      delayBetweenBatches: 6000,
      adaptiveDelay: true,
      failureThreshold: 0.5, // 50% failure rate threshold
      ...options
    } as BatchQueueOptions;
  }

  /**
   * Start processing items in batches
   */
  async start(ids: number[], scraperFn: (id: number) => Promise<void>): Promise<BatchResult[]> {
    this.queue = [...ids];
    this.batchId = 0;
    this.isProcessing = true;

    const allResults: BatchResult[] = [];

    while (this.queue.length > 0 && this.isProcessing) {
      this.batchId++;

      // Calculate batch size based on remaining items and max concurrent
      const batchSize = Math.min(this.options.maxConcurrent, this.queue.length);
      this.currentBatch = this.queue.splice(0, batchSize);

      // Notify batch start
      if (this.options.onBatchStart) {
        this.options.onBatchStart(this.batchId, [...this.currentBatch]);
      }

      // Process batch concurrently
      const batchResult = await this.processBatch(this.currentBatch, scraperFn);
      allResults.push(batchResult);

      // Notify batch complete
      if (this.options.onBatchComplete) {
        this.options.onBatchComplete(batchResult);
      }

      // Check failure rate - auto pause if too high
      if (batchResult.failureRate > this.options.failureThreshold) {
        console.warn(`⚠️ High failure rate detected in batch ${this.batchId}: ${batchResult.failureRate * 100}%`);
        // Don't stop processing, but log warning
      }

      // Delay between batches (unless it's the last batch)
      if (this.queue.length > 0) {
        const delay = this.calculateAdaptiveDelay(batchResult);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    this.isProcessing = false;
    return allResults;
  }

  /**
   * Stop processing
   */
  stop(): void {
    this.isProcessing = false;
    this.currentBatch = [];
    this.queue = [];
  }

  /**
   * Get current status
   */
  getStatus() {
    return {
      isProcessing: this.isProcessing,
      currentBatch: [...this.currentBatch],
      queueLength: this.queue.length,
      activeWorkers: this.activeWorkers,
      batchId: this.batchId
    };
  }

  /**
   * Process a single batch concurrently
   */
  private async processBatch(itemIds: number[], scraperFn: (id: number) => Promise<void>): Promise<BatchResult> {
    const startTime = Date.now();
    const results: Array<{ id: number; success: boolean; duration: number; error?: string }> = [];

    // Create promises for concurrent execution
    const promises = itemIds.map(async (id) => {
      const itemStartTime = Date.now();

      try {
        await scraperFn(id);
        const duration = Date.now() - itemStartTime;

        results.push({ id, success: true, duration });

        // Notify item complete
        if (this.options.onItemComplete) {
          this.options.onItemComplete(id, true, duration);
        }

        return { id, success: true, duration };
      } catch (error: any) {
        const duration = Date.now() - itemStartTime;

        results.push({
          id,
          success: false,
          duration,
          error: error.message || 'Unknown error'
        });

        // Notify item complete (failed)
        if (this.options.onItemComplete) {
          this.options.onItemComplete(id, false, duration);
        }

        return { id, success: false, duration, error: error.message };
      }
    });

    // Wait for all items in batch to complete
    await Promise.allSettled(promises);

    const endTime = Date.now();
    const successCount = results.filter(r => r.success).length;
    const failureCount = results.filter(r => !r.success).length;
    const failureRate = failureCount / results.length;

    return {
      batchId: this.batchId,
      itemIds: [...itemIds],
      results,
      startTime,
      endTime,
      successCount,
      failureCount,
      failureRate
    };
  }

  /**
   * Calculate adaptive delay based on batch performance
   */
  private calculateAdaptiveDelay(batchResult: BatchResult): number {
    if (!this.options.adaptiveDelay) {
      return this.options.delayBetweenBatches;
    }

    const { failureRate, results } = batchResult;
    const avgResponseTime = results.reduce((sum, r) => sum + r.duration, 0) / results.length;

    // Base delay
    let delay = this.options.delayBetweenBatches;

    // Increase delay if high failure rate
    if (failureRate > 0.3) {
      delay *= 2; // Double delay on high failure
    } else if (failureRate > 0.1) {
      delay *= 1.5; // 50% more delay on moderate failure
    }

    // Adjust based on response time
    if (avgResponseTime < 2000) {
      delay = Math.max(delay * 0.8, 1000); // Reduce delay if server is fast
    } else if (avgResponseTime > 10000) {
      delay *= 1.5; // Increase delay if server is slow
    }

    // Add jitter to prevent thundering herd
    const jitter = Math.random() * 1000;
    delay += jitter;

    return Math.max(delay, 1000); // Minimum 1 second delay
  }
}

/**
 * Factory function to create batch queue
 */
export function createScrapingBatchQueue(options: BatchQueueOptions): ScrapingBatchQueue {
  return new ScrapingBatchQueue(options);
}
