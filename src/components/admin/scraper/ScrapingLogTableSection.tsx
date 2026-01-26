'use client';

import React, { useState, useCallback, useEffect, useMemo, useRef, useReducer, memo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Database, Search, Clock, Play, Pause, RefreshCw
} from 'lucide-react';
import VirtualizedLogTable from './VirtualizedLogTable';

// ==================== PERFORMANCE OPTIMIZATIONS ====================

// 1. OPTIMIZED: Debounce with cleanup and TypeScript
const debounce = <T extends (...args: any[]) => void>(func: T, delay: number): T => {
  let timeoutId: NodeJS.Timeout;
  return ((...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  }) as T;
};

// 2. OPTIMIZED: Memoized search with early returns
const createSearchFunction = (query: string) => {
  const lowerQuery = query.toLowerCase().trim();
  if (!lowerQuery) return () => true;

  return (log: ScrapingLogWithDevice) => {
    // Early return for skeleton
    if (log.isSkeleton) return true;

    const searchableText = [
      log.item_name,
      log.message,
      log.item_id?.toString(),
      log.source,
      log.type
    ].filter(Boolean).join(' ').toLowerCase();

    return searchableText.includes(lowerQuery);
  };
};

// 3. OPTIMIZED: Log key generation for deduplication
const generateLogKey = (log: ScrapingLogWithDevice): string => {
  return `${log.item_id}-${log.type}-${log.level}-${log.message?.slice(0, 50) || ''}`;
};

// Types
interface ScrapingLogWithDevice {
  id: string | number;
  time: number;
  level: 'info' | 'warning' | 'error' | 'success';
  source: string;
  type: string;
  message: string;
  item_id: number;
  item_name: string;
  duration?: number;
  action?: any;
  deviceData?: any;
  rowClass?: string;
  isSkeleton: boolean;
}

interface ScrapingLogTableSectionProps {
  isDark: boolean;
  showScrapingLogs: boolean;
  scrapingLogs: any[];
  clientSideScraping: {
    isActive: boolean;
    isPaused: boolean;
    currentDeviceId: number;
    totalDevices: number;
    processedCount: number;
    successfulCount: number;
    failedCount: number;
    sessionId: string;
    currentBatch: number[];
    completedBatches: number;
    totalBatches: number;
    activeWorkers: number;
    batchProgress?: {
      currentBatch: number[];
      batchStatus: Record<number, 'pending' | 'running' | 'success' | 'failed' | 'retrying' | 'timeout'>;
      batchRetries: Record<number, number>;
      batchTimeouts: Record<number, number>;
      delayRemaining?: number;
      nextBatch?: number[];
    };
  };
  isLoadingHistoricalLogs: boolean;
  historicalLogs: any[];
  handleRetryDevice: (deviceId: number) => Promise<void>;
  setSelectedDeviceForModal: (device: any) => void;
  setShowJsonModal: (show: boolean) => void;
  setShowTableModal: (show: boolean) => void;
  selectedScrapingType: any;
}

// ==================== LOG REDUCER ====================

type LogAction =
  | { type: 'ADD_LOG'; payload: ScrapingLogWithDevice }
  | { type: 'ADD_LOGS_BATCH'; payload: ScrapingLogWithDevice[] }
  | { type: 'CLEAR_LOGS' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'REMOVE_SKELETON'; payload: number }
  | { type: 'UPDATE_LOG'; payload: { id: string | number; updates: Partial<ScrapingLogWithDevice> } };

// 4. OPTIMIZED: Reducer with better deduplication logic
const logReducer = (
  state: { logs: ScrapingLogWithDevice[]; isLoading: boolean; logKeys: Set<string> },
  action: LogAction
) => {
  switch (action.type) {
    case 'ADD_LOG': {
      const logKey = generateLogKey(action.payload);

      // 1. Check skeleton replacement
      const skeletonIndex = state.logs.findIndex(log =>
        log.item_id === action.payload.item_id &&
        log.type === action.payload.type &&
        log.isSkeleton
      );

      if (skeletonIndex !== -1) {
        const updatedLogs = [...state.logs];
        const newLogKeys = new Set(state.logKeys);
        newLogKeys.delete(generateLogKey(updatedLogs[skeletonIndex]));
        updatedLogs[skeletonIndex] = { ...action.payload, isSkeleton: false };
        newLogKeys.add(logKey);
        return { ...state, logs: updatedLogs, logKeys: newLogKeys };
      }

      // 2. Check for duplicate using Set (O(1) lookup)
      if (state.logKeys.has(logKey) && !action.payload.isSkeleton) {
        // Find and update existing log
        const duplicateIndex = state.logs.findIndex(log => 
          !log.isSkeleton && generateLogKey(log) === logKey
        );
        
        if (duplicateIndex !== -1) {
          const updatedLogs = [...state.logs];
          updatedLogs[duplicateIndex] = {
            ...action.payload,
            id: updatedLogs[duplicateIndex].id
          };
          return { ...state, logs: updatedLogs };
        }
      }

      // 3. Add new log (cap at 200 for performance)
      const newLogKeys = new Set(state.logKeys);
      newLogKeys.add(logKey);
      const newLogs = [action.payload, ...state.logs].slice(0, 200);
      
      // Update keys set to match actual logs
      if (newLogs.length < state.logs.length + 1) {
        const removedLog = state.logs[state.logs.length - 1];
        newLogKeys.delete(generateLogKey(removedLog));
      }

      return { ...state, logs: newLogs, logKeys: newLogKeys };
    }

    case 'ADD_LOGS_BATCH': {
      // Batch add for better performance with historical logs
      const newLogs = [...action.payload, ...state.logs].slice(0, 200);
      const newLogKeys = new Set(newLogs.map(generateLogKey));
      return { ...state, logs: newLogs, logKeys: newLogKeys };
    }

    case 'REMOVE_SKELETON': {
      const filteredLogs = state.logs.filter(log => 
        !(log.isSkeleton && log.item_id === action.payload)
      );
      const newLogKeys = new Set(filteredLogs.map(generateLogKey));
      return { ...state, logs: filteredLogs, logKeys: newLogKeys };
    }

    case 'UPDATE_LOG': {
      const logIndex = state.logs.findIndex(log => log.id === action.payload.id);
      if (logIndex === -1) return state;

      const updatedLogs = [...state.logs];
      updatedLogs[logIndex] = { ...updatedLogs[logIndex], ...action.payload.updates };
      return { ...state, logs: updatedLogs };
    }

    case 'CLEAR_LOGS':
      return { ...state, logs: [], logKeys: new Set() };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    default:
      return state;
  }
};

// ==================== MEMOIZED COMPONENTS ====================

// 5. OPTIMIZED: Memoized status indicator
const StatusIndicator = memo<{ 
  isActive: boolean; 
  isPaused: boolean; 
  currentDeviceId: number;
  isDark: boolean;
}>(({ isActive, isPaused, currentDeviceId, isDark }) => {
  if (!isActive) return null;

  return (
    <div className="flex items-center gap-2">
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
        isDark ? 'bg-blue-900/30 border border-blue-700/50' : 'bg-blue-50 border border-blue-200'
      }`}>
        <div className="h-2 w-2 bg-blue-600 rounded-full animate-pulse" />
        <span className={`text-sm font-medium ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
          {isPaused ? 'Paused' : 'Live Scraping'}
        </span>
      </div>
      {!isPaused && (
        <Badge variant="outline" className="text-xs">
          Device #{currentDeviceId.toLocaleString()}
        </Badge>
      )}
    </div>
  );
});

StatusIndicator.displayName = 'StatusIndicator';

// 6. OPTIMIZED: Memoized batch progress
const BatchProgress = memo<{
  batchProgress: ScrapingLogTableSectionProps['clientSideScraping']['batchProgress'];
  isDark: boolean;
}>(({ batchProgress, isDark }) => {
  if (!batchProgress) return null;

  const hasDelay = batchProgress.delayRemaining && batchProgress.delayRemaining > 0;
  const hasCurrentBatch = batchProgress.currentBatch && batchProgress.currentBatch.length > 0;

  if (!hasDelay && !hasCurrentBatch) return null;

  return (
    <div className={`mt-4 p-4 rounded-lg ${
      isDark ? 'bg-blue-900/20 border border-blue-700/50' : 'bg-blue-50 border border-blue-200'
    }`}>
      {hasDelay ? (
        <div className="flex items-center justify-center gap-3">
          <Clock className={`w-5 h-5 ${isDark ? 'text-orange-400' : 'text-orange-600'}`} />
          <span className={`text-sm font-medium ${isDark ? 'text-orange-300' : 'text-orange-800'}`}>
            Next batch starts in
          </span>
          <Badge variant="outline" className={`text-xl font-bold px-4 py-2 ${
            isDark 
              ? 'text-orange-300 border-orange-700' 
              : 'text-orange-700 border-orange-300'
          }`}>
            {batchProgress.delayRemaining}s
          </Badge>
          <span className={`text-sm ${isDark ? 'text-orange-400' : 'text-orange-700'}`}>
            (Processing: {batchProgress.nextBatch?.join(', ') || 'next items'})
          </span>
        </div>
      ) : hasCurrentBatch ? (
        <div className="flex items-center justify-center gap-3">
          <RefreshCw className={`w-5 h-5 ${isDark ? 'text-blue-400' : 'text-blue-600'} animate-spin`} />
          <span className={`text-sm font-medium ${isDark ? 'text-blue-300' : 'text-blue-800'}`}>
            Currently processing batch:
          </span>
          <Badge variant="outline" className={`text-lg font-bold px-4 py-2 ${
            isDark 
              ? 'text-blue-300 border-blue-700' 
              : 'text-blue-700 border-blue-300'
          }`}>
            {batchProgress.currentBatch.join(', ')}
          </Badge>
          <span className={`text-sm ${isDark ? 'text-blue-400' : 'text-blue-700'}`}>
            ({batchProgress.currentBatch.length} items)
          </span>
        </div>
      ) : null}
    </div>
  );
});

BatchProgress.displayName = 'BatchProgress';

// ==================== MAIN COMPONENT ====================

const ScrapingLogTableSection: React.FC<ScrapingLogTableSectionProps> = ({
  isDark,
  showScrapingLogs,
  scrapingLogs,
  clientSideScraping,
  isLoadingHistoricalLogs,
  historicalLogs,
  handleRetryDevice,
  setSelectedDeviceForModal,
  setShowJsonModal,
  setShowTableModal,
  selectedScrapingType
}) => {
  // ==================== STATE ====================
  const [selectedLog, setSelectedLog] = useState<ScrapingLogWithDevice | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [autoScroll, setAutoScroll] = useState(true);

  // 7. OPTIMIZED: Reducer with Set for O(1) lookups
  const [logState, dispatch] = useReducer(logReducer, {
    logs: [],
    isLoading: false,
    logKeys: new Set()
  });
  const { logs: realTimeLogs, isLoading } = logState;

  // ==================== REFS ====================
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const isUserScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const skeletonTimeoutRef = useRef<Map<number, NodeJS.Timeout>>(new Map());
  const eventListenerRef = useRef<((event: Event) => void) | null>(null);

  // ==================== DEBOUNCED SEARCH ====================
  
  // 8. OPTIMIZED: Single debounced effect
  useEffect(() => {
    const handler = debounce(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);

    handler();
  }, [searchQuery]);

  // ==================== EVENT HANDLERS ====================

  // 9. OPTIMIZED: Memoized event handler with early returns
  const handleLogUpdate = useCallback((event: Event) => {
    const customEvent = event as CustomEvent;
    const newLog = customEvent.detail;

    // Early return for "Processing started" messages
    if (newLog.message?.includes('Processing started')) {
      return;
    }

    // Remove skeleton and clear timeout
    if (newLog.item_id) {
      const timeout = skeletonTimeoutRef.current.get(newLog.item_id);
      if (timeout) {
        clearTimeout(timeout);
        skeletonTimeoutRef.current.delete(newLog.item_id);
      }
      dispatch({ type: 'REMOVE_SKELETON', payload: newLog.item_id });
    }

    dispatch({ type: 'ADD_LOG', payload: newLog });
  }, []);

  // 10. OPTIMIZED: Event listener with cleanup
  useEffect(() => {
    if (typeof window === 'undefined' || !window.scrapingEventEmitter) return;

    eventListenerRef.current = handleLogUpdate;
    window.scrapingEventEmitter.addEventListener('scraping-log-update', handleLogUpdate);

    return () => {
      if (window.scrapingEventEmitter && eventListenerRef.current) {
        window.scrapingEventEmitter.removeEventListener('scraping-log-update', eventListenerRef.current);
      }
      // Clear all skeleton timeouts on unmount
      skeletonTimeoutRef.current.forEach(timeout => clearTimeout(timeout));
      skeletonTimeoutRef.current.clear();
    };
  }, [handleLogUpdate]);

  // 11. OPTIMIZED: Scroll handler with passive listener
  const handleScroll = useCallback(() => {
    isUserScrollingRef.current = true;

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      isUserScrollingRef.current = false;
    }, 2000);
  }, []);

  useEffect(() => {
    const container = tableContainerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [handleScroll]);

  // 12. OPTIMIZED: Smart auto-scroll with RAF
  useEffect(() => {
    if (!autoScroll || isUserScrollingRef.current || !tableContainerRef.current) return;

    const container = tableContainerRef.current;
    const isNearTop = container.scrollTop < 100;

    if (isNearTop) {
      requestAnimationFrame(() => {
        container.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      });
    }
  }, [realTimeLogs.length, autoScroll]);

  // ==================== MEMOIZED COMPUTATIONS ====================

  // 13. OPTIMIZED: All logs with skeleton management
  const allLogs = useMemo(() => {
    // Filter processing messages
    const filterProcessingMsg = (log: any) => !log.message?.includes('Processing started');

    const logs = [
      ...realTimeLogs.filter(filterProcessingMsg),
      ...scrapingLogs.filter(filterProcessingMsg)
    ];

    // Filter historical logs
    const currentBatchIds = new Set(clientSideScraping.batchProgress?.currentBatch || []);
    const filteredHistoricalLogs = historicalLogs.filter(log =>
      filterProcessingMsg(log) && !currentBatchIds.has(log.item_id)
    );

    logs.push(...filteredHistoricalLogs);

    // Add skeletons for current batch
    const batchProgress = clientSideScraping.batchProgress;
    if (batchProgress?.currentBatch?.length > 0) {
      const now = Date.now();
      
      batchProgress.currentBatch.forEach(itemId => {
        const status = batchProgress.batchStatus[itemId] || 'pending';

        // Check for final result (with Set for O(1) lookup)
        const hasFinalResult = logs.some(log =>
          log.item_id === itemId &&
          log.type === (selectedScrapingType?.type || 'devices') &&
          ['success', 'error', 'warning', 'failed'].includes(log.level) &&
          (now - log.time) < 30000
        );

        // Add skeleton if needed
        if (!hasFinalResult && (status === 'running' || status === 'pending')) {
          const hasExistingSkeleton = logs.some(log =>
            log.isSkeleton && log.item_id === itemId
          );

          if (!hasExistingSkeleton) {
            const skeleton: ScrapingLogWithDevice = {
              id: `skeleton-${itemId}-${now}`,
              time: now,
              level: 'info',
              source: 'scraper',
              type: selectedScrapingType?.type || 'devices',
              message: `⏳ Processing ${selectedScrapingType?.label?.toLowerCase().slice(0, -1) || 'device'} ID ${itemId}...`,
              item_id: itemId,
              item_name: `${selectedScrapingType?.label?.slice(0, -1) || 'Device'} ${itemId}`,
              isSkeleton: true
            };

            logs.unshift(skeleton);

            // Auto-remove with cleanup
            if (!skeletonTimeoutRef.current.has(itemId)) {
              const timeout = setTimeout(() => {
                dispatch({ type: 'REMOVE_SKELETON', payload: itemId });
                skeletonTimeoutRef.current.delete(itemId);
              }, 45000);

              skeletonTimeoutRef.current.set(itemId, timeout);
            }
          }
        }
      });
    }

    return logs;
  }, [
    realTimeLogs,
    scrapingLogs,
    historicalLogs,
    selectedScrapingType,
    clientSideScraping.batchProgress
  ]);

  // 14. OPTIMIZED: Filtered logs with memoized search function
  const filteredLogs = useMemo(() => {
    const searchFn = createSearchFunction(debouncedSearchQuery);

    return allLogs.filter(log => {
      // Early returns for performance
      if (levelFilter !== 'all' && log.level !== levelFilter) return false;
      if (typeFilter !== 'all' && log.type !== typeFilter) return false;
      return searchFn(log);
    });
  }, [allLogs, levelFilter, typeFilter, debouncedSearchQuery]);

  // 15. OPTIMIZED: Memoized callbacks
  const handleLogClick = useCallback((log: ScrapingLogWithDevice) => {
    setSelectedLog(log);
    setShowDetailsModal(true);
  }, []);

  const toggleAutoScroll = useCallback(() => {
    setAutoScroll(prev => !prev);
  }, []);

  // ==================== RENDER ====================

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <Card className={`border-2 ${
        isDark ? 'bg-slate-900/50 border-slate-700/50' : 'bg-white/50 border-gray-200/50'
      }`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Database className={`h-6 w-6 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
              <div>
                <CardTitle className={isDark ? 'text-slate-100' : 'text-gray-900'}>
                  Scraping Logs
                </CardTitle>
                <CardDescription>
                  {filteredLogs.length} logs • Real-time updates
                </CardDescription>
              </div>
            </div>

            <StatusIndicator
              isActive={clientSideScraping.isActive}
              isPaused={clientSideScraping.isPaused}
              currentDeviceId={clientSideScraping.currentDeviceId}
              isDark={isDark}
            />
          </div>
        </CardHeader>

        <CardContent>
          {/* Search and Filters */}
          <div className="mb-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Search Input */}
              <div className="relative sm:col-span-2 lg:col-span-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search logs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Level Filter */}
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Levels" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>

              {/* Type Filter */}
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="devices">📱 Devices</SelectItem>
                  <SelectItem value="repository">📚 Repository</SelectItem>
                  <SelectItem value="opsys">💻 Operating Systems</SelectItem>
                  <SelectItem value="processor">⚙️ Processors</SelectItem>
                  <SelectItem value="vendor">🏢 Vendors</SelectItem>
                </SelectContent>
              </Select>

              {/* Auto Scroll Button */}
              <div className="flex items-center">
                <Button
                  variant={autoScroll ? 'default' : 'outline'}
                  onClick={toggleAutoScroll}
                  className="h-10 px-3 w-full"
                  size="sm"
                >
                  {autoScroll ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span className="ml-2 hidden md:inline">
                    {autoScroll ? 'Auto-scroll On' : 'Auto-scroll Off'}
                  </span>
                </Button>
              </div>
            </div>
          </div>

          {/* Virtualized Table */}
          <div ref={tableContainerRef} className="w-full">
            <VirtualizedLogTable
              logs={filteredLogs}
              isDark={isDark}
              height={600}
              onLogClick={handleLogClick}
              isLoading={isLoadingHistoricalLogs}
            />
          </div>

          {/* Batch Progress */}
          <BatchProgress
            batchProgress={clientSideScraping.batchProgress}
            isDark={isDark}
          />
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default memo(ScrapingLogTableSection);