/**
 * Advanced Retry Logic with Exponential Backoff
 * Implements sophisticated retry strategies for scraping operations
 */

import { AdvancedScrapingSettings } from './scraping-settings-manager';

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number; // milliseconds
  maxDelay: number; // milliseconds
  backoffMultiplier: number;
  jitter: boolean;
  retryableErrors?: (error: any) => boolean;
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  baseDelay: 1000, // 1 second
  maxDelay: 30000, // 30 seconds
  backoffMultiplier: 2,
  jitter: true,
  retryableErrors: (error: any) => {
    // Retry on network errors, timeouts, and 5xx server errors
    if (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND') {
      return true;
    }

    // Retry on HTTP 5xx errors
    if (error.response && error.response.status >= 500) {
      return true;
    }

    // Retry on rate limiting (429)
    if (error.response && error.response.status === 429) {
      return true;
    }

    return false;
  }
};

export class ScrapingRetry {
  private config: RetryConfig;

  constructor(config: Partial<RetryConfig> = {}) {
    this.config = { ...DEFAULT_RETRY_CONFIG, ...config };
  }

  /**
   * Execute function with retry logic
   */
  async execute<T>(
    fn: () => Promise<T>,
    customConfig?: Partial<RetryConfig>
  ): Promise<T> {
    const effectiveConfig = { ...this.config, ...customConfig };
    let lastError: any;

    for (let attempt = 0; attempt <= effectiveConfig.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;

        // Don't retry on the last attempt
        if (attempt === effectiveConfig.maxRetries) {
          break;
        }

        // Check if error is retryable
        const isRetryable = effectiveConfig.retryableErrors
          ? effectiveConfig.retryableErrors(error)
          : true;

        if (!isRetryable) {
          throw error;
        }

        // Calculate delay with exponential backoff
        const delay = this.calculateDelay(attempt, effectiveConfig);

        console.warn(`Retry attempt ${attempt + 1}/${effectiveConfig.maxRetries + 1} failed, retrying in ${delay}ms:`, (error as Error).message || 'Unknown error');

        // Wait before retrying
        await this.sleep(delay);
      }
    }

    throw lastError;
  }

  /**
   * Calculate delay with exponential backoff and optional jitter
   */
  private calculateDelay(attempt: number, config: RetryConfig): number {
    let delay = config.baseDelay * Math.pow(config.backoffMultiplier, attempt);

    // Cap at max delay
    delay = Math.min(delay, config.maxDelay);

    // Add jitter to prevent thundering herd
    if (config.jitter) {
      const jitterRange = delay * 0.1; // 10% jitter
      delay += Math.random() * jitterRange - jitterRange / 2;
    }

    return Math.floor(delay);
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Create retry instance from advanced settings
   */
  static fromSettings(settings: AdvancedScrapingSettings): ScrapingRetry {
    return new ScrapingRetry({
      maxRetries: settings.maxRetries,
      baseDelay: 2000, // 2 seconds base delay
      maxDelay: 60000, // 1 minute max delay
      backoffMultiplier: 1.5, // Gentler backoff
      jitter: true
    });
  }

  /**
   * Create HTTP client with retry logic
   */
  static createHttpClient(settings: AdvancedScrapingSettings) {
    const retryInstance = ScrapingRetry.fromSettings(settings);

    return {
      async get(url: string, options: any = {}) {
        return retryInstance.execute(async () => {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), settings.timeout * 1000);

          try {
            const response = await fetch(url, {
              ...options,
              signal: controller.signal
            });

            clearTimeout(timeoutId);
            return response;
          } catch (error) {
            clearTimeout(timeoutId);
            throw error;
          }
        });
      },

      async post(url: string, data: any, options: any = {}) {
        return this.request('POST', url, data, options);
      },

      async request(method: string, url: string, data?: any, options: any = {}) {
        return retryInstance.execute(async () => {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), settings.timeout * 1000);

          try {
            const response = await fetch(url, {
              method,
              headers: {
                'Content-Type': 'application/json',
                ...options.headers
              },
              body: data ? JSON.stringify(data) : undefined,
              ...options,
              signal: controller.signal
            });

            clearTimeout(timeoutId);
            return response;
          } catch (error) {
            clearTimeout(timeoutId);
            throw error;
          }
        });
      }
    };
  }
}

/**
 * Utility function to retry any async operation
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  settings: AdvancedScrapingSettings,
  customConfig?: Partial<RetryConfig>
): Promise<T> {
  const retryInstance = new ScrapingRetry({
    ...DEFAULT_RETRY_CONFIG,
    maxRetries: settings.maxRetries,
    ...customConfig
  });

  return retryInstance.execute(operation);
}

/**
 * Check if error is retryable
 */
export function isRetryableError(error: any): boolean {
  return DEFAULT_RETRY_CONFIG.retryableErrors!(error);
}

/**
 * Calculate exponential backoff delay
 */
export function calculateBackoffDelay(
  attempt: number,
  baseDelay: number = 1000,
  maxDelay: number = 30000,
  multiplier: number = 2
): number {
  const delay = baseDelay * Math.pow(multiplier, attempt);
  return Math.min(delay, maxDelay);
}
