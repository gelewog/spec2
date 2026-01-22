'use client';

import React, { useState, useCallback, useEffect, useMemo, useRef, useReducer } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import debounce from 'lodash/debounce';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Database, Info, Eye, RefreshCw, FileText, Clock, CheckCircle,
  XCircle, AlertTriangle, Search, Filter, ArrowDown, ArrowUp,
  Play, Pause, ScrollText, X, Loader2
} from 'lucide-react';
import { toast } from 'react-toastify';
import VirtualizedLogTable from './VirtualizedLogTable';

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

// Log Management Reducer
type LogAction =
  | { type: 'ADD_LOG'; payload: ScrapingLogWithDevice }
  | { type: 'CLEAR_LOGS' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'REMOVE_SKELETON'; payload: number };

const logReducer = (
  state: { logs: ScrapingLogWithDevice[], isLoading: boolean },
  action: LogAction
) => {
  switch (action.type) {
    case 'ADD_LOG':
      // FIX: Perbaiki deduplikasi berdasarkan kombinasi logis, bukan ID
      // Karena ID menggunakan timestamp yang selalu unik, gunakan kombinasi:
      // (item_id, type, level, message) untuk identifikasi log yang sama

      const logKey = `${action.payload.item_id}-${action.payload.type}-${action.payload.level}-${action.payload.message}`;

      // 1. Cek apakah ada skeleton yang perlu direplace
      const skeletonIndex = state.logs.findIndex(log =>
        log.item_id === action.payload.item_id &&
        log.type === action.payload.type &&
        log.isSkeleton
      );

      if (skeletonIndex !== -1) {
        // Replace skeleton dengan log final
        const updatedLogs = [...state.logs];
        updatedLogs[skeletonIndex] = {
          ...action.payload,
          isSkeleton: false
        };
        return { ...state, logs: updatedLogs };
      }

      // 2. Cek deduplikasi berdasarkan kombinasi logis (bukan ID)
      const duplicateIndex = state.logs.findIndex(log => {
        if (log.isSkeleton) return false; // Skip skeleton logs
        const existingKey = `${log.item_id}-${log.type}-${log.level}-${log.message}`;
        return existingKey === logKey;
      });

      if (duplicateIndex !== -1) {
        // Update existing log dengan data terbaru (durasi, timestamp, dll)
        const updatedLogs = [...state.logs];
        updatedLogs[duplicateIndex] = {
          ...action.payload,
          // Pertahankan ID yang sudah ada untuk konsistensi
          id: updatedLogs[duplicateIndex].id
        };
        return { ...state, logs: updatedLogs };
      }

      // 3. Add new log at the beginning
      return {
        ...state,
        logs: [action.payload, ...state.logs].slice(0, 200)
      };
      

    case 'REMOVE_SKELETON':
      return {
        ...state,
        logs: state.logs.filter(log => 
          !(log.isSkeleton && log.item_id === action.payload)
        )
      };
      
    case 'CLEAR_LOGS':
      return { ...state, logs: [] };
      
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
      
    default:
      return state;
  }
};

// Main Component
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
  // State
  const [selectedLog, setSelectedLog] = useState<ScrapingLogWithDevice | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [autoScroll, setAutoScroll] = useState(true);

  // FIX: Use batchProgress from props instead of local state to avoid duplication

  // Log state with reducer
  const [logState, dispatch] = useReducer(logReducer, {
    logs: [],
    isLoading: false
  });
  const { logs: realTimeLogs, isLoading } = logState;

  // Refs
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const isUserScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // FIX: Track skeleton rows with timeout
  const skeletonTimeoutRef = useRef<Map<number, NodeJS.Timeout>>(new Map());

  // Auto-scroll only when not scrolling manually
  const enableAutoScroll = autoScroll && !isUserScrollingRef.current;

  // REMOVED: fetchLogs function - menggunakan event-driven approach saja
  // Initial load dan pagination dihapus karena semua data datang dari events

  // REMOVED: Polling mechanism - menggunakan event-driven approach saja
  // Event listener akan menangani semua real-time updates

  // FIX: Event listener untuk real-time updates
  const handleLogUpdate = useCallback((event: Event) => {
    const customEvent = event as CustomEvent;
    const newLog = customEvent.detail;

    console.log(`📨 Real-time log update:`, newLog);

    // FIX: Skip "Processing started" messages - hanya terima Success/Error/Warning
    // Skeleton sudah menunjukkan "processing", tidak perlu row terpisah
    if (newLog.message && newLog.message.includes('Processing started')) {
      console.log('⏭️ Skipping "Processing started" log - skeleton already shows this state');
      return;
    }

    // Remove skeleton for this item_id if exists
    if (newLog.item_id) {
      dispatch({ type: 'REMOVE_SKELETON', payload: newLog.item_id });

      // Clear skeleton timeout
      const timeout = skeletonTimeoutRef.current.get(newLog.item_id);
      if (timeout) {
        clearTimeout(timeout);
        skeletonTimeoutRef.current.delete(newLog.item_id);
      }
    }

    dispatch({ type: 'ADD_LOG', payload: newLog });
  }, []);

  // FIX: Remove batch progress event listener - now using props from context

  useEffect(() => {
    if (typeof window !== 'undefined' && window.scrapingEventEmitter) {
      window.scrapingEventEmitter.addEventListener('scraping-log-update', handleLogUpdate);

      return () => {
        if (window.scrapingEventEmitter) {
          window.scrapingEventEmitter.removeEventListener('scraping-log-update', handleLogUpdate);
        }
      };
    }
  }, [handleLogUpdate]);

  // FIX: Detect user scrolling
  const handleScroll = useCallback(() => {
    isUserScrollingRef.current = true;
    
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    // Reset after 2 seconds of no scrolling
    scrollTimeoutRef.current = setTimeout(() => {
      isUserScrollingRef.current = false;
    }, 2000);
  }, []);

  useEffect(() => {
    const container = tableContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll]);

  // FIX: Smart auto-scroll - hanya scroll jika user di posisi atas
  useEffect(() => {
    if (!enableAutoScroll || !tableContainerRef.current) return;
    
    const container = tableContainerRef.current;
    const isNearTop = container.scrollTop < 100;
    
    if (isNearTop) {
      container.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }, [realTimeLogs.length, enableAutoScroll]);

  // FIX: Smart skeleton management based on batch progress only
  // Remove redundant fallback logic to prevent race conditions
  const allLogs = useMemo(() => {
    // FIX: Filter out "Processing started" logs dari display
    // Skeleton sudah handle state ini, tidak perlu row terpisah
    const logs = realTimeLogs
      .filter(log => !log.message?.includes('Processing started'))
      .concat(
        scrapingLogs.filter(log => !log.message?.includes('Processing started'))
      );

    // For historical logs, only show logs that are NOT from current batch processing
    // to avoid double display with session logs
    const currentBatchIds = clientSideScraping.batchProgress?.currentBatch || [];
    const filteredHistoricalLogs = historicalLogs.filter(log => {
      // Don't show historical logs that match current batch items
      // (they will be shown as real-time logs from session instead)
      return !log.message?.includes('Processing started') &&
             !currentBatchIds.includes(log.item_id);
    });

    logs.push(...filteredHistoricalLogs);

    // FIX: Only use batch progress for skeleton management
    // Remove fallback to clientSideScraping to prevent race conditions
    if (clientSideScraping.batchProgress?.currentBatch && clientSideScraping.batchProgress.currentBatch.length > 0) {
      // Create skeletons for current batch items (according to concurrent setting)
      clientSideScraping.batchProgress.currentBatch.forEach(itemId => {
        const status = clientSideScraping.batchProgress?.batchStatus[itemId] || 'pending';

        // Check if there's already a final result (success/error/warning/failed) for this item
        const hasFinalResult = logs.some(log =>
          log.item_id === itemId &&
          log.type === (selectedScrapingType?.type || 'devices') &&
          ['success', 'error', 'warning', 'failed'].includes(log.level) &&
          (Date.now() - log.time) < 30000 // Within last 30 seconds
        );

        // Only show skeleton if no final result yet and item is running or pending
        if (!hasFinalResult && (status === 'running' || status === 'pending')) {
          // Check if skeleton already exists
          const hasExistingSkeleton = logs.some(log =>
            log.isSkeleton && log.item_id === itemId
          );

          if (!hasExistingSkeleton) {
            const skeleton: ScrapingLogWithDevice = {
              id: `skeleton-${itemId}-${Date.now()}`,
              time: Date.now(),
              level: 'info',
              source: 'scraper',
              type: selectedScrapingType?.type || 'devices',
              message: `⏳ Processing ${selectedScrapingType?.label?.toLowerCase().slice(0, -1) || 'device'} ID ${itemId}...`,
              item_id: itemId,
              item_name: `${selectedScrapingType?.label?.slice(0, -1) || 'Device'} ${itemId}`,
              isSkeleton: true
            };

            logs.unshift(skeleton);

            // Auto-remove skeleton after 45 seconds with AbortController pattern
            const timeout = setTimeout(() => {
              dispatch({ type: 'REMOVE_SKELETON', payload: itemId });
              skeletonTimeoutRef.current.delete(itemId);
            }, 45000);

            skeletonTimeoutRef.current.set(itemId, timeout);
          }
        }
      });
    }

    // FIX: Remove redundant single item fallback logic
    // This was causing race conditions with batch processing

    return logs;
  }, [realTimeLogs, scrapingLogs, historicalLogs, selectedScrapingType, clientSideScraping.batchProgress]);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return allLogs.filter(log => {
      if (levelFilter !== 'all' && log.level !== levelFilter) return false;
      if (typeFilter !== 'all' && log.type !== typeFilter) return false;
      
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const searchableText = [
          log.item_name,
          log.message,
          log.item_id?.toString(),
          log.source,
          log.type
        ].filter(Boolean).join(' ').toLowerCase();
        return searchableText.includes(query);
      }
      
      return true;
    });
  }, [allLogs, levelFilter, typeFilter, searchQuery]);

  // Display logs - no more tabs, just filtered logs
  const displayLogs = filteredLogs;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <Card className={`border-2 ${isDark ? 'bg-slate-900/50 border-slate-700/50' : 'bg-white/50 border-gray-200/50'}`}>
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

            {/* Status Indicator */}
            {clientSideScraping.isActive && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200">
                  <div className="h-2 w-2 bg-blue-600 rounded-full animate-pulse" />
                  <span className="text-sm font-medium text-blue-700">
                    {clientSideScraping.isPaused ? 'Paused' : 'Live Scraping'}
                  </span>
                </div>
                {!clientSideScraping.isPaused && (
                  <Badge variant="outline" className="text-xs">
                    Device #{clientSideScraping.currentDeviceId.toLocaleString()}
                  </Badge>
                )}
              </div>
            )}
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
                  <SelectValue
                    placeholder="All Levels"
                    className={
                      levelFilter === 'all' ? '' :
                      levelFilter === 'info' ? 'text-blue-600' :
                      levelFilter === 'success' ? 'text-green-600' :
                      levelFilter === 'warning' ? 'text-orange-600' :
                      levelFilter === 'error' ? 'text-red-600' : ''
                    }
                  />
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
                  onClick={() => setAutoScroll(!autoScroll)}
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
              logs={displayLogs}
              isDark={isDark}
              height={600}
              onLogClick={(log) => {
                setSelectedLog(log);
                setShowDetailsModal(true);
              }}
              isLoading={isLoadingHistoricalLogs}
            />
          </div>

          {/* Batch Progress Status - Shows either countdown or current processing */}
          {clientSideScraping.batchProgress && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              {clientSideScraping.batchProgress.delayRemaining && clientSideScraping.batchProgress.delayRemaining > 0 ? (
                <div className="flex items-center justify-center gap-3">
                  <Clock className="w-5 h-5 text-orange-600" />
                  <span className="text-sm font-medium text-orange-800">
                    Next batch starts in
                  </span>
                  <Badge variant="outline" className="text-xl font-bold text-orange-700 border-orange-300 px-4 py-2">
                    {clientSideScraping.batchProgress.delayRemaining}s
                  </Badge>
                  <span className="text-sm text-orange-700">
                    (Processing: {clientSideScraping.batchProgress.nextBatch?.join(', ') || 'next items'})
                  </span>
                </div>
              ) : clientSideScraping.batchProgress.currentBatch && clientSideScraping.batchProgress.currentBatch.length > 0 ? (
                <div className="flex items-center justify-center gap-3">
                  <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />
                  <span className="text-sm font-medium text-blue-800">
                    Currently processing batch:
                  </span>
                  <Badge variant="outline" className="text-lg font-bold text-blue-700 border-blue-300 px-4 py-2">
                    {clientSideScraping.batchProgress.currentBatch.join(', ')}
                  </Badge>
                  <span className="text-sm text-blue-700">
                    ({clientSideScraping.batchProgress.currentBatch.length} items)
                  </span>
                </div>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>
      </motion.div>
    </>
  );
};

export default ScrapingLogTableSection;