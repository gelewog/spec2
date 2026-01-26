/**
 * Scraping Manager with Advanced Orchestrator Integration
 * Uses AdvancedScraperOrchestrator for concurrent batch processing
 */

// Client-side only imports - database operations moved to API routes
import { circuitBreaker, retryMechanism, healthMonitor, recoveryManager, CircuitState } from './circuit-breaker';
import { AdvancedScraperOrchestrator, createAdvancedScraperOrchestrator } from './advanced-scraper-orchestrator';
import { scrapingSettingsManager, AdvancedScrapingSettings } from './scraping-settings-manager';

// Global event emitter for UI broadcasting
declare global {
  interface Window {
    scrapingEventEmitter?: EventTarget;
  }
}

if (typeof window !== 'undefined') {
  window.scrapingEventEmitter = window.scrapingEventEmitter || new EventTarget();
}

export interface ScrapingJob {
  id: string;
  sessionId: string;
  type: 'devices' | 'opsys' | 'vendor' | 'processor' | 'repository';
  itemId: number;
  priority: number;
  retryCount: number;
  status: 'pending' | 'running' | 'completed' | 'failed';
  error?: string;
  duration?: number;
  createdAt: Date;
  completedAt?: Date;
}

export enum SessionState {
  IDLE = 'idle',
  RUNNING = 'running',
  PAUSED = 'paused',
  STOPPED = 'stopped',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

/**
 * State machine for session lifecycle management
 * Prevents invalid state transitions and race conditions
 */
export class SessionStateMachine {
  private currentState: SessionState = SessionState.IDLE;
  private transitionHistory: Array<{ from: SessionState; to: SessionState; timestamp: number }> = [];

  constructor(initialState: SessionState = SessionState.IDLE) {
    this.currentState = initialState;
  }

  get current(): SessionState {
    return this.currentState;
  }

  canTransition(to: SessionState): boolean {
    const validTransitions: Record<SessionState, SessionState[]> = {
      [SessionState.IDLE]: [SessionState.RUNNING],
      [SessionState.RUNNING]: [SessionState.PAUSED, SessionState.STOPPED, SessionState.FAILED, SessionState.COMPLETED],
      [SessionState.PAUSED]: [SessionState.RUNNING, SessionState.STOPPED],
      [SessionState.STOPPED]: [SessionState.RUNNING], // Allow resume from stopped
      [SessionState.COMPLETED]: [], // Terminal state
      [SessionState.FAILED]: [SessionState.RUNNING] // Allow retry
    };

    return validTransitions[this.currentState]?.includes(to) ?? false;
  }

  transition(to: SessionState): boolean {
    if (!this.canTransition(to)) {
      console.warn(`Invalid state transition: ${this.currentState} -> ${to}`);
      return false;
    }

    const previousState = this.currentState;
    this.currentState = to;

    // Record transition for debugging
    this.transitionHistory.push({
      from: previousState,
      to,
      timestamp: Date.now()
    });

    console.log(`State transition: ${previousState} -> ${to}`);
    return true;
  }

  isTerminal(): boolean {
    return [SessionState.STOPPED, SessionState.COMPLETED, SessionState.FAILED].includes(this.currentState);
  }

  getTransitionHistory(): Array<{ from: SessionState; to: SessionState; timestamp: number }> {
    return [...this.transitionHistory];
  }

  reset(): void {
    this.currentState = SessionState.IDLE;
    this.transitionHistory = [];
  }
}

export interface ScrapingSession {
  sessionId: string;
  status: SessionState;
  type: 'devices' | 'opsys' | 'vendor' | 'processor' | 'repository';
  startId: number;
  endId: number;
  config: RateLimitConfig;
  progress: {
    total: number;
    processed: number;
    successful: number;
    failed: number;
    currentId?: number;
  };
  createdAt: Date;
  updatedAt: Date;
  startTime?: Date;
  endTime?: Date;
  stateMachine: SessionStateMachine;
  isPausedOrStopping?: boolean; // Flag to prevent progress updates after pause/stop
}

export interface RateLimitConfig {
  maxConcurrent: number;
  minTime: number;
  reservoir: number;
  reservoirRefreshAmount: number;
  reservoirRefreshInterval: number;
  highWater?: number;
}

export interface ScrapingManagerConfig {
  limiter: RateLimitConfig;
  adaptiveRateLimit: boolean;
  circuitBreakerThreshold: number;
  maxRetries: number;
  requestTimeout: number;
}

// Custom Rate Limiter to replace Bottleneck
class CustomRateLimiter {
  private config: RateLimitConfig;
  private running = 0;
  private queued: Array<{ fn: () => Promise<any>; resolve: (value: any) => void; reject: (error: any) => void }> = [];
  private reservoir: number;
  private lastRefresh: number;

  constructor(config: RateLimitConfig) {
    this.config = config;
    this.reservoir = config.reservoir;
    this.lastRefresh = Date.now();
  }

  private refreshReservoir() {
    const now = Date.now();
    const timePassed = now - this.lastRefresh;
    const refreshCycles = Math.floor(timePassed / this.config.reservoirRefreshInterval);

    if (refreshCycles > 0) {
      this.reservoir = Math.min(
        this.config.reservoir,
        this.reservoir + (refreshCycles * this.config.reservoirRefreshAmount)
      );
      this.lastRefresh = now;
    }
  }

  async schedule<T>(options: { id?: string; expiration?: number }, fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queued.push({ fn: fn as any, resolve, reject });
      this.processQueue();
    });
  }

  private async processQueue() {
    this.refreshReservoir();

    while (this.queued.length > 0 && this.running < this.config.maxConcurrent && this.reservoir > 0) {
      const { fn, resolve, reject } = this.queued.shift()!;
      this.running++;
      this.reservoir--;

      // Execute function immediately for concurrent processing
      // Add minimum time delay only after completion, not before
      fn()
        .then(resolve)
        .catch(reject)
        .finally(() => {
          this.running--;
          // Add minimum delay between requests AFTER completion
          setTimeout(() => this.processQueue(), this.config.minTime);
        });
    }
  }

  counts() {
    return {
      RUNNING: this.running,
      QUEUED: this.queued.length,
      DONE: 0, // Not tracked in this simple implementation
    };
  }

  empty() {
    return this.queued.length === 0 && this.running === 0;
  }

  async stop() {
    // Clear queue and reject pending promises
    while (this.queued.length > 0) {
      const { reject } = this.queued.shift()!;
      reject(new Error('Rate limiter stopped'));
    }
  }
}

export class ScrapingManager {
  private limiter: CustomRateLimiter;
  private sessions = new Map<string, ScrapingSession>();
  private activeJobs = new Map<string, ScrapingJob>();
  private abortControllers = new Map<string, AbortController>();

  // Advanced Orchestrator for concurrent batch processing
  private orchestrator: AdvancedScraperOrchestrator | null = null;

  // Enhanced caching and optimization
  private responseCache = new Map<string, { data: any; timestamp: number; ttl: number }>();
  private eventBuffer: Array<{ event: string; data: any; timestamp: number }> = [];
  private eventDebounceTimers = new Map<string, NodeJS.Timeout>();

  // OPTIMIZED: Log batching for performance
  private logBatchBuffer: Array<{ event: string; data: any; timestamp: number }> = [];
  private logBatchTimer: NodeJS.Timeout | null = null;
  private rafId: number | null = null;

  // Operation locking to prevent race conditions
  private operationLocks = new Map<string, Promise<any>>();
  private sessionLocks = new Map<string, boolean>();

  // Centralized event emitter for all UI communications
  private eventEmitter: EventTarget;

  private config: ScrapingManagerConfig;
  private isShuttingDown = false;

  constructor(config: ScrapingManagerConfig) {
    this.config = config;
    this.eventEmitter = (typeof window !== 'undefined' ? window.scrapingEventEmitter : null) || new EventTarget();
    this.limiter = new CustomRateLimiter(config.limiter);

    this.setupLimiter();
    this.setupEventSystem();
    this.setupShutdownHandlers();
    this.setupCacheCleanup();
  }

  /**
   * Operation locking to prevent race conditions
   * Ensures only one operation per session at a time
   */
  private async withLock<T>(
    lockKey: string,
    operation: () => Promise<T>
  ): Promise<T> {
    // Prevent concurrent operations on same resource
    if (this.operationLocks.has(lockKey)) {
      console.warn(`⏳ Operation ${lockKey} already in progress, waiting...`);
      await this.operationLocks.get(lockKey);
    }

    const operationPromise = operation();
    this.operationLocks.set(lockKey, operationPromise);

    try {
      return await operationPromise;
    } catch (error) {
      console.error(`❌ Operation ${lockKey} failed:`, error);
      throw error;
    } finally {
      this.operationLocks.delete(lockKey);
    }
  }

  private setupLimiter() {
    // Custom rate limiter doesn't have event handlers like Bottleneck
    // Stats are broadcast periodically via setupEventSystem
    console.log('🚀 Custom rate limiter initialized');
  }

  private setupEventSystem() {
    // Periodic stats broadcast - commented out to reduce console noise
    // Only broadcast when there are actual changes or on demand
    // setInterval(() => {
    //   if (!this.isShuttingDown) {
    //     this.broadcastLimiterStats();
    //   }
    // }, 2000);
  }

  private setupShutdownHandlers() {
    const shutdown = async () => {
      console.log('🛑 Shutting down ScrapingManager...');
      this.isShuttingDown = true;

      // Cancel all active operations
      for (const [sessionId, controller] of this.abortControllers) {
        controller.abort();
      }

      // Stop limiter
      await this.limiter.stop();

      // Update all running sessions to failed
      for (const [sessionId, session] of this.sessions) {
        if (session.status === SessionState.RUNNING) {
          session.status = SessionState.FAILED;
          session.endTime = new Date();
          await this.updateSessionInDB(session);
        }
      }

      process.exit(0);
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  }

  async startSession(sessionData: Omit<ScrapingSession, 'sessionId' | 'status' | 'progress' | 'createdAt' | 'updatedAt' | 'stateMachine'>, freshStart?: boolean): Promise<ScrapingSession> {
    console.log('🚀 ScrapingManager.startSession called with:', sessionData, 'freshStart:', freshStart);

    // Check if there's a stopped session for the same type that we can resume from
    const stoppedSession = Array.from(this.sessions.values()).find(
      s => s.type === sessionData.type && s.status === SessionState.STOPPED
    );

    let session: ScrapingSession;
    let sessionId: string;

    if (stoppedSession && !freshStart) {
      // Resume from stopped session (normal behavior)
      console.log(`🔄 Found stopped session ${stoppedSession.sessionId}, resuming from currentId: ${stoppedSession.progress.currentId}`);

      session = stoppedSession;
      sessionId = session.sessionId;

      // Reset state machine for resume
      session.stateMachine = new SessionStateMachine(SessionState.RUNNING);
      session.status = SessionState.RUNNING;
      session.isPausedOrStopping = false;
      session.startTime = new Date(); // Update start time for this resume
      session.endTime = undefined; // Clear end time

      // Update database to reflect resumed state
      await this.updateSessionInDB(session);
    } else {
      // Create new session - either no stopped session exists, or freshStart is requested
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      let startId = sessionData.startId;
      let progressCounters = { total: 0, processed: 0, successful: 0, failed: 0 };

      if (stoppedSession && freshStart) {
        // Fresh start: reset progress counters but continue from last processed ID
        const lastProcessedId = stoppedSession.progress.currentId || stoppedSession.startId;
        startId = lastProcessedId + 1; // Continue from next item

        // Ensure we don't go beyond the requested range
        if (startId > sessionData.endId) {
          startId = sessionData.endId; // No more items to process
        }

        console.log(`🆕 Fresh start: resetting counters but continuing from ID ${startId} (was ${stoppedSession.progress.currentId})`);
      }

      session = {
        sessionId,
        status: SessionState.RUNNING,
        progress: progressCounters,
        createdAt: new Date(),
        updatedAt: new Date(),
        startTime: new Date(),
        stateMachine: new SessionStateMachine(SessionState.RUNNING),
        ...sessionData,
        startId // Override with adjusted startId for fresh start
      };

      // Calculate total items based on adjusted startId
      session.progress.total = Math.max(0, session.endId - session.startId + 1);

      console.log(`📊 Starting ${freshStart ? 'FRESH' : 'NEW'} session ${sessionId}: ${session.startId} to ${session.endId} (${session.progress.total} items)`);

      // Save new session to database first
      await this.saveSessionToDB(session);

      // Only after successful save, clean up the old stopped session
      if (stoppedSession && freshStart) {
        console.log(`🧹 Cleaning up old stopped session ${stoppedSession.sessionId}`);
        this.sessions.delete(stoppedSession.sessionId);
        await this.deleteSessionFromDB(stoppedSession.sessionId);
      }
    }

    this.sessions.set(sessionId, session);

    // Only start processing if there are items to process
    if (session.progress.total > 0) {
      console.log(`▶️ Starting processSession for ${sessionId}`);
      this.processSession(sessionId);

      // Broadcast session start/resume
      this.broadcastSessionUpdate(session);
    } else {
      console.log(`✅ Session ${sessionId} has no items to process, marking as completed`);
      session.status = SessionState.COMPLETED;
      session.endTime = new Date();
      await this.updateSessionInDB(session);
      this.broadcastSessionUpdate(session);
    }

    return session;
  }

  private async processSession(sessionId: string) {
    const session = this.sessions.get(sessionId);
    if (!session || session.status !== 'running') return;

    // Create abort controller FIRST before any async operations
    const abortController = new AbortController();
    this.abortControllers.set(sessionId, abortController);

    try {
      // ============================================================================
      // PHASE 2: Load validated settings dari API (bukan local storage)
      // ============================================================================
      console.log('🔧 Loading advanced settings from API...');
      const advancedSettings = await this.loadAdvancedSettingsFromAPI();

      console.log(`🔧 Using advanced settings for concurrent processing:`, {
        concurrentRequests: advancedSettings.concurrentRequests,
        maxRetries: advancedSettings.maxRetries,
        timeout: advancedSettings.timeout,
        delay: advancedSettings.delay
      });

      // Initialize orchestrator with advanced settings and abort controller
      this.orchestrator = createAdvancedScraperOrchestrator(advancedSettings);

      // Determine starting point for processing
      // For resume: start from next item after currentId, or from startId if new session
      const startFromId = session.progress.currentId ? session.progress.currentId + 1 : session.startId;

      console.log(`📊 Processing session ${sessionId}: startId=${session.startId}, endId=${session.endId}, resumeFrom=${startFromId}, processed=${session.progress.processed}`);

      // Generate item IDs to process (from resume point to end)
      const itemIds = Array.from(
        { length: Math.max(0, session.endId - startFromId + 1) },
        (_, i) => startFromId + i
      );

      // If no items left to process, mark as completed
      if (itemIds.length === 0) {
        console.log(`✅ Session ${sessionId} already completed - no items left to process`);
        session.status = SessionState.COMPLETED;
        session.endTime = new Date();
        session.updatedAt = new Date();
        await this.updateSessionInDB(session);
        this.broadcastSessionUpdate(session);
        return;
      }

      console.log(`🔄 Processing ${itemIds.length} items with concurrent batch size: ${advancedSettings.concurrentRequests}`);

      // Create scraper function for orchestrator
      const scraperFn = async (itemId: number) => {
        // Check if session was stopped/paused
        if (!this.sessions.has(sessionId) || abortController.signal.aborted) {
          throw new Error('Session aborted');
        }

        const currentSession = this.sessions.get(sessionId);
        if (!currentSession || currentSession.status !== 'running') {
          throw new Error('Session not running');
        }

        // Execute scraping and return result data
        return await this.scrapeItemAndReturnResult(currentSession, itemId, abortController.signal);
      };

      // Process items in concurrent batches using orchestrator
      console.log(`🚀 Starting orchestrator.scrapeItems with ${itemIds.length} items`);

      // Track batch progress for UI
      let currentBatchIndex = 0;
      const batchSize = advancedSettings.concurrentRequests;
      const batchProgress = {
        currentBatch: itemIds.slice(0, batchSize),
        batchStatus: {} as Record<number, 'pending' | 'running' | 'success' | 'failed' | 'retrying' | 'timeout'>,
        batchRetries: {} as Record<number, number>,
        batchTimeouts: {} as Record<number, number>,
        delayRemaining: 0,
        nextBatch: itemIds.length > batchSize ? itemIds.slice(batchSize, batchSize * 2) : []
      };

      const results = await this.orchestrator.scrapeItems(itemIds, scraperFn, {
        onProgress: (completed, total, result) => {
          console.log(`📊 Orchestrator progress: ${completed}/${total}`);
          // Progress updates are handled inside scrapeItemAndReturnResult
          // No need to update here to avoid double counting
        },
        onError: (error, itemIndex) => {
          const itemId = itemIds[itemIndex];
          // Handle abort signal error gracefully - check both AbortError and "Session aborted"
          if (error instanceof Error && (error.name === 'AbortError' || error.message === 'Session aborted')) {
            console.log(`⏹️ Processing aborted for item ${itemId} (pause/stop operation)`);
          }
        },
        onBatchProgress: (batchIndex, batchItems, batchStatus, batchRetries, batchTimeouts) => {
          // Update batch progress for UI
          batchProgress.currentBatch = batchItems;
          batchProgress.batchStatus = batchStatus;
          batchProgress.batchRetries = batchRetries;
          batchProgress.batchTimeouts = batchTimeouts;
          batchProgress.nextBatch = itemIds.length > (batchIndex + 1) * batchSize
            ? itemIds.slice((batchIndex + 1) * batchSize, (batchIndex + 2) * batchSize)
            : [];

          // Broadcast batch progress to UI
          this.broadcastBatchProgress(session, batchProgress);
        },
        onDelayStart: (delayMs) => {
          const delaySeconds = Math.max(1, Math.floor(delayMs / 1000)); // Ensure minimum 1 second
          batchProgress.delayRemaining = delaySeconds;
          console.log(`⏱️ Delay countdown started: ${delaySeconds} seconds (from ${delayMs}ms delay)`);

          // Broadcast delay start
          this.broadcastBatchProgress(session, batchProgress);

          // Start countdown timer
          const countdownInterval = setInterval(() => {
            batchProgress.delayRemaining = Math.max(0, batchProgress.delayRemaining - 1);
            console.log(`⏱️ Delay countdown: ${batchProgress.delayRemaining} seconds remaining`);
            this.broadcastBatchProgress(session, batchProgress);

            if (batchProgress.delayRemaining <= 0) {
              console.log('⏱️ Delay countdown finished');
              clearInterval(countdownInterval);
              // Remove interval reference
              delete (batchProgress as any).countdownInterval;
            }
          }, 1000);

          // Store interval reference for cleanup
          (batchProgress as any).countdownInterval = countdownInterval;
        },
        onDelayEnd: () => {
          console.log('⏱️ Delay ended, resetting countdown');
          batchProgress.delayRemaining = 0;

          // Clear countdown timer if exists
          const countdownInterval = (batchProgress as any).countdownInterval;
          if (countdownInterval) {
            clearInterval(countdownInterval);
            delete (batchProgress as any).countdownInterval;
          }

          this.broadcastBatchProgress(session, batchProgress);
        }
      });
      console.log(`✅ Orchestrator completed: ${results.length} results returned`);

      // Update final session status
      const finalSession = this.sessions.get(sessionId);
      if (finalSession) {
        // Don't change status if already stopped/paused, only set completed if not aborted
        if (!abortController.signal.aborted && finalSession.status === 'running') {
          finalSession.status = SessionState.COMPLETED;
          finalSession.endTime = new Date();
          finalSession.updatedAt = new Date();
          await this.updateSessionInDB(finalSession);
          this.broadcastSessionUpdate(finalSession);
        }
      }

      console.log(`✅ Session ${sessionId} completed: ${results.filter(r => r.success).length} successful, ${results.filter(r => !r.success).length} failed`);

    } catch (error) {
      console.error(`Session ${sessionId} failed:`, error);
      const finalSession = this.sessions.get(sessionId);
      if (finalSession) {
        finalSession.status = SessionState.FAILED;
        finalSession.endTime = new Date();
        finalSession.updatedAt = new Date();
        await this.updateSessionInDB(finalSession);
        this.broadcastSessionUpdate(finalSession);
      }
    }

    // Cleanup
    this.abortControllers.delete(sessionId);
  }

  private async scrapeItem(session: ScrapingSession, itemId: number, abortSignal: AbortSignal): Promise<void> {
    const jobId = `job_${session.sessionId}_${itemId}`;

    const job: ScrapingJob = {
      id: jobId,
      sessionId: session.sessionId,
      type: session.type,
      itemId,
      priority: 0,
      retryCount: 0,
      status: 'running',
      createdAt: new Date()
    };

    this.activeJobs.set(jobId, job);
    session.progress.currentId = itemId;

    // Register service for health monitoring
    const serviceName = `scraper-${session.type}`;
    healthMonitor.registerService(serviceName);

    // Send initial log update for processing start
    this.broadcastLogUpdate(session, itemId, 'info', 'Processing started', null);

    try {
      const paramName = this.getParamName(session.type);
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

      // Execute with circuit breaker protection and retry mechanism
      const result = await circuitBreaker.execute(async () => {
        return await retryMechanism.execute(async () => {
          const startTime = Date.now();

          const response = await fetch(
            `${baseUrl}/api/scraper/${session.type}?${paramName}=${itemId}&saveToDatabase=true&session=true`,
            {
              signal: abortSignal,
              headers: {
                'Content-Type': 'application/json',
              }
            }
          );

          const responseTime = Date.now() - startTime;

          if (!response.ok) {
            // Record failure for health monitoring
            healthMonitor.recordFailure(serviceName, new Error(`HTTP ${response.status}: ${response.statusText}`));

            // Check if this is a circuit breaker error
            if (circuitBreaker.getStats().state === CircuitState.OPEN) {
              console.warn(`Circuit breaker OPEN for ${serviceName}, attempting recovery...`);
              await recoveryManager.executeRecovery(serviceName);
            }

            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }

          const result = await response.json();

          // Record success for health monitoring
          healthMonitor.recordSuccess(serviceName, responseTime);

          if (!result.success) {
            const error = new Error(result.error || 'Scraping failed');
            healthMonitor.recordFailure(serviceName, error);
            throw error;
          }

          return result;
        }, (error) => {
          // Don't retry on AbortError or circuit breaker errors
          return !error.message.includes('AbortError') &&
                 !error.message.includes('Circuit breaker');
        });
      });

      // Success - Send success log update
      const duration = Date.now() - job.createdAt.getTime();
      job.status = 'completed';
      job.duration = duration;

      // Only update progress if session is not being paused/stopped
      if (!session.isPausedOrStopping) {
        session.progress.successful++;
      }

      // Use actual device name from API response if available
      const deviceName = result.data?.name || result.data?.deviceName || result.data?.[session.type + 'Name'] || `Item ${itemId}`;
      this.broadcastLogUpdate(session, itemId, 'success', `Successfully scraped ${deviceName}`, duration, deviceName);
      console.log(`✅ Successfully scraped ${session.type} ID ${itemId} (${deviceName}) in ${duration}ms - Response data:`, result.data);

    } catch (error: any) {
      const duration = Date.now() - job.createdAt.getTime();

      if (error.name === 'AbortError') {
        job.status = 'failed';
        job.error = 'Aborted';
        this.broadcastLogUpdate(session, itemId, 'warning', 'Scraping aborted', duration);
        console.log(`⏹️ Scraping aborted for ${session.type} ID ${itemId}`);
      } else if (error.name === 'CircuitBreakerError') {
        job.status = 'failed';
        job.error = 'Circuit breaker protection activated';
        session.progress.failed++;
        this.broadcastLogUpdate(session, itemId, 'error', 'Circuit breaker protection activated', duration);
        console.warn(`🔴 Circuit breaker protection: ${error.message}`);
      } else {
        job.status = 'failed';
        job.error = error.message;
        session.progress.failed++;
        this.broadcastLogUpdate(session, itemId, 'error', error.message, duration);
        console.error(`❌ Failed to scrape ${session.type} ID ${itemId}:`, error.message);
      }
    }

    job.completedAt = new Date();
    this.activeJobs.delete(jobId);

    // Update session progress
    session.progress.processed++;
    session.updatedAt = new Date();
    await this.updateSessionInDB(session);
    this.broadcastSessionUpdate(session);
  }

  /**
   * Scrape single item and return result data for orchestrator
   * Enhanced with proper fallback tracking and error handling
   */
  private async scrapeItemAndReturnResult(session: ScrapingSession, itemId: number, abortSignal: AbortSignal): Promise<any> {
    const jobId = `job_${session.sessionId}_${itemId}`;

    const job: ScrapingJob = {
      id: jobId,
      sessionId: session.sessionId,
      type: session.type,
      itemId,
      priority: 0,
      retryCount: 0,
      status: 'running',
      createdAt: new Date()
    };

    this.activeJobs.set(jobId, job);
    session.progress.currentId = itemId;

    // Register service for health monitoring
    const serviceName = `scraper-${session.type}`;
    healthMonitor.registerService(serviceName);

    // Send initial log update for processing start
    this.broadcastLogUpdate(session, itemId, 'info', 'Processing started', null);

    let retryCount = 0;
    let lastError: any = null;
    const maxRetries = 3; // Local retry limit for individual items

    try {
      const paramName = this.getParamName(session.type);
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

      // Execute with circuit breaker protection and individual item retry mechanism
      const result = await circuitBreaker.execute(async () => {
        // Individual item retry loop with fallback tracking
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
          try {
            retryCount = attempt - 1; // Track retry count for this item

            const startTime = Date.now();

            const response = await fetch(
              `${baseUrl}/api/scraper/${session.type}?${paramName}=${itemId}&saveToDatabase=true`,
              {
                signal: abortSignal,
                headers: {
                  'Content-Type': 'application/json',
                }
              }
            );

            const responseTime = Date.now() - startTime;

            if (!response.ok) {
              // Record failure for health monitoring
              const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
              healthMonitor.recordFailure(serviceName, error);

              // Check if this is a circuit breaker error
              if (circuitBreaker.getStats().state === CircuitState.OPEN) {
                console.warn(`Circuit breaker OPEN for ${serviceName}, attempting recovery...`);
                await recoveryManager.executeRecovery(serviceName);
              }

              // Check if error is retryable
              const isRetryable = this.isRetryableError(response.status, error);
              if (!isRetryable || attempt === maxRetries) {
                throw error;
              }

              // Log retry attempt and wait before retry
              console.warn(`⚠️ Item ${itemId} failed (attempt ${attempt}/${maxRetries}), retrying...`, error.message);
              this.broadcastLogUpdate(session, itemId, 'warning', `Retry ${attempt}/${maxRetries}: ${error.message}`, null);

              // Exponential backoff: 1s, 2s, 4s
              const backoffDelay = Math.pow(2, attempt - 1) * 1000;
              await new Promise(resolve => setTimeout(resolve, backoffDelay));
              continue;
            }

            const result = await response.json();

            // Record success for health monitoring
            healthMonitor.recordSuccess(serviceName, responseTime);

            if (!result.success) {
              const error = new Error(result.error || 'Scraping failed');
              healthMonitor.recordFailure(serviceName, error);

              // Check if API error is retryable
              const isRetryable = this.isRetryableApiError(result.error);
              if (!isRetryable || attempt === maxRetries) {
                throw error;
              }

              console.warn(`⚠️ Item ${itemId} API error (attempt ${attempt}/${maxRetries}), retrying...`, result.error);
              this.broadcastLogUpdate(session, itemId, 'warning', `API retry ${attempt}/${maxRetries}: ${result.error}`, null);

              const backoffDelay = Math.pow(2, attempt - 1) * 1000;
              await new Promise(resolve => setTimeout(resolve, backoffDelay));
              continue;
            }

            // Success - return result
            return result;

          } catch (error: any) {
            lastError = error;

            // Don't retry on AbortError or circuit breaker errors
            if (error.name === 'AbortError' || error.name === 'CircuitBreakerError') {
              throw error;
            }

            // If this was the last attempt, throw the error
            if (attempt === maxRetries) {
              throw error;
            }

            // Continue to next retry attempt
          }
        }

        // This should not be reached, but just in case
        throw lastError || new Error('Max retries exceeded');
      });

      // Success - Send success log update
      const duration = Date.now() - job.createdAt.getTime();
      job.status = 'completed';
      job.duration = duration;
      job.retryCount = retryCount; // Store retry count for tracking

      // Only update progress if not paused/stopped
      if (!session.isPausedOrStopping) {
        session.progress.successful++;
      }

      // Use actual device name from API response if available
      const deviceName = result.data?.name || result.data?.deviceName || result.data?.[session.type + 'Name'] || `Item ${itemId}`;
      const successMessage = retryCount > 0
        ? `Successfully scraped ${deviceName} (after ${retryCount} retries)`
        : `Successfully scraped ${deviceName}`;

      this.broadcastLogUpdate(session, itemId, 'success', successMessage, duration, deviceName);
      console.log(`✅ Successfully scraped ${session.type} ID ${itemId} (${deviceName}) in ${duration}ms${retryCount > 0 ? ` (retries: ${retryCount})` : ''} - Response data:`, result.data);

      // Return result data for orchestrator
      return result.data;

    } catch (error: any) {
      const duration = Date.now() - job.createdAt.getTime();
      job.retryCount = retryCount; // Store retry count even on failure

      if (error.name === 'AbortError') {
        // Don't count abort as a failure - it's a normal pause/stop operation
        job.status = 'failed';
        job.error = 'Aborted';
        this.broadcastLogUpdate(session, itemId, 'info', 'Operation cancelled (pause/stop)', duration);
        console.log(`⏹️ Scraping cancelled for ${session.type} ID ${itemId} (pause/stop operation)`);
      } else if (error.name === 'CircuitBreakerError') {
        job.status = 'failed';
        job.error = 'Circuit breaker protection activated';
        if (!session.isPausedOrStopping) {
          session.progress.failed++;
        }
        this.broadcastLogUpdate(session, itemId, 'error', 'Circuit breaker protection activated', duration);
        console.warn(`🔴 Circuit breaker protection: ${error.message}`);
      } else {
        job.status = 'failed';
        job.error = error.message;
        if (!session.isPausedOrStopping) {
          session.progress.failed++;
        }

        const errorMessage = retryCount > 0
          ? `Failed after ${retryCount + 1} attempts: ${error.message}`
          : error.message;

        this.broadcastLogUpdate(session, itemId, 'error', errorMessage, duration);
        console.error(`❌ Failed to scrape ${session.type} ID ${itemId} after ${retryCount + 1} attempts:`, error.message);
      }

      // Re-throw error for orchestrator to handle (except AbortError)
      if (error.name !== 'AbortError') {
        throw error;
      }
    } finally {
      job.completedAt = new Date();
      this.activeJobs.delete(jobId);

      // Update session progress - only increment processed count
      // Success/fail counts are handled above to avoid double counting
      if (!session.isPausedOrStopping) {
        session.progress.processed++;
        session.updatedAt = new Date();
        await this.updateSessionInDB(session);
        this.broadcastSessionUpdate(session);
      }
    }
  }

  /**
   * Check if HTTP error is retryable
   */
  private isRetryableError(statusCode: number, error: any): boolean {
    // Retry on network errors, timeouts, and 5xx server errors
    if (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND') {
      return true;
    }

    // Retry on HTTP 5xx errors and specific 4xx errors
    if (statusCode >= 500 || statusCode === 429 || statusCode === 408 || statusCode === 503) {
      return true;
    }

    return false;
  }

  /**
   * Check if API response error is retryable
   */
  private isRetryableApiError(errorMessage: string): boolean {
    if (!errorMessage) return false;

    const retryablePatterns = [
      'timeout',
      'network',
      'connection',
      'temporary',
      'rate limit',
      'server error',
      'internal error'
    ];

    const lowerMessage = errorMessage.toLowerCase();
    return retryablePatterns.some(pattern => lowerMessage.includes(pattern));
  }

  /**
   * Load advanced settings from API (not local storage)
   */
  private async loadAdvancedSettingsFromAPI(abortSignal?: AbortSignal): Promise<AdvancedScrapingSettings> {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/admin/scraping-settings`, {
        cache: 'no-store', // Always fetch fresh settings
        signal: abortSignal // Add AbortController support
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      if (!result.success || !result.data) {
        throw new Error('Invalid API response format');
      }

      // API returns array of settings, find the most recent 'advanced_scraping_settings'
      const allSettings = Array.isArray(result.data) ? result.data : [result.data];
      const advancedSettingsRecord = allSettings
.filter((setting: any) => setting.setting_key === 'advanced_scraping_settings')
        .sort((a: any, b: any) => new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime())[0];

      if (!advancedSettingsRecord) {
        console.warn('No advanced_scraping_settings found in database, using defaults');
        throw new Error('No advanced settings found');
      }

      console.log('Found advanced settings record:', advancedSettingsRecord);

      // Parse setting_value (could be string or object)
      let settings;
      if (typeof advancedSettingsRecord.setting_value === 'string') {
        try {
          settings = JSON.parse(advancedSettingsRecord.setting_value);
        } catch (parseError) {
          console.error('Failed to parse setting_value JSON:', parseError);
          throw new Error('Invalid settings format');
        }
      } else {
        settings = advancedSettingsRecord.setting_value;
      }

      console.log('Parsed advanced settings:', settings);

      // Validate and return settings with defaults
      return {
        concurrentRequests: Math.max(1, Math.min(50, settings.concurrentRequests || 2)),
        maxRetries: Math.max(0, Math.min(10, settings.maxRetries || 3)),
        timeout: Math.max(1000, Math.min(300000, settings.timeout || 30000)), // 1s to 5min
        delay: Math.max(0, Math.min(3600, settings.delay || 6)), // 0 to 1 hour
        enableCircuitBreaker: settings.enableCircuitBreaker !== false, // Default true
      };
    } catch (error) {
      console.error('Failed to load advanced settings from API, using defaults:', error);

      // Return safe defaults
      return {
        concurrentRequests: 2,
        maxRetries: 3,
        timeout: 30000,
        delay: 6,
        enableCircuitBreaker: true,
      };
    }
  }

  /**
   * OPTIMIZED: Broadcast log updates with batching and throttling for performance
   */
  private broadcastLogUpdate(session: ScrapingSession, itemId: number, level: 'info' | 'success' | 'warning' | 'error', message: string, duration: number | null, deviceName?: string): void {
    const logData = {
      id: `log-${session.sessionId}-${itemId}-${Date.now()}`,
      time: Date.now(),
      level,
      source: 'scraper',
      type: session.type,
      message,
      item_id: itemId,
      item_name: deviceName || `Item ${itemId}`, // Use actual device name if provided
      duration,
      isSkeleton: false
    };

    console.log(`📡 Broadcasting log update: ${level} - ${message} - ${deviceName || `Item ${itemId}`}`);

    // OPTIMIZED: Add to batch buffer instead of immediate broadcast
    this.logBatchBuffer.push({
      event: 'scraping-log-update',
      data: logData,
      timestamp: Date.now()
    });

    // OPTIMIZED: Use requestAnimationFrame for throttling
    if (this.rafId === null) {
      this.rafId = requestAnimationFrame(() => {
        this.processLogBatch();
        this.rafId = null;
      });
    }
  }

  /**
   * OPTIMIZED: Process batched log updates with increased debounce
   */
  private processLogBatch(): void {
    if (this.logBatchBuffer.length === 0) return;

    // Clear existing timer
    if (this.logBatchTimer) {
      clearTimeout(this.logBatchTimer);
    }

    // OPTIMIZED: Increased debounce from 150ms to 500ms
    this.logBatchTimer = setTimeout(() => {
      const batchSize = Math.min(this.logBatchBuffer.length, 10); // Max 10 logs per batch
      const batchToSend = this.logBatchBuffer.splice(0, batchSize);

      // Send batched logs
      batchToSend.forEach(({ event, data }) => {
        const eventToSend = new CustomEvent(event, { detail: data });
        this.eventEmitter.dispatchEvent(eventToSend);
      });

      // If more logs remain, schedule next batch
      if (this.logBatchBuffer.length > 0) {
        this.rafId = requestAnimationFrame(() => {
          this.processLogBatch();
          this.rafId = null;
        });
      }

      this.logBatchTimer = null;
    }, 500); // Increased debounce time
  }

  async pauseSession(sessionId: string): Promise<boolean> {
    return this.withLock(`pause-${sessionId}`, async () => {
      const session = this.sessions.get(sessionId);
      if (!session || !session.stateMachine.canTransition(SessionState.PAUSED)) return false;

      console.log('⏸️ Initiating pause - interrupting orchestrator and waiting for ALL operations to complete...');

      // FIRST: Interrupt the orchestrator to signal pause operation
      // This sets isInterrupted flag and aborts any ongoing operations
      if (this.orchestrator) {
        this.orchestrator.interrupt();
        console.log('🛑 Orchestrator interrupted, abort signal sent to all ongoing operations');
      }

      // SECOND: Wait for ALL operations to complete (including HTTP requests)
      // This is crucial to prevent UI updates while API calls are still running
      let allOperationsCompleted = false;
      if (this.orchestrator) {
        try {
          // Wait for all HTTP requests and tasks to complete
          await Promise.race([
            this.orchestrator.waitForAllOperationsComplete(),
            new Promise((resolve) => setTimeout(resolve, 35000)) // Increased timeout to 35s
          ]);
          allOperationsCompleted = true;
          console.log('✅ All operations completed gracefully');
        } catch (error) {
          console.warn('⚠️ Timeout waiting for operations to complete, proceeding with force pause');
        }
      }

      // THIRD: Force abort any remaining HTTP requests using AbortController
      const abortController = this.abortControllers.get(sessionId);
      if (abortController && !abortController.signal.aborted) {
        console.log('🛑 Force aborting any remaining HTTP requests');
        abortController.abort();
      }

      // FOURTH: NOW set pause flag to prevent new progress updates AFTER all operations complete
      session.isPausedOrStopping = true;

      // FIFTH: Additional safety check - wait a bit more to ensure all async operations settle
      await new Promise(resolve => setTimeout(resolve, 200));

      // SIXTH: Transition to paused state
      const success = session.stateMachine.transition(SessionState.PAUSED);
      if (!success) {
        console.error('❌ Failed to transition to paused state');
        session.isPausedOrStopping = false; // Reset flag on failure
        return false;
      }

      session.status = SessionState.PAUSED;
      session.updatedAt = new Date();

      // SEVENTH: Clean up abort controller
      if (abortController) {
        this.abortControllers.delete(sessionId);
      }

      // EIGHTH: Update database
      await this.updateSessionInDB(session);

      // NINTH: Update UI in correct order - ONLY after confirming all operations are complete
      // 1. Clear batch progress first
      const finalBatchProgress = {
        currentBatch: [],
        batchStatus: {},
        batchRetries: {},
        batchTimeouts: {},
        delayRemaining: 0,
        nextBatch: []
      };
      this.broadcastBatchProgress(session, finalBatchProgress);

      // 2. Broadcast session update after batch is cleared
      await new Promise(resolve => setTimeout(resolve, 150)); // Slightly longer delay for safety
      this.broadcastSessionUpdate(session);

      console.log(`✅ Session fully paused (all operations complete: ${allOperationsCompleted}), UI updated to Resume button`);

      return true;
    });
  }

  async resumeSession(sessionId: string): Promise<boolean> {
    return this.withLock(`resume-${sessionId}`, async () => {
      const session = this.sessions.get(sessionId);
      if (!session || !session.stateMachine.canTransition(SessionState.RUNNING)) return false;

      const success = session.stateMachine.transition(SessionState.RUNNING);
      if (!success) return false;

      // Reset pause/stop flag when resuming
      session.isPausedOrStopping = false;

      session.status = SessionState.RUNNING;
      session.updatedAt = new Date();
      await this.updateSessionInDB(session);

      // Resume processing
      this.processSession(sessionId);

      return true;
    });
  }

  async stopSession(sessionId: string): Promise<boolean> {
    return this.withLock(`stop-${sessionId}`, async () => {
      const session = this.sessions.get(sessionId);
      if (!session || !session.stateMachine.canTransition(SessionState.STOPPED)) return false;

      console.log('🛑 Initiating stop - interrupting orchestrator and waiting for ALL operations to complete...');

      // FIRST: Interrupt the orchestrator to stop batch processing
      if (this.orchestrator) {
        this.orchestrator.interrupt();
      }

      // SECOND: Wait for ALL operations to complete (same as pause)
      let allOperationsCompleted = false;
      if (this.orchestrator) {
        try {
          // Wait for all HTTP requests and tasks to complete (same timeout as pause)
          await Promise.race([
            this.orchestrator.waitForAllOperationsComplete(),
            new Promise((resolve) => setTimeout(resolve, 35000)) // Same timeout as pause (35s)
          ]);
          allOperationsCompleted = true;
          console.log('✅ All operations completed gracefully');
        } catch (error) {
          console.warn('⚠️ Timeout waiting for operations to complete, proceeding with force stop');
        }
      }

      // THIRD: Force abort any remaining HTTP requests using AbortController
      const abortController = this.abortControllers.get(sessionId);
      if (abortController && !abortController.signal.aborted) {
        console.log('🛑 Force aborting any remaining HTTP requests');
        abortController.abort();
      }

      // FOURTH: Set stop flag to prevent new progress updates AFTER all operations complete
      session.isPausedOrStopping = true;

      // FIFTH: Additional safety check - wait a bit more to ensure all async operations settle
      await new Promise(resolve => setTimeout(resolve, 200));

      // SIXTH: Now transition to stopped state and cleanup
      const success = session.stateMachine.transition(SessionState.STOPPED);
      if (!success) return false;

      session.status = SessionState.STOPPED;
      session.updatedAt = new Date();
      session.endTime = new Date();

      // SEVENTH: Clean up abort controller
      if (abortController) {
        this.abortControllers.delete(sessionId);
      }

      await this.updateSessionInDB(session);

      // EIGHTH: Update UI in correct order - ONLY after confirming all operations are complete
      // 1. Clear batch progress first
      const finalBatchProgress = {
        currentBatch: [],
        batchStatus: {},
        batchRetries: {},
        batchTimeouts: {},
        delayRemaining: 0,
        nextBatch: []
      };
      this.broadcastBatchProgress(session, finalBatchProgress);

      // 2. Broadcast session update after batch is cleared
      await new Promise(resolve => setTimeout(resolve, 150)); // Small delay for safety
      this.broadcastSessionUpdate(session);

      console.log(`✅ Session fully stopped (all operations complete: ${allOperationsCompleted}), UI updated - progress: ${session.progress.processed}/${session.progress.total} items`);
      return true;
    });
  }

  getSession(sessionId: string): ScrapingSession | null {
    return this.sessions.get(sessionId) || null;
  }

  getAllSessions(): ScrapingSession[] {
    return Array.from(this.sessions.values());
  }

  getLimiterStats() {
    const counts = this.limiter.counts();
    return {
      running: counts.RUNNING || 0,
      queued: counts.QUEUED || 0,
      done: counts.DONE || 0,
      isEmpty: this.limiter.empty(),
      isRunning: (counts.RUNNING || 0) > 0
    };
  }

  private getParamName(type: string): string {
    return {
      devices: 'deviceId',
      opsys: 'opsysId',
      vendor: 'vendorId',
      processor: 'processorId',
      repository: 'repositoryId'
    }[type] || 'id';
  }

  // Database operations via API routes (client-side compatible)
  private async saveSessionToDB(session: ScrapingSession, abortSignal?: AbortSignal): Promise<void> {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/admin/scraping-sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: session.sessionId,
          type: session.type,
          status: session.status,
          startId: session.startId,
          endId: session.endId,
          currentId: session.progress.currentId,
          processedCount: session.progress.processed,
          successfulCount: session.progress.successful,
          failedCount: session.progress.failed,
          config: session.config,
          startTime: session.startTime?.toISOString(),
          endTime: session.endTime?.toISOString(),
          createdAt: session.createdAt.toISOString(),
          updatedAt: session.updatedAt.toISOString()
        }),
        signal: abortSignal // Add AbortController support
      });

      if (response.ok) {
        console.log('✅ Session saved to database via API:', session.sessionId);
      } else {
        console.warn('⚠️ Failed to save session via API:', response.status);
      }
    } catch (error) {
      console.warn('⚠️ Session save API call failed (non-critical):', error);
      // Don't throw - allow scraping to continue even if DB save fails
    }
  }

  private async updateSessionInDB(session: ScrapingSession, abortSignal?: AbortSignal): Promise<void> {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/admin/scraping-sessions/${session.sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: session.status,
          currentId: session.progress.currentId,
          processedCount: session.progress.processed,
          successfulCount: session.progress.successful,
          failedCount: session.progress.failed,
          endTime: session.endTime?.toISOString(),
          updatedAt: session.updatedAt.toISOString()
        }),
        signal: abortSignal // Add AbortController support
      });

      if (response.ok) {
        console.log('✅ Session updated in database via API:', session.sessionId);
      } else {
        console.warn('⚠️ Failed to update session via API:', response.status);
      }
    } catch (error) {
      console.warn('⚠️ Session update API call failed (non-critical):', error);
      // Don't throw - allow scraping to continue even if DB update fails
    }
  }

  // Load session from database (for recovery) - not needed in browser context
  private async loadSessionFromDB(sessionId: string): Promise<ScrapingSession | null> {
    // Session recovery is handled by server-side API routes
    return null;
  }

  // Delete session from database
  private async deleteSessionFromDB(sessionId: string, abortSignal?: AbortSignal): Promise<void> {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/admin/scraping-sessions/${sessionId}`, {
        method: 'DELETE',
        signal: abortSignal // Add AbortController support
      });

      if (response.ok) {
        console.log('✅ Session deleted from database via API:', sessionId);
      } else {
        console.warn('⚠️ Failed to delete session via API:', response.status);
      }
    } catch (error) {
      console.warn('⚠️ Session delete API call failed (non-critical):', error);
      // Don't throw - allow cleanup to continue even if DB delete fails
    }
  }

  // ============================================================================
  // PERFORMANCE OPTIMIZATION METHODS
  // ============================================================================

  /**
   * Get cached response if available and not expired
   */
  private getCachedResponse(key: string): any | null {
    const cached = this.responseCache.get(key);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > cached.ttl) {
      this.responseCache.delete(key);
      return null;
    }

    return cached.data;
  }

  /**
   * Cache response with TTL
   */
  private setCachedResponse(key: string, data: any, ttl: number = 300000): void { // 5 minutes default
    this.responseCache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });

    // Limit cache size to prevent memory issues
    if (this.responseCache.size > 1000) {
      const oldestKey = this.responseCache.keys().next().value;
      if (oldestKey) {
        this.responseCache.delete(oldestKey);
      }
    }
  }

  /**
   * Get centralized event emitter for external listeners
   */
  getEventEmitter(): EventTarget {
    return this.eventEmitter;
  }

  /**
   * Debounced event broadcasting to reduce UI updates
   */
  private broadcastEvent(eventType: string, data: any, debounceMs: number = 100): void {
    const key = `${eventType}-${JSON.stringify(data)}`;

    // Clear existing timer for this specific event+data combination
    const existingTimer = this.eventDebounceTimers.get(key);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    // Set new debounced timer
    const timer = setTimeout(() => {
      const event = new CustomEvent(eventType, { detail: data });
      this.eventEmitter.dispatchEvent(event);
      this.eventDebounceTimers.delete(key);
    }, debounceMs);

    this.eventDebounceTimers.set(key, timer);
  }

  /**
   * Setup automatic cache cleanup
   */
  private setupCacheCleanup(): void {
    setInterval(() => {
      const now = Date.now();
      const keysToDelete: string[] = [];

      // Clean expired cache entries
      for (const [key, cached] of this.responseCache) {
        if (now - cached.timestamp > cached.ttl) {
          keysToDelete.push(key);
        }
      }

      keysToDelete.forEach(key => this.responseCache.delete(key));

      // Clean old event buffers (keep last 100 events)
      if (this.eventBuffer.length > 100) {
        this.eventBuffer = this.eventBuffer.slice(-100);
      }

      // Periodic memory cleanup for maps
      if (this.sessions.size > 50) {
        // Keep only recent sessions, remove old completed ones
        const sessionEntries = Array.from(this.sessions.entries());
        const recentSessions = sessionEntries
          .filter(([_, session]) => {
            const age = Date.now() - session.createdAt.getTime();
            return age < 24 * 60 * 60 * 1000 || // Keep sessions < 24 hours
                   ['running', 'paused'].includes(session.status); // Keep active sessions
          })
          .slice(-50); // Keep max 50 sessions

        this.sessions.clear();
        recentSessions.forEach(([id, session]) => this.sessions.set(id, session));
      }

    }, 60000); // Clean every minute
  }

  /**
   * Get performance metrics for monitoring
   */
  getPerformanceMetrics() {
    return {
      cacheSize: this.responseCache.size,
      activeSessions: this.sessions.size,
      activeJobs: this.activeJobs.size,
      activeControllers: this.abortControllers.size,
      eventBufferSize: this.eventBuffer.length,
      memoryUsage: {
        // Estimate memory usage
        estimatedMB: Math.round(
          (this.responseCache.size * 1024 + // ~1KB per cache entry
           this.sessions.size * 2048 + // ~2KB per session
           this.activeJobs.size * 512 + // ~0.5KB per job
           this.eventBuffer.length * 256) / 1024 / 1024 // Convert to MB
        )
      }
    };
  }

  /**
   * Update scraping configuration dynamically
   */
  updateConfig(newConfig: Partial<ScrapingManagerConfig>): void {
    if (newConfig.limiter) {
      // Update rate limiter configuration
      Object.assign(this.config.limiter, newConfig.limiter);
      console.log('🔧 Updated rate limiter config:', this.config.limiter);
    }

    if (newConfig.adaptiveRateLimit !== undefined) {
      this.config.adaptiveRateLimit = newConfig.adaptiveRateLimit;
    }

    if (newConfig.circuitBreakerThreshold !== undefined) {
      this.config.circuitBreakerThreshold = newConfig.circuitBreakerThreshold;
    }

    if (newConfig.maxRetries !== undefined) {
      this.config.maxRetries = newConfig.maxRetries;
    }

    if (newConfig.requestTimeout !== undefined) {
      this.config.requestTimeout = newConfig.requestTimeout;
    }

    console.log('⚙️ ScrapingManager configuration updated:', this.config);
  }

  /**
   * Get current configuration
   */
  getConfig(): ScrapingManagerConfig {
    return { ...this.config };
  }

  /**
   * Force cleanup of resources
   */
  forceCleanup(): void {
    // Clear caches
    this.responseCache.clear();
    this.eventBuffer.length = 0;

    // Clear debounce timers
    for (const timer of this.eventDebounceTimers.values()) {
      clearTimeout(timer);
    }
    this.eventDebounceTimers.clear();

    // OPTIMIZED: Clear log batching resources
    this.logBatchBuffer.length = 0;
    if (this.logBatchTimer) {
      clearTimeout(this.logBatchTimer);
      this.logBatchTimer = null;
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    console.log('🧹 Forced cleanup completed');
  }

  // ============================================================================
  // ENHANCED EVENT BROADCASTING WITH OPTIMIZATION
  // ============================================================================

  private broadcastSessionUpdate(session: ScrapingSession) {
    console.log('Broadcasting session update:', session.sessionId, session.status);

    // Add to event buffer for debugging/analysis
    this.eventBuffer.push({
      event: 'scraping-session-update',
      data: { session },
      timestamp: Date.now()
    });

    // Use debounced broadcasting for performance
    this.broadcastEvent('scraping-session-update', { session }, 50);
  }

  private broadcastProgressUpdate(session: ScrapingSession) {
    console.log('Broadcasting progress update:', {
      sessionId: session.sessionId,
      currentId: session.progress.currentId,
      processed: session.progress.processed,
      successful: session.progress.successful,
      failed: session.progress.failed,
      total: session.progress.total,
      status: session.status
    });

    // Add to event buffer
    this.eventBuffer.push({
      event: 'scraping-progress-update',
      data: {
        session: {
          processed: session.progress.processed,
          successful: session.progress.successful,
          failed: session.progress.failed,
          currentId: session.progress.currentId,
          total: session.progress.total
        }
      },
      timestamp: Date.now()
    });

    // Use debounced broadcasting for high-frequency progress updates
    this.broadcastEvent('scraping-progress-update', {
      session: {
        processed: session.progress.processed,
        successful: session.progress.successful,
        failed: session.progress.failed,
        currentId: session.progress.currentId,
        total: session.progress.total
      }
    }, 200); // Debounce progress updates to 200ms
  }

  private broadcastBatchProgress(session: ScrapingSession, batchProgress: any) {
    console.log('Broadcasting batch progress for session', session.sessionId, ':', batchProgress);

    // Allow broadcasting batch progress when session is paused IF the batch is empty
    // This is needed to clear the currentBatch when pausing completes
    const isEmptyBatch = !batchProgress.currentBatch || batchProgress.currentBatch.length === 0;

    if (session.status === SessionState.PAUSED && !isEmptyBatch) {
      console.log('⏸️ Skipping batch progress broadcast for paused session (non-empty batch)');
      return;
    }

    // Include session ID to prevent cross-session interference
    const eventData = {
      sessionId: session.sessionId,
      batchProgress
    };

    // Add to event buffer
    this.eventBuffer.push({
      event: 'scraping-batch-progress',
      data: eventData,
      timestamp: Date.now()
    });

    // Broadcast immediately for batch progress (more frequent updates)
    this.broadcastEvent('scraping-batch-progress', eventData, 100);
  }

  private broadcastLimiterStats() {
    const stats = this.getLimiterStats();
    // Commented out console.log to reduce noise
    // console.log('Limiter stats:', stats);

    // Add to event buffer
    this.eventBuffer.push({
      event: 'scraping-limiter-stats',
      data: { stats },
      timestamp: Date.now()
    });

    // Use debounced broadcasting - commented out since periodic broadcast is disabled
    // this.broadcastEvent('scraping-limiter-stats', { stats }, 1000);
  }

  // Cleanup
  async shutdown() {
    this.isShuttingDown = true;

    // Force cleanup before shutdown
    this.forceCleanup();

    await this.limiter.stop();
  }
}

// Global instance
let scrapingManager: ScrapingManager | null = null;

export function getScrapingManager(): ScrapingManager {
  if (!scrapingManager) {
    scrapingManager = new ScrapingManager({
      limiter: {
        maxConcurrent: 2,
        minTime: 3000,
        reservoir: 50,
        reservoirRefreshAmount: 5,
        reservoirRefreshInterval: 2000,
        highWater: 100
      },
      adaptiveRateLimit: true,
      circuitBreakerThreshold: 5,
      maxRetries: 3,
      requestTimeout: 30000
    });
  }

  return scrapingManager;
}