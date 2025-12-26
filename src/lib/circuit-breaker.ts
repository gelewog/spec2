/**
 * Circuit Breaker Pattern untuk menangani kegagalan scraping
 * Mencegah sistem terus mencoba request ke service yang sedang bermasalah
 */
export class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';

  private readonly threshold: number;
  private readonly timeout: number;
  private readonly halfOpenMaxCalls: number;
  private halfOpenCalls = 0;

  constructor(
    threshold: number = 5,
    timeout: number = 60000, // 1 menit
    halfOpenMaxCalls: number = 3
  ) {
    this.threshold = threshold;
    this.timeout = timeout;
    this.halfOpenMaxCalls = halfOpenMaxCalls;
  }

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (this.shouldAttemptReset()) {
        this.state = 'HALF_OPEN';
        this.halfOpenCalls = 0;
      } else {
        throw new Error('Circuit breaker is OPEN - service unavailable');
      }
    }

    if (this.state === 'HALF_OPEN' && this.halfOpenCalls >= this.halfOpenMaxCalls) {
      throw new Error('Circuit breaker HALF_OPEN - too many calls');
    }

    try {
      const result = await operation();

      // Success - reset circuit
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private shouldAttemptReset(): boolean {
    return Date.now() - this.lastFailureTime >= this.timeout;
  }

  private onSuccess(): void {
    this.failures = 0;
    this.state = 'CLOSED';
    this.halfOpenCalls = 0;
  }

  private onFailure(): void {
    this.failures++;
    this.lastFailureTime = Date.now();

    if (this.state === 'HALF_OPEN') {
      // Jika masih gagal di half-open, kembali ke open
      this.state = 'OPEN';
    } else if (this.failures >= this.threshold) {
      this.state = 'OPEN';
    }
  }

  getState(): string {
    return this.state;
  }

  getFailureCount(): number {
    return this.failures;
  }

  isAvailable(): boolean {
    return this.state === 'CLOSED' || (this.state === 'HALF_OPEN' && this.halfOpenCalls < this.halfOpenMaxCalls);
  }

  reset(): void {
    this.failures = 0;
    this.state = 'CLOSED';
    this.halfOpenCalls = 0;
    this.lastFailureTime = 0;
  }
}

/**
 * Circuit breaker instance untuk scraping operations
 */
export const scrapingCircuitBreaker = new CircuitBreaker(
  5,    // threshold: 5 failures
  60000, // timeout: 1 minute
  3     // half-open max calls: 3
);

/**
 * Helper function untuk menjalankan operasi scraping dengan circuit breaker
 */
export async function executeWithCircuitBreaker<T>(
  operation: () => Promise<T>,
  operationName: string = 'scraping operation'
): Promise<T> {
  try {
    return await scrapingCircuitBreaker.execute(operation);
  } catch (error: any) {
    if (error.message.includes('Circuit breaker')) {
      console.warn(`🚫 ${operationName} blocked by circuit breaker:`, error.message);
      throw new Error(`${operationName} temporarily unavailable due to repeated failures`);
    }
    throw error;
  }
}
