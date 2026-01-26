'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
import ControlPanel from './ControlPanel';

// OPTIMIZED: Memoized header component to prevent unnecessary re-renders
const ScraperHeader = React.memo<{
  isDark: boolean;
  isRunning: boolean;
  settingsValidation: ValidationResult | null;
  isSavingSettings: boolean;
  lastSettingsSaved: Date | null;
}>(({ isDark, isRunning, settingsValidation, isSavingSettings, lastSettingsSaved }) => {
  console.log('🔄 ScraperHeader rendered');

  return (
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
  );
}, (prevProps, nextProps) => {
  // Custom compare function - only re-render if these specific props change
  return (
    prevProps.isDark === nextProps.isDark &&
    prevProps.isRunning === nextProps.isRunning &&
    prevProps.isSavingSettings === nextProps.isSavingSettings &&
    prevProps.lastSettingsSaved?.getTime() === nextProps.lastSettingsSaved?.getTime() &&
    JSON.stringify(prevProps.settingsValidation) === JSON.stringify(nextProps.settingsValidation)
  );
});

ScraperHeader.displayName = 'ScraperHeader';

// OPTIMIZED: Memoized session stats component
const SessionStatsDisplay = React.memo<{
  isDark: boolean;
  sessionData: any;
  statusCounts: any;
  allSuccessful: boolean;
  settings: any;
  delay: number;
}>(({ isDark, sessionData, statusCounts, allSuccessful, settings, delay }) => {
  console.log('🔄 SessionStatsDisplay rendered');

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <MetricCard
        label="Processed"
        value={sessionData.processedItems.toLocaleString()}
        icon={Database}
        variant="blue"
      />
      <MetricCard
        label="Successful"
        value={sessionData.successfulItems.toLocaleString()}
        icon={CheckCircle}
        variant="success"
      />
      <MetricCard
        label="Failed"
        value={sessionData.failedItems.toLocaleString()}
        icon={XCircle}
        variant="destructive"
      />
      <MetricCard
        label="Active Workers"
        value={sessionData.activeWorkers}
        icon={Zap}
        variant="purple"
      />
    </div>
  );
}, (prevProps, nextProps) => {
  // Only re-render if session data actually changed
  return (
    prevProps.isDark === nextProps.isDark &&
    prevProps.sessionData.processedItems === nextProps.sessionData.processedItems &&
    prevProps.sessionData.successfulItems === nextProps.sessionData.successfulItems &&
    prevProps.sessionData.failedItems === nextProps.sessionData.failedItems &&
    prevProps.sessionData.activeWorkers === nextProps.sessionData.activeWorkers &&
    JSON.stringify(prevProps.statusCounts) === JSON.stringify(nextProps.statusCounts) &&
    prevProps.allSuccessful === nextProps.allSuccessful
  );
});

SessionStatsDisplay.displayName = 'SessionStatsDisplay';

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

const QuickScrapingActionsSection: React.FC<QuickScrapingActionsSectionProps> = React.memo(({
  isDark,
  selectedScrapingType,
  setSelectedScrapingType,
  updateScrapedData,
  databaseStats
}) => {
  console.log('🔄 QuickScrapingActionsSection rendered');
  const { state: scrapingState, actions: scrapingActions } = useScrapingContext();
  const scrapingManager = getScrapingManager();
  const isMountedRef = useRef(true);
  const [operationInProgress, setOperationInProgress] = useState<'start' | 'pause' | 'resume' | 'stop' | null>(null);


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

  // OPTIMIZED: More aggressive memoization for session data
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
  }, [
    scrapingState.session?.currentItemId,
    scrapingState.session?.processedItems,
    scrapingState.session?.successfulItems,
    scrapingState.session?.failedItems,
    scrapingState.session?.isPaused,
    scrapingState.session?.sessionId,
    scrapingState.session?.activeWorkers,
    scrapingState.session?.totalItems,
    scrapingState.session?.concurrentRequests,
    concurrentRequests
  ]);

  // OPTIMIZED: Memoize frequently used boolean values
  const isRunning = React.useMemo(() =>
    scrapingState.session?.isActive || false,
    [scrapingState.session?.isActive]
  );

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
  }, [databaseStats?.ranges, selectedScrapingType.type]);

  // OPTIMIZED: More aggressive memoization for status counts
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
  }, [
    scrapingState.session?.batchProgress?.currentBatch,
    scrapingState.session?.batchProgress?.batchStatus
  ]);

  // OPTIMIZED: More aggressive memoization for all successful check
  const allSuccessful = React.useMemo(() => {
    if (!scrapingState.session?.batchProgress) return false;

    const { currentBatch } = scrapingState.session.batchProgress;
    return statusCounts.success === currentBatch.length &&
           statusCounts.failed === 0 &&
           statusCounts.running === 0 &&
           statusCounts.retrying === 0 &&
           statusCounts.timeout === 0;
  }, [
    scrapingState.session?.batchProgress?.currentBatch?.length,
    statusCounts.success,
    statusCounts.failed,
    statusCounts.running,
    statusCounts.retrying,
    statusCounts.timeout
  ]);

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

      // Context state will be updated automatically via manager broadcast
      // Update settings separately
      console.log('🗂️ Context state will be updated via manager broadcast...');

      // Small delay to ensure session creation propagates, then update settings
      await new Promise(resolve => setTimeout(resolve, 50));
      scrapingActions.updateSession({
        concurrentRequests: settings.concurrentRequests,
        settings: settings
      });

      console.log('✅ Context state updated, session should now be active');

      // Reset fresh start mode after successful start
      setFreshStartMode(false);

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


// OPTIMIZED: JSONViewer Component with caching and lazy loading
interface JSONViewerProps {
  data: any;
  isDark: boolean;
}

// Cache for highlighted JSON strings
const highlightCache = new Map<string, string>();
let prismLoaded = false;
let prismLoading = false;

const JSONViewer: React.FC<JSONViewerProps> = React.memo(({ data, isDark }) => {
  const [highlightedCode, setHighlightedCode] = React.useState<string>('');
  const [isLoading, setIsLoading] = React.useState(false);

  const jsonString = React.useMemo(() => JSON.stringify(data, null, 2), [data]);

  React.useEffect(() => {
    const loadAndHighlight = async () => {
      // Check cache first
      const cacheKey = `${jsonString}-${isDark}`;
      if (highlightCache.has(cacheKey)) {
        setHighlightedCode(highlightCache.get(cacheKey)!);
        return;
      }

      setIsLoading(true);

      try {
        // Lazy load PrismJS only when needed
        if (!prismLoaded && !prismLoading) {
          prismLoading = true;

          // Load PrismJS dynamically
          await Promise.all([
            import('prismjs'),
            import('prismjs/components/prism-json')
          ]);

          prismLoaded = true;
          prismLoading = false;
        }

        // Wait for PrismJS to be available
        if (!prismLoaded) {
          await new Promise(resolve => {
            const checkPrism = () => {
              if (typeof window !== 'undefined' && (window as any).Prism) {
                resolve(true);
              } else {
                setTimeout(checkPrism, 50);
              }
            };
            checkPrism();
          });
        }

        // Use Web Worker for syntax highlighting if available
        if (typeof window !== 'undefined' && window.Worker) {
          try {
            // Create inline worker for JSON highlighting
            const workerCode = `
              self.onmessage = function(e) {
                const { jsonString } = e.data;
                // Simple JSON highlighting (fallback if Prism not available)
                const highlighted = jsonString
                  .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
                    let cls = 'number';
                    if (/^"/.test(match)) {
                      if (/:$/.test(match)) {
                        cls = 'key';
                      } else {
                        cls = 'string';
                      }
                    } else if (/true|false/.test(match)) {
                      cls = 'boolean';
                    } else if (/null/.test(match)) {
                      cls = 'null';
                    }
                    return '<span class="' + cls + '">' + match + '</span>';
                  });
                self.postMessage({ highlighted });
              };
            `;

            const blob = new Blob([workerCode], { type: 'application/javascript' });
            const worker = new Worker(URL.createObjectURL(blob));

            worker.onmessage = (e) => {
              const { highlighted } = e.data;
              highlightCache.set(cacheKey, highlighted);
              setHighlightedCode(highlighted);
              setIsLoading(false);
              worker.terminate();
            };

            worker.postMessage({ jsonString });
          } catch (error) {
            // Fallback to main thread highlighting
            console.warn('Web Worker highlighting failed, using main thread');
            fallbackHighlight();
          }
        } else {
          fallbackHighlight();
        }

        function fallbackHighlight() {
          // Fallback highlighting without PrismJS
          const highlighted = jsonString
            .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, (match) => {
              let cls = 'number';
              if (/^"/.test(match)) {
                if (/:$/.test(match)) {
                  cls = 'key';
                } else {
                  cls = 'string';
                }
              } else if (/true|false/.test(match)) {
                cls = 'boolean';
              } else if (/null/.test(match)) {
                cls = 'null';
              }
              return `<span class="${cls}">${match}</span>`;
            });

          highlightCache.set(cacheKey, highlighted);
          setHighlightedCode(highlighted);
          setIsLoading(false);
        }

      } catch (error) {
        console.error('Failed to highlight JSON:', error);
        // Fallback to plain text
        highlightCache.set(cacheKey, jsonString);
        setHighlightedCode(jsonString);
        setIsLoading(false);
      }
    };

    loadAndHighlight();
  }, [jsonString, isDark]);

  if (isLoading) {
    return (
      <div className={`relative ${isDark ? 'dark' : ''}`}>
        <div className={`overflow-auto max-h-96 rounded-lg ${isDark ? 'bg-gray-900' : 'bg-gray-50'} p-4`}>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">Highlighting JSON...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${isDark ? 'dark' : ''}`}>
      <pre className={`overflow-auto max-h-96 rounded-lg ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <code
          className="json-highlighter block p-4 text-sm font-mono leading-relaxed"
          dangerouslySetInnerHTML={{ __html: highlightedCode }}
        />
      </pre>
    </div>
  );
});

JSONViewer.displayName = 'JSONViewer';

// Add CSS styles for JSON highlighting
const jsonHighlightStyles = `
  .json-highlighter {
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 14px;
    line-height: 1.5;
  }
  .json-highlighter .key {
    color: #e06c75;
    font-weight: 600;
  }
  .json-highlighter .string {
    color: #98c379;
  }
  .json-highlighter .number {
    color: #d19a66;
  }
  .json-highlighter .boolean {
    color: #c678dd;
    font-weight: 600;
  }
  .json-highlighter .null {
    color: #56b6c2;
    font-weight: 600;
  }
`;

// Inject styles on component mount
if (typeof document !== 'undefined') {
  const styleId = 'json-highlighter-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = jsonHighlightStyles;
    document.head.appendChild(style);
  }
}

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
      {/* OPTIMIZED: Memoized header component */}
      <ScraperHeader
        isDark={isDark}
        isRunning={isRunning}
        settingsValidation={settingsValidation}
        isSavingSettings={isSavingSettings}
        lastSettingsSaved={lastSettingsSaved}
      />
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
        <ControlPanel
          isDark={isDark}
          isRunning={isRunning}
          selectedScrapingType={selectedScrapingType}
          sessionData={sessionData}
          scrapingState={scrapingState}
          settings={settings}
          operationInProgress={operationInProgress}
          allSuccessful={allSuccessful}
          statusCounts={statusCounts}
          freshStartMode={freshStartMode}
          setFreshStartMode={setFreshStartMode}
          handleStartOrResume={handleStartOrResume}
          handlePause={handlePause}
          handleResume={handleResume}
          handleStopSession={handleStopSession}
        />
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // OPTIMIZED: Custom compare function to prevent unnecessary re-renders
  // Only re-render if these critical props actually change
  return (
    prevProps.isDark === nextProps.isDark &&
    prevProps.selectedScrapingType.type === nextProps.selectedScrapingType.type &&
    prevProps.selectedScrapingType.label === nextProps.selectedScrapingType.label &&
    JSON.stringify(prevProps.databaseStats?.ranges) === JSON.stringify(nextProps.databaseStats?.ranges)
  );
});

QuickScrapingActionsSection.displayName = 'QuickScrapingActionsSection';

export default QuickScrapingActionsSection;