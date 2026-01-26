'use client';

import React, { useCallback, useRef, useEffect, ReactNode } from 'react';
import { create } from 'zustand';

// Types
export interface ScrapingJob {
  id: number;
  correlationId: string;
  status: 'pending' | 'scraping' | 'success' | 'error' | 'cancelled';
  type: 'devices' | 'processor' | 'vendor' | 'opsys' | 'repository';
  itemName?: string;
  error?: string;
  duration?: number;
  startedAt?: number;
  completedAt?: number;
  data?: any;
}

export interface ScrapingSession {
  sessionId: string;
  isActive: boolean;
  isPaused: boolean;
  totalItems: number;
  processedItems: number;
  successfulItems: number;
  failedItems: number;
  currentItemId: number | null;
  startTime: number;
  endTime?: number;
  type: 'devices' | 'processor' | 'vendor' | 'opsys' | 'repository';
  concurrentRequests: number;
  activeWorkers: number;
  currentBatch: number[];
  completedBatches: number;
  totalBatches: number;
  settings?: any; // Settings used for this session
  batchProgress: {
    currentBatch: number[];
    batchStatus: Record<number, 'pending' | 'running' | 'success' | 'failed' | 'retrying' | 'timeout'>;
    batchRetries: Record<number, number>;
    batchTimeouts: Record<number, number>;
    delayRemaining?: number;
    nextBatch?: number[];
  };
}

export interface ScrapingState {
  session: ScrapingSession | null;
  jobs: Map<number, ScrapingJob>;
  logs: ScrapingLog[];
  isCalculatingRange: boolean;
  autoRange: { start: number; end: number; total: number } | null;
  manualRange: { enabled: boolean; start: string; end: string };
}

export interface ScrapingLog {
  id: string;
  time: number;
  level: 'info' | 'warning' | 'error' | 'success';
  source: string;
  type: string;
  message: string;
  item_id: number;
  item_name: string;
  duration?: number;
  correlationId: string;
  isSkeleton: boolean;
  rowClass?: string;
}

export interface ScrapingContextType {
  state: ScrapingState;
  actions: {
    startSession: (sessionId: string, totalItems: number, type: string, concurrentRequests: number) => void;
    updateSession: (updates: Partial<ScrapingSession>) => void;
    endSession: () => void;
    pauseSession: () => void;
    resumeSession: () => void;
    addJob: (job: ScrapingJob) => void;
    updateJob: (id: number, updates: Partial<ScrapingJob>) => void;
    removeJob: (id: number) => void;
    addLog: (log: ScrapingLog) => void;
    updateLog: (correlationId: string, updates: Partial<ScrapingLog>) => void;
    removeStaleSkeletons: (maxAge?: number) => void;
    setCalculatingRange: (calculating: boolean) => void;
    setAutoRange: (range: { start: number; end: number; total: number } | null) => void;
    setManualRange: (range: { enabled: boolean; start: string; end: string }) => void;
    clearRange: () => void;
    generateCorrelationId: () => string;
  };
}

// Initial state
const initialState: ScrapingState = {
  session: null,
  jobs: new Map(),
  logs: [],
  isCalculatingRange: false,
  autoRange: null,
  manualRange: { enabled: false, start: '', end: '' }
};

// Zustand store with SSR support
export const useScrapingStore = create<ScrapingState & {
  startSession: (sessionId: string, totalItems: number, type: string, concurrentRequests: number) => void;
  updateSession: (updates: Partial<ScrapingSession>) => void;
  endSession: () => void;
  pauseSession: () => void;
  resumeSession: () => void;
  addJob: (job: ScrapingJob) => void;
  updateJob: (id: number, updates: Partial<ScrapingJob>) => void;
  removeJob: (id: number) => void;
  addLog: (log: ScrapingLog) => void;
  updateLog: (correlationId: string, updates: Partial<ScrapingLog>) => void;
  removeStaleSkeletons: (maxAge?: number) => void;
  setCalculatingRange: (calculating: boolean) => void;
  setAutoRange: (range: { start: number; end: number; total: number } | null) => void;
  setManualRange: (range: { enabled: boolean; start: string; end: string }) => void;
  clearRange: () => void;
  generateCorrelationId: () => string;
}>((set, get) => {
  let correlationCounter = 0;

  return {
    ...initialState,

    generateCorrelationId: () => {
      correlationCounter += 1;
      return `${Date.now()}-${correlationCounter}-${Math.random().toString(36).substr(2, 9)}`;
    },

    startSession: (sessionId: string, totalItems: number, type: string, concurrentRequests: number) => {
      const session: ScrapingSession = {
        sessionId,
        isActive: true,
        isPaused: false,
        totalItems,
        processedItems: 0,
        successfulItems: 0,
        failedItems: 0,
        currentItemId: null,
        startTime: Date.now(),
        type: type as any,
        concurrentRequests,
        activeWorkers: 0,
        currentBatch: [],
        completedBatches: 0,
        totalBatches: Math.ceil(totalItems / concurrentRequests),
        batchProgress: {
          currentBatch: [],
          batchStatus: {},
          batchRetries: {},
          batchTimeouts: {},
          delayRemaining: 0
        }
      };
      set({
        session,
        jobs: new Map(),
        logs: []
      });
    },

    updateSession: (updates: Partial<ScrapingSession>) => {
      set((state) => {
        if (!state.session) return state;
        return {
          session: { ...state.session, ...updates }
        };
      });
    },

    endSession: () => {
      set((state) => {
        if (!state.session) return state;
        return {
          session: { ...state.session, isActive: false, endTime: Date.now() }
        };
      });
    },

    pauseSession: () => {
      set((state) => {
        if (!state.session) return state;
        return {
          session: { ...state.session, isPaused: true }
        };
      });
    },

    resumeSession: () => {
      set((state) => {
        if (!state.session) return state;
        return {
          session: { ...state.session, isPaused: false }
        };
      });
    },

    addJob: (job: ScrapingJob) => {
      set((state) => {
        const newJobs = new Map(state.jobs);
        newJobs.set(job.id, job);
        return { jobs: newJobs };
      });
    },

    updateJob: (id: number, updates: Partial<ScrapingJob>) => {
      set((state) => {
        const newJobs = new Map(state.jobs);
        const existingJob = newJobs.get(id);
        if (existingJob) {
          newJobs.set(id, { ...existingJob, ...updates });
        }
        return { jobs: newJobs };
      });
    },

    removeJob: (id: number) => {
      set((state) => {
        const newJobs = new Map(state.jobs);
        newJobs.delete(id);
        return { jobs: newJobs };
      });
    },

    addLog: (log: ScrapingLog) => {
      set((state) => ({
        logs: [log, ...state.logs]
      }));
    },

    updateLog: (correlationId: string, updates: Partial<ScrapingLog>) => {
      set((state) => ({
        logs: state.logs.map(log =>
          log.correlationId === correlationId
            ? { ...log, ...updates }
            : log
        )
      }));
    },

    removeStaleSkeletons: (maxAge: number = 5 * 60 * 1000) => {
      const now = Date.now();
      set((state) => ({
        logs: state.logs.filter(log => {
          if (!log.isSkeleton) return true;
          return (now - log.time) < maxAge;
        })
      }));
    },

    setCalculatingRange: (calculating: boolean) => {
      set({ isCalculatingRange: calculating });
    },

    setAutoRange: (range: { start: number; end: number; total: number } | null) => {
      set({ autoRange: range });
    },

    setManualRange: (range: { enabled: boolean; start: string; end: string }) => {
      set({ manualRange: range });
    },

    clearRange: () => {
      set({
        autoRange: null,
        manualRange: { enabled: false, start: '', end: '' }
      });
    }
  };
});

// Provider component for event listeners

interface ScrapingProviderProps {
  children: ReactNode;
}

export function ScrapingProvider({ children }: ScrapingProviderProps) {
  const correlationCounter = useRef(0);

  const generateCorrelationId = useCallback(() => {
    correlationCounter.current += 1;
    return `${Date.now()}-${correlationCounter.current}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // Listen for scraping manager events and update store
  useEffect(() => {
    // Import manager dynamically to avoid circular dependencies
    import('@/lib/scraping-manager').then(({ getScrapingManager, SessionState }) => {
      const manager = getScrapingManager();
      const emitter = manager.getEventEmitter();

      // Debounce rapid updates to prevent excessive re-renders
      let progressUpdateTimeout: number | null = null;
      let limiterStatsTimeout: number | null = null;
      let sessionUpdateTimeout: number | null = null;

      const handleBatchProgress = (event: Event) => {
        const customEvent = event as CustomEvent;
        const { sessionId, batchProgress } = customEvent.detail;
        console.log('📊 Context received batch progress for session', sessionId, ':', batchProgress);

        // Only update batch progress if this event is for the current session
        // Use setTimeout to ensure we get the latest state and avoid race conditions
        setTimeout(() => {
          // Double-check session ID at dispatch time to prevent stale updates
          const currentSession = useScrapingStore.getState().session;
          if (currentSession?.sessionId === sessionId) {
            useScrapingStore.getState().updateSession({
              batchProgress: {
                currentBatch: batchProgress.currentBatch || [],
                batchStatus: batchProgress.batchStatus || {},
                batchRetries: batchProgress.batchRetries || {},
                batchTimeouts: batchProgress.batchTimeouts || {},
                delayRemaining: batchProgress.delayRemaining || 0,
                nextBatch: batchProgress.nextBatch || []
              }
            });
          } else {
            console.log('🚫 Ignoring batch progress event for different session:', sessionId, 'current:', currentSession?.sessionId);
          }
        }, 0);
      };

      const handleSessionUpdate = (event: Event) => {
        const customEvent = event as CustomEvent;
        const { session } = customEvent.detail;
        console.log('📡 Context received session update:', session);

        // Debounce session updates
        if (sessionUpdateTimeout) {
          clearTimeout(sessionUpdateTimeout);
        }

        sessionUpdateTimeout = setTimeout(() => {
          // Check if this is a new session start (sessionId changed or no existing session)
          const currentSession = useScrapingStore.getState().session;
          const isNewSession = !currentSession || currentSession.sessionId !== session.sessionId;

          if (isNewSession) {
            // For new sessions, create complete session object
            const newSession: ScrapingSession = {
              sessionId: session.sessionId,
              isActive: [SessionState.RUNNING, SessionState.PAUSED].includes(session.status),
              isPaused: session.status === SessionState.PAUSED,
              totalItems: session.progress.total,
              processedItems: session.progress.processed,
              successfulItems: session.progress.successful,
              failedItems: session.progress.failed,
              currentItemId: session.progress.currentId,
              startTime: session.startTime?.getTime() || Date.now(),
              endTime: session.endTime?.getTime(),
              type: session.type as any,
              concurrentRequests: session.config?.maxConcurrent || 2,
              activeWorkers: session.config?.maxConcurrent || 0,
              currentBatch: [],
              completedBatches: 0,
              totalBatches: Math.ceil(session.progress.total / (session.config?.maxConcurrent || 2)),
              batchProgress: {
                currentBatch: [],
                batchStatus: {},
                batchRetries: {},
                batchTimeouts: {},
                delayRemaining: 0
              }
            };

            useScrapingStore.getState().startSession(
              newSession.sessionId,
              newSession.totalItems,
              newSession.type,
              newSession.concurrentRequests
            );

            // Then update with complete data
            useScrapingStore.getState().updateSession(newSession);
          } else {
            // For existing session updates, only update progress fields
            useScrapingStore.getState().updateSession({
              isActive: [SessionState.RUNNING, SessionState.PAUSED].includes(session.status),
              isPaused: session.status === SessionState.PAUSED,
              totalItems: session.progress.total,
              processedItems: session.progress.processed,
              successfulItems: session.progress.successful,
              failedItems: session.progress.failed,
              currentItemId: session.progress.currentId,
              activeWorkers: session.config?.maxConcurrent || 0
            });
          }

          // If session ended, mark as inactive
          if (session.status === SessionState.COMPLETED || session.status === SessionState.FAILED || session.status === SessionState.STOPPED) {
            useScrapingStore.getState().endSession();
          }
        }, 100); // Debounce session updates by 100ms
      };

      const handleProgressUpdate = (event: Event) => {
        const customEvent = event as CustomEvent;
        const { session } = customEvent.detail;
        console.log('📊 Context received progress update:', session);

        // Debounce progress updates to reduce re-renders
        if (progressUpdateTimeout) {
          clearTimeout(progressUpdateTimeout);
        }

        progressUpdateTimeout = setTimeout(() => {
          // Update progress in store
          useScrapingStore.getState().updateSession({
            processedItems: session.processed,
            successfulItems: session.successful,
            failedItems: session.failed,
            currentItemId: session.currentId
          });

          // Add log entry for current item (less frequently)
          if (session.currentId && Math.random() < 0.1) { // Only log 10% of updates
            const correlationId = generateCorrelationId();
            const logEntry: ScrapingLog = {
              id: `log_${Date.now()}_${Math.random()}`,
              time: Date.now(),
              level: 'info',
              source: 'scraper',
              type: session.type,
              message: `Processing ${session.type.slice(0, -1)} ID ${session.currentId}`,
              item_id: session.currentId,
              item_name: `${session.type.slice(0, -1)} ${session.currentId}`,
              correlationId,
              isSkeleton: false
            };

            useScrapingStore.getState().addLog(logEntry);
          }
        }, 200); // Debounce progress updates by 200ms
      };

      const handleLimiterStats = (event: Event) => {
        const customEvent = event as CustomEvent;
        const { stats } = customEvent.detail;

        // Debounce limiter stats updates
        if (limiterStatsTimeout) {
          clearTimeout(limiterStatsTimeout);
        }

        limiterStatsTimeout = setTimeout(() => {
          // Update active workers count
          useScrapingStore.getState().updateSession({
            activeWorkers: stats.running
          });
        }, 300); // Debounce limiter stats by 300ms
      };

      // Add event listeners to manager's centralized emitter
      emitter.addEventListener('scraping-session-update', handleSessionUpdate);
      emitter.addEventListener('scraping-progress-update', handleProgressUpdate);
      emitter.addEventListener('scraping-limiter-stats', handleLimiterStats);
      emitter.addEventListener('scraping-batch-progress', handleBatchProgress);

      // Cleanup
      return () => {
        emitter.removeEventListener('scraping-session-update', handleSessionUpdate);
        emitter.removeEventListener('scraping-progress-update', handleProgressUpdate);
        emitter.removeEventListener('scraping-limiter-stats', handleLimiterStats);
        emitter.removeEventListener('scraping-batch-progress', handleBatchProgress);
      };
    });
  }, [generateCorrelationId]);

  return <>{children}</>;
}

// Legacy hook for backward compatibility
export function useScrapingContext(): ScrapingContextType {
  const state = useScrapingStore();
  const { generateCorrelationId, ...actions } = state;

  return {
    state: {
      session: state.session,
      jobs: state.jobs,
      logs: state.logs,
      isCalculatingRange: state.isCalculatingRange,
      autoRange: state.autoRange,
      manualRange: state.manualRange
    },
    actions: {
      startSession: actions.startSession,
      updateSession: actions.updateSession,
      endSession: actions.endSession,
      pauseSession: actions.pauseSession,
      resumeSession: actions.resumeSession,
      addJob: actions.addJob,
      updateJob: actions.updateJob,
      removeJob: actions.removeJob,
      addLog: actions.addLog,
      updateLog: actions.updateLog,
      removeStaleSkeletons: actions.removeStaleSkeletons,
      setCalculatingRange: actions.setCalculatingRange,
      setAutoRange: actions.setAutoRange,
      setManualRange: actions.setManualRange,
      clearRange: actions.clearRange,
      generateCorrelationId
    }
  };
}

// Types are exported above as interfaces