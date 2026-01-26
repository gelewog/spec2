/**
 * Advanced Scraper Orchestrator
 * Integrates retry logic, concurrency control, circuit breaker, and timeout handling
 */

import { AdvancedScrapingSettings } from './scraping-settings-manager';
import { ScrapingRetry } from './scraping-retry';
import { ConcurrentExecutor, Semaphore } from './scraping-semaphore';
import { createCircuitBreakerFromSettings } from './scraping-circuit-breaker';

export interface ScrapingResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  attempts: number;
  duration: number;
  timestamp: number;
}

export interface ScrapingJob<T = any> {
  id: string;
  item: T;
  scraperFn: (item: T) => Promise<any>;
  priority?: number;
}

export interface OrchestratorConfig {
  settings: AdvancedScrapingSettings;
  serviceName?: string;
  enableMetrics?: boolean;
}

export class AdvancedScraperOrchestrator {
  private settings: AdvancedScrapingSettings;
  private retryInstance: ScrapingRetry;
  private concurrentExecutor: ConcurrentExecutor;
  private circuitBreaker: any;
  private semaphore: Semaphore;
  private metrics: Map<string, any> = new Map();
  private abortController?: AbortController;
  private isInterrupted = false;
  private activeHttpRequests = 0; // Track active HTTP requests

  constructor(config: OrchestratorConfig, abortController?: AbortController) {
    this.settings = config.settings;
    this.abortController = abortController;

    // Initialize components
    this.retryInstance = ScrapingRetry.fromSettings(this.settings);
    this.concurrentExecutor = new ConcurrentExecutor(this.settings.concurrentRequests, abortController);
    this.circuitBreaker = createCircuitBreakerFromSettings(this.settings, config.serviceName);
    this.semaphore = new Semaphore(this.settings.concurrentRequests);
  }

  /**
   * Scrape single item with full advanced settings
   */
  async scrapeItem<T>(
    item: any,
    scraperFn: (item: any) => Promise<T>
  ): Promise<ScrapingResult<T>> {
    const startTime = Date.now();
    let attempts = 0;

    try {
      // Check if interrupted before starting
      if (this.isInterrupted) {
        throw new Error('Orchestrator interrupted');
      }

      // Track HTTP request
      this.activeHttpRequests++;
      console.log(`🌐 HTTP request started for item ${item}, active requests: ${this.activeHttpRequests}`);

      // Execute with circuit breaker protection
      const result = await this.circuitBreaker.execute(async () => {
        // Execute with retry logic
        return await this.retryInstance.execute(async () => {
          attempts++;

          // Check interruption before each attempt
          if (this.isInterrupted) {
            throw new Error('Orchestrator interrupted');
          }

          // Execute with timeout
          const timeoutPromise = new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error(`Request timeout after ${this.settings.timeout}s`)),
                        this.settings.timeout * 1000);
          });

          const scrapingPromise = scraperFn(item);
          return await Promise.race([scrapingPromise, timeoutPromise]);
        });
      });

      const duration = Date.now() - startTime;

      this.recordMetrics('single_item', { success: true, attempts, duration });

      return {
        success: true,
        data: result,
        attempts,
        duration,
        timestamp: startTime
      };
    } catch (error: any) {
      const duration = Date.now() - startTime;

      // Handle interruption gracefully
      if (error.message === 'Orchestrator interrupted') {
        console.log(`⏸️ Scraping interrupted for item ${item}`);
        return {
          success: false,
          error: 'Interrupted',
          attempts,
          duration,
          timestamp: startTime
        };
      }

      this.recordMetrics('single_item', { success: false, attempts, duration, error: error.message });

      return {
        success: false,
        error: error.message,
        attempts,
        duration,
        timestamp: startTime
      };
    } finally {
      // Always decrement HTTP request counter
      this.activeHttpRequests--;
      console.log(`🌐 HTTP request completed for item ${item}, active requests: ${this.activeHttpRequests}`);
    }
  }

  /**
   * Scrape multiple items with concurrency control and delay management
   */
  async scrapeItems<T>(
    items: any[],
    scraperFn: (item: any) => Promise<T>,
    options?: {
      onProgress?: (completed: number, total: number, result: ScrapingResult<T>) => void;
      onError?: (error: ScrapingResult<T>, itemIndex: number) => void;
      onBatchComplete?: (batchIndex: number, batchResults: ScrapingResult<T>[]) => void;
      onBatchProgress?: (batchIndex: number, batchItems: number[], batchStatus: Record<number, 'pending' | 'running' | 'success' | 'failed' | 'retrying' | 'timeout'>, batchRetries: Record<number, number>, batchTimeouts: Record<number, number>) => void;
      onDelayStart?: (delayMs: number) => void;
      onDelayEnd?: () => void;
    }
  ): Promise<ScrapingResult<T>[]> {
    console.log(`[Orchestrator] scrapeItems called with ${items.length} items`);
    console.log(`[Orchestrator] Settings: concurrentRequests=${this.settings.concurrentRequests}, delay=${this.settings.delay}s, maxRetries=${this.settings.maxRetries}, timeout=${this.settings.timeout}s`);

    const startTime = Date.now();
    const results: ScrapingResult<T>[] = [];
    const concurrency = this.settings.concurrentRequests;
    let batches: any[][] = [];

    // If no delay, process all items concurrently with the specified concurrency limit
    if (this.settings.delay <= 0) {
      console.log(`⚡ Processing all ${items.length} items concurrently with limit ${concurrency}`);

      // Create tasks for all items
      const allTasks = items.map((item, index) => async (): Promise<ScrapingResult<T>> => {
        console.log(`🎯 Starting concurrent task for item ${item}`);
        const result = await this.scrapeItem(item, scraperFn);
        console.log(`✅ Completed task for item ${item}: ${result.success ? 'SUCCESS' : 'FAILED'}`);

        if (options?.onProgress) {
          options.onProgress(results.length + 1, items.length, result);
        }

        if (!result.success && options?.onError) {
          options.onError(result, index);
        }

        return result;
      });

      // Execute all tasks with concurrency control
      const allResults = await this.concurrentExecutor.executeAll(allTasks, {
        onProgress: (completed, total, result) => {
          console.log(`📊 Concurrent progress: ${completed}/${total} items completed`);
        },
        onError: (error, taskIndex) => {
          console.error(`❌ Concurrent task ${taskIndex} failed:`, error);
        }
      });

      results.push(...allResults);

    } else {
      // With delay, process items in batches with delay between batches
      console.log(`⏱️ Processing items in batches of ${concurrency} with ${this.settings.delay}s delay between batches`);

      // Split items into batches
      const batches: any[][] = [];
      for (let i = 0; i < items.length; i += concurrency) {
        batches.push(items.slice(i, i + concurrency));
      }

      console.log(`📦 Created ${batches.length} batches:`, batches.map((batch, i) => `Batch ${i + 1}: [${batch.join(',')}]`));

      // Reset interruption flag at start
      this.isInterrupted = false;

      // Process each batch sequentially with delay
      for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        // Check if interrupted before starting new batch
        if (this.isInterrupted) {
          console.log(`🛑 Orchestrator interrupted, stopping batch processing at batch ${batchIndex + 1}`);
          break;
        }

        const batch = batches[batchIndex];
        const batchStartTime = Date.now();

        console.log(`📦 Processing batch ${batchIndex + 1}/${batches.length}: ${batch.length} items concurrently`);

        // Track batch progress
        const batchProgress = {
          currentBatch: batch,
          batchStatus: {} as Record<number, 'pending' | 'running' | 'success' | 'failed' | 'retrying' | 'timeout'>,
          batchRetries: {} as Record<number, number>,
          batchTimeouts: {} as Record<number, number>
        };

        // Initialize all items as pending
        batch.forEach(itemId => {
          batchProgress.batchStatus[itemId] = 'pending';
          batchProgress.batchRetries[itemId] = 0;
          batchProgress.batchTimeouts[itemId] = 0;
        });

        // Create tasks for this batch
        const batchTasks = batch.map((item, itemIndex) => async (): Promise<ScrapingResult<T>> => {
          const globalIndex = batchIndex * concurrency + itemIndex;
          const itemId = item;

          // Update status to running
          batchProgress.batchStatus[itemId] = 'running';
          if (options?.onBatchProgress) {
            options.onBatchProgress(batchIndex, batch, batchProgress.batchStatus, batchProgress.batchRetries, batchProgress.batchTimeouts);
          }

          console.log(`🎯 Starting batch task for item ${item} (batch ${batchIndex + 1})`);

          try {
            const result = await this.scrapeItem(item, scraperFn);
            console.log(`✅ Completed batch task for item ${item}: ${result.success ? 'SUCCESS' : 'FAILED'}`);

            // Update status based on result
            if (result.success) {
              batchProgress.batchStatus[itemId] = 'success';
            } else {
              batchProgress.batchStatus[itemId] = 'failed';
            }

            if (options?.onProgress) {
              options.onProgress(results.length + 1, items.length, result);
            }

            if (!result.success && options?.onError) {
              options.onError(result, globalIndex);
            }

            // Broadcast batch progress update
            if (options?.onBatchProgress) {
              options.onBatchProgress(batchIndex, batch, batchProgress.batchStatus, batchProgress.batchRetries, batchProgress.batchTimeouts);
            }

            return result;

          } catch (error: any) {
            console.log(`❌ Failed batch task for item ${item}: ${error.message}`);

            // Handle retries and timeouts
            if (error.message.includes('timeout')) {
              batchProgress.batchTimeouts[itemId] = (batchProgress.batchTimeouts[itemId] || 0) + 1;
              batchProgress.batchStatus[itemId] = 'timeout';
            } else if (error.message.includes('retry') || error.message.includes('circuit breaker')) {
              batchProgress.batchRetries[itemId] = (batchProgress.batchRetries[itemId] || 0) + 1;
              batchProgress.batchStatus[itemId] = 'retrying';
            } else {
              batchProgress.batchStatus[itemId] = 'failed';
            }

            // Broadcast batch progress update
            if (options?.onBatchProgress) {
              options.onBatchProgress(batchIndex, batch, batchProgress.batchStatus, batchProgress.batchRetries, batchProgress.batchTimeouts);
            }

            throw error;
          }
        });

        // Execute batch with concurrency control
        const batchResults = await this.concurrentExecutor.executeAll(batchTasks, {
          onProgress: (completed, total, result) => {
            console.log(`📊 Batch progress: ${completed}/${total} items in batch ${batchIndex + 1} completed`);
          },
          onError: (error, taskIndex) => {
            console.error(`❌ Batch task ${taskIndex} in batch ${batchIndex + 1} failed:`, error);
          }
        });

        // Add batch results to main results
        results.push(...batchResults);

        // Notify batch completion
        if (options?.onBatchComplete) {
          options.onBatchComplete(batchIndex, batchResults);
        }

        const batchDuration = Date.now() - batchStartTime;
        console.log(`✅ Batch ${batchIndex + 1}/${batches.length} completed in ${batchDuration}ms: ${batchResults.filter(r => r.success).length} successful, ${batchResults.filter(r => !r.success).length} failed`);

        // Apply delay between batches (except for the last batch)
        if (batchIndex < batches.length - 1) {
          console.log(`⏱️ Applying ${this.settings.delay}s delay before next batch...`);

          // Notify delay start
          if (options?.onDelayStart) {
            options.onDelayStart(this.settings.delay * 1000); // Pass delay in milliseconds
          }

          await this.sleep(this.settings.delay * 1000);

          // Notify delay end
          if (options?.onDelayEnd) {
            options.onDelayEnd();
          }

          console.log(`✅ Delay completed, proceeding to next batch`);
        }
      }
    }

    const totalDuration = Date.now() - startTime;
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    this.recordMetrics('batch_items', {
      totalItems: items.length,
      batches: batches.length,
      batchSize: concurrency,
      successful,
      failed,
      duration: totalDuration,
      concurrency: this.settings.concurrentRequests,
      delayBetweenBatches: this.settings.delay
    });

    return results;
  }

  /**
   * Sleep utility for delay implementation
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Create HTTP client with advanced settings
   */
  createHttpClient(baseURL?: string) {
    const httpClient = ScrapingRetry.createHttpClient(this.settings);
    const self = this; // Capture this reference

    return {
      async get(url: string, options: any = {}) {
        const fullUrl = baseURL ? `${baseURL}${url}` : url;
        return await self.executeWithCircuitBreaker(() =>
          httpClient.get(fullUrl, options)
        );
      },

      async post(url: string, data: any, options: any = {}) {
        const fullUrl = baseURL ? `${baseURL}${url}` : url;
        return await self.executeWithCircuitBreaker(() =>
          httpClient.post(fullUrl, data, options)
        );
      },

      async request(method: string, url: string, data?: any, options: any = {}) {
        const fullUrl = baseURL ? `${baseURL}${url}` : url;
        return await self.executeWithCircuitBreaker(() =>
          httpClient.request(method, fullUrl, data, options)
        );
      }
    };
  }

  /**
   * Execute function with circuit breaker protection
   */
  private async executeWithCircuitBreaker<T>(fn: () => Promise<T>): Promise<T> {
    if (this.circuitBreaker && typeof this.circuitBreaker.execute === 'function') {
      return await this.circuitBreaker.execute(fn);
    }
    // If circuit breaker is disabled, execute directly
    return await fn();
  }

  /**
   * Get current orchestrator statistics
   */
  getStats() {
    return {
      settings: this.settings,
      circuitBreaker: this.circuitBreaker.getStats(),
      semaphore: {
        availablePermits: this.semaphore.availablePermits(),
        queueLength: this.semaphore.queueLength()
      },
      metrics: Object.fromEntries(this.metrics)
    };
  }

  /**
   * Update settings dynamically
   */
  updateSettings(newSettings: Partial<AdvancedScrapingSettings>) {
    this.settings = { ...this.settings, ...newSettings };

    // Update components with new settings
    this.retryInstance = ScrapingRetry.fromSettings(this.settings);
    this.concurrentExecutor.setConcurrency(this.settings.concurrentRequests);
    this.circuitBreaker = createCircuitBreakerFromSettings(this.settings);

    console.log('🔄 Advanced scraper orchestrator settings updated:', this.settings);
  }

  /**
   * Reset all components
   */
  reset() {
    this.circuitBreaker.reset();
    this.metrics.clear();
    console.log('🔄 Advanced scraper orchestrator reset');
  }

  /**
   * Interrupt the orchestrator (used by pause/stop operations)
   */
  interrupt(): void {
    console.log('🛑 Orchestrator interrupted');
    this.isInterrupted = true;

    // Abort any ongoing operations
    if (this.abortController && !this.abortController.signal.aborted) {
      this.abortController.abort();
    }
  }

  /**
   * Check if orchestrator is interrupted
   */
  isInterruptedCheck(): boolean {
    return this.isInterrupted;
  }

  /**
   * Wait for current batch to complete (used by pause/stop operations)
   * Enhanced to be more responsive to interrupt signals
   */
  async waitForCurrentBatch(): Promise<void> {
    const maxWaitTime = 120000; // Max 2 minutes for HTTP requests to complete
    const checkInterval = 100; // Check every 100ms for better responsiveness
    const startTime = Date.now();

    console.log('⏸️ Waiting for current batch to complete...');

    return new Promise((resolve) => {
      const checkCompletion = () => {
        // If interrupted, resolve immediately
        if (this.isInterrupted) {
          console.log('⏸️ Wait interrupted, proceeding with pause/stop');
          resolve();
          return;
        }

        // If we've exceeded max wait time, resolve anyway
        if (Date.now() - startTime >= maxWaitTime) {
          console.log('⏸️ Max wait time exceeded, proceeding with force completion');
          resolve();
          return;
        }

        // Check both concurrent executor tasks AND active HTTP requests
        const activeTasks = this.concurrentExecutor.getActiveTasks();
        const activeHttpRequests = this.activeHttpRequests;

        console.log(`⏸️ Active tasks: ${activeTasks}, active HTTP requests: ${activeHttpRequests}`);

        if (activeTasks === 0 && activeHttpRequests === 0) {
          console.log('✅ No more active tasks or HTTP requests, current batch completed');
          resolve();
          return;
        }

        // Continue checking
        setTimeout(checkCompletion, checkInterval);
      };

      // Start checking immediately
      checkCompletion();
    });
  }

  /**
   * Wait for ALL operations to complete, including HTTP requests that may still be finishing
   * This is crucial for pause operations to ensure UI updates happen only after everything is truly done
   */
  async waitForAllOperationsComplete(): Promise<void> {
    const maxWaitTime = 180000; // Max 3 minutes for all operations to complete
    const checkInterval = 50; // Check every 50ms for maximum responsiveness
    const startTime = Date.now();

    console.log('⏸️ Waiting for ALL operations to complete (including finishing HTTP requests)...');

    return new Promise((resolve) => {
      const checkCompletion = () => {
        const elapsed = Date.now() - startTime;

        // If we've exceeded max wait time, resolve anyway
        if (elapsed >= maxWaitTime) {
          console.log(`⏸️ Max wait time (${maxWaitTime}ms) exceeded, proceeding with force completion`);
          resolve();
          return;
        }

        // Check both concurrent executor tasks AND active HTTP requests
        const activeTasks = this.concurrentExecutor.getActiveTasks();
        const activeHttpRequests = this.activeHttpRequests;

        console.log(`⏸️ [${elapsed}ms] Active tasks: ${activeTasks}, active HTTP requests: ${activeHttpRequests}`);

        if (activeTasks === 0 && activeHttpRequests === 0) {
          console.log('✅ ALL operations completed - no active tasks or HTTP requests');
          resolve();
          return;
        }

        // Continue checking with even shorter interval for final operations
        setTimeout(checkCompletion, checkInterval);
      };

      // Start checking immediately
      checkCompletion();
    });
  }

  /**
   * Record performance metrics
   */
  private recordMetrics(operation: string, data: any) {
    if (!this.metrics.has(operation)) {
      this.metrics.set(operation, []);
    }

    const operationMetrics = this.metrics.get(operation);
    operationMetrics.push({
      ...data,
      timestamp: Date.now()
    });

    // Keep only last 100 metrics per operation
    if (operationMetrics.length > 100) {
      operationMetrics.shift();
    }
  }
}

/**
 * Factory function to create orchestrator from settings
 */
export function createAdvancedScraperOrchestrator(
  settings: AdvancedScrapingSettings,
  serviceName?: string
): AdvancedScraperOrchestrator {
  return new AdvancedScraperOrchestrator({
    settings,
    serviceName: serviceName || 'advanced-scraper',
    enableMetrics: true
  });
}

/**
 * Utility function for simple scraping with advanced settings
 */
export async function scrapeWithAdvancedSettings<T>(
  items: any[],
  scraperFn: (item: any) => Promise<T>,
  settings: AdvancedScrapingSettings,
  options?: {
    onProgress?: (completed: number, total: number, result: ScrapingResult<T>) => void;
    onError?: (error: ScrapingResult<T>, itemIndex: number) => void;
  }
): Promise<ScrapingResult<T>[]> {
  const orchestrator = createAdvancedScraperOrchestrator(settings);
  return orchestrator.scrapeItems(items, scraperFn, options);
}

/**
 * Global orchestrator manager for different services
 */
class GlobalOrchestratorManager {
  private orchestrators: Map<string, AdvancedScraperOrchestrator> = new Map();

  getOrchestrator(serviceName: string, settings: AdvancedScrapingSettings): AdvancedScraperOrchestrator {
    if (!this.orchestrators.has(serviceName)) {
      this.orchestrators.set(serviceName, createAdvancedScraperOrchestrator(settings, serviceName));
    }

    const orchestrator = this.orchestrators.get(serviceName)!;

    // Update settings if they changed
    const currentSettings = orchestrator.getStats().settings;
    if (JSON.stringify(currentSettings) !== JSON.stringify(settings)) {
      orchestrator.updateSettings(settings);
    }

    return orchestrator;
  }

  getAllStats() {
    const stats: Record<string, any> = {};
    for (const [name, orchestrator] of this.orchestrators) {
      stats[name] = orchestrator.getStats();
    }
    return stats;
  }

  resetAll() {
    for (const orchestrator of this.orchestrators.values()) {
      orchestrator.reset();
    }
  }
}

// Singleton global manager
let globalOrchestratorManager: GlobalOrchestratorManager;

export function getGlobalOrchestratorManager(): GlobalOrchestratorManager {
  if (!globalOrchestratorManager) {
    globalOrchestratorManager = new GlobalOrchestratorManager();
  }
  return globalOrchestratorManager;
}