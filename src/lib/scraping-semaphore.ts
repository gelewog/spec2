/**
 * Semaphore for Concurrent Request Limiting
 * Controls the number of simultaneous scraping operations
 */

export class Semaphore {
  private permits: number;
  private waiting: Array<() => void> = [];

  constructor(permits: number) {
    if (permits <= 0) {
      throw new Error('Semaphore permits must be positive');
    }
    this.permits = permits;
  }

  /**
   * Acquire a permit, blocking if necessary
   */
  async acquire(): Promise<void> {
    if (this.permits > 0) {
      this.permits--;
      return;
    }

    return new Promise((resolve) => {
      this.waiting.push(resolve);
    });
  }

  /**
   * Release a permit
   */
  release(): void {
    this.permits++;
    if (this.waiting.length > 0) {
      const resolve = this.waiting.shift()!;
      this.permits--;
      resolve();
    }
  }

  /**
   * Try to acquire a permit without blocking
   */
  tryAcquire(): boolean {
    if (this.permits > 0) {
      this.permits--;
      return true;
    }
    return false;
  }

  /**
   * Get available permits
   */
  availablePermits(): number {
    return this.permits;
  }

  /**
   * Get number of waiting threads
   */
  queueLength(): number {
    return this.waiting.length;
  }

  /**
   * Execute function with semaphore protection
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      return await fn();
    } finally {
      this.release();
    }
  }
}

/**
 * Concurrent execution utility using semaphore
 */
export class ConcurrentExecutor {
  private semaphore: Semaphore;
  private abortController?: AbortController;
  private activeTasks = 0; // Track number of currently running tasks

  constructor(maxConcurrent: number, abortController?: AbortController) {
    this.semaphore = new Semaphore(maxConcurrent);
    this.abortController = abortController;
  }

  /**
   * Execute tasks concurrently with semaphore limiting
   */
  async executeAll<T>(
    tasks: Array<() => Promise<T>>,
    options?: {
      onProgress?: (completed: number, total: number, result: T) => void;
      onError?: (error: any, taskIndex: number) => void;
      abortSignal?: AbortSignal;
    }
  ): Promise<T[]> {
    console.log(`[INFO] ConcurrentExecutor.executeAll called with ${tasks.length} tasks, maxConcurrent: ${this.semaphore.availablePermits() + this.semaphore.queueLength()}`);

    const results: T[] = [];
    const errors: Array<{ error: any; index: number }> = [];
    let completedCount = 0;
    const abortSignal = options?.abortSignal || this.abortController?.signal;

    // Check if already aborted
    if (abortSignal?.aborted) {
      console.log(`[ABORT] Executor aborted before starting tasks`);
      throw new Error('Execution aborted');
    }

    // Create promises for each task
    const taskPromises = tasks.map(async (task, index) => {
      // Check abort before starting each task
      if (abortSignal?.aborted) {
        console.log(`[ABORT] Task ${index + 1} aborted before start`);
        throw new Error('Task aborted');
      }

      console.log(`[START] Starting task ${index + 1}/${tasks.length}`);

      try {
        // Track active task count
        this.activeTasks++;
        console.log(`[ACTIVE] Active tasks increased to ${this.activeTasks}`);

        // Execute with semaphore limiting
        const result = await this.semaphore.execute(async () => {
          // Check abort after acquiring semaphore
          if (abortSignal?.aborted) {
            console.log(`[ABORT] Task ${index + 1} aborted after semaphore acquire`);
            throw new Error('Task aborted');
          }

          console.log(`[ACQUIRE] Task ${index + 1} acquired semaphore permit`);
          const taskResult = await task();
          console.log(`[DONE] Task ${index + 1} completed`);
          return taskResult;
        });

        // Check abort after task completion
        if (abortSignal?.aborted) {
          console.log(`[ABORT] Task ${index + 1} completed but execution was aborted`);
          throw new Error('Execution aborted after completion');
        }

        results[index] = result;
        completedCount++;

        if (options?.onProgress) {
          options.onProgress(completedCount, tasks.length, result);
        }

        console.log(`[PROGRESS] Progress: ${completedCount}/${tasks.length} tasks completed`);
        return result;

      } catch (error) {
        // Check if this is an abort error (handle both "Task aborted" and "Session aborted")
        if (error instanceof Error && (error.message === 'Task aborted' || error.message === 'Session aborted')) {
          console.log(`[ABORT] Task ${index + 1} was aborted (${error.message})`);
          throw error;
        }

        errors.push({ error, index });
        console.error(`[ERROR] Task ${index + 1} failed:`, error);

        if (options?.onError) {
          options.onError(error, index);
        } else {
          throw error;
        }
      } finally {
        // Always decrement active tasks counter
        this.activeTasks--;
        console.log(`[ACTIVE] Active tasks decreased to ${this.activeTasks}`);
      }
    });

    // Wait for all tasks to complete or abort
    console.log(`[WAIT] Waiting for all ${tasks.length} tasks to complete...`);

    // Create a promise that resolves when abort signal is triggered
    const abortPromise = abortSignal ? new Promise<never>((_, reject) => {
      const abortHandler = () => {
        console.log(`[ABORT] Abort signal received, rejecting all pending tasks`);
        reject(new Error('Execution aborted'));
      };

      if (abortSignal.aborted) {
        abortHandler();
      } else {
        abortSignal.addEventListener('abort', abortHandler, { once: true });
      }
    }) : null;

    try {
      if (abortPromise) {
        // Race between task completion and abort signal
        await Promise.race([
          Promise.allSettled(taskPromises),
          abortPromise
        ]);
      } else {
        await Promise.allSettled(taskPromises);
      }

      console.log(`[COMPLETE] All tasks completed. Successful: ${results.length}, Failed: ${errors.length}`);

      // If execution was aborted, throw error
      if (abortSignal?.aborted) {
        throw new Error('Execution aborted');
      }

      // If there were errors and no error handler, throw the first error
      if (errors.length > 0 && !options?.onError) {
        throw errors[0].error;
      }

      // Return results in the correct order
      return results;

    } catch (error) {
      if (error instanceof Error && error.message === 'Execution aborted') {
        console.log(`[ABORT] Execution was aborted, throwing abort error`);
        throw error;
      }
      // Re-throw other errors
      throw error;
    }
  }

  /**
   * Execute tasks with controlled concurrency and collect results/errors
   */
  async executeWithResults<T>(
    tasks: Array<() => Promise<T>>
  ): Promise<{
    successful: Array<{ index: number; result: T }>;
    failed: Array<{ index: number; error: any }>;
  }> {
    const successful: Array<{ index: number; result: T }> = [];
    const failed: Array<{ index: number; error: any }> = [];

    await this.executeAll(tasks, {
      onProgress: (completed, total, result) => {
        // Find the task index that just completed
        for (let i = 0; i < tasks.length; i++) {
          if (!successful.find(s => s.index === i) && !failed.find(f => f.index === i)) {
            successful.push({ index: i, result });
            break;
          }
        }
      },
      onError: (error, taskIndex) => {
        failed.push({ index: taskIndex, error });
      }
    });

    return { successful, failed };
  }

  /**
   * Update concurrency limit
   */
  setConcurrency(maxConcurrent: number): void {
    // Note: In a real implementation, you might want to handle this more gracefully
    // For now, we'll create a new semaphore
    this.semaphore = new Semaphore(maxConcurrent);
  }

  /**
   * Get current concurrency limit
   */
  getConcurrency(): number {
    return this.semaphore.availablePermits() + this.semaphore.queueLength();
  }

  /**
   * Get current queue length
   */
  getQueueLength(): number {
    return this.semaphore.queueLength();
  }

  /**
   * Get number of currently active tasks
   */
  getActiveTasks(): number {
    return this.activeTasks;
  }
}

/**
 * Factory function to create concurrent executor from settings
 */
export function createConcurrentExecutor(maxConcurrent: number): ConcurrentExecutor {
  return new ConcurrentExecutor(maxConcurrent);
}

/**
 * Utility function for scraping operations with concurrency control
 */
export async function scrapeWithConcurrency<T>(
  items: T[],
  scraperFn: (item: T) => Promise<any>,
  maxConcurrent: number,
  options?: {
    onProgress?: (completed: number, total: number, result: any) => void;
    onError?: (error: any, itemIndex: number) => void;
  }
): Promise<any[]> {
  const executor = createConcurrentExecutor(maxConcurrent);

  const tasks = items.map((item, index) => async () => {
    try {
      return await scraperFn(item);
    } catch (error) {
      if (options?.onError) {
        options.onError(error, index);
        return null; // Return null for failed items
      }
      throw error;
    }
  });

  return executor.executeAll(tasks, options);
}