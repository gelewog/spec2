'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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
  Play, RefreshCw, Zap, CheckCircle,
  Hash, Target, Database, AlertTriangle, Wifi,
  ChevronDown, Settings, PlayCircle, StopCircle,
  Cpu, Smartphone, Building, Package, Loader2,
  Shield, ZapIcon, PauseCircle,
  Info, Filter, Maximize2, TargetIcon,
  TrendingUp, AlertOctagonIcon, FileText, Server, AlertCircle, Download, Copy, GitBranch, XCircle, Code, Activity, Layers, type LucideIcon
} from 'lucide-react';
import { toast } from 'react-toastify';
import { ScrapingTypeConfig } from './types';
import { SCRAPING_TYPES } from './scraping-config';
import { scrapingSettingsManager, DEFAULT_ADVANCED_SETTINGS, type AdvancedScrapingSettings } from '@/lib/scraping-settings-manager';
import { useScrapingContext } from './ScrapingContext';
import AdvancedSettingsSection from './AdvancedSettingsSection';
import QuickTestSection from './QuickTestSection';

// ============================================================================
// INTERFACES
// ============================================================================
interface ConfigurationCardProps {
   isDark: boolean;
   selectedScrapingType: ScrapingTypeConfig;
   setSelectedScrapingType: (type: ScrapingTypeConfig) => void;
   databaseStats?: {
     ranges?: {
       device?: { min: number; max: number };
       repository?: { min: number; max: number };
       opsys?: { min: number; max: number };
       processor?: { min: number; max: number };
       vendor?: { min: number; max: number };
     };
   };
   settings: AdvancedScrapingSettings;
   setDelay: (value: number) => void;
   settingsValidation: ValidationResult | null;
   isRunning: boolean;
   handleResetToBalanced: () => void;
   setShowMoreSettingsDialog: (show: boolean) => void;
   showMoreSettingsDialog: boolean;
   maxRetries: number;
   setMaxRetries: (value: number) => void;
   timeout: number;
   setTimeoutValue: (value: number) => void;
   concurrentRequests: number;
   setConcurrentRequests: (value: number) => void;
   enableCircuitBreaker: boolean;
   setEnableCircuitBreaker: (value: boolean) => void;
   singleDeviceTestId: string;
   setSingleDeviceTestId: (value: string) => void;
   isTestingDevice: boolean;
   handleTestSingleDevice: () => void;
   testResult: {
     success: boolean;
     message: string;
     data?: any;
     timestamp: Date;
     type?: string;
     typeLabel?: string;
     testId?: number;
   } | null;
   showApiDataDialog: boolean;
   setShowApiDataDialog: (show: boolean) => void;
   showAdvanced: boolean;
   setShowAdvanced: (show: boolean) => void;
   handleRefreshRangeData: () => void;
   isRefreshingRange: boolean;
   isSavingSettings?: boolean;
   lastSettingsSaved?: Date | null;
   handleApplySettings?: () => Promise<void>;
   handleResetToDefault?: () => void;
   isApplyingSettings?: boolean;
 }

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
  performanceLevel: 'Slow' | 'Medium' | 'Fast';
}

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
const ConfigurationCard: React.FC<ConfigurationCardProps> = ({
   isDark,
   selectedScrapingType,
   setSelectedScrapingType,
   databaseStats,
   settings,
   setDelay,
   settingsValidation,
   isRunning,
   handleResetToBalanced,
   setShowMoreSettingsDialog,
   showMoreSettingsDialog,
   maxRetries,
   setMaxRetries,
   timeout,
   setTimeoutValue,
   concurrentRequests,
   setConcurrentRequests,
   enableCircuitBreaker,
   setEnableCircuitBreaker,
   singleDeviceTestId,
   setSingleDeviceTestId,
   isTestingDevice,
   handleTestSingleDevice,
   testResult,
   showApiDataDialog,
   setShowApiDataDialog,
   showAdvanced,
   setShowAdvanced,
   handleRefreshRangeData,
   isRefreshingRange,
   isSavingSettings,
   lastSettingsSaved,
   handleApplySettings,
   handleResetToDefault,
   isApplyingSettings
 }) => {
  const { state: scrapingState, actions: scrapingActions } = useScrapingContext();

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

  return (
    <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
      <div className={`h-2 ${getTypeColor(selectedScrapingType.type)}`} />
      <CardHeader className="pb-6">
        <div className="flex items-center justify-between">
          <div className={`p-2.5 rounded-xl ${getTypeColor(selectedScrapingType.type)}`}>
            {getTypeIcon(selectedScrapingType.type)}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* DATA TYPE SELECTION */}
        <div className="space-y-3">
          <Label className="text-sm font-semibold flex items-center gap-2">
            <TargetIcon className="h-4 w-4" />
            Data Type Selection
          </Label>
          <div className="grid grid-cols-5 gap-2">
            {SCRAPING_TYPES.map((type, index) => (
              <motion.button
                key={type.type}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay: index * 0.1,
                  duration: 0.4,
                  ease: [0.25, 0.46, 0.45, 0.94]
                }}
                whileHover={{
                  scale: 1.05,
                  y: -2,
                  transition: { duration: 0.2 }
                }}
                whileTap={{
                  scale: 0.95,
                  transition: { duration: 0.1 }
                }}
                className={`relative h-auto p-4 rounded-xl transition-all duration-200 overflow-hidden ${
                  selectedScrapingType.type === type.type
                    ? `text-white border-2 shadow-lg`
                    : `hover:bg-gray-50 ${isDark ? 'hover:bg-gray-800 border-gray-200' : ''}`
                }`}
                onClick={() => {
                  if (!isRunning) {
                    setSelectedScrapingType(type);
                    scrapingActions.clearRange();
                  }
                }}
                disabled={isRunning}
              >
                {/* Expanding Background */}
                <AnimatePresence>
                  {selectedScrapingType.type === type.type && (
                    <motion.div
                      className={`absolute inset-0 rounded-xl ${getTypeColor(type.type)}`}
                      layoutId={`background-${type.type}`}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{
                        duration: 0.4,
                        ease: [0.25, 0.1, 0.25, 1]
                      }}
                      style={{
                        originX: 0.5,
                        originY: 0.5,
                        transformOrigin: "center center"
                      }}
                    />
                  )}
                </AnimatePresence>

                <motion.div
                  className="flex flex-col items-center gap-2 text-center relative z-10"
                  layoutId={`content-${type.type}`}
                >
                  <motion.div
                    className={`p-2 rounded-lg transition-all duration-300 ${
                      selectedScrapingType.type === type.type
                        ? 'bg-white/20'
                        : `${getTypeColor(type.type)} bg-opacity-10`
                    }`}
                    animate={{
                      rotate: selectedScrapingType.type === type.type ? [0, -10, 10, 0] : 0,
                      scale: selectedScrapingType.type === type.type ? [1, 1.1, 1] : 1
                    }}
                    transition={{ duration: 0.3 }}
                  >
                    {getTypeIcon(type.type)}
                  </motion.div>
                  <div>
                    <motion.div
                      className={`font-semibold text-sm transition-colors duration-300 ${
                        selectedScrapingType.type === type.type ? 'text-white' : ''
                      }`}
                      animate={{
                        scale: selectedScrapingType.type === type.type ? [1, 1.05, 1] : 1
                      }}
                      transition={{ duration: 0.2 }}
                    >
                      {type.type === 'opsys' ? 'OS' : type.label}
                    </motion.div>
                  </div>
                </motion.div>
              </motion.button>
            ))}
          </div>
        </div>
        {/* RANGE CONFIGURATION */}
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <motion.div
            className="flex items-center justify-between"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7, duration: 0.4 }}
          >
            <Label className="text-sm font-semibold flex items-center gap-2">
              <Filter className="h-4 w-4" />
              ID Range Configuration
            </Label>
            <div className="flex items-center gap-2">
              <Switch
                checked={scrapingState.manualRange?.enabled || false}
                onCheckedChange={(checked) =>
                  scrapingActions.setManualRange({
                    enabled: checked,
                    start: scrapingState.manualRange?.start || '',
                    end: scrapingState.manualRange?.end || ''
                  })
                }
                disabled={isRunning}
              />
              <span className="text-sm font-medium">Manual Range</span>
            </div>
          </motion.div>
          <AnimatePresence mode="wait">
            {scrapingState.manualRange?.enabled ? (
              <motion.div
                key="manual-range"
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                className={`grid grid-cols-2 gap-4 p-4 border rounded-xl bg-linear-to-br ${
                  isDark
                    ? 'from-gray-900 to-gray-950 border-slate-700/50'
                    : 'from-gray-50 to-white border-gray-200/50'
                }`}
              >
                <motion.div
                  className="space-y-2"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                >
                  <Label className="text-sm flex items-center gap-2">
                    <Hash className="h-3.5 w-3.5" />
                    Start ID
                  </Label>
                  <Input
                    type="number"
                    value={scrapingState.manualRange.start}
                    onChange={(e) =>
                      scrapingActions.setManualRange({
                        ...scrapingState.manualRange!,
                        start: e.target.value
                      })
                    }
                    placeholder="Enter start ID"
                    disabled={isRunning}
                    className="rounded-lg h-11"
                  />
                </motion.div>
                <motion.div
                  className="space-y-2"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                >
                  <Label className="text-sm flex items-center gap-2">
                    <Maximize2 className="h-3.5 w-3.5" />
                    End ID
                  </Label>
                  <Input
                    type="number"
                    value={scrapingState.manualRange.end}
                    onChange={(e) =>
                      scrapingActions.setManualRange({
                        ...scrapingState.manualRange!,
                        end: e.target.value
                      })
                    }
                    placeholder="Enter end ID"
                    disabled={isRunning}
                    className="rounded-lg h-11"
                  />
                </motion.div>
              </motion.div>
            ) : scrapingState.isCalculatingRange || !databaseStats?.ranges || !hasCurrentRangeData ? (
              <motion.div
                key="loading-range"
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                className={`p-6 border rounded-xl bg-linear-to-br ${
                  isDark
                    ? 'from-gray-900 to-gray-950 border-slate-700/50'
                    : 'from-gray-50 to-white border-gray-200/50'
                }`}
              >
                <motion.div
                  className="flex items-center justify-between mb-3"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                >
                  <div className="space-y-1">
                    <div className={`h-4 ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded w-32 animate-pulse`} />
                    <div className={`h-3 ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded w-24 animate-pulse`} />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </motion.div>
                <motion.div
                  className="flex items-center gap-2"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                >
                  <Loader2 className={`h-4 w-4 animate-spin ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
                  <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-muted-foreground'}`}>
                    {!databaseStats?.ranges ? 'Loading dashboard data...' : 'Fetching range from database...'}
                  </span>
                </motion.div>
              </motion.div>
            ) : scrapingState.autoRange ? (
              <motion.div
                key="auto-range"
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                className={`p-5 border rounded-xl bg-linear-to-br ${
                  isDark
                    ? 'from-blue-950/30 to-indigo-950/30 border-slate-700/50'
                    : 'from-blue-50 to-indigo-50 border-gray-200/50'
                }`}
              >
                <motion.div
                  className="flex items-center justify-between mb-4"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                >
                  <div className="flex items-center gap-3">
                    <motion.div
                      className={`p-2 rounded-lg ${isDark ? 'bg-blue-900/50' : 'bg-blue-100'}`}
                      initial={{ scale: 0.8, rotate: -10 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.2, duration: 0.4, type: "spring", stiffness: 200 }}
                    >
                      <Target className={`h-4 w-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                    </motion.div>
                    <div>
                      <motion.div
                        className="font-semibold"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3, duration: 0.3 }}
                      >
                        Auto-detected Range
                      </motion.div>
                      <motion.div
                        className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4, duration: 0.3 }}
                      >
                        From database API
                      </motion.div>
                    </div>
                  </div>
                  <motion.div
                    className="flex items-center gap-2"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, duration: 0.3 }}
                  >
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.5, duration: 0.4, type: "spring", stiffness: 200 }}
                    >
                      <Badge className={`px-3 py-1 rounded-full ${
                        isDark ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {(scrapingState.autoRange?.total || 0).toLocaleString()} items
                      </Badge>
                    </motion.div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRefreshRangeData}
                      disabled={isRefreshingRange || isRunning}
                      className="h-8 px-3 text-xs"
                    >
                      {isRefreshingRange ? (
                        <>
                          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          Refreshing...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Refresh
                        </>
                      )}
                    </Button>
                  </motion.div>
                </motion.div>
                <motion.div
                  className="space-y-2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                >
                  <motion.div
                    className="flex items-center justify-between text-sm"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7, duration: 0.3 }}
                  >
                    <span className={`${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Range</span>
                    <span className="font-semibold">
                      {scrapingState.session?.isActive && scrapingState.session?.currentItemId
                        ? scrapingState.session.currentItemId.toLocaleString()
                        : scrapingState.autoRange.start.toLocaleString()} → {scrapingState.autoRange.end.toLocaleString()}
                    </span>
                  </motion.div>
                  <motion.div
                    className={`h-2 rounded-full overflow-hidden ${
                      isDark ? 'bg-blue-900/50' : 'bg-blue-100'
                    }`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.8, duration: 0.5, ease: "easeOut" }}
                  >
                    <div className="h-full flex">
                      <div
                        className="bg-linear-to-r from-green-500 to-emerald-600 rounded-l-full"
                        style={{
                          width: `${((scrapingState.autoRange.start - 1) / scrapingState.autoRange.end) * 100}%`
                        }}
                      />
                      <div
                        className="bg-linear-to-r from-blue-500 to-indigo-500 rounded-r-full"
                        style={{
                          width: `${((scrapingState.autoRange.end - scrapingState.autoRange.start + 1) / scrapingState.autoRange.end) * 100}%`
                        }}
                      />
                    </div>
                  </motion.div>
                  <motion.div
                    className="flex justify-between text-xs text-muted-foreground"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9, duration: 0.3 }}
                  >
                    <span>Already scraped: {scrapingState.autoRange.start - 1} items</span>
                    <span>To scrape: {scrapingState.autoRange.end - scrapingState.autoRange.start + 1} items</span>
                  </motion.div>
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
        {/* ADVANCED SETTINGS */}
        <AdvancedSettingsSection
          isDark={isDark}
          showAdvanced={showAdvanced}
          setShowAdvanced={setShowAdvanced}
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
          isSavingSettings={isSavingSettings}
          lastSettingsSaved={lastSettingsSaved}
          handleApplySettings={handleApplySettings}
          handleResetToDefault={handleResetToDefault}
          isApplyingSettings={isApplyingSettings}
        />
        {/* QUICK TEST */}
        <QuickTestSection
          isDark={isDark}
          selectedScrapingType={selectedScrapingType}
          singleDeviceTestId={singleDeviceTestId}
          setSingleDeviceTestId={setSingleDeviceTestId}
          isTestingDevice={isTestingDevice}
          isRunning={isRunning}
          handleTestSingleDevice={handleTestSingleDevice}
          testResult={testResult}
          showApiDataDialog={showApiDataDialog}
          setShowApiDataDialog={setShowApiDataDialog}
        />
      </CardContent>
    </Card>
  );
};

export default ConfigurationCard;