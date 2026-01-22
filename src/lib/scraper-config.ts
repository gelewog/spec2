/**
 * Konfigurasi standar untuk semua operasi scraping
 * Menyediakan timeout yang konsisten dan konfigurasi lainnya
 */

export const SCRAPER_CONFIG = {
  // Timeout configurations (dalam milidetik)
  timeouts: {
    scraping: 45000,      // 45 detik untuk operasi scraping utama
    imageDownload: 30000, // 30 detik untuk download gambar
    apiCall: 30000,       // 30 detik untuk pemanggilan API
    database: 10000,      // 10 detik untuk operasi database
  },

  // Retry configurations
  retry: {
    maxAttempts: 3,
    baseDelay: 2000,      // 2 detik delay dasar
    maxDelay: 10000,      // 10 detik delay maksimal
    backoffMultiplier: 2, // Exponential backoff multiplier
  },

  // Rate limiting
  rateLimit: {
    requestsPerMinute: 30, // Maksimal 30 request per menit
    delayBetweenRequests: 2000, // 2 detik delay antar request
  },

  // Circuit breaker
  circuitBreaker: {
    threshold: 5,         // 5 kegagalan sebelum membuka circuit
    timeout: 60000,       // 1 menit sebelum mencoba reset
    halfOpenMaxCalls: 3,  // Maksimal 3 panggilan saat half-open
  },

  // Database batch operations
  database: {
    batchSize: 10,        // Jumlah record per batch insert
    maxRetries: 3,        // Maksimal retry untuk operasi database
  },
} as const;

/**
 * Helper function untuk menghitung delay dengan exponential backoff dan jitter
 */
export function calculateRetryDelay(attempt: number, baseDelay: number = SCRAPER_CONFIG.retry.baseDelay): number {
  const exponentialDelay = baseDelay * Math.pow(SCRAPER_CONFIG.retry.backoffMultiplier, attempt - 1);
  const maxDelay = SCRAPER_CONFIG.retry.maxDelay;
  const jitter = Math.random() * 1000; // Random jitter 0-1000ms

  return Math.min(exponentialDelay, maxDelay) + jitter;
}

/**
 * Helper function untuk mengecek apakah error adalah timeout error
 */
export function isTimeoutError(error: any): boolean {
  if (!error) return false;

  const errorMessage = error.message || '';
  const errorCode = error.code || '';

  return (
    errorMessage.includes('timeout') ||
    errorMessage.includes('Timeout') ||
    errorMessage.includes('TIMEOUT') ||
    errorCode === 'ETIMEDOUT' ||
    errorCode === 'ECONNABORTED' ||
    error.name === 'AbortError'
  );
}

/**
 * Helper function untuk mengecek apakah error adalah network error
 */
export function isNetworkError(error: any): boolean {
  if (!error) return false;

  const errorMessage = error.message || '';
  const errorCode = error.code || '';

  return (
    errorCode === 'ENOTFOUND' ||
    errorCode === 'ECONNREFUSED' ||
    errorCode === 'ECONNRESET' ||
    errorCode === 'EPIPE' ||
    errorMessage.includes('Network') ||
    errorMessage.includes('network') ||
    errorMessage.includes('connection') ||
    errorMessage.includes('Connection')
  );
}

/**
 * Helper function untuk membuat AbortController dengan timeout
 */
export function createTimeoutController(timeoutMs: number): AbortController {
  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  // Bersihkan timeout jika request selesai sebelum timeout
  const originalSignal = controller.signal;
  controller.signal.addEventListener('abort', () => {
    clearTimeout(timeoutId);
  });

  return controller;
}
