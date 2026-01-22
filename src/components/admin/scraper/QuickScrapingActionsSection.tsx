'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Prism from 'prismjs';
import 'prismjs/components/prism-json'; // JSON language support
import '@/styles/prism-custom.css'; // Custom PrismJS theme
import { useScrapingContext } from './ScrapingContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';

import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  Alert,
  AlertDescription,
} from '@/components/ui/alert';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import {
  Play, RefreshCw, Zap, CheckCircle,
  Hash, Target, Database, AlertTriangle, Wifi,
  ChevronDown, Settings, PlayCircle, StopCircle,
  Cpu, Smartphone, Building, Package, Loader2, 
  Shield, ZapIcon, PauseCircle,
  Info, Filter, Maximize2, TargetIcon,
  TrendingUp, AlertOctagonIcon, FileText, Server, AlertCircle, Download, Copy, GitBranch, XCircle, Code, Activity, Layers, type LucideIcon 
} from 'lucide-react';
import { toast } from 'react-toastify';
import {  ScrapingTypeConfig } from './types';
import { SCRAPING_TYPES } from './scraping-config';
import { scrapingSettingsManager, DEFAULT_ADVANCED_SETTINGS, type AdvancedScrapingSettings } from '@/lib/scraping-settings-manager';

// ============================================================================
// SETTINGS VALIDATION UTILITIES
// ============================================================================
interface ValidationResult {
  isValid: boolean;
  errors: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
  performanceLevel: 'Slow' | 'Medium' | 'Fast';
}

const validateSettings = (settings: AdvancedScrapingSettings): ValidationResult => {
  const errors: string[] = [];

  if (settings.concurrentRequests < 1 || settings.concurrentRequests > 5) {
    errors.push('Concurrent requests must be 1-5');
  }
  if (settings.maxRetries < 0 || settings.maxRetries > 10) {
    errors.push('Max retries must be 0-10');
  }
  if (settings.timeout < 10 || settings.timeout > 120) {
    errors.push('Timeout must be 10-120 seconds');
  }
  if (settings.delay < 0 || settings.delay > 30) {
    errors.push('Delay must be 0-30 seconds');
  }

  const riskLevel = calculateRiskLevel(settings);
  const performanceLevel = calculatePerformanceLevel(settings);

  return {
    isValid: errors.length === 0,
    errors,
    riskLevel,
    performanceLevel
  };
};

const calculateRiskLevel = (settings: AdvancedScrapingSettings): 'Low' | 'Medium' | 'High' => {
  const score = (settings.concurrentRequests * 2) + (settings.maxRetries * 1) + ((120 - settings.timeout) / 10);

  if (score <= 5) return 'Low';
  if (score <= 10) return 'Medium';
  return 'High';
};

const calculatePerformanceLevel = (settings: AdvancedScrapingSettings): 'Slow' | 'Medium' | 'Fast' => {
  const score = settings.concurrentRequests + (settings.maxRetries / 2) + ((120 - settings.timeout) / 20);

  if (score <= 3) return 'Slow';
  if (score <= 6) return 'Medium';
  return 'Fast';
};

// ============================================================================
// SETTINGS STATUS COMPONENT
// ============================================================================
const SettingsStatus: React.FC<{
  validation: ValidationResult | null;
  isSaving: boolean;
  lastSaved: Date | null;
  isDark: boolean;
}> = ({ validation, isSaving, lastSaved, isDark }) => {
  if (!validation) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg animate-pulse">
        <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
        <span className="text-sm text-gray-500">Loading settings...</span>
      </div>
    );
  }

  const getStatusColor = () => {
    if (!validation.isValid) return isDark ? 'text-red-400' : 'text-red-600';
    if (isSaving) return isDark ? 'text-yellow-400' : 'text-yellow-600';
    return isDark ? 'text-green-400' : 'text-green-600';
  };

  const getStatusIcon = () => {
    if (!validation.isValid) return <AlertTriangle className="h-4 w-4" />;
    if (isSaving) return <Loader2 className="h-4 w-4 animate-spin" />;
    return <CheckCircle className="h-4 w-4" />;
  };

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
      isDark
        ? 'bg-slate-800/50 border-slate-700'
        : 'bg-gray-50 border-gray-200'
    } ${getStatusColor()}`}>
      {getStatusIcon()}
      <div className="flex flex-col">
        <div className="text-sm font-medium">
          {!validation.isValid ? 'Invalid Settings' :
           isSaving ? 'Saving...' : 'Settings Saved'}
        </div>
        <div className="text-xs opacity-75 flex items-center gap-2">
          <span>{validation.performanceLevel}</span>
          <span>•</span>
          <span>{validation.riskLevel} risk</span>
          {lastSaved && (
            <>
              <span>•</span>
              <span>{lastSaved.toLocaleTimeString()}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
import { getScrapingManager, SessionState } from '@/lib/scraping-manager';
import LiveSessionStats from './LiveSessionStats';
import AdvancedSettingsSection from './AdvancedSettingsSection';
import QuickTestSection from './QuickTestSection';
import ConfigurationCard from './ConfigurationCard';

// ============================================================================
// CUSTOM HOOK: DIRECT RANGE ACCESSOR (FIXED - prevents infinite loops)
// ============================================================================
const useRangeAccessor = (
  selectedScrapingType: ScrapingTypeConfig,
  databaseStats?: {
    ranges?: {
      device?: { min: number; max: number };
      repository?: { min: number; max: number };
      opsys?: { min: number; max: number };
      processor?: { min: number; max: number };
      vendor?: { min: number; max: number };
    };
  }
) => {
  const { state: scrapingState, actions: scrapingActions } = useScrapingContext();

  // Use refs to prevent infinite loops - store stable values
  const databaseStatsRef = useRef(databaseStats);
  const selectedTypeRef = useRef(selectedScrapingType.type);
  const lastRangeRef = useRef<{ type: string; range: any } | null>(null);

  // Update refs when values actually change
  useEffect(() => {
    databaseStatsRef.current = databaseStats;
  }, [databaseStats]);

  useEffect(() => {
    selectedTypeRef.current = selectedScrapingType.type;
  }, [selectedScrapingType.type]);



  // Calculate range synchronously to avoid race conditions
  const calculatedRange = useMemo(() => {
    if (!databaseStats?.ranges || scrapingState.manualRange?.enabled) return null;

    const typeToRangeKey: Record<string, string> = {
      'devices': 'device',
      'repository': 'repository',
      'opsys': 'opsys',
      'processor': 'processor',
      'vendor': 'vendor'
    };
    const rangeKey = typeToRangeKey[selectedScrapingType.type] || selectedScrapingType.type;
    const rangeData = databaseStats.ranges[rangeKey as keyof typeof databaseStats.ranges];

    if (!rangeData) return null;

    const { min, max } = rangeData;
    const total = max - min + 1;
    return { start: min, end: max, total };
  }, [databaseStats, selectedScrapingType.type, scrapingState.manualRange?.enabled]);

  // Set auto range when calculated range changes
  useEffect(() => {
    if (calculatedRange && !scrapingState.manualRange?.enabled) {
      const needsUpdate = !lastRangeRef.current ||
        lastRangeRef.current.type !== selectedScrapingType.type ||
        JSON.stringify(lastRangeRef.current.range) !== JSON.stringify(calculatedRange);

      if (needsUpdate) {
        console.log(`✅ Setting range for ${selectedScrapingType.type}:`, calculatedRange);
        scrapingActions.setAutoRange(calculatedRange);
        lastRangeRef.current = { type: selectedScrapingType.type, range: calculatedRange };
      }
    }
  }, [calculatedRange, selectedScrapingType.type, scrapingState.manualRange?.enabled, scrapingActions]);

  // Manage calculating state separately
  useEffect(() => {
    const hasData = databaseStats?.ranges && Object.keys(databaseStats.ranges).length > 0;
    const hasRangeData = calculatedRange !== null;

    if (scrapingState.manualRange?.enabled) {
      // Manual mode - no calculation needed
      if (scrapingState.isCalculatingRange) {
        scrapingActions.setCalculatingRange(false);
      }
    } else if (hasData && hasRangeData) {
      // Data loaded and range calculated - stop calculating
      if (scrapingState.isCalculatingRange) {
        scrapingActions.setCalculatingRange(false);
      }
    } else if (hasData && !hasRangeData) {
      // Data loaded but no range data for current type - stop calculating
      if (scrapingState.isCalculatingRange) {
        scrapingActions.setCalculatingRange(false);
      }
    }
  }, [databaseStats?.ranges, calculatedRange, scrapingState.manualRange?.enabled, scrapingState.isCalculatingRange, scrapingActions]);

  return {
    // currentRange removed - was accessing refs during render
  };
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
const getTypeColor = (type: string) => {
  const colors = {
    devices: 'bg-blue-500',
    opsys: 'bg-green-500',
    vendor: 'bg-purple-500',
    processor: 'bg-orange-500',
    repository: 'bg-indigo-500'
  };
  return colors[type as keyof typeof colors] || 'bg-gray-500';
};

const getTypeIcon = (type: string) => {
  const icons = {
    devices: <Smartphone className="h-5 w-5" />,
    opsys: <Package className="h-5 w-5" />,
    vendor: <Building className="h-5 w-5" />,
    processor: <Cpu className="h-5 w-5" />,
    repository: <Database className="h-5 w-5" />
  };
  return icons[type as keyof typeof icons] || <Database className="h-5 w-5" />;
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
interface QuickScrapingActionsSectionProps {
  isDark: boolean;
  selectedScrapingType: ScrapingTypeConfig;
  setSelectedScrapingType: (type: ScrapingTypeConfig) => void;
  updateScrapedData: (
    deviceId: number | string,
    status: 'start' | 'success' | 'error',
    deviceData?: any,
    apiResponseData?: any,
    scrapingType?: ScrapingTypeConfig
  ) => void;
  databaseStats?: {
    ranges?: {
      device?: { min: number; max: number };
      repository?: { min: number; max: number };
      opsys?: { min: number; max: number };
      processor?: { min: number; max: number };
      vendor?: { min: number; max: number };
    };
  };
}

const QuickScrapingActionsSection: React.FC<QuickScrapingActionsSectionProps> = ({
  isDark,
  selectedScrapingType,
  setSelectedScrapingType,
  updateScrapedData,
  databaseStats
}) => {
  const { state: scrapingState, actions: scrapingActions } = useScrapingContext();
  const scrapingManager = getScrapingManager();
  const isMountedRef = useRef(true);
  const [operationInProgress, setOperationInProgress] = useState<'start' | 'pause' | 'resume' | 'stop' | null>(null);

  // Initialize PrismJS
  useEffect(() => {
    // Ensure PrismJS is properly loaded
    if (typeof window !== 'undefined' && Prism) {
      Prism.highlightAll();
    }
  }, []);

  useRangeAccessor(selectedScrapingType, databaseStats);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showMoreSettingsDialog, setShowMoreSettingsDialog] = useState(false);
  const [showStopDialog, setShowStopDialog] = useState(false);

  // Ref to track dialog state without causing useEffect re-runs
  const showMoreSettingsDialogRef = useRef(showMoreSettingsDialog);
  showMoreSettingsDialogRef.current = showMoreSettingsDialog;

  // ============================================================================
  // SETTINGS STATE MANAGEMENT
  // ============================================================================
  const [settings, setSettings] = useState<AdvancedScrapingSettings>(DEFAULT_ADVANCED_SETTINGS);
  const [settingsValidation, setSettingsValidation] = useState<ValidationResult | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [lastSettingsSaved, setLastSettingsSaved] = useState<Date | null>(null);
  const [isApplyingSettings, setIsApplyingSettings] = useState(false);

  // Load initial settings from database
  useEffect(() => {
    const abortController = new AbortController();

    const loadInitialSettings = async () => {
      try {
        const savedSettings = await scrapingSettingsManager.loadSettings(abortController.signal);
        if (!abortController.signal.aborted) {
          setSettings(savedSettings);
          setSettingsValidation(validateSettings(savedSettings));
          console.log('✅ Loaded initial settings:', savedSettings);
        }
      } catch (error) {
        if (!abortController.signal.aborted) {
          console.warn('Failed to load initial settings, using defaults:', error);
          setSettings(DEFAULT_ADVANCED_SETTINGS);
          setSettingsValidation(validateSettings(DEFAULT_ADVANCED_SETTINGS));
        }
      }
    };

    loadInitialSettings();

    return () => {
      abortController.abort();
    };
  }, []);

  // Auto-save settings with debouncing (1 second delay)
  // Add extra delay when dialog is open to ensure animations complete
  useEffect(() => {
    if (!settingsValidation) return;

    const baseDelay = 1000;
    const extraDelay = showMoreSettingsDialogRef.current ? 2000 : 0;
    const totalDelay = baseDelay + extraDelay;

    const timeout = setTimeout(async () => {
      setIsSavingSettings(true);
      try {
        const success = await scrapingSettingsManager.saveSettings(settings);
        if (success) {
          setLastSettingsSaved(new Date());
          console.log('✅ Settings auto-saved:', settings);
        } else {
          console.error('❌ Failed to auto-save settings');
        }
      } catch (error) {
        console.error('❌ Exception during auto-save:', error);
      }
      setIsSavingSettings(false);
    }, totalDelay);

    return () => clearTimeout(timeout);
  }, [settings, settingsValidation]);

  // Update validation when settings change
  useEffect(() => {
    const validation = validateSettings(settings);
    setSettingsValidation(validation);
  }, [settings]);

  // Backward compatibility getters
  const delay = settings.delay;
  const maxRetries = settings.maxRetries;
  const timeout = settings.timeout;
  const concurrentRequests = settings.concurrentRequests;
  const enableCircuitBreaker = settings.enableCircuitBreaker;

  // Backward compatibility setters
  const setDelay = (value: number) => setSettings(prev => ({ ...prev, delay: value }));
  const setMaxRetries = (value: number) => setSettings(prev => ({ ...prev, maxRetries: value }));
  const setTimeoutValue = (value: number) => setSettings(prev => ({ ...prev, timeout: value }));
  const setConcurrentRequests = (value: number) => setSettings(prev => ({ ...prev, concurrentRequests: value }));
  const setEnableCircuitBreaker = (value: boolean) => setSettings(prev => ({ ...prev, enableCircuitBreaker: value }));

  const [singleDeviceTestId, setSingleDeviceTestId] = useState('');
  const [isTestingDevice, setIsTestingDevice] = useState(false);
  const [isRefreshingRange, setIsRefreshingRange] = useState(false);
  const [freshStartMode, setFreshStartMode] = useState(false);

  // Test result state
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    data?: any;
    timestamp: Date;
    type?: string;
    typeLabel?: string;
    testId?: number;
  } | null>(null);

  const [showApiDataDialog, setShowApiDataDialog] = useState(false);

  const testPlaceholder = React.useMemo(() =>
    `Test ${selectedScrapingType.label.toLowerCase().slice(0, -1)} ID`,
  [selectedScrapingType.label]);

  // Helper to check if range data exists for current type
  const hasCurrentRangeData = React.useMemo(() => {
    if (!databaseStats?.ranges) return false;

    const typeToRangeKey: Record<string, string> = {
      'devices': 'device',
      'repository': 'repository',
      'opsys': 'opsys',
      'processor': 'processor',
      'vendor': 'vendor'
    };

    const rangeKey = typeToRangeKey[selectedScrapingType.type] || selectedScrapingType.type;
    const rangeData = databaseStats.ranges[rangeKey as keyof typeof databaseStats.ranges];

    return !!rangeData;
  }, [databaseStats, selectedScrapingType.type]);

  const handleTestSingleDevice = useCallback(async () => {
    if (!singleDeviceTestId || isTestingDevice) return;
    const testId = parseInt(singleDeviceTestId);
    if (isNaN(testId) || testId <= 0) {
      toast.error('Masukkan ID yang valid');
      return;
    }

    setIsTestingDevice(true);
    setTestResult(null); // Clear previous result

    const abortController = new AbortController();
    const startTime = Date.now();

    try {
      // DRY RUN MODE: Test tanpa menyimpan ke database
      const response = await fetch(
        `/api/scraper/${selectedScrapingType.type}?${selectedScrapingType.idParam}=${testId}&saveToDatabase=false`,
        { signal: abortController.signal }
      );

      if (abortController.signal.aborted) return;

      const result = await response.json();
      const duration = Date.now() - startTime;

      // Store test result for UI display
      const testResultData = {
        success: response.ok && result.success,
        message: result.message || (response.ok && result.success
          ? `✅ Test berhasil - ${selectedScrapingType.label} ID ${testId} dapat di-scrape (tidak disimpan ke database)`
          : `❌ Gagal test ID ${testId}: ${result.error || 'Unknown error'}`),
        data: result.data,
        type: selectedScrapingType.type,
        typeLabel: selectedScrapingType.label,
        testId: testId,
        timestamp: new Date()
      };

      setTestResult(testResultData);

      // Show toast notification
      if (response.ok && result.success) {
        toast.success(`✅ Test berhasil - ${selectedScrapingType.label} ID ${testId} dapat di-scrape`);
      } else {
        toast.error(`❌ Gagal test ID ${testId}: ${result.error || 'Unknown error'}`);
      }
    } catch (error) {
      if (!abortController.signal.aborted) {
        const errorMessage = error instanceof Error ? error.message : 'Network error saat testing';
        setTestResult({
          success: false,
          message: `❌ Network error: ${errorMessage}`,
          timestamp: new Date()
        });
        toast.error('Network error saat testing');
      }
    } finally {
      if (!abortController.signal.aborted) {
        setIsTestingDevice(false);
      }
    }
  }, [singleDeviceTestId, isTestingDevice, selectedScrapingType]);

  const sessionData = React.useMemo(() => {
    const contextSession = scrapingState.session;

    if (!contextSession) {
      return {
        currentItemId: 0,
        processedItems: 0,
        successfulItems: 0,
        failedItems: 0,
        isPaused: false,
        sessionId: '',
        activeWorkers: 0,
        totalItems: 0,
        concurrentRequests: concurrentRequests
      };
    }

    return {
      currentItemId: contextSession.currentItemId || 0,
      processedItems: contextSession.processedItems || 0,
      successfulItems: contextSession.successfulItems || 0,
      failedItems: contextSession.failedItems || 0,
      isPaused: contextSession.isPaused || false,
      sessionId: contextSession.sessionId || '',
      activeWorkers: contextSession.activeWorkers || 0,
      totalItems: contextSession.totalItems || 0,
      concurrentRequests: contextSession.concurrentRequests || concurrentRequests
    };
  }, [scrapingState.session, concurrentRequests]);

  const isRunning = scrapingState.session?.isActive || false;

  // Calculate status counts from batch progress (debounced)
  const statusCounts = React.useMemo(() => {
    const counts = {
      pending: 0,
      running: 0,
      success: 0,
      failed: 0,
      retrying: 0,
      timeout: 0
    };

    if (scrapingState.session?.batchProgress) {
      const { currentBatch, batchStatus } = scrapingState.session.batchProgress;
      currentBatch.forEach(itemId => {
        const status = batchStatus[itemId] || 'pending';
        counts[status]++;
      });
    }

    return counts;
  }, [scrapingState.session?.batchProgress]);

  // Calculate if all items in current batch are successful (similar to BatchProgressDisplay)
  const allSuccessful = React.useMemo(() => {
    if (!scrapingState.session?.batchProgress) return false;

    const { currentBatch } = scrapingState.session.batchProgress;
    return statusCounts.success === currentBatch.length &&
           statusCounts.failed === 0 &&
           statusCounts.running === 0 &&
           statusCounts.retrying === 0 &&
           statusCounts.timeout === 0;
  }, [scrapingState.session?.batchProgress, statusCounts]);

  // Auto-clear session when ALL items are done running (for stop dialog)
  // Only stop when the entire session is complete, not just current batch
  useEffect(() => {
    // Only auto-stop if dialog is NOT currently open and session is active
    if (!showStopDialog && scrapingState.session?.isActive && !scrapingState.session?.isPaused) {
      const totalProcessed = scrapingState.session?.processedItems || 0;
      const totalItems = scrapingState.session?.totalItems || 0;
      const isSessionComplete = totalProcessed >= totalItems && totalItems > 0;

      // Only auto-stop when ENTIRE session is complete, not just current batch
      if (isSessionComplete && statusCounts.running === 0) {
        console.log('🛑 Auto-stopping session: ALL items processed');
        // Clear session and close dialog
        scrapingActions.endSession();
        toast.success('Session completed - all items processed');
      }
    }
  }, [statusCounts.running, showStopDialog, scrapingState.session?.isActive, scrapingState.session?.isPaused, scrapingState.session?.processedItems, scrapingState.session?.totalItems, scrapingActions]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      // Cleanup on unmount - force cleanup any pending operations
      if (scrapingManager) {
        scrapingManager.forceCleanup();
      }
    };
  }, [scrapingManager
]);

  // Automatic resource cleanup for completed/failed sessions
  useEffect(() => {
    if (!scrapingState.session) return;

    const session = scrapingState.session;
    const isCompleted = !session.isActive && !session.isPaused;

    if (isCompleted) {
      // Schedule cleanup after 5 minutes for completed sessions
      const cleanupTimer = setTimeout(() => {
        if (!isMountedRef.current) return; // Component unmounted

        console.log(`🧹 Auto-cleanup: Removing completed session ${session.sessionId}`);

        // Force cleanup in manager if session still exists
        const managerSession = scrapingManager.getSession(session.sessionId);
        if (managerSession && ['completed', 'failed', 'stopped'].includes(managerSession.status)) {
          scrapingManager.forceCleanup();
        }
      }, 5 * 60 * 1000); // 5 minutes

      return () => clearTimeout(cleanupTimer);
    }
  }, [scrapingState.session?.isActive, scrapingState.session?.isPaused, scrapingState.session?.sessionId, scrapingManager, scrapingState.session]);

  // ============================================================================
  // FIXED: Direct ScrapingManager calls (no API routes)
  // ============================================================================

  const handleStartOrResume = async () => {
    if (operationInProgress) return; // Prevent concurrent operations

    // SAFETY CHECK: Prevent double batch progress if session is still running
    const runningSession = Array.from(scrapingManager.getAllSessions()).find(
      s => s.type === selectedScrapingType.type && s.status === SessionState.RUNNING
    );

    if (runningSession) {
      toast.error('Session masih berjalan. Tunggu hingga selesai atau stop terlebih dahulu.');
      return;
    }

    setOperationInProgress('start');

    // Validate settings
    if (!settingsValidation) {
      toast.error('Settings validation belum selesai. Tunggu sebentar...');
      return;
    }

    if (!settingsValidation.isValid) {
      const errorMessages = settingsValidation.errors.slice(0, 2).join(', ');
      toast.error(`Invalid settings: ${errorMessages}${settingsValidation.errors.length > 2 ? '...' : ''}`);
      return;
    }

    // Force save settings
    setIsSavingSettings(true);
    try {
      const saveSuccess = await scrapingSettingsManager.saveSettings(settings);
      setIsSavingSettings(false);

      if (!saveSuccess) {
        toast.error('Gagal menyimpan settings. Coba lagi.');
        return;
      }

      setLastSettingsSaved(new Date());
      console.log('✅ Settings tersimpan sebelum start scraping:', settings);
    } catch {
      setIsSavingSettings(false);
      toast.error('Error menyimpan settings');
      return;
    }

    // Validate range
    if (!scrapingState.autoRange && !scrapingState.manualRange?.enabled) {
      toast.error('Tunggu perhitungan range atau atur range manual');
      return;
    }

    const startId = scrapingState.manualRange?.enabled
      ? parseInt(scrapingState.manualRange.start)
      : (scrapingState.autoRange?.start || 1);

    const endId = scrapingState.manualRange?.enabled
      ? parseInt(scrapingState.manualRange.end)
      : (scrapingState.autoRange?.end || 1000);

    if (isNaN(startId) || isNaN(endId) || startId > endId) {
      toast.error('Range ID tidak valid');
      return;
    }

    try {
      const totalItems = endId - startId + 1;

      // Update ScrapingManager config
      scrapingManager.updateConfig({
        limiter: {
          maxConcurrent: settings.concurrentRequests,
          minTime: settings.delay * 1000,
          reservoir: 50,
          reservoirRefreshAmount: 5,
          reservoirRefreshInterval: 2000,
          highWater: 100
        },
        maxRetries: settings.maxRetries,
        requestTimeout: settings.timeout * 1000,
        circuitBreakerThreshold: settings.enableCircuitBreaker ? 5 : 0
      });

      // ✅ FIXED: Direct call to ScrapingManager (client-side)
      console.log('🚀 Starting session via ScrapingManager (client-side)...');

      // Check if there's a stopped session that we can resume or start fresh from
      const hasStoppedSession = Array.from(scrapingManager.getAllSessions()).some(
        s => s.type === selectedScrapingType.type && s.status === SessionState.STOPPED
      );

      const session = await scrapingManager.startSession({
        type: selectedScrapingType.type,
        startId,
        endId,
        config: {
          maxConcurrent: settings.concurrentRequests,
          minTime: settings.delay * 1000,
          reservoir: 50,
          reservoirRefreshAmount: 5,
          reservoirRefreshInterval: 2000,
          highWater: 100
        }
      }, freshStartMode && hasStoppedSession ? true : false);

      // Update context state - order is important!
      console.log('🗂️ Updating context state...');
      scrapingActions.startSession(
        session.sessionId,
        totalItems,
        selectedScrapingType.type,
        settings.concurrentRequests
      );

      // Small delay to ensure state update propagates
      await new Promise(resolve => setTimeout(resolve, 10));

      scrapingActions.updateSession({
        concurrentRequests: settings.concurrentRequests,
        settings: settings
      });

      console.log('✅ Context state updated, session should now be active');

      toast.success(
        `Started scraping with ${settings.concurrentRequests} concurrent requests, ` +
        `${settings.delay}s delay (${settingsValidation.performanceLevel} • ${settingsValidation.riskLevel} risk)`
      );

    } catch (error: any) {
      console.error('❌ Error starting session:', error);
      toast.error(`Gagal memulai sesi: ${error.message}`);
    } finally {
      setOperationInProgress(null);
    }
  };

  // ✅ FIXED: Direct ScrapingManager call (no API)
  const handlePause = async () => {
    if (operationInProgress) return; // Prevent concurrent operations

    setOperationInProgress('pause');

    const sessionId = scrapingState.session?.sessionId;
    if (!sessionId) return;

    try {
      console.log(`⏸️ Pausing session directly via ScrapingManager: ${sessionId}`);

      // ✅ Direct call to ScrapingManager (no fetch API)
      const paused = await scrapingManager.pauseSession(sessionId);

      if (paused) {
        toast.success('Sesi dijeda');
        console.log('✅ Pause successful, updating state');

        // Update context state
        scrapingActions.updateSession({
          isPaused: true
        });


      } else {
        console.error('❌ Pause failed - session not found or not running');
        toast.error('Gagal menjeda sesi');
      }
    } catch (error: any) {
      console.error('❌ Pause error:', error);
      toast.error('Error saat pause');
    } finally {
      setOperationInProgress(null);
    }
  };

  // ✅ FIXED: Direct ScrapingManager call (no API)
  const handleResume = async () => {
    if (operationInProgress) return; // Prevent concurrent operations

    setOperationInProgress('resume');

    const sessionId = scrapingState.session?.sessionId;
    if (!sessionId) return;

    try {
      console.log(`▶️ Resuming session directly via ScrapingManager: ${sessionId}`);

      // ✅ Direct call to ScrapingManager (no fetch API)
      const resumed = await scrapingManager.resumeSession(sessionId);

      if (resumed) {
        toast.success('Sesi dilanjutkan');
        console.log('✅ Resume successful, updating state');

        // Update context state
        scrapingActions.updateSession({
          isPaused: false
        });


      } else {
        console.error('❌ Resume failed - session not found or not paused');
        toast.error('Gagal melanjutkan sesi');
      }
    } catch (error: any) {
      console.error('❌ Resume error:', error);
      toast.error('Error saat resume');
    } finally {
      setOperationInProgress(null);
    }
  };

  // ✅ FIXED: Direct ScrapingManager call (already correct)
  const handleStopSession = async () => {
    if (operationInProgress) return; // Prevent concurrent operations

    setOperationInProgress('stop');

    const sessionId = scrapingState.session?.sessionId;
    if (!sessionId) return;

    try {
      console.log(`🛑 Stopping session directly via ScrapingManager: ${sessionId}`);

      // ✅ Direct call to ScrapingManager
      const stopped = await scrapingManager.stopSession(sessionId);

      if (stopped) {
        toast.success('Sesi dihentikan');
        console.log('✅ Stop successful, cleaning up state');

        // End session in context
        scrapingActions.endSession();
      } else {
        console.error('❌ Stop failed - session not found');
        toast.error('Gagal menghentikan sesi');
      }
    } catch (error: any) {
      console.error('❌ Stop error:', error);
      toast.error('Error saat stop');
    } finally {
      setOperationInProgress(null);
      // Keep dialog open during loading, only close on success
      if (!operationInProgress) {
        setShowStopDialog(false);
      }
    }
  };

  const handleResetToBalanced = () => {
    // Toast notification for reset action (animation handled by animateToDefault)
    toast.success('Reset ke default settings');
  };

  const handleApplySettings = async () => {
    if (isApplyingSettings) return;

    setIsApplyingSettings(true);
    try {
      const success = await scrapingSettingsManager.saveSettings(settings);
      if (success) {
        setLastSettingsSaved(new Date());
        toast.success('Settings berhasil disimpan');
        console.log('✅ Settings manually saved:', settings);
        // Close dialog after successful save
        setShowMoreSettingsDialog(false);
      } else {
        toast.error('Gagal menyimpan settings');
      }
    } catch (error) {
      console.error('❌ Exception during manual save:', error);
      toast.error('Error saat menyimpan settings');
    }
    setIsApplyingSettings(false);
  };

  const handleResetToDefault = () => {
    // Show toast notification for reset action
    toast.success('Reset ke default settings');
  };

  const handleRefreshRangeData = useCallback(async () => {
    if (isRefreshingRange) return;

    setIsRefreshingRange(true);
    const abortController = new AbortController();

    try {
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
      const category = selectedScrapingType.type === 'devices' ? 'device' : selectedScrapingType.type;

      const response = await fetch(`${baseUrl}/api/scraper/latest/force/${category}`, {
        method: 'POST',
        signal: abortController.signal
      });

      if (abortController.signal.aborted) return;

      const result = await response.json();

      if (response.ok && result.success) {
        toast.success(`Successfully refreshed ${selectedScrapingType.label} data (${result.data.result.totalFound} items found)`);

        try {
          const dashboardResponse = await fetch(`${baseUrl}/api/admin/scraper/dashboard-stats`, {
            signal: abortController.signal
          });

          if (abortController.signal.aborted) return;

          if (dashboardResponse.ok) {
            const dashboardData = await dashboardResponse.json();
            if (updateScrapedData) {
              updateScrapedData('dashboard_refresh', 'success', null, dashboardData);
            }
          }
        } catch (dashboardError) {
          if (!abortController.signal.aborted) {
            console.warn('Failed to refresh dashboard stats:', dashboardError);
          }
        }
      } else {
        if (!abortController.signal.aborted) {
          toast.error(`Failed to refresh ${selectedScrapingType.label}: ${result.error || 'Unknown error'}`);
        }
      }
    } catch {
      if (!abortController.signal.aborted) {
        toast.error(`Network error during ${selectedScrapingType.label} refresh`);
      }
    } finally {
      if (!abortController.signal.aborted) {
        setIsRefreshingRange(false);
      }
    }
  }, [isRefreshingRange, selectedScrapingType, updateScrapedData]);

  // Supporting MetricCard Component
interface MetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  variant: 'success' | 'blue' | 'purple' | 'amber' | 'destructive';
}

function MetricCard({ label, value, icon: Icon, variant }: MetricCardProps) {
  const variantStyles = {
    success: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    amber: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    destructive: 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  };

  return (
    <div className={`p-3 rounded-lg border ${variantStyles[variant]}`}>
      <div className="flex items-center justify-between mb-1.5">
        <Icon className="h-4 w-4 opacity-80" />
        <Badge variant="outline" className="text-[10px] h-5 px-1.5">
          {label}
        </Badge>
      </div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}


// JSONViewer Component with PrismJS highlighting
interface JSONViewerProps {
  data: any;
  isDark: boolean;
}

const JSONViewer: React.FC<JSONViewerProps> = ({ data, isDark }) => {
  const jsonString = JSON.stringify(data, null, 2);

  // Use PrismJS to highlight the JSON
  const highlightedCode = Prism.highlight(jsonString, Prism.languages.json, 'json');

  return (
    <div className={`relative ${isDark ? 'dark' : ''}`}>
      <pre className={`overflow-auto max-h-96 rounded-lg ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <code
          className="language-json block p-4 text-sm font-mono leading-relaxed"
          dangerouslySetInnerHTML={{ __html: highlightedCode }}
        />
      </pre>
    </div>
  );
};

// Helper functions
const calculateObjectDepth = (obj: unknown): number => {
  const getDepth = (obj: unknown, depth = 0): number => {
    if (typeof obj !== 'object' || obj === null) return depth;
    if (Array.isArray(obj)) {
      return Math.max(...obj.map(item => getDepth(item, depth + 1)), depth);
    }
    return Math.max(...Object.values(obj as Record<string, unknown>).map(value => getDepth(value, depth + 1)), depth);
  };
  return getDepth(obj);
};

const getLineCount = (data: unknown): number => {
  return JSON.stringify(data, null, 2).split('\n').length;
};

const getDataTypeLabel = (data: unknown): string => {
  if (Array.isArray(data)) {
    return `${data.length} items`;
  }
  if (typeof data === 'object' && data !== null) {
    const keys = Object.keys(data as Record<string, unknown>);
    return `${keys.length} properties`;
  }
  return typeof data;
};

const downloadJSON = (data: unknown, filename: string): void => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <div className="space-y-8">
      {/* HEADER WITH STATUS BAR */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className={`text-3xl font-bold tracking-tight bg-linear-to-r bg-clip-text text-transparent ${
              isDark ? 'from-slate-100 to-gray-400' : 'from-gray-900 to-gray-600'
            }`}>
              Data Scraper Dashboard
            </h1>
            <p className={`${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
              Professional data extraction and management interface
            </p>
          </div>
          <div className="flex items-center gap-3">
            <SettingsStatus
              validation={settingsValidation}
              isSaving={isSavingSettings}
              lastSaved={lastSettingsSaved}
              isDark={isDark}
            />
            <Badge
              variant={isRunning ? "default" : "outline"}
              className={`px-4 py-2 rounded-full ${
                isRunning ? 'bg-linear-to-r from-green-500 to-emerald-600' : 'border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className={`h-2.5 w-2.5 rounded-full ${
                  isRunning ? 'bg-white animate-pulse' : 'bg-gray-400'
                }`} />
                <span className="font-semibold">{isRunning ? 'Active Session' : 'Ready'}</span>
              </div>
            </Badge>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Info className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Real-time scraping dashboard</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
        <Separator className={`bg-linear-to-r from-transparent to-transparent ${
          isDark ? 'via-slate-700' : 'via-gray-200'
        }`} />
      </div>
      <div className="grid gap-8 lg:grid-cols-3 relative min-h-screen">
        {/* LEFT COLUMN - MAIN CONTROLS */}
        <div className="lg:col-span-2 space-y-8">
          {/* CONFIGURATION CARD */}
          <ConfigurationCard
            isDark={isDark}
            selectedScrapingType={selectedScrapingType}
            setSelectedScrapingType={setSelectedScrapingType}
            databaseStats={databaseStats}
            settings={settings}
            setDelay={setDelay}
            settingsValidation={settingsValidation}
            isRunning={isRunning}
            handleResetToBalanced={handleResetToBalanced}
            setShowMoreSettingsDialog={setShowMoreSettingsDialog}
            showMoreSettingsDialog={showMoreSettingsDialog}
            maxRetries={maxRetries}
            setMaxRetries={setMaxRetries}
            timeout={timeout}
            setTimeoutValue={setTimeoutValue}
            concurrentRequests={concurrentRequests}
            setConcurrentRequests={setConcurrentRequests}
            enableCircuitBreaker={enableCircuitBreaker}
            setEnableCircuitBreaker={setEnableCircuitBreaker}
            singleDeviceTestId={singleDeviceTestId}
            setSingleDeviceTestId={setSingleDeviceTestId}
            isTestingDevice={isTestingDevice}
            handleTestSingleDevice={handleTestSingleDevice}
            testResult={testResult}
            showApiDataDialog={showApiDataDialog}
            setShowApiDataDialog={setShowApiDataDialog}
            showAdvanced={showAdvanced}
            setShowAdvanced={setShowAdvanced}
            handleRefreshRangeData={handleRefreshRangeData}
            isRefreshingRange={isRefreshingRange}
            isSavingSettings={isSavingSettings}
            lastSettingsSaved={lastSettingsSaved}
            handleApplySettings={handleApplySettings}
            handleResetToDefault={handleResetToDefault}
            isApplyingSettings={isApplyingSettings}
          />
          {/* LIVE SESSION STATISTICS */}
          {isRunning && scrapingState.session && (
            <LiveSessionStats
              session={{
                sessionId: scrapingState.session.sessionId,
                isActive: scrapingState.session.isActive,
                isPaused: scrapingState.session.isPaused,
                isPausing: operationInProgress === 'pause', // Add pause operation flag
                totalItems: scrapingState.session.totalItems,
                processedItems: scrapingState.session.processedItems,
                successfulItems: scrapingState.session.successfulItems,
                failedItems: scrapingState.session.failedItems,
                currentItemId: scrapingState.session.currentItemId,
                startTime: scrapingState.session.startTime,
                endTime: scrapingState.session.endTime,
                type: scrapingState.session.type,
                concurrentRequests: scrapingState.session.concurrentRequests,
                activeWorkers: scrapingState.session.activeWorkers,
                settings: settings
              }}
              delay={delay}
              isDark={isDark}
            />
          )}
        </div>
        {/* RIGHT COLUMN - CONTROL PANEL */}
<div className="space-y-8 sticky top-8 place-self-start">
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, ease: "easeOut" }}
  >
    <Card className={`border-0 shadow-lg rounded-2xl overflow-hidden h-fit ${
      isDark ? 'bg-slate-900/98 border-slate-700/70' : 'bg-white/98 border-gray-200/70'
    }`}>
      <motion.div
        className={`h-2 ${isDark
            ? 'bg-linear-to-r from-gray-700 to-gray-900'
            : 'bg-linear-to-r from-gray-900 to-gray-700'
        }`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
      />
      <CardHeader className="pb-6">
        <CardTitle className="text-xl flex items-center gap-3">
          <motion.div
            className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800"
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            <ZapIcon className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </motion.div>
          Session Controls
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {isRunning ? (
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                size="lg"
                variant="outline"
                className="w-full h-14 border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl"
                onClick={sessionData.isPaused ? handleResume : handlePause}
                disabled={!isRunning || operationInProgress !== null}
              >
                {/* Smart button state based on session and batch progress */}
                {operationInProgress === 'pause' || (sessionData.isPaused && !allSuccessful) ? (
                  /* Still pausing or paused but batch still processing */
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <Loader2 className="h-5 w-5 mr-3" />
                    </motion.div>
                    Pausing...
                  </>
                ) : sessionData.isPaused && allSuccessful ? (
                  /* Paused and batch fully completed - show resume button */
                  <>
                    <PlayCircle className="h-5 w-5 mr-3" />
                    Resume Session
                  </>
                ) : (
                  /* Normal pause button */
                  <>
                    <PauseCircle className="h-5 w-5 mr-3" />
                    Pause Session
                  </>
                )}
              </Button>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.4 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Dialog open={showStopDialog} onOpenChange={setShowStopDialog}>
  <DialogTrigger asChild>
    <Button
      size="lg"
      variant="destructive"
      className="w-full h-14 rounded-xl"
    >
      <StopCircle className="h-5 w-5 mr-3" />
      Hentikan Sesi
    </Button>
  </DialogTrigger>
  <AnimatePresence>
    {showStopDialog && (
      <DialogContent
        className={`rounded-2xl max-w-2xl ${isDark ? 'bg-slate-900' : 'bg-white'}`}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 50 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <DialogHeader>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.1, ease: "easeOut" }}
            >
              <DialogTitle className="flex items-center gap-3">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20, delay: 0.15 }}
                >
                  <AlertOctagonIcon className="h-6 w-6 text-red-500" />
                </motion.div>
                <span className="text-xl font-bold">Konfirmasi Penghentian Sesi</span>
              </DialogTitle>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.2, ease: "easeOut" }}
            >
              <DialogDescription className="pt-2 text-base">
                Apakah Anda yakin ingin menghentikan sesi scraping yang sedang berjalan?
              </DialogDescription>
            </motion.div>
          </DialogHeader>

          {/* Session Statistics */}
          <motion.div
            className="py-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25, ease: "easeOut" }}
          >
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Statistik Sesi Saat Ini
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <motion.div
                  className={`p-4 rounded-xl border ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-gray-50 border-gray-200'}`}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">Berhasil</span>
                  </div>
                  <div className="text-2xl font-bold text-green-600">{sessionData.successfulItems}</div>
                  <div className="text-xs text-muted-foreground">item berhasil diproses</div>
                </motion.div>

                <motion.div
                  className={`p-4 rounded-xl border ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-gray-50 border-gray-200'}`}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm font-medium">Gagal</span>
                  </div>
                  <div className="text-2xl font-bold text-red-600">{sessionData.failedItems}</div>
                  <div className="text-xs text-muted-foreground">item gagal diproses</div>
                </motion.div>

                <motion.div
                  className={`p-4 rounded-xl border ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-gray-50 border-gray-200'}`}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="h-4 w-4 text-blue-500" />
                    <span className="text-sm font-medium">Diproses</span>
                  </div>
                  <div className="text-2xl font-bold text-blue-600">{sessionData.processedItems}</div>
                  <div className="text-xs text-muted-foreground">dari {sessionData.totalItems} total</div>
                </motion.div>

                <motion.div
                  className={`p-4 rounded-xl border ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-gray-50 border-gray-200'}`}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Server className="h-4 w-4 text-purple-500" />
                    <span className="text-sm font-medium">Worker Aktif</span>
                  </div>
                  <div className="text-2xl font-bold text-purple-600">{sessionData.activeWorkers}</div>
                  <div className="text-xs text-muted-foreground">konkurensi {sessionData.concurrentRequests}</div>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Warning Alert */}
          <motion.div
            className="py-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
          >
            <Alert variant="destructive" className="border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-800">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 25, delay: 0.35 }}
              >
                <AlertTriangle className="h-5 w-5" />
              </motion.div>
              <AlertDescription className="text-sm">
                <strong>Peringatan:</strong> Menghentikan sesi akan menghentikan proses scraping secara permanen.
                Data yang sudah berhasil di-scrape akan tetap tersimpan, namun statistik dan progress sesi saat ini akan hilang.
              </AlertDescription>
            </Alert>
          </motion.div>

          {/* Save Progress Option */}
          <motion.div
            className="py-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35, ease: "easeOut" }}
          >
            <div className={`p-4 rounded-xl border-2 border-dashed ${isDark ? 'border-slate-600 bg-slate-800/30' : 'border-gray-300 bg-gray-50'}`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-900/50' : 'bg-blue-100'}`}>
                  <Download className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <h5 className="font-medium text-sm">Simpan Progress Sebelum Stop</h5>
                  <p className="text-xs text-muted-foreground">Unduh laporan progress sesi saat ini</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs"
                  onClick={() => {
                    // Export session progress to JSON
                    const exportData = {
                      sessionId: sessionData.sessionId,
                      type: selectedScrapingType.type,
                      exportedAt: new Date().toISOString(),
                      sessionStats: {
                        totalItems: sessionData.totalItems,
                        processedItems: sessionData.processedItems,
                        successfulItems: sessionData.successfulItems,
                        failedItems: sessionData.failedItems,
                        activeWorkers: sessionData.activeWorkers,
                        concurrentRequests: sessionData.concurrentRequests
                      },
                      timeStats: {
                        startTime: scrapingState.session?.startTime ? new Date(scrapingState.session.startTime).toISOString() : null,
                        currentTime: new Date().toISOString(),
                        duration: scrapingState.session?.startTime
                          ? `${Math.floor((Date.now() - scrapingState.session.startTime) / 60000)} menit ${Math.floor(((Date.now() - scrapingState.session.startTime) % 60000) / 1000)} detik`
                          : null
                      },
                      settings: {
                        delay: settings.delay,
                        maxRetries: settings.maxRetries,
                        timeout: settings.timeout,
                        concurrentRequests: settings.concurrentRequests,
                        enableCircuitBreaker: settings.enableCircuitBreaker
                      }
                    };

                    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `scraping-session-${sessionData.sessionId.slice(0, 8)}-${new Date().toISOString().split('T')[0]}.json`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);

                    toast.success('Progress sesi berhasil diekspor');
                  }}
                >
                  <Download className="h-3 w-3 mr-1" />
                  Ekspor JSON
                </Button>
              </div>
            </div>
          </motion.div>

          <DialogFooter className="gap-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.4, ease: "easeOut" }}
              whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.95, transition: { duration: 0.1 } }}
            >
              <Button
                variant="outline"
                onClick={() => setShowStopDialog(false)}
                className="px-6"
              >
                Batal
              </Button>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.45, ease: "easeOut" }}
              whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.95, transition: { duration: 0.1 } }}
            >
              <Button
                variant="destructive"
                onClick={handleStopSession}
                disabled={operationInProgress === 'stop'}
                className="px-6 bg-red-600 hover:bg-red-700"
              >
                {operationInProgress === 'stop' ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Loader2 className="h-4 w-4 mr-2" />
                    </motion.div>
                    Menghentikan...
                  </>
                ) : (
                  <>
                    <StopCircle className="h-4 w-4 mr-2" />
                    Hentikan Sesi
                  </>
                )}
              </Button>
            </motion.div>
          </DialogFooter>
        </motion.div>
      </DialogContent>
    )}
  </AnimatePresence>
</Dialog>
            </motion.div>
          </div>
        ) : (() => {
          // Check if there's a stopped session for current type
          const hasStoppedSession = Array.from(scrapingManager.getAllSessions()).some(
            s => s.type === selectedScrapingType.type && s.status === SessionState.STOPPED
          );
          return (
            <div className="space-y-4">
              {hasStoppedSession && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className={`p-4 border rounded-xl bg-linear-to-br ${
                    isDark
                      ? 'from-amber-950/20 to-orange-950/20 border-amber-800/50'
                      : 'from-amber-50 to-orange-50 border-amber-200/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <motion.div
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.5, ease: "easeInOut" }}
                      >
                        <RefreshCw className={`h-4 w-4 ${isDark ? 'text-amber-400' : 'text-amber-600'}`} />
                      </motion.div>
                      <span className={`text-sm font-semibold ${isDark ? 'text-amber-200' : 'text-amber-800'}`}>
                        Previous Session Found
                      </span>
                    </div>
                    <Badge variant="outline" className="text-xs bg-amber-100 text-amber-700 border-amber-300">
                      Stopped
                    </Badge>
                  </div>
                  <div className="space-y-3">
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      Found a stopped session for {selectedScrapingType.label.toLowerCase()}.
                      Choose how to start:
                    </p>
                    <motion.div
                      className="flex items-center justify-between"
                      whileHover={{ backgroundColor: isDark ? '#334155' : '#f3f4f6' }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          id="resume-mode"
                          name="start-mode"
                          checked={!freshStartMode}
                          onChange={() => setFreshStartMode(false)}
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label htmlFor="resume-mode" className={`text-sm font-medium ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                          Resume Session
                        </label>
                      </div>
                      <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                        Continue from last position
                      </span>
                    </motion.div>
                    <motion.div
                      className="flex items-center justify-between"
                      whileHover={{ backgroundColor: isDark ? '#334155' : '#f3f4f6' }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          id="fresh-start-mode"
                          name="start-mode"
                          checked={freshStartMode}
                          onChange={() => setFreshStartMode(true)}
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label htmlFor="fresh-start-mode" className={`text-sm font-medium ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                          Fresh Start
                        </label>
                      </div>
                      <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                        Reset stats, continue range
                      </span>
                    </motion.div>
                  </div>
                </motion.div>
              )}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.5 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  size="lg"
                  className="w-full h-14 bg-linear-to-r from-blue-600 to-indigo-600 text-white rounded-xl"
                  onClick={handleStartOrResume}
                  disabled={!scrapingState.autoRange && !scrapingState.manualRange?.enabled}
                >
                  <Play className="h-5 w-5 mr-3" />
                  {hasStoppedSession
                    ? (freshStartMode ? 'Start Fresh Session' : 'Resume Previous Session')
                    : 'Start Scraping Session'}
                </Button>
              </motion.div>
              <div className="text-center">
                <div className="text-xs text-muted-foreground">
                  {!scrapingState.autoRange && !scrapingState.manualRange?.enabled
                    ? '⏳ Fetching range from API...'
                    : hasStoppedSession
                      ? (freshStartMode ? '🆕 Will reset statistics and continue from last processed ID' : '🔄 Will resume from last position')
                      : '✅ Ready to start'}
                </div>
              </div>
            </div>
          );
        })()}
        <motion.div
          className="pt-6 border-t space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.7 }}
        >
          <div className="space-y-3">
            <motion.h4
              className="text-sm font-semibold text-muted-foreground"
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.8 }}
            >
              SESSION INFO
            </motion.h4>
            <div className="space-y-3">
              <motion.div
                className="flex items-center justify-between"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.85 }}
              >
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                  <span className="text-sm">Status</span>
                </div>
                <Badge variant={isRunning ? "default" : "secondary"}>
                  {isRunning ? 'Active' : 'Inactive'}
                </Badge>
              </motion.div>
              <motion.div
                className="flex items-center justify-between"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.9 }}
              >
                <span className="text-sm">Data Type</span>
                <div className="flex items-center gap-2">
                  <div className={`p-1 rounded ${getTypeColor(selectedScrapingType.type)}`}>
                    {getTypeIcon(selectedScrapingType.type)}
                  </div>
                  <span className="text-sm font-medium">{selectedScrapingType.label}</span>
                </div>
              </motion.div>
              <motion.div
                className="flex flex-col gap-1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.95 }}
              >
                <span className="text-sm">Description</span>
                <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                  {selectedScrapingType.description}
                </span>
              </motion.div>
              {isRunning && (
                <>
                  <motion.div
                    className="flex items-center justify-between"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 1.0 }}
                  >
                    <span className="text-sm">Mode</span>
                    <Badge variant={sessionData.isPaused ? "outline" : "secondary"}>
                      {sessionData.isPaused ? 'Paused' : 'Continuous'}
                    </Badge>
                  </motion.div>
                  <motion.div
                    className="flex items-center justify-between"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 1.05 }}
                  >
                    <span className="text-sm">Session ID</span>
                    <code className={`text-xs font-mono px-2 py-1 rounded ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                      {sessionData.sessionId.slice(0, 8)}...
                    </code>
                  </motion.div>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </CardContent>
    </Card>
  </motion.div>
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, ease: "easeOut", delay: 0.6 }}
  >
    <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-3">
          <motion.div
            className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800"
            whileHover={{ scale: 1.05, rotate: -5 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            <Server className="h-5 w-5" />
          </motion.div>
          System Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <motion.div
          className="flex items-start gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.7 }}
          whileHover={{ scale: 1.01 }}
        >
          <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
            <FileText className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <div className="font-medium text-sm">Dry-Run Testing</div>
            <div className="text-xs text-muted-foreground">Test tanpa menyimpan ke database</div>
          </div>
        </motion.div>
        <motion.div
          className="flex items-start gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.75 }}
          whileHover={{ scale: 1.01 }}
        >
          <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
            <Database className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <div className="font-medium text-sm">Session-Based Saving</div>
            <div className="text-xs text-muted-foreground">Gunakan scraping session untuk menyimpan data</div>
          </div>
        </motion.div>
        <motion.div
          className="flex items-start gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.8 }}
          whileHover={{ scale: 1.01 }}
        >
          <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
            <Wifi className="h-4 w-4 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <div className="font-medium text-sm">Client-Side Processing</div>
            <div className="text-xs text-muted-foreground">Direct ScrapingManager control</div>
          </div>
        </motion.div>
        <motion.div
          className="flex items-start gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.85 }}
          whileHover={{ scale: 1.01 }}
        >
          <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
            <TrendingUp className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <div className="font-medium text-sm">Performance</div>
            <div className="text-xs text-muted-foreground">Optimized for reliability</div>
          </div>
        </motion.div>
      </CardContent>
    </Card>
  </motion.div>
</div>

      </div>
   </div>
  );
};

export default QuickScrapingActionsSection;