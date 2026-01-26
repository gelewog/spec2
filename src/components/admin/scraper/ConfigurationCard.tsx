'use client';

import React, { useMemo, memo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Hash, Target, Filter, Maximize2, Loader2,
  RefreshCw, Smartphone, Package, 
  Building, Cpu, Database
} from 'lucide-react';
import { ScrapingTypeConfig } from './types';
import { SCRAPING_TYPES } from './scraping-config';
import { type AdvancedScrapingSettings } from '@/lib/scraping-settings-manager';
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
// HELPER FUNCTIONS & CONSTANTS
// ============================================================================
const TYPE_COLORS = {
  devices: 'bg-blue-500',
  opsys: 'bg-green-500',
  vendor: 'bg-purple-500',
  processor: 'bg-orange-500',
  repository: 'bg-indigo-500'
} as const;

const TYPE_ICONS = {
  devices: Smartphone,
  opsys: Package,
  vendor: Building,
  processor: Cpu,
  repository: Database
} as const;

const getTypeColor = (type: string) => TYPE_COLORS[type as keyof typeof TYPE_COLORS] || 'bg-gray-500';
const getTypeIcon = (type: string) => TYPE_ICONS[type as keyof typeof TYPE_ICONS] || Database;

// ============================================================================
// MEMOIZED COMPONENTS
// ============================================================================

// OPTIMIZED: Memoized TypeButton component with CSS animations
const TypeButton = memo(({ 
  type, 
  index, 
  isSelected, 
  isRunning,
  isDark,
  onClick 
}: { 
  type: ScrapingTypeConfig;
  index: number;
  isSelected: boolean;
  isRunning: boolean;
  isDark: boolean;
  onClick: () => void;
}) => {
  const Icon = getTypeIcon(type.type);
  const colorClass = getTypeColor(type.type);
  const delayClass = `delay-${index * 100}`;

  return (
    <button
      className={`
        relative h-auto p-4 rounded-xl overflow-hidden smooth-transition
        animate-initial-up-scale-small animate-fade-in-up-scale-small ${delayClass}
        ${isSelected
          ? `text-white border-2 shadow-modern hover-lift`
          : `hover:bg-gray-50 ${isDark ? 'hover:bg-gray-800 border-gray-200' : ''}`
        }
      `}
      onClick={onClick}
      disabled={isRunning}
    >
      {/* Background with CSS animation */}
      {isSelected && (
        <div className={`absolute inset-0 rounded-xl ${colorClass} animate-initial-scale animate-scale-spring`} />
      )}

      <div className="flex flex-col items-center gap-2 text-center relative z-10">
        <div className={`
          p-2 rounded-lg smooth-transition
          ${isSelected ? 'bg-white/20' : `${colorClass} bg-opacity-10`}
        `}>
          <Icon className="h-5 w-5" />
        </div>
        <div className={`
          font-semibold text-sm smooth-transition
          ${isSelected ? 'text-white' : ''}
        `}>
          {type.type === 'opsys' ? 'OS' : type.label}
        </div>
      </div>
    </button>
  );
});
TypeButton.displayName = 'TypeButton';

// OPTIMIZED: Memoized RangeInput component
const RangeInput = memo(({ 
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  disabled,
  delay = 0
}: {
  label: string;
  icon: any;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled: boolean;
  delay?: number;
}) => {
  const delayClass = delay > 0 ? `delay-${delay}` : '';

  return (
    <div className={`space-y-2 animate-initial-left animate-fade-in-left ${delayClass}`}>
      <Label className="text-sm flex items-center gap-2">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </Label>
      <Input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="rounded-lg h-11 focus-modern smooth-transition"
      />
    </div>
  );
});
RangeInput.displayName = 'RangeInput';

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

  // OPTIMIZED: Memoized hasCurrentRangeData
  const hasCurrentRangeData = useMemo(() => {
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

  // OPTIMIZED: Memoized handlers
  const handleTypeSelect = useCallback((type: ScrapingTypeConfig) => {
    if (!isRunning) {
      setSelectedScrapingType(type);
      scrapingActions.clearRange();
    }
  }, [isRunning, setSelectedScrapingType, scrapingActions]);

  const handleManualRangeToggle = useCallback((checked: boolean) => {
    scrapingActions.setManualRange({
      enabled: checked,
      start: scrapingState.manualRange?.start || '',
      end: scrapingState.manualRange?.end || ''
    });
  }, [scrapingActions, scrapingState.manualRange]);

  const handleStartChange = useCallback((value: string) => {
    scrapingActions.setManualRange({
      ...scrapingState.manualRange!,
      start: value
    });
  }, [scrapingActions, scrapingState.manualRange]);

  const handleEndChange = useCallback((value: string) => {
    scrapingActions.setManualRange({
      ...scrapingState.manualRange!,
      end: value
    });
  }, [scrapingActions, scrapingState.manualRange]);

  // OPTIMIZED: Memoized color class
  const headerColorClass = useMemo(() => getTypeColor(selectedScrapingType.type), [selectedScrapingType.type]);
  const HeaderIcon = useMemo(() => getTypeIcon(selectedScrapingType.type), [selectedScrapingType.type]);

  // OPTIMIZED: Memoized progress calculations
  const progressData = useMemo(() => {
    if (!scrapingState.autoRange) return null;

    const alreadyScraped = scrapingState.autoRange.start - 1;
    const toScrape = scrapingState.autoRange.end - scrapingState.autoRange.start + 1;
    const total = scrapingState.autoRange.end;
    
    const alreadyScrapedPercent = (alreadyScraped / total) * 100;
    const toScrapePercent = (toScrape / total) * 100;

    return {
      alreadyScraped,
      toScrape,
      alreadyScrapedPercent,
      toScrapePercent
    };
  }, [scrapingState.autoRange]);

  return (
    <Card className="border-0 shadow-modern rounded-2xl overflow-hidden animate-initial-up-scale-small animate-fade-in-up-scale-small">
      <div className={`h-2 ${headerColorClass} animate-initial-scale-x animate-scale-x-grow`} />
      
      <CardHeader className="pb-6 animate-initial-down animate-fade-in-down delay-100">
        <div className="flex items-center justify-between">
          <div className={`p-2.5 rounded-xl ${headerColorClass} animate-initial-scale animate-scale-spring delay-200`}>
            <HeaderIcon className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
       {/* DATA TYPE SELECTION */}
<div className="space-y-3">
  <Label className="text-sm font-semibold flex items-center gap-2">
    <Target className="h-4 w-4" />
    Data Type Selection
  </Label>
  <div className="grid grid-cols-5 gap-2">
    {SCRAPING_TYPES.map((type, index) => {
      const Icon = getTypeIcon(type.type);
      return (
        <button
          key={type.type}
          className={`
            relative h-auto p-4 rounded-xl transition-all duration-200 overflow-hidden
            animate-initial-hidden
            animate-fade-in-up-scale-small
            hover:scale-[1.02] hover:translate-y-[-1px] hover:transition-transform hover:duration-200
            ${isRunning ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            ${selectedScrapingType.type === type.type
              ? `text-white border-2 shadow-lg scale-110`
              : `hover:bg-gray-50 ${isDark ? 'hover:bg-gray-800 border-gray-200' : ''} scale-100`
            }
          `}
          style={{
            animationDelay: `${index * 0.1}s`,
            animationFillMode: 'forwards'
          }}
          onClick={() => {
            if (!isRunning) {
              setSelectedScrapingType(type);
              scrapingActions.clearRange();
            }
          }}
          disabled={isRunning}
        >
          {/* Expanding Background */}
          <motion.div
            className={`absolute inset-0 rounded-xl ${getTypeColor(type.type)}`}
            animate={{
              scale: selectedScrapingType.type === type.type ? 1.1 : 0,
              opacity: selectedScrapingType.type === type.type ? 1 : 0
            }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          />

          <div className="flex flex-col items-center gap-2 text-center relative z-10">
            <div
              className={`
                p-2 rounded-lg transition-all duration-300
                ${selectedScrapingType.type === type.type
                  ? 'bg-white/20'
                  : `${getTypeColor(type.type)} bg-opacity-10`
                }
                ${selectedScrapingType.type === type.type
                  ? 'animate-[spin_0.3s_ease-in-out]'
                  : ''
                }
              `}
            >
              <Icon className="h-5 w-5" />
            </div>
          <div>
            <div
              className={`
                font-semibold text-sm transition-colors duration-300
                ${selectedScrapingType.type === type.type
                  ? 'text-white animate-[pulse_0.2s_ease-in-out]'
                  : ''
                }
              `}
            >
              {type.type === 'opsys' ? 'OS' : type.label}
            </div>
          </div>
        </div>
      </button>
      );
    })}
  </div>
</div>

        {/* RANGE CONFIGURATION */}
        <div className="space-y-4 animate-initial-up-small animate-fade-in-up-small delay-600">
          <div className="flex items-center justify-between animate-initial-left animate-fade-in-left delay-700">
            <Label className="text-sm font-semibold flex items-center gap-2">
              <Filter className="h-4 w-4" />
              ID Range Configuration
            </Label>
            <div className="flex items-center gap-2">
              <Switch
                checked={scrapingState.manualRange?.enabled || false}
                onCheckedChange={handleManualRangeToggle}
                disabled={isRunning}
                className="smooth-transition"
              />
              <span className="text-sm font-medium">Manual Range</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {scrapingState.manualRange?.enabled ? (
              <motion.div
                key="manual-range"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                className="overflow-hidden"
              >
                <div className={`
                  grid grid-cols-2 gap-4 p-4 border rounded-xl
                  ${isDark
                    ? 'from-gray-900 to-gray-950 border-slate-700/50'
                    : 'from-gray-50 to-white border-gray-200/50'
                  }
                `}>
                  <RangeInput
                    label="Start ID"
                    icon={Hash}
                    value={scrapingState.manualRange.start}
                    onChange={handleStartChange}
                    placeholder="Enter start ID"
                    disabled={isRunning}
                    delay={100}
                  />
                  <RangeInput
                    label="End ID"
                    icon={Maximize2}
                    value={scrapingState.manualRange.end}
                    onChange={handleEndChange}
                    placeholder="Enter end ID"
                    disabled={isRunning}
                    delay={200}
                  />
                </div>
              </motion.div>
            ) : scrapingState.isCalculatingRange || !databaseStats?.ranges || !hasCurrentRangeData ? (
              <motion.div
                key="loading-range"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                className="overflow-hidden"
              >
                <div className={`
                  p-6 border rounded-xl
                  ${isDark
                    ? 'from-gray-900 to-gray-950 border-slate-700/50'
                    : 'from-gray-50 to-white border-gray-200/50'
                  }
                `}>
                  <div className="flex items-center justify-between mb-3 animate-initial-up-small animate-fade-in-up-small delay-100">
                    <div className="space-y-1">
                      <div className={`h-4 ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded w-32 skeleton-shimmer`} />
                      <div className={`h-3 ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded w-24 skeleton-shimmer`} />
                    </div>
                    <Skeleton className="h-6 w-16 rounded-full" />
                  </div>
                  <div className="flex items-center gap-2 animate-initial-left animate-fade-in-left delay-200">
                    <Loader2 className={`h-4 w-4 animate-spin ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
                    <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-muted-foreground'}`}>
                      {!databaseStats?.ranges ? 'Loading dashboard data...' : 'Fetching range from database...'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ) : scrapingState.autoRange ? (
              <motion.div
                key="auto-range"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                className="overflow-hidden"
              >
                <div className={`
                  p-5 border rounded-xl
                  ${isDark
                    ? 'from-blue-950/30 to-indigo-950/30 border-slate-700/50'
                    : 'from-blue-50 to-indigo-50 border-gray-200/50'
                  }
                `}>
                  <div className="flex items-center justify-between mb-4 animate-initial-up-small animate-fade-in-up-small delay-100">
                    <div className="flex items-center gap-3">
                      <div className={`
                        p-2 rounded-lg animate-initial-scale animate-scale-spring delay-200
                        ${isDark ? 'bg-blue-900/50' : 'bg-blue-100'}
                      `}>
                        <Target className={`h-4 w-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                      </div>
                      <div>
                        <div className="font-semibold animate-initial-left animate-fade-in-left delay-300">
                          Auto-detected Range
                        </div>
                        <div className={`text-sm animate-initial-left animate-fade-in-left delay-400 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                          From database API
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 animate-initial-right-small animate-fade-in-right-small delay-300">
                      <Badge className={`
                        px-3 py-1 rounded-full animate-initial-scale animate-scale-spring delay-500
                        ${isDark ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700'}
                      `}>
                        {(scrapingState.autoRange?.total || 0).toLocaleString()} items
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRefreshRangeData}
                        disabled={isRefreshingRange || isRunning}
                        className="h-8 px-3 text-xs smooth-transition hover-lift"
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
                    </div>
                  </div>

                  <div className="space-y-2 animate-initial-up-small animate-fade-in-up-small delay-600">
                    <div className="flex items-center justify-between text-sm">
                      <span className={`${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Range</span>
                      <span className="font-semibold">
                        {scrapingState.session?.isActive && scrapingState.session?.currentItemId
                          ? scrapingState.session.currentItemId.toLocaleString()
                          : scrapingState.autoRange.start.toLocaleString()} → {scrapingState.autoRange.end.toLocaleString()}
                      </span>
                    </div>

                    {progressData && (
                      <>
                        <div className={`
                          h-2 rounded-full overflow-hidden animate-initial-scale-x animate-scale-x-grow delay-800
                          ${isDark ? 'bg-blue-900/50' : 'bg-blue-100'}
                        `}>
                          <div className="h-full flex">
                            <div
                              className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-l-full smooth-transition"
                              style={{ width: `${progressData.alreadyScrapedPercent}%` }}
                            />
                            <div
                              className="bg-gradient-to-r from-blue-500 to-indigo-500 rounded-r-full smooth-transition"
                              style={{ width: `${progressData.toScrapePercent}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex justify-between text-xs text-muted-foreground animate-initial-opacity animate-fade-in-opacity delay-900">
                          <span>Already scraped: {progressData.alreadyScraped} items</span>
                          <span>To scrape: {progressData.toScrape} items</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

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