'use client';

import React, { createContext, useContext, useReducer, useCallback, useRef, ReactNode, useMemo, useEffect } from 'react';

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

// Actions
type ScrapingAction =
  | { type: 'START_SESSION'; payload: { sessionId: string; totalItems: number; type: string; concurrentRequests: number } }
  | { type: 'UPDATE_SESSION'; payload: Partial<ScrapingSession> }
  | { type: 'END_SESSION' }
  | { type: 'PAUSE_SESSION' }
  | { type: 'RESUME_SESSION' }
  | { type: 'ADD_JOB'; payload: ScrapingJob }
  | { type: 'UPDATE_JOB'; payload: { id: number; updates: Partial<ScrapingJob> } }
  | { type: 'REMOVE_JOB'; payload: { id: number } }
  | { type: 'ADD_LOG'; payload: ScrapingLog }
  | { type: 'UPDATE_LOG'; payload: { correlationId: string; updates: Partial<ScrapingLog> } }
  | { type: 'REMOVE_STALE_SKELETONS'; payload: { maxAge: number } }
  | { type: 'SET_CALCULATING_RANGE'; payload: boolean }
  | { type: 'SET_AUTO_RANGE'; payload: { start: number; end: number; total: number } | null }
  | { type: 'SET_MANUAL_RANGE'; payload: { enabled: boolean; start: string; end: string } }
  | { type: 'CLEAR_RANGE' };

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

// Reducer
function scrapingReducer(state: ScrapingState, action: ScrapingAction): ScrapingState {
  switch (action.type) {
    case 'START_SESSION': {
      const session: ScrapingSession = {
        sessionId: action.payload.sessionId,
        isActive: true,
        isPaused: false,
        totalItems: action.payload.totalItems,
        processedItems: 0,
        successfulItems: 0,
        failedItems: 0,
        currentItemId: null,
        startTime: Date.now(),
        type: action.payload.type as any,
        concurrentRequests: action.payload.concurrentRequests,
        activeWorkers: 0,
        currentBatch: [],
        completedBatches: 0,
        totalBatches: Math.ceil(action.payload.totalItems / action.payload.concurrentRequests),
        batchProgress: {
          currentBatch: [],
          batchStatus: {},
          batchRetries: {},
          batchTimeouts: {},
          delayRemaining: 0
        }
      };
      return {
        ...state,
        session,
        jobs: new Map(),
        logs: []
      };
    }

    case 'UPDATE_SESSION': {
      if (!state.session) return state;
      return {
        ...state,
        session: { ...state.session, ...action.payload }
      };
    }

    case 'END_SESSION': {
      if (!state.session) return state;
      return {
        ...state,
        session: { ...state.session, isActive: false, endTime: Date.now() }
      };
    }

    case 'PAUSE_SESSION': {
      if (!state.session) return state;
      return {
        ...state,
        session: { ...state.session, isPaused: true }
      };
    }

    case 'RESUME_SESSION': {
      if (!state.session) return state;
      return {
        ...state,
        session: { ...state.session, isPaused: false }
      };
    }

    case 'ADD_JOB': {
      const newJobs = new Map(state.jobs);
      newJobs.set(action.payload.id, action.payload);
      return {
        ...state,
        jobs: newJobs
      };
    }

    case 'UPDATE_JOB': {
      const newJobs = new Map(state.jobs);
      const existingJob = newJobs.get(action.payload.id);
      if (existingJob) {
        newJobs.set(action.payload.id, { ...existingJob, ...action.payload.updates });
      }
      return {
        ...state,
        jobs: newJobs
      };
    }

    case 'REMOVE_JOB': {
      const newJobs = new Map(state.jobs);
      newJobs.delete(action.payload.id);
      return {
        ...state,
        jobs: newJobs
      };
    }

    case 'ADD_LOG': {
      return {
        ...state,
        logs: [action.payload, ...state.logs]
      };
    }

    case 'UPDATE_LOG': {
      return {
        ...state,
        logs: state.logs.map(log =>
          log.correlationId === action.payload.correlationId
            ? { ...log, ...action.payload.updates }
            : log
        )
      };
    }

    case 'REMOVE_STALE_SKELETONS': {
      const now = Date.now();
      const maxAge = action.payload.maxAge;
      return {
        ...state,
        logs: state.logs.filter(log => {
          if (!log.isSkeleton) return true;
          return (now - log.time) < maxAge;
        })
      };
    }

    case 'SET_CALCULATING_RANGE': {
      return {
        ...state,
        isCalculatingRange: action.payload
      };
    }

    case 'SET_AUTO_RANGE': {
      return {
        ...state,
        autoRange: action.payload
      };
    }

    case 'SET_MANUAL_RANGE': {
      return {
        ...state,
        manualRange: action.payload
      };
    }

    case 'CLEAR_RANGE': {
      return {
        ...state,
        autoRange: null,
        manualRange: { enabled: false, start: '', end: '' }
      };
    }

    default:
      return state;
  }
}

// Context
const ScrapingContext = createContext<ScrapingContextType | undefined>(undefined);

// Provider component
interface ScrapingProviderProps {
  children: ReactNode;
}

export function ScrapingProvider({ children }: ScrapingProviderProps) {
  const [state, dispatch] = useReducer(scrapingReducer, initialState);
  const correlationCounter = useRef(0);

  const generateCorrelationId = useCallback(() => {
    correlationCounter.current += 1;
    return `${Date.now()}-${correlationCounter.current}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // Define event handlers outside useEffect to follow Rules of Hooks
  const handleBatchProgress = useCallback((event: Event) => {
    const customEvent = event as CustomEvent;
    const { sessionId, batchProgress } = customEvent.detail;
    console.log('📊 Context received batch progress for session', sessionId, ':', batchProgress);

    // Only update batch progress if this event is for the current session
    // Use setTimeout to ensure we get the latest state and avoid race conditions
    setTimeout(() => {
      // Double-check session ID at dispatch time to prevent stale updates
      if (state.session?.sessionId === sessionId) {
        dispatch({
          type: 'UPDATE_SESSION',
          payload: {
            batchProgress: {
              currentBatch: batchProgress.currentBatch || [],
              batchStatus: batchProgress.batchStatus || {},
              batchRetries: batchProgress.batchRetries || {},
              batchTimeouts: batchProgress.batchTimeouts || {},
              delayRemaining: batchProgress.delayRemaining || 0,
              nextBatch: batchProgress.nextBatch || []
            }
          }
        });
      } else {
        console.log('🚫 Ignoring batch progress event for different session:', sessionId, 'current:', state.session?.sessionId);
      }
    }, 0);
  }, [state.session?.sessionId]);

  // Listen for scraping manager events and update context
  useEffect(() => {
    // Import manager dynamically to avoid circular dependencies
    import('@/lib/scraping-manager').then(({ getScrapingManager, SessionState }) => {
      const manager = getScrapingManager();
      const emitter = manager.getEventEmitter();

      // Debounce rapid updates to prevent excessive re-renders
      let progressUpdateTimeout: NodeJS.Timeout | null = null;
      let limiterStatsTimeout: NodeJS.Timeout | null = null;
      let sessionUpdateTimeout: NodeJS.Timeout | null = null;

      const handleSessionUpdate = (event: Event) => {
        const customEvent = event as CustomEvent;
        const { session } = customEvent.detail;
        console.log('📡 Context received session update:', session);

        // Debounce session updates
        if (sessionUpdateTimeout) {
          clearTimeout(sessionUpdateTimeout);
        }

        sessionUpdateTimeout = setTimeout(() => {
          // Update session in context
          dispatch({
            type: 'UPDATE_SESSION',
            payload: {
              sessionId: session.sessionId,
              isActive: [SessionState.RUNNING, SessionState.PAUSED].includes(session.status),
              isPaused: session.status === SessionState.PAUSED,
              totalItems: session.progress.total,
              processedItems: session.progress.processed,
              successfulItems: session.progress.successful,
              failedItems: session.progress.failed,
              currentItemId: session.progress.currentId,
              type: session.type,
              activeWorkers: session.config?.maxConcurrent || 0
            }
          });

          // If session ended, mark as inactive
          if (session.status === SessionState.COMPLETED || session.status === SessionState.FAILED || session.status === SessionState.STOPPED) {
            dispatch({ type: 'END_SESSION' });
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
          // Update progress in context
          dispatch({
            type: 'UPDATE_SESSION',
            payload: {
              processedItems: session.processed,
              successfulItems: session.successful,
              failedItems: session.failed,
              currentItemId: session.currentId
            }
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

            dispatch({ type: 'ADD_LOG', payload: logEntry });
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
          dispatch({
            type: 'UPDATE_SESSION',
            payload: {
              activeWorkers: stats.running
            }
          });
        }, 300); // Debounce limiter stats by 300ms
      };

      // Use the handleBatchProgress defined at component level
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
  }, [generateCorrelationId, handleBatchProgress]);

  const startSession = useCallback((sessionId: string, totalItems: number, type: string, concurrentRequests: number) => {
    dispatch({ type: 'START_SESSION', payload: { sessionId, totalItems, type, concurrentRequests } });
  }, []);

  const updateSession = useCallback((updates: Partial<ScrapingSession>) => {
    dispatch({ type: 'UPDATE_SESSION', payload: updates });
  }, []);

  const endSession = useCallback(() => {
    dispatch({ type: 'END_SESSION' });
  }, []);

  const pauseSession = useCallback(() => {
    dispatch({ type: 'PAUSE_SESSION' });
  }, []);

  const resumeSession = useCallback(() => {
    dispatch({ type: 'RESUME_SESSION' });
  }, []);

  const addJob = useCallback((job: ScrapingJob) => {
    dispatch({ type: 'ADD_JOB', payload: job });
  }, []);

  const updateJob = useCallback((id: number, updates: Partial<ScrapingJob>) => {
    dispatch({ type: 'UPDATE_JOB', payload: { id, updates } });
  }, []);

  const removeJob = useCallback((id: number) => {
    dispatch({ type: 'REMOVE_JOB', payload: { id } });
  }, []);

  const addLog = useCallback((log: ScrapingLog) => {
    dispatch({ type: 'ADD_LOG', payload: log });
  }, []);

  const updateLog = useCallback((correlationId: string, updates: Partial<ScrapingLog>) => {
    dispatch({ type: 'UPDATE_LOG', payload: { correlationId, updates } });
  }, []);

  const removeStaleSkeletons = useCallback((maxAge: number = 5 * 60 * 1000) => { // 5 minutes default
    dispatch({ type: 'REMOVE_STALE_SKELETONS', payload: { maxAge } });
  }, []);

  const setCalculatingRange = useCallback((calculating: boolean) => {
    dispatch({ type: 'SET_CALCULATING_RANGE', payload: calculating });
  }, []);

  const setAutoRange = useCallback((range: { start: number; end: number; total: number } | null) => {
    dispatch({ type: 'SET_AUTO_RANGE', payload: range });
  }, []);

  const setManualRange = useCallback((range: { enabled: boolean; start: string; end: string }) => {
    dispatch({ type: 'SET_MANUAL_RANGE', payload: range });
  }, []);

  const clearRange = useCallback(() => {
    dispatch({ type: 'CLEAR_RANGE' });
  }, []);

  const actions = useMemo(() => ({
    startSession,
    updateSession,
    endSession,
    pauseSession,
    resumeSession,
    addJob,
    updateJob,
    removeJob,
    addLog,
    updateLog,
    removeStaleSkeletons,
    setCalculatingRange,
    setAutoRange,
    setManualRange,
    clearRange,
    generateCorrelationId
  }), [generateCorrelationId, startSession, updateSession, endSession, pauseSession, resumeSession, addJob, updateJob, removeJob, addLog, updateLog, removeStaleSkeletons, setCalculatingRange, setAutoRange, setManualRange, clearRange]);

  const contextValue: ScrapingContextType = {
    state,
    actions
  };

  return (
    <ScrapingContext.Provider value={contextValue}>
      {children}
    </ScrapingContext.Provider>
  );
}

// Hook to use the context
export function useScrapingContext(): ScrapingContextType {
  const context = useContext(ScrapingContext);
  if (context === undefined) {
    throw new Error('useScrapingContext must be used within a ScrapingProvider');
  }
  return context;
}

// Types are exported above as interfaces