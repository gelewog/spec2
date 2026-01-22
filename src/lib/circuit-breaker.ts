/**
 * Circuit Breaker Pattern Implementation
 * Protects scraping operations from cascading failures
 */

export enum CircuitState {
  CLOSED = 'closed',     // Normal operation
  OPEN = 'open',         // Circuit is open, fast-fail all requests
  HALF_OPEN = 'half_open' // Testing if service has recovered
}

export interface CircuitBreakerConfig {
  failureThreshold: number;     // Number of failures before opening
  recoveryTimeout: number;      // Time to wait before trying again (ms)
  monitoringPeriod: number;     // Time window to monitor failures (ms)
  successThreshold: number;     // Number of successes needed to close circuit
}

export interface CircuitBreakerStats {
  state: CircuitState;
  failures: number;
  successes: number;
  lastFailureTime: number | null;
  lastSuccessTime: number | null;
  nextAttemptTime: number | null;
  totalRequests: number;
  totalFailures: number;
  totalSuccesses: number;
}

export class CircuitBreaker {
  private config: CircuitBreakerConfig;
  private state: CircuitState = CircuitState.CLOSED;
  private failures = 0;
  private successes = 0;
  private lastFailureTime: number | null = null;
  private lastSuccessTime: number | null = null;
  private nextAttemptTime: number | null = null;
  private totalRequests = 0;
  private totalFailures = 0;
  private totalSuccesses = 0;

  // Monitoring window data
  private failureTimestamps: number[] = [];
  private successTimestamps: number[] = [];

  constructor(config: CircuitBreakerConfig) {
    this.config = config;
  }

  /**
   * Execute a function with circuit breaker protection
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    this.totalRequests++;

    // Check if circuit should be opened
    this.checkAndUpdateState();

    if (this.state === CircuitState.OPEN) {
      const error = new Error('Circuit breaker is OPEN - service unavailable');
      error.name = 'CircuitBreakerError';
      throw error;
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
   * Handle successful operation
   */
  private onSuccess(): void {
    this.totalSuccesses++;
    this.successes++;
    this.lastSuccessTime = Date.now();
    this.successTimestamps.push(Date.now());

    // Clean old timestamps
    this.cleanOldTimestamps();

    // If in half-open state and success threshold reached, close circuit
    if (this.state === CircuitState.HALF_OPEN && this.successes >= this.config.successThreshold) {
      this.close();
    }
  }

  /**
   * Handle failed operation
   */
  private onFailure(): void {
    this.totalFailures++;
    this.failures++;
    this.lastFailureTime = Date.now();
    this.failureTimestamps.push(Date.now());

    // Clean old timestamps
    this.cleanOldTimestamps();

    // Check if should open circuit
    if (this.state === CircuitState.CLOSED && this.shouldOpen()) {
      this.open();
    }
  }

  /**
   * Check if circuit should be opened based on failure threshold
   */
  private shouldOpen(): boolean {
    const recentFailures = this.failureTimestamps.filter(
      timestamp => Date.now() - timestamp < this.config.monitoringPeriod
    ).length;

    return recentFailures >= this.config.failureThreshold;
  }

  /**
   * Check and update circuit state
   */
  private checkAndUpdateState(): void {
    const now = Date.now();

    switch (this.state) {
      case CircuitState.OPEN:
        if (this.nextAttemptTime && now >= this.nextAttemptTime) {
          this.halfOpen();
        }
        break;

      case CircuitState.HALF_OPEN:
        // Half-open state is maintained until success threshold is reached
        break;

      case CircuitState.CLOSED:
        // Clean old failure data periodically
        this.cleanOldTimestamps();
        break;
    }
  }

  /**
   * Open the circuit
   */
  private open(): void {
    this.state = CircuitState.OPEN;
    this.nextAttemptTime = Date.now() + this.config.recoveryTimeout;
    console.log(`🔴 Circuit breaker OPENED - will retry after ${this.config.recoveryTimeout}ms`);
  }

  /**
   * Close the circuit
   */
  private close(): void {
    this.state = CircuitState.CLOSED;
    this.failures = 0;
    this.successes = 0;
    this.nextAttemptTime = null;
    console.log(`🟢 Circuit breaker CLOSED - service recovered`);
  }

  /**
   * Put circuit in half-open state
   */
  private halfOpen(): void {
    this.state = CircuitState.HALF_OPEN;
    this.successes = 0;
    this.nextAttemptTime = null;
    console.log(`🟡 Circuit breaker HALF-OPEN - testing service recovery`);
  }

  /**
   * Clean old timestamps outside monitoring period
   */
  private cleanOldTimestamps(): void {
    const cutoff = Date.now() - this.config.monitoringPeriod;
    this.failureTimestamps = this.failureTimestamps.filter(ts => ts > cutoff);
    this.successTimestamps = this.successTimestamps.filter(ts => ts > cutoff);
  }

  /**
   * Get current circuit breaker statistics
   */
  getStats(): CircuitBreakerStats {
    return {
      state: this.state,
      failures: this.failures,
      successes: this.successes,
      lastFailureTime: this.lastFailureTime,
      lastSuccessTime: this.lastSuccessTime,
      nextAttemptTime: this.nextAttemptTime,
      totalRequests: this.totalRequests,
      totalFailures: this.totalFailures,
      totalSuccesses: this.totalSuccesses
    };
  }

  /**
   * Manually reset the circuit breaker
   */
  reset(): void {
    this.state = CircuitState.CLOSED;
    this.failures = 0;
    this.successes = 0;
    this.lastFailureTime = null;
    this.lastSuccessTime = null;
    this.nextAttemptTime = null;
    this.failureTimestamps = [];
    this.successTimestamps = [];
    console.log('🔄 Circuit breaker manually reset');
  }

  /**
   * Force open the circuit (for testing)
   */
  forceOpen(): void {
    this.open();
  }

  /**
   * Force close the circuit (for testing)
   */
  forceClose(): void {
    this.close();
  }
}

/**
 * Retry mechanism with exponential backoff
 */
export class RetryMechanism {
  private maxRetries: number;
  private baseDelay: number;
  private maxDelay: number;
  private backoffFactor: number;

  constructor(maxRetries = 3, baseDelay = 1000, maxDelay = 30000, backoffFactor = 2) {
    this.maxRetries = maxRetries;
    this.baseDelay = baseDelay;
    this.maxDelay = maxDelay;
    this.backoffFactor = backoffFactor;
  }

  async execute<T>(
    fn: () => Promise<T>,
    shouldRetry?: (error: Error) => boolean
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;

        // Don't retry if it's the last attempt or if shouldRetry returns false
        if (attempt === this.maxRetries || (shouldRetry && !shouldRetry(lastError))) {
          throw lastError;
        }

        // Calculate delay with exponential backoff and jitter
        const delay = Math.min(
          this.baseDelay * Math.pow(this.backoffFactor, attempt),
          this.maxDelay
        );
        const jitter = Math.random() * 0.1 * delay; // Add 10% jitter
        const totalDelay = delay + jitter;

        console.log(`Retry attempt ${attempt + 1}/${this.maxRetries} after ${Math.round(totalDelay)}ms: ${lastError.message}`);
        await new Promise(resolve => setTimeout(resolve, totalDelay));
      }
    }

    throw lastError!;
  }
}

/**
 * Health monitoring for scraping operations
 */
export class HealthMonitor {
  private services: Map<string, {
    status: 'healthy' | 'unhealthy' | 'degraded';
    lastCheck: number;
    consecutiveFailures: number;
    responseTime: number;
    errorRate: number;
  }> = new Map();

  private checkInterval: number;
  private maxConsecutiveFailures: number;

  constructor(checkInterval = 30000, maxConsecutiveFailures = 3) {
    this.checkInterval = checkInterval;
    this.maxConsecutiveFailures = maxConsecutiveFailures;
  }

  /**
   * Register a service for health monitoring
   */
  registerService(serviceName: string): void {
    this.services.set(serviceName, {
      status: 'healthy',
      lastCheck: Date.now(),
      consecutiveFailures: 0,
      responseTime: 0,
      errorRate: 0
    });
  }

  /**
   * Record a successful operation
   */
  recordSuccess(serviceName: string, responseTime: number): void {
    const service = this.services.get(serviceName);
    if (!service) return;

    service.lastCheck = Date.now();
    service.responseTime = responseTime;
    service.consecutiveFailures = 0;
    service.errorRate = Math.max(0, service.errorRate - 0.1); // Gradually decrease error rate
    service.status = 'healthy';
  }

  /**
   * Record a failed operation
   */
  recordFailure(serviceName: string, error: Error): void {
    const service = this.services.get(serviceName);
    if (!service) return;

    service.lastCheck = Date.now();
    service.consecutiveFailures++;
    service.errorRate = Math.min(1, service.errorRate + 0.1); // Gradually increase error rate

    if (service.consecutiveFailures >= this.maxConsecutiveFailures) {
      service.status = 'unhealthy';
    } else if (service.errorRate > 0.5) {
      service.status = 'degraded';
    }

    console.warn(`Service ${serviceName} health degraded: ${service.status} (${service.consecutiveFailures} consecutive failures)`);
  }

  /**
   * Get service health status
   */
  getServiceHealth(serviceName: string) {
    return this.services.get(serviceName);
  }

  /**
   * Get overall system health
   */
  getSystemHealth() {
    const services = Array.from(this.services.values());
    const unhealthyServices = services.filter(s => s.status === 'unhealthy').length;
    const degradedServices = services.filter(s => s.status === 'degraded').length;

    if (unhealthyServices > 0) {
      return { status: 'unhealthy', unhealthyServices, degradedServices };
    } else if (degradedServices > 0) {
      return { status: 'degraded', unhealthyServices, degradedServices };
    } else {
      return { status: 'healthy', unhealthyServices, degradedServices };
    }
  }

  /**
   * Get all service statuses
   */
  getAllStatuses() {
    return Object.fromEntries(this.services);
  }
}

/**
 * Recovery workflow manager
 */
export class RecoveryManager {
  private recoveryStrategies: Map<string, () => Promise<void>> = new Map();
  private activeRecoveries: Set<string> = new Set();

  /**
   * Register a recovery strategy for a service
   */
  registerStrategy(serviceName: string, strategy: () => Promise<void>): void {
    this.recoveryStrategies.set(serviceName, strategy);
  }

  /**
   * Execute recovery for a failed service
   */
  async executeRecovery(serviceName: string): Promise<boolean> {
    if (this.activeRecoveries.has(serviceName)) {
      console.log(`Recovery already in progress for ${serviceName}`);
      return false;
    }

    const strategy = this.recoveryStrategies.get(serviceName);
    if (!strategy) {
      console.warn(`No recovery strategy registered for ${serviceName}`);
      return false;
    }

    this.activeRecoveries.add(serviceName);

    try {
      console.log(`🔄 Executing recovery strategy for ${serviceName}`);
      await strategy();
      console.log(`✅ Recovery completed successfully for ${serviceName}`);
      return true;
    } catch (error) {
      console.error(`❌ Recovery failed for ${serviceName}:`, error);
      return false;
    } finally {
      this.activeRecoveries.delete(serviceName);
    }
  }

  /**
   * Check if recovery is in progress for a service
   */
  isRecoveryInProgress(serviceName: string): boolean {
    return this.activeRecoveries.has(serviceName);
  }
}

// Export singleton instances
export const circuitBreaker = new CircuitBreaker({
  failureThreshold: 5,
  recoveryTimeout: 60000, // 1 minute
  monitoringPeriod: 300000, // 5 minutes
  successThreshold: 3
});

export const retryMechanism = new RetryMechanism(3, 2000, 30000, 2);

export const healthMonitor = new HealthMonitor(30000, 3);

export const recoveryManager = new RecoveryManager();

// Initialize recovery strategies after all instances are created
function initializeRecoveryStrategies() {
  recoveryManager.registerStrategy('scraper-devices', async () => {
    console.log('🔄 Executing recovery strategy for devices scraper...');

    // Strategy 1: Wait and retry
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Strategy 2: Reset circuit breaker if still failing
    const stats = circuitBreaker.getStats();
    if (stats.state === CircuitState.OPEN) {
      console.log('🔄 Resetting circuit breaker for devices scraper');
      circuitBreaker.reset();
    }

    // Strategy 3: Check service health
    const health = healthMonitor.getServiceHealth('scraper-devices');
    if (health?.status === 'unhealthy') {
      console.log('🔄 Service health degraded, attempting to restore...');
      // Additional recovery logic can be added here
    }

    console.log('✅ Recovery strategy completed for devices scraper');
  });

  recoveryManager.registerStrategy('scraper-opsys', async () => {
    console.log('🔄 Executing recovery strategy for opsys scraper...');

    // Similar recovery strategies for opsys
    await new Promise(resolve => setTimeout(resolve, 5000));
    circuitBreaker.reset();

    console.log('✅ Recovery strategy completed for opsys scraper');
  });

  recoveryManager.registerStrategy('scraper-vendor', async () => {
    console.log('🔄 Executing recovery strategy for vendor scraper...');

    // Similar recovery strategies for vendor
    await new Promise(resolve => setTimeout(resolve, 5000));
    circuitBreaker.reset();

    console.log('✅ Recovery strategy completed for vendor scraper');
  });

  recoveryManager.registerStrategy('scraper-processor', async () => {
    console.log('🔄 Executing recovery strategy for processor scraper...');

    // Similar recovery strategies for processor
    await new Promise(resolve => setTimeout(resolve, 5000));
    circuitBreaker.reset();

    console.log('✅ Recovery strategy completed for processor scraper');
  });

  recoveryManager.registerStrategy('scraper-repository', async () => {
    console.log('🔄 Executing recovery strategy for repository scraper...');

    // Similar recovery strategies for repository
    await new Promise(resolve => setTimeout(resolve, 5000));
    circuitBreaker.reset();

    console.log('✅ Recovery strategy completed for repository scraper');
  });
}

// Initialize recovery strategies
initializeRecoveryStrategies();
