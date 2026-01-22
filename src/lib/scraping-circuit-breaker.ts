/**
 * Enhanced Circuit Breaker for Scraping Operations
 * Implements sophisticated failure detection and recovery mechanisms
 */

import { AdvancedScrapingSettings } from './scraping-settings-manager';

export enum CircuitState {
  CLOSED = 'CLOSED',     // Normal operation
  OPEN = 'OPEN',         // Circuit is open, failing fast
  HALF_OPEN = 'HALF_OPEN' // Testing if service recovered
}

export interface CircuitBreakerConfig {
  failureThreshold: number;      // Number of failures to open circuit
  recoveryTimeout: number;       // Time to wait before trying half-open (ms)
  monitoringPeriod: number;      // Time window to count failures (ms)
  successThreshold: number;      // Successes needed to close circuit from half-open
  name?: string;                 // Circuit breaker name for logging
}

export const DEFAULT_CIRCUIT_CONFIG: CircuitBreakerConfig = {
  failureThreshold: 5,
  recoveryTimeout: 60000,    // 1 minute
  monitoringPeriod: 60000,   // 1 minute
  successThreshold: 2,
  name: 'scraping-circuit'
};

export class ScrapingCircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount: number = 0;
  private successCount: number = 0;
  private lastFailureTime: number = 0;
  private nextAttemptTime: number = 0;
  private config: CircuitBreakerConfig;

  constructor(config: Partial<CircuitBreakerConfig> = {}) {
    this.config = { ...DEFAULT_CIRCUIT_CONFIG, ...config };
  }

  /**
   * Execute function with circuit breaker protection
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (Date.now() < this.nextAttemptTime) {
        throw new Error(`Circuit breaker is OPEN. Next attempt at ${new Date(this.nextAttemptTime).toISOString()}`);
      }

      // Time to try half-open
      this.state = CircuitState.HALF_OPEN;
      console.warn(`🔄 Circuit breaker transitioning to HALF_OPEN for ${this.config.name}`);
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  /**
   * Handle successful execution
   */
  private onSuccess(): void {
    this.failureCount = 0;

    if (this.state === CircuitState.HALF_OPEN) {
      this.successCount++;

      if (this.successCount >= this.config.successThreshold) {
        this.state = CircuitState.CLOSED;
        this.successCount = 0;
        console.log(`✅ Circuit breaker CLOSED for ${this.config.name} - service recovered`);
      }
    }
  }

  /**
   * Handle failed execution
   */
  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.state === CircuitState.HALF_OPEN) {
      // Failed in half-open state, go back to open
      this.state = CircuitState.OPEN;
      this.nextAttemptTime = Date.now() + this.config.recoveryTimeout;
      this.successCount = 0;
      console.warn(`❌ Circuit breaker back to OPEN for ${this.config.name} - recovery failed`);
    } else if (this.failureCount >= this.config.failureThreshold) {
      // Enough failures to open the circuit
      this.state = CircuitState.OPEN;
      this.nextAttemptTime = Date.now() + this.config.recoveryTimeout;
      console.error(`🚫 Circuit breaker OPENED for ${this.config.name} - too many failures (${this.failureCount})`);
    }
  }

  /**
   * Get current state
   */
  getState(): CircuitState {
    return this.state;
  }

  /**
   * Get current statistics
   */
  getStats() {
    return {
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      lastFailureTime: this.lastFailureTime,
      nextAttemptTime: this.nextAttemptTime,
      timeUntilNextAttempt: Math.max(0, this.nextAttemptTime - Date.now()),
      config: this.config
    };
  }

  /**
   * Reset circuit breaker to closed state
   */
  reset(): void {
    this.state = CircuitState.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = 0;
    this.nextAttemptTime = 0;
    console.log(`🔄 Circuit breaker RESET to CLOSED for ${this.config.name}`);
  }

  /**
   * Force circuit breaker to open
   */
  forceOpen(): void {
    this.state = CircuitState.OPEN;
    this.nextAttemptTime = Date.now() + this.config.recoveryTimeout;
    console.warn(`🚫 Circuit breaker FORCE OPENED for ${this.config.name}`);
  }

  /**
   * Check if circuit breaker allows requests
   */
  canExecute(): boolean {
    if (this.state === CircuitState.CLOSED) {
      return true;
    }

    if (this.state === CircuitState.OPEN) {
      return Date.now() >= this.nextAttemptTime;
    }

    // HALF_OPEN allows requests for testing
    return true;
  }
}

/**
 * Circuit Breaker Manager for multiple services
 */
export class CircuitBreakerManager {
  private breakers: Map<string, ScrapingCircuitBreaker> = new Map();

  /**
   * Get or create circuit breaker for a service
   */
  getBreaker(serviceName: string, config?: Partial<CircuitBreakerConfig>): ScrapingCircuitBreaker {
    if (!this.breakers.has(serviceName)) {
      this.breakers.set(serviceName, new ScrapingCircuitBreaker({
        ...config,
        name: serviceName
      }));
    }
    return this.breakers.get(serviceName)!;
  }

  /**
   * Execute function with circuit breaker protection
   */
  async execute<T>(
    serviceName: string,
    fn: () => Promise<T>,
    config?: Partial<CircuitBreakerConfig>
  ): Promise<T> {
    const breaker = this.getBreaker(serviceName, config);
    return breaker.execute(fn);
  }

  /**
   * Get all circuit breaker stats
   */
  getAllStats() {
    const stats: Record<string, any> = {};
    for (const [name, breaker] of this.breakers) {
      stats[name] = breaker.getStats();
    }
    return stats;
  }

  /**
   * Reset all circuit breakers
   */
  resetAll(): void {
    for (const breaker of this.breakers.values()) {
      breaker.reset();
    }
  }

  /**
   * Reset specific circuit breaker
   */
  resetBreaker(serviceName: string): void {
    const breaker = this.breakers.get(serviceName);
    if (breaker) {
      breaker.reset();
    }
  }
}

/**
 * Create circuit breaker from advanced settings
 */
export function createCircuitBreakerFromSettings(
  settings: AdvancedScrapingSettings,
  serviceName: string = 'scraping-service'
): ScrapingCircuitBreaker {
  // Only create circuit breaker if enabled in settings
  if (!settings.enableCircuitBreaker) {
    // Return a dummy circuit breaker that always allows requests
    return {
      execute: async <T>(fn: () => Promise<T>) => fn(),
      getState: () => CircuitState.CLOSED,
      getStats: () => ({
        state: CircuitState.CLOSED,
        failureCount: 0,
        successCount: 0,
        lastFailureTime: 0,
        nextAttemptTime: 0,
        timeUntilNextAttempt: 0,
        config: { name: serviceName + ' (disabled)' }
      }),
      reset: () => {},
      forceOpen: () => {},
      canExecute: () => true
    } as ScrapingCircuitBreaker;
  }

  // Create circuit breaker with settings-based configuration
  const config: Partial<CircuitBreakerConfig> = {
    failureThreshold: Math.max(3, Math.min(10, settings.maxRetries + 2)),
    recoveryTimeout: Math.max(30000, settings.timeout * 1000), // At least 30 seconds
    monitoringPeriod: Math.max(30000, settings.timeout * 2000), // 2x timeout
    successThreshold: 2,
    name: serviceName
  };

  return new ScrapingCircuitBreaker(config);
}

// Singleton instance
let globalCircuitBreakerManager: CircuitBreakerManager;

export function getGlobalCircuitBreakerManager(): CircuitBreakerManager {
  if (!globalCircuitBreakerManager) {
    globalCircuitBreakerManager = new CircuitBreakerManager();
  }
  return globalCircuitBreakerManager;
}
