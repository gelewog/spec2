'use client';
import React, { useState, useEffect, useMemo, useRef, Suspense, lazy, useCallback, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

// OPTIMIZED: Lazy load heavy performance dashboard
const PerformanceDashboard = lazy(() => import('./components/PerformanceDashboard.tsx'));

import {
  CheckCircle, XCircle, Clock, Database, Activity,
  Play, Square, Target, TrendingUp, Zap,
  Wifi, WifiOff, AlertTriangle, ChevronDown
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useScrapingContext } from './ScrapingContext';
import { BatchProgressDisplay } from './components/BatchProgressDisplay';
import { Progress } from '@/components/ui/progress';
import { ScrapingTypeConfig } from './types';

// ==================== TYPES ====================

interface ClientSideScrapingState {
  isActive: boolean;
  isPaused: boolean;
  currentDeviceId: number;
  totalDevices: number;
  processedCount: number;
  successfulCount: number;
  failedCount: number;
  sessionId: string;
  shouldPause: boolean;
}

interface LatestDeviceData {
  [key: string]: any;
}

interface RecentActivitySectionProps {
  isDark: boolean;
  clientSideScraping: ClientSideScrapingState;
  latestDeviceData: LatestDeviceData | null;
  showScrapingLogs: boolean;
  setShowScrapingLogs: (value: boolean) => void;
  scrapingLogsLength: number;
  selectedScrapingType: ScrapingTypeConfig;
  isLoadingLatestData: boolean;
}

interface PerformanceHistoryItem {
  timestamp: number;
  successRate: number;
  itemsPerMinute: number;
  activeWorkers: number;
}

// ==================== MEMOIZED COMPONENTS ====================

// 1. OPTIMIZED: Metric Card Component
const MetricCard = memo<{
  icon: React.ReactNode;
  value: string | number;
  label: string;
  bgColor: string;
  iconColor: string;
  isDark: boolean;
  delay?: string;
}>(({ icon, value, label, bgColor, iconColor, isDark, delay = '0s' }) => (
  <Card 
    className={`
      border-0 shadow-modern backdrop-blur-sm smooth-transition hover-lift
      ${isDark ? 'bg-slate-800/95' : 'bg-white/95'}
      animate-initial-scale animate-scale-spring
    `}
    style={{ animationDelay: delay }}
  >
    <CardContent className="p-6">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg backdrop-blur-sm ${bgColor}`}>
          <div className={iconColor}>
            {icon}
          </div>
        </div>
        <div>
          <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {value}
          </div>
          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {label}
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
));

MetricCard.displayName = 'MetricCard';

// 2. OPTIMIZED: Activity Status Banner
const ActivityStatusBanner = memo<{
  status: ReturnType<typeof getActivityStatus>;
  progress: number;
  processedCount: number;
  currentDeviceId: number;
  isDark: boolean;
  isActive: boolean;
}>(({ status, progress, processedCount, currentDeviceId, isDark, isActive }) => {
  const StatusIcon = status.icon;
  
  return (
    <div className={`
      p-4 rounded-xl border backdrop-blur-sm mb-6 smooth-transition
      ${status.bg}
      animate-initial-down animate-fade-in-down delay-200
    `}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${status.bg}`}>
          <StatusIcon className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {status.status.charAt(0).toUpperCase() + status.status.slice(1)} Status
          </div>
          <div className={`text-sm ${status.text}`}>
            {status.message}
          </div>
        </div>
        {isActive && (
          <div className="text-right">
            <div className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {progress}%
            </div>
            <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Complete
            </div>
          </div>
        )}
      </div>

      {isActive && (
        <div className="mt-3">
          <Progress
            value={progress}
            className={`h-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}
          />
          <div className="flex justify-between items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
            <span>{processedCount} processed</span>
            <span>
              <Wifi className="inline w-3 h-3 mr-1" />
              {currentDeviceId.toLocaleString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
});

ActivityStatusBanner.displayName = 'ActivityStatusBanner';

// 3. OPTIMIZED: Timeline Item Component
const TimelineItem = memo<{
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge: React.ReactNode;
  badgeSubtext: string;
  bgColor: string;
  iconBg: string;
  isDark: boolean;
  delay?: string;
}>(({ icon, title, subtitle, badge, badgeSubtext, bgColor, iconBg, isDark, delay = '0s' }) => (
  <div 
    className={`
      p-4 rounded-xl border backdrop-blur-sm smooth-transition
      ${bgColor}
      animate-initial-left animate-fade-in-left
    `}
    style={{ animationDelay: delay }}
  >
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${iconBg}`}>
          {icon}
        </div>
        <div>
          <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {title}
          </div>
          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {subtitle}
          </div>
        </div>
      </div>
      <div className="text-right">
        {badge}
        <div className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          {badgeSubtext}
        </div>
      </div>
    </div>
  </div>
));

TimelineItem.displayName = 'TimelineItem';

// ==================== UTILITY FUNCTIONS ====================

// 4. OPTIMIZED: Get activity status (memoizable)
const getActivityStatus = (
  isActive: boolean,
  isPaused: boolean,
  currentDeviceId: number,
  scrapingTypeLabel: string,
  isDark: boolean
) => {
  if (isPaused) {
    return {
      status: 'paused',
      message: `Scraping paused at ${scrapingTypeLabel.toLowerCase().slice(0, -1)} ${currentDeviceId.toLocaleString()}`,
      bg: isDark ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200',
      text: isDark ? 'text-yellow-200' : 'text-yellow-700',
      icon: Square,
      gradient: 'from-yellow-500 to-amber-500'
    };
  }

  if (isActive) {
    return {
      status: 'active',
      message: `Currently processing ${scrapingTypeLabel.toLowerCase().slice(0, -1)} ${currentDeviceId.toLocaleString()}`,
      bg: isDark ? 'bg-green-500/10 border-green-500/20' : 'bg-green-50 border-green-200',
      text: isDark ? 'text-green-200' : 'text-green-700',
      icon: Play,
      gradient: 'from-emerald-500 to-green-500'
    };
  }

  return {
    status: 'idle',
    message: 'Scraper is idle and ready',
    bg: isDark ? 'bg-gray-500/10 border-gray-500/20' : 'bg-gray-50 border-gray-200',
    text: isDark ? 'text-gray-300' : 'text-gray-700',
    icon: Clock,
    gradient: 'from-gray-500 to-slate-500'
  };
};

// 5. OPTIMIZED: Extract item name helper
const extractItemName = (data: LatestDeviceData | null): string => {
  if (!data) return 'Unknown';
  return data.name || data.Title || data.FullName || data.Type || 
         data.Fullname || data.deviceName || 'Unknown';
};

// 6. OPTIMIZED: Extract item ID helper
const extractItemId = (data: LatestDeviceData | null): string => {
  if (!data) return 'N/A';
  return String(data.deviceId || data.itemId || data.id || 'N/A');
};

// ==================== MAIN COMPONENT ====================

const RecentActivitySection = memo<RecentActivitySectionProps>(({
  isDark,
  clientSideScraping,
  latestDeviceData,
  showScrapingLogs,
  setShowScrapingLogs,
  scrapingLogsLength,
  selectedScrapingType,
  isLoadingLatestData,
}) => {
  // ==================== STATE ====================
  const { state: scrapingState } = useScrapingContext();
  const [performanceHistory, setPerformanceHistory] = useState<PerformanceHistoryItem[]>([]);
  const [performanceView, setPerformanceView] = useState<'chart' | 'stats' | 'timeline'>('timeline');

  // ==================== REFS ====================
  const prevValuesRef = useRef({
    processedCount: clientSideScraping.processedCount,
    successfulCount: clientSideScraping.successfulCount,
    failedCount: clientSideScraping.failedCount,
    isActive: clientSideScraping.isActive,
    isPaused: clientSideScraping.isPaused,
  });

  const prevMetricsRef = useRef<{
    successRate: number;
    itemsPerMinute: number;
  } | null>(null);

  const notificationShownRef = useRef({
    started: false,
    paused: false,
    resumed: false,
    completed: false,
    milestones: new Set<number>(),
  });

  // ==================== MEMOIZED CALCULATIONS ====================

  // 7. OPTIMIZED: Performance metrics
  const performanceMetrics = useMemo(() => {
    const successRate = clientSideScraping.processedCount === 0 ? 0 :
      Math.round((clientSideScraping.successfulCount / clientSideScraping.processedCount) * 100);

    const progress = clientSideScraping.totalDevices === 0 ? 0 :
      Math.round((clientSideScraping.processedCount / clientSideScraping.totalDevices) * 100);

    const itemsPerMinute = !scrapingState.session?.startTime || clientSideScraping.processedCount === 0 ? 0 :
      Math.round(clientSideScraping.processedCount / ((Date.now() - scrapingState.session.startTime) / (1000 * 60)));

    const activeWorkers = scrapingState.session?.activeWorkers || 0;

    const prevMetrics = prevMetricsRef.current;
    const successRateTrend = prevMetrics ? successRate - prevMetrics.successRate : 0;
    const speedTrend = prevMetrics ? itemsPerMinute - prevMetrics.itemsPerMinute : 0;

    return {
      successRate,
      progress,
      itemsPerMinute,
      activeWorkers,
      successRateTrend,
      speedTrend,
      session: scrapingState.session
    };
  }, [
    scrapingState.session,
    clientSideScraping.processedCount,
    clientSideScraping.successfulCount,
    clientSideScraping.totalDevices
  ]);

  // 8. OPTIMIZED: Activity status
  const activityStatus = useMemo(() => 
    getActivityStatus(
      clientSideScraping.isActive,
      clientSideScraping.isPaused,
      clientSideScraping.currentDeviceId,
      selectedScrapingType.label,
      isDark
    ),
    [
      clientSideScraping.isActive,
      clientSideScraping.isPaused,
      clientSideScraping.currentDeviceId,
      selectedScrapingType.label,
      isDark
    ]
  );

  // ==================== EFFECTS ====================

  // 9. OPTIMIZED: Update performance history (throttled)
  useEffect(() => {
    const now = Date.now();
    
    setPerformanceHistory(prev => {
      // Only update if values actually changed
      const lastItem = prev[prev.length - 1];
      if (lastItem &&
          lastItem.successRate === performanceMetrics.successRate &&
          lastItem.itemsPerMinute === performanceMetrics.itemsPerMinute &&
          lastItem.activeWorkers === performanceMetrics.activeWorkers) {
        return prev;
      }

      const updated = [...prev, {
        timestamp: now,
        successRate: performanceMetrics.successRate,
        itemsPerMinute: performanceMetrics.itemsPerMinute,
        activeWorkers: performanceMetrics.activeWorkers
      }];

      return updated.slice(-15); // Keep last 15 points
    });
  }, [
    performanceMetrics.successRate,
    performanceMetrics.itemsPerMinute,
    performanceMetrics.activeWorkers
  ]);

  // 10. OPTIMIZED: Update previous metrics ref
  useEffect(() => {
    prevMetricsRef.current = {
      successRate: performanceMetrics.successRate,
      itemsPerMinute: performanceMetrics.itemsPerMinute
    };
  }, [performanceMetrics.successRate, performanceMetrics.itemsPerMinute]);

  // 11. OPTIMIZED: Reset on type change
  useEffect(() => {
    setPerformanceHistory([]);
    notificationShownRef.current = {
      started: false,
      paused: false,
      resumed: false,
      completed: false,
      milestones: new Set(),
    };
  }, [selectedScrapingType.type]);

  // 12. OPTIMIZED: Smart notifications (debounced)
  useEffect(() => {
    const prev = prevValuesRef.current;
    const curr = clientSideScraping;

    // Session started
    if (curr.isActive && !prev.isActive && !notificationShownRef.current.started) {
      toast.success(`🚀 Scraping session started for ${selectedScrapingType.label}`, {
        position: "top-right",
        autoClose: 3000,
      });
      notificationShownRef.current.started = true;
      notificationShownRef.current.completed = false;
    }

    // Session paused
    if (curr.isPaused && !prev.isPaused && prev.isActive && !notificationShownRef.current.paused) {
      toast.info(`⏸️ Scraping session paused at ${selectedScrapingType.label.slice(0, -1)} ${curr.currentDeviceId}`, {
        position: "top-right",
        autoClose: 4000,
      });
      notificationShownRef.current.paused = true;
      notificationShownRef.current.resumed = false;
    }

    // Session resumed
    if (curr.isActive && prev.isPaused && !notificationShownRef.current.resumed) {
      toast.success(`▶️ Scraping session resumed`, {
        position: "top-right",
        autoClose: 3000,
      });
      notificationShownRef.current.resumed = true;
      notificationShownRef.current.paused = false;
    }

    // Session completed
    if (!curr.isActive && prev.isActive && !curr.isPaused && !notificationShownRef.current.completed) {
      const successRate = curr.processedCount === 0 ? 0 :
        Math.round((curr.successfulCount / curr.processedCount) * 100);
      const message = successRate >= 80 ? '🎉 Session completed successfully!' : '✅ Session completed';
      toast.success(`${message} (${successRate}% success rate)`, {
        position: "top-right",
        autoClose: 5000,
      });
      notificationShownRef.current.completed = true;
      notificationShownRef.current.started = false;
    }

    // Milestones (every 10 items)
    if (curr.processedCount > 0 && curr.processedCount % 10 === 0 &&
        curr.processedCount !== prev.processedCount &&
        !notificationShownRef.current.milestones.has(curr.processedCount)) {
      toast.info(`📊 Milestone: ${curr.processedCount} items processed`, {
        position: "top-right",
        autoClose: 2000,
      });
      notificationShownRef.current.milestones.add(curr.processedCount);
    }

    // High failure rate warning
    const failureRate = curr.processedCount > 0 ?
      (curr.failedCount / curr.processedCount) * 100 : 0;
    if (failureRate > 30 && curr.failedCount > prev.failedCount && curr.processedCount > 5) {
      toast.warning(`⚠️ High failure rate detected (${Math.round(failureRate)}%)`, {
        position: "top-right",
        autoClose: 5000,
      });
    }

    // Update previous values
    prevValuesRef.current = {
      processedCount: curr.processedCount,
      successfulCount: curr.successfulCount,
      failedCount: curr.failedCount,
      isActive: curr.isActive,
      isPaused: curr.isPaused,
    };
  }, [
    clientSideScraping.processedCount,
    clientSideScraping.successfulCount,
    clientSideScraping.failedCount,
    clientSideScraping.isActive,
    clientSideScraping.isPaused,
    clientSideScraping.currentDeviceId,
    selectedScrapingType.label,
  ]);

  // 13. OPTIMIZED: Memoized callbacks
  const handleShowLogs = useCallback(() => {
    setShowScrapingLogs(true);
  }, [setShowScrapingLogs]);

  // ==================== RENDER ====================

  return (
    <div className="space-y-6">
      {/* Header with Modern Gradient */}
      <Card className={`
        relative overflow-hidden border-0 shadow-modern backdrop-blur-sm
        ${isDark ? 'bg-slate-800/95' : 'bg-white/95'}
        animate-initial-hidden animate-fade-in-up-scale
      `}>
        <div className={`absolute inset-0 bg-gradient-to-br opacity-5 ${
          clientSideScraping.isActive ? 'from-green-500 via-emerald-500 to-teal-500' : 'from-orange-500 to-red-500'
        }`} />
        <CardHeader className="relative">
          <div className="flex items-center gap-3">
            <div className={`
              p-2 rounded-xl backdrop-blur-sm
              ${clientSideScraping.isActive
                ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                : 'bg-gradient-to-r from-orange-500 to-red-500'
              }
              animate-initial-scale animate-scale-spring delay-100
            `}>
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <CardTitle className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Recent Activity Monitor
              </CardTitle>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
                Real-time scraper performance and activity tracking
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="relative">
          <ActivityStatusBanner
            status={activityStatus}
            progress={performanceMetrics.progress}
            processedCount={clientSideScraping.processedCount}
            currentDeviceId={clientSideScraping.currentDeviceId}
            isDark={isDark}
            isActive={clientSideScraping.isActive}
          />
        </CardContent>
      </Card>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<Target className="h-5 w-5" />}
          value={`${performanceMetrics.successRate}%`}
          label="Success Rate"
          bgColor={
            performanceMetrics.successRate >= 80 ? 'bg-green-500/20' :
            performanceMetrics.successRate >= 60 ? 'bg-yellow-500/20' :
            'bg-red-500/20'
          }
          iconColor={
            performanceMetrics.successRate >= 80 ? 'text-green-600 dark:text-green-400' :
            performanceMetrics.successRate >= 60 ? 'text-yellow-600 dark:text-yellow-400' :
            'text-red-600 dark:text-red-400'
          }
          isDark={isDark}
          delay="0.3s"
        />

        <MetricCard
          icon={<TrendingUp className="h-5 w-5" />}
          value={performanceMetrics.itemsPerMinute}
          label="items/min"
          bgColor={clientSideScraping.isActive ? 'bg-blue-500/20' : 'bg-gray-500/20'}
          iconColor={clientSideScraping.isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600'}
          isDark={isDark}
          delay="0.4s"
        />

        <MetricCard
          icon={<CheckCircle className="h-5 w-5" />}
          value={clientSideScraping.successfulCount}
          label="Successful"
          bgColor="bg-green-500/20"
          iconColor="text-green-600 dark:text-green-400"
          isDark={isDark}
          delay="0.5s"
        />

        <MetricCard
          icon={<XCircle className="h-5 w-5" />}
          value={clientSideScraping.failedCount}
          label="Failed"
          bgColor="bg-red-500/20"
          iconColor="text-red-600 dark:text-red-400"
          isDark={isDark}
          delay="0.6s"
        />
      </div>

      {/* Performance Dashboard */}
      <Suspense fallback={
        <div className={`
          p-6 rounded-2xl border smooth-transition
          ${isDark
            ? 'bg-gradient-to-br from-slate-800/90 to-slate-900/90 border-slate-700/50 shadow-modern'
            : 'bg-gradient-to-br from-white to-gray-50/95 border-gray-200/80 shadow-modern'
          }
          flex items-center justify-center
          animate-initial-scale animate-scale-spring delay-700
        `}>
          <div className="flex items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600 dark:text-indigo-400" />
            <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
              Loading performance analytics...
            </span>
          </div>
        </div>
      }>
        <div className="animate-initial-up-scale-small animate-fade-in-up-scale-small delay-700">
          <PerformanceDashboard
            performanceHistory={performanceHistory}
            performanceMetrics={performanceMetrics}
            performanceView={performanceView}
            setPerformanceView={setPerformanceView}
            isDark={isDark}
            selectedScrapingType={selectedScrapingType}
            clientSideScraping={clientSideScraping}
          />
        </div>
      </Suspense>

      {/* Activity Timeline */}
      <Card className={`
        border-0 shadow-modern backdrop-blur-sm
        ${isDark ? 'bg-slate-800/95' : 'bg-white/95'}
        animate-initial-up-scale-small animate-fade-in-up-scale-small delay-800
      `}>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 shadow-lg">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <CardTitle className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Activity Timeline
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Current Active Device */}
          {clientSideScraping.isActive && !clientSideScraping.isPaused && (
            <TimelineItem
              icon={<Zap className="h-4 w-4 text-green-600 dark:text-green-400 animate-pulse" />}
              title={`Processing ${selectedScrapingType.label.slice(0, -1)} ID: ${clientSideScraping.currentDeviceId.toLocaleString()}`}
              subtitle="Client-side scraping session • Auto-pause on inactivity"
              badge={
                <Badge className={`backdrop-blur-sm ${isDark ? 'bg-green-500/20 text-green-300' : 'bg-green-100 text-green-800'}`}>
                  <Wifi className="w-3 h-3 mr-1" />
                  Active
                </Badge>
              }
              badgeSubtext={clientSideScraping.sessionId.slice(-8)}
              bgColor={isDark ? 'bg-green-500/10 border-green-500/20' : 'bg-green-50 border-green-200'}
              iconBg={isDark ? 'bg-green-500/20' : 'bg-green-100'}
              isDark={isDark}
              delay="0.85s"
            />
          )}

          {/* Paused Device */}
          {clientSideScraping.isPaused && (
            <TimelineItem
              icon={<WifiOff className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />}
              title={`Session Paused at ${selectedScrapingType.label.slice(0, -1)} ${clientSideScraping.currentDeviceId.toLocaleString()}`}
              subtitle="Auto-paused due to inactivity • Ready to resume"
              badge={
                <Badge className={`backdrop-blur-sm ${isDark ? 'bg-yellow-500/20 text-yellow-300' : 'bg-yellow-100 text-yellow-800'}`}>
                  <WifiOff className="w-3 h-3 mr-1" />
                  Paused
                </Badge>
              }
              badgeSubtext={clientSideScraping.sessionId.slice(-8)}
              bgColor={isDark ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200'}
              iconBg={isDark ? 'bg-yellow-500/20' : 'bg-yellow-100'}
              isDark={isDark}
              delay="0.85s"
            />
          )}

          {/* Latest Data */}
          {latestDeviceData && (
            <TimelineItem
              icon={<Database className="h-4 w-4 text-purple-600 dark:text-purple-400" />}
              title={`Latest: ${extractItemName(latestDeviceData)}`}
              subtitle={`Latest ${selectedScrapingType.label.toLowerCase().slice(0, -1)} in database`}
              badge={
                <Badge className={`backdrop-blur-sm ${isDark ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-800'}`}>
                  ID: {extractItemId(latestDeviceData)}
                </Badge>
              }
              badgeSubtext="Database"
              bgColor={isDark ? 'bg-purple-500/10 border-purple-500/20 hover:border-purple-300/50' : 'bg-purple-50 border-purple-200'}
              iconBg={isDark ? 'bg-purple-500/20' : 'bg-purple-100'}
              isDark={isDark}
              delay="0.90s"
            />
          )}

          {/* Batch Progress */}
          <div className="animate-initial-left animate-fade-in-left delay-1000">
            <BatchProgressDisplay className="w-full" />
          </div>

          {/* Auto-pause Warning */}
          {clientSideScraping.isActive && (
            <div className={`
              p-4 rounded-xl border backdrop-blur-sm
              ${isDark ? 'bg-orange-500/10 border-orange-500/20' : 'bg-orange-50 border-orange-200'}
              animate-initial-left animate-fade-in-left delay-1100
            `}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isDark ? 'bg-orange-500/20' : 'bg-orange-100'}`}>
                  <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                </div>
                <div className="flex-1">
                  <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    Auto-pause Protection Active
                  </div>
                  <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Scraping will automatically pause when tab becomes inactive or hidden
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Show Logs Toggle */}
          {scrapingLogsLength > 0 && !showScrapingLogs && (
            <div className="flex justify-center pt-4 border-t border-gray-200 dark:border-gray-700 animate-initial-up-small animate-fade-in-up-small delay-1200">
              <Button
                variant="outline"
                size="lg"
                onClick={handleShowLogs}
                className={`
                  smooth-transition hover-lift backdrop-blur-sm shadow-lg
                  ${isDark
                    ? 'bg-purple-500/10 border-purple-500/30 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400'
                    : 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100 hover:border-purple-400'
                  }
                `}
              >
                <ChevronDown className="h-5 w-5 mr-3" />
                Show Scraping Logs ({scrapingLogsLength} entries)
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!clientSideScraping.isActive && 
           !clientSideScraping.isPaused && 
           !latestDeviceData && 
           clientSideScraping.processedCount === 0 && 
           scrapingLogsLength === 0 && 
           !isLoadingLatestData && (
            <div className={`
              p-8 rounded-xl border backdrop-blur-sm text-center
              ${isDark ? 'bg-gray-500/10 border-gray-500/20' : 'bg-gray-50 border-gray-200'}
              animate-initial-scale animate-scale-spring delay-900
            `}>
              <div className="flex flex-col items-center gap-4">
                <div className={`p-4 rounded-full ${isDark ? 'bg-gray-500/20' : 'bg-gray-100'}`}>
                  <Clock className={`h-8 w-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                </div>
                <div>
                  <div className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    No Recent Activity
                  </div>
                  <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} mt-2`}>
                    Start scraping {selectedScrapingType.label.toLowerCase()} or check back later for activity updates
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoadingLatestData && (
            <div className={`
              p-8 rounded-xl border backdrop-blur-sm text-center
              ${isDark ? 'bg-blue-500/10 border-blue-500/20' : 'bg-blue-50 border-blue-200'}
              animate-initial-scale animate-scale-spring delay-900
            `}>
              <div className="flex flex-col items-center gap-4">
                <div className={`p-4 rounded-full ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <div className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    Loading Latest Data
                  </div>
                  <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} mt-2`}>
                    Fetching latest {selectedScrapingType.label.toLowerCase()} from database...
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
});

RecentActivitySection.displayName = 'RecentActivitySection';

export default RecentActivitySection;