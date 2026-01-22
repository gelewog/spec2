'use client';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { line } from 'd3-shape';
import { curveCatmullRom } from 'd3-shape'; // Atau curve lain seperti curveCatmullRom untuk variasi
import {
  CheckCircle,
  XCircle,
  Clock,
  Database,
  Activity,
  Play,
  Square,
  Target,
  TrendingUp,
  Zap,
  BarChart3,
  Wifi,
  WifiOff,
  AlertTriangle,
  Sparkles,
  Cpu,
  Gauge,
  ZapOff,
  ChevronDown,
  TrendingDown,
  RefreshCw,
  Lightbulb
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useScrapingContext } from './ScrapingContext';
import { BatchProgressDisplay } from './components/BatchProgressDisplay';
import { Progress } from '@/components/ui/progress';
import { ScrapingTypeConfig } from './types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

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

export default React.memo(function RecentActivitySection({
  isDark,
  clientSideScraping,
  latestDeviceData,
  showScrapingLogs,
  setShowScrapingLogs,
  scrapingLogsLength,
  selectedScrapingType,
  isLoadingLatestData,
}: RecentActivitySectionProps) {

  // Enhanced state for live updates and notifications
  const { state: scrapingState } = useScrapingContext();
  const [performanceHistory, setPerformanceHistory] = useState<Array<{
    timestamp: number;
    successRate: number;
    itemsPerMinute: number;
    activeWorkers: number;
  }>>([]);
  const notificationsEnabled = true;
  const [performanceView, setPerformanceView] = useState<'chart' | 'stats'>('chart');

  // Previous values for change detection
  const prevProcessedCount = useRef(clientSideScraping.processedCount);
  const prevSuccessfulCount = useRef(clientSideScraping.successfulCount);
  const prevFailedCount = useRef(clientSideScraping.failedCount);
  const prevIsActive = useRef(clientSideScraping.isActive);
  const prevIsPaused = useRef(clientSideScraping.isPaused);

  // Calculate success rate from client state
  const calculateSuccessRate = () => {
    const total = clientSideScraping.processedCount;
    if (total === 0) return 0;
    return Math.round((clientSideScraping.successfulCount / total) * 100);
  };

  // Calculate progress percentage
  const calculateProgress = () => {
    if (clientSideScraping.totalDevices === 0) return 0;
    return Math.round((clientSideScraping.processedCount / clientSideScraping.totalDevices) * 100);
  };



  // Enhanced performance metrics with trends
  const performanceMetrics = useMemo(() => {
    // Calculate success rate from client state
    const successRate = clientSideScraping.processedCount === 0 ? 0 :
      Math.round((clientSideScraping.successfulCount / clientSideScraping.processedCount) * 100);

    // Calculate progress percentage
    const progress = clientSideScraping.totalDevices === 0 ? 0 :
      Math.round((clientSideScraping.processedCount / clientSideScraping.totalDevices) * 100);

    // Calculate items per minute
    const itemsPerMinute = !scrapingState.session?.startTime || clientSideScraping.processedCount === 0 ? 0 :
      Math.round(clientSideScraping.processedCount / ((Date.now() - scrapingState.session.startTime) / (1000 * 60)));

    const activeWorkers = scrapingState.session?.activeWorkers || 0;

    // Calculate trends using previous values (avoid circular dependency)
    const prevMetrics = performanceHistory.length > 0 ? performanceHistory[performanceHistory.length - 1] : null;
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
  }, [scrapingState.session, clientSideScraping.processedCount, clientSideScraping.successfulCount, clientSideScraping.totalDevices, performanceHistory]);

  // Update performance history
  useEffect(() => {
    const now = Date.now();
    setPerformanceHistory(prev => {
      const updated = [...prev, {
        timestamp: now,
        successRate: performanceMetrics.successRate,
        itemsPerMinute: performanceMetrics.itemsPerMinute,
        activeWorkers: performanceMetrics.activeWorkers
      }];

      // Keep only last 15 data points for smoother charts
      return updated.slice(-15);
    });
  }, [performanceMetrics.successRate, performanceMetrics.itemsPerMinute, performanceMetrics.activeWorkers]);

  // Reset performance history when scraping type changes
  useEffect(() => {
    setPerformanceHistory([]);
  }, [selectedScrapingType.type]);

  // Real-time notifications for important events
  useEffect(() => {
    if (!notificationsEnabled) return;

    const currentProcessedCount = clientSideScraping.processedCount;
    const currentSuccessfulCount = clientSideScraping.successfulCount;
    const currentFailedCount = clientSideScraping.failedCount;
    const currentIsActive = clientSideScraping.isActive;
    const currentIsPaused = clientSideScraping.isPaused;

    // Session started
    if (currentIsActive && !prevIsActive.current) {
      toast.success(`🚀 Scraping session started for ${selectedScrapingType.label}`, {
        position: "top-right",
        autoClose: 3000,
      });
    }

    // Session paused
    if (currentIsPaused && !prevIsPaused.current && prevIsActive.current) {
      toast.info(`⏸️ Scraping session paused at ${selectedScrapingType.label.slice(0, -1)} ${clientSideScraping.currentDeviceId}`, {
        position: "top-right",
        autoClose: 4000,
      });
    }

    // Session resumed
    if (currentIsActive && prevIsPaused.current) {
      toast.success(`▶️ Scraping session resumed`, {
        position: "top-right",
        autoClose: 3000,
      });
    }

    // Session completed
    if (!currentIsActive && prevIsActive.current && !currentIsPaused) {
      const successRate = currentProcessedCount === 0 ? 0 :
        Math.round((currentSuccessfulCount / currentProcessedCount) * 100);
      const message = successRate >= 80 ? '🎉 Session completed successfully!' : '✅ Session completed';
      toast.success(`${message} (${successRate}% success rate)`, {
        position: "top-right",
        autoClose: 5000,
      });
    }

    // Milestone notifications (every 10 items)
    if (currentProcessedCount > 0 && currentProcessedCount % 10 === 0 &&
        currentProcessedCount !== prevProcessedCount.current) {
      toast.info(`📊 Milestone: ${currentProcessedCount} items processed`, {
        position: "top-right",
        autoClose: 2000,
      });
    }

    // High failure rate warning
    const failureRate = currentProcessedCount > 0 ?
      (currentFailedCount / currentProcessedCount) * 100 : 0;
    if (failureRate > 30 && currentFailedCount > prevFailedCount.current) {
      toast.warning(`⚠️ High failure rate detected (${Math.round(failureRate)}%)`, {
        position: "top-right",
        autoClose: 5000,
      });
    }

    // Update previous values
    prevProcessedCount.current = currentProcessedCount;
    prevSuccessfulCount.current = currentSuccessfulCount;
    prevFailedCount.current = currentFailedCount;
    prevIsActive.current = currentIsActive;
    prevIsPaused.current = currentIsPaused;
  }, [
    clientSideScraping.processedCount,
    clientSideScraping.successfulCount,
    clientSideScraping.failedCount,
    clientSideScraping.isActive,
    clientSideScraping.isPaused,
    clientSideScraping.currentDeviceId,
    selectedScrapingType.label,
    notificationsEnabled
  ]);

  // Get activity status indicators from client state
  const getActivityStatus = () => {
    if (clientSideScraping.isPaused) {
      return {
        status: 'paused',
        message: `Scraping paused at ${selectedScrapingType.label.toLowerCase().slice(0, -1)} ${clientSideScraping.currentDeviceId.toLocaleString()}`,
        bg: isDark ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200',
        text: isDark ? 'text-yellow-200' : 'text-yellow-700',
        icon: Square,
        gradient: 'from-yellow-500 to-amber-500'
      };
    }

    if (clientSideScraping.isActive) {
      return {
        status: 'active',
        message: `Currently processing ${selectedScrapingType.label.toLowerCase().slice(0, -1)} ${clientSideScraping.currentDeviceId.toLocaleString()}`,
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

  const activityStatus = getActivityStatus();
  const StatusIcon = activityStatus.icon;
  const successRate = calculateSuccessRate();
  const progress = calculateProgress();

  // Function to render enhanced performance graphs
  const renderPerformanceDashboard = () => {
    return (
      <div className={`p-6 rounded-2xl border transition-all duration-500 ${
        isDark 
          ? 'bg-linear-to-br from-slate-800/90 to-slate-900/90 border-slate-700/50 shadow-2xl shadow-slate-900/30' 
          : 'bg-linear-to-br from-white to-gray-50/95 border-gray-200/80 shadow-2xl shadow-gray-200/20'
      }`}>
        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${
              isDark 
                ? 'bg-linear-to-br from-indigo-500/20 to-indigo-600/20 backdrop-blur-sm' 
                : 'bg-linear-to-br from-indigo-100 to-indigo-50'
            }`}>
              <BarChart3 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h3 className={`font-semibold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Performance Analytics
              </h3>
              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                Real-time system performance metrics
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={performanceView === 'chart' ? 'default' : 'outline'}
                onClick={() => setPerformanceView('chart')}
                className={`h-8 px-3 text-xs ${
                  performanceView === 'chart' 
                    ? isDark ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-indigo-600 hover:bg-indigo-700'
                    : isDark ? 'border-slate-600' : 'border-gray-300'
                }`}
              >
                <TrendingUp className="h-3 w-3 mr-1.5" />
                Charts
              </Button>
              <Button
                size="sm"
                variant={performanceView === 'stats' ? 'default' : 'outline'}
                onClick={() => setPerformanceView('stats')}
                className={`h-8 px-3 text-xs ${
                  performanceView === 'stats' 
                    ? isDark ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-indigo-600 hover:bg-indigo-700'
                    : isDark ? 'border-slate-600' : 'border-gray-300'
                }`}
              >
                <Gauge className="h-3 w-3 mr-1.5" />
                Stats
              </Button>
            </div>
            <Badge variant="outline" className={`text-xs font-normal ${
              isDark ? 'border-slate-600 text-slate-300' : 'border-gray-300 text-gray-700'
            }`}>
              <RefreshCw className={`h-3 w-3 mr-1 ${clientSideScraping.isActive && !clientSideScraping.isPaused ? 'animate-spin' : ''}`} />
              {clientSideScraping.isActive && !clientSideScraping.isPaused ? 'Live' :
               clientSideScraping.isPaused ? 'Paused' : 'Offline'}
            </Badge>
          </div>
        </div>

        {/* Performance Charts View */}
        {performanceView === 'chart' && (
          <div className="space-y-6">
            {/* Live Performance Trends */}
            <div className={`p-4 rounded-xl border backdrop-blur-sm ${
              isDark ? 'bg-slate-700/50 border-slate-600/50' : 'bg-gray-50/50 border-gray-200/50'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-500/20">
                    <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Live Performance Trends
                    </div>
                    <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      {selectedScrapingType.label} scraping session
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={`text-xs px-2 py-1 ${
                    isDark ? 'border-slate-600 text-slate-300' : 'border-gray-300 text-gray-700'
                  }`}>
                    📊 {selectedScrapingType.label.charAt(0).toUpperCase() + selectedScrapingType.label.slice(1)}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    Last {Math.min(performanceHistory.length, 10)} mins
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Success Rate Trend */}
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.1, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                  whileHover={{ scale: 1.02, y: -2 }}
                >
                  <Card className={`border-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${
                    isDark ? 'bg-linear-to-br from-slate-800/90 to-slate-900/90 border-slate-700/50' : 'bg-linear-to-br from-white to-gray-50/95 border-gray-200/80'
                  }`}>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <motion.div
                          className="flex items-center justify-between"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3, duration: 0.4 }}
                        >
                          <span className={`text-sm font-medium ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>
                            Success Rate
                          </span>
                          <motion.span
                            className={`text-sm font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.5, duration: 0.3, type: "spring", stiffness: 200 }}
                            key={performanceMetrics.successRate}
                          >
                            {performanceMetrics.successRate}%
                          </motion.span>
                        </motion.div>
                        <motion.div
                          className="h-16 flex items-end justify-between space-x-1"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.6, duration: 0.4 }}
                        >
                          {performanceHistory.slice(-10).map((point, index) => {
                            const height = Math.max((point.successRate / 100) * 100, 4);
                            const isIncreasing = index > 0 && point.successRate > performanceHistory.slice(-10)[index - 1].successRate;
                            const isDecreasing = index > 0 && point.successRate < performanceHistory.slice(-10)[index - 1].successRate;
                            const timestamp = new Date(point.timestamp).toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            });

                            return (
                              <TooltipProvider key={index}>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <motion.div
                                      className={`w-3 rounded-t transition-all duration-300 cursor-pointer hover:scale-110 hover:brightness-110 ${
                                        point.successRate >= 80 ? 'bg-green-500' :
                                        point.successRate >= 60 ? 'bg-yellow-500' :
                                        'bg-red-500'
                                      } ${isIncreasing ? 'shadow-lg shadow-green-500/30' : ''} ${
                                        isDecreasing ? 'shadow-lg shadow-red-500/30' : ''
                                      }`}
                                      style={{ height: `${height}%` }}
                                      initial={{ scaleY: 0 }}
                                      animate={{ scaleY: 1 }}
                                      transition={{ delay: index * 0.05, duration: 0.4, ease: "easeOut" }}
                                    />
                                  </TooltipTrigger>
                                  <TooltipContent sideOffset={8} className={`${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'} shadow-lg`}>
                                    <div className="text-center space-y-1">
                                      <div className="flex items-center justify-center gap-2">
                                        <div className={`w-3 h-3 rounded-full ${
                                          point.successRate >= 80 ? 'bg-green-500' :
                                          point.successRate >= 60 ? 'bg-yellow-500' :
                                          'bg-red-500'
                                        }`} />
                                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                          Success Rate
                                        </span>
                                      </div>
                                      <div className="text-xl font-bold">{point.successRate}%</div>
                                      <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                                        {timestamp}
                                      </div>
                                      <div className={`text-xs px-2 py-1 rounded-full ${
                                        point.successRate >= 80 ? 'bg-green-500/20 text-green-700 dark:text-green-300' :
                                        point.successRate >= 60 ? 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300' :
                                        'bg-red-500/20 text-red-700 dark:text-red-300'
                                      }`}>
                                        {point.successRate >= 80 ? 'Excellent' :
                                         point.successRate >= 60 ? 'Good' : 'Needs Attention'}
                                      </div>
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            );
                          })}
                        </motion.div>
                        <motion.div
                          className="flex justify-between text-xs text-muted-foreground"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.8, duration: 0.3 }}
                        >
                          <span>10m ago</span>
                          <span>Now</span>
                        </motion.div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Items Per Minute Trend */}
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                  whileHover={{ scale: 1.02, y: -2 }}
                >
                  <Card className={`border-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${
                    isDark ? 'bg-linear-to-br from-slate-800/90 to-slate-900/90 border-slate-700/50' : 'bg-linear-to-br from-white to-gray-50/95 border-gray-200/80'
                  }`}>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <motion.div
                          className="flex items-center justify-between"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4, duration: 0.4 }}
                        >
                          <span className={`text-sm font-medium ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>
                            Processing Speed
                          </span>
                          <motion.span
                            className={`text-sm font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.6, duration: 0.3, type: "spring", stiffness: 200 }}
                            key={performanceMetrics.itemsPerMinute}
                          >
                            {performanceMetrics.itemsPerMinute}/min
                          </motion.span>
                        </motion.div>
                        <motion.div
                          className="h-16 flex items-end justify-between space-x-1"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.7, duration: 0.4 }}
                        >
                          {performanceHistory.slice(-10).map((point, index) => {
                            const maxSpeed = Math.max(...performanceHistory.map(p => p.itemsPerMinute));
                            const height = Math.max((point.itemsPerMinute / Math.max(maxSpeed, 1)) * 100, 4);
                            const timestamp = new Date(point.timestamp).toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            });

                            return (
                              <TooltipProvider key={index}>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <motion.div
                                      className="w-3 bg-blue-500 rounded-t transition-all duration-300 cursor-pointer hover:scale-110 hover:brightness-110"
                                      style={{ height: `${height}%` }}
                                      initial={{ scaleY: 0 }}
                                      animate={{ scaleY: 1 }}
                                      transition={{ delay: index * 0.05 + 0.8, duration: 0.4, ease: "easeOut" }}
                                    />
                                  </TooltipTrigger>
                                  <TooltipContent sideOffset={8} className={`${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'} shadow-lg`}>
                                    <div className="text-center space-y-1">
                                      <div className="flex items-center justify-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                                          Processing Speed
                                        </span>
                                      </div>
                                      <div className="text-xl font-bold">{point.itemsPerMinute}/min</div>
                                      <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                                        {timestamp}
                                      </div>
                                      <div className={`text-xs px-2 py-1 rounded-full ${
                                        point.itemsPerMinute >= 5 ? 'bg-green-500/20 text-green-700 dark:text-green-300' :
                                        point.itemsPerMinute >= 2 ? 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300' :
                                        'bg-red-500/20 text-red-700 dark:text-red-300'
                                      }`}>
                                        {point.itemsPerMinute >= 5 ? 'Fast' :
                                         point.itemsPerMinute >= 2 ? 'Moderate' : 'Slow'}
                                      </div>
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            );
                          })}
                        </motion.div>
                        <motion.div
                          className="flex justify-between text-xs text-muted-foreground"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.9, duration: 0.3 }}
                        >
                          <span>10m ago</span>
                          <span>Now</span>
                        </motion.div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Active Workers Trend */}
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                  whileHover={{ scale: 1.02, y: -2 }}
                >
                  <Card className={`border-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${
                    isDark ? 'bg-linear-to-br from-slate-800/90 to-slate-900/90 border-slate-700/50' : 'bg-linear-to-br from-white to-gray-50/95 border-gray-200/80'
                  }`}>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <motion.div
                          className="flex items-center justify-between"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.5, duration: 0.4 }}
                        >
                          <span className={`text-sm font-medium ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>
                            Active Workers
                          </span>
                          <motion.span
                            className={`text-sm font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.7, duration: 0.3, type: "spring", stiffness: 200 }}
                            key={performanceMetrics.activeWorkers}
                          >
                            {performanceMetrics.activeWorkers}
                          </motion.span>
                        </motion.div>
                        <motion.div
                          className="h-16 flex items-end justify-between space-x-1"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.8, duration: 0.4 }}
                        >
                          {performanceHistory.slice(-10).map((point, index) => {
                            const height = Math.max((point.activeWorkers / 5) * 100, 4); // Assuming max 5 workers
                            const timestamp = new Date(point.timestamp).toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            });

                            return (
                              <TooltipProvider key={index}>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <motion.div
                                      className="w-3 bg-purple-500 rounded-t transition-all duration-300 cursor-pointer hover:scale-110 hover:brightness-110"
                                      style={{ height: `${height}%` }}
                                      initial={{ scaleY: 0 }}
                                      animate={{ scaleY: 1 }}
                                      transition={{ delay: index * 0.05 + 0.9, duration: 0.4, ease: "easeOut" }}
                                    />
                                  </TooltipTrigger>
                                  <TooltipContent sideOffset={8} className={`${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'} shadow-lg`}>
                                    <div className="text-center space-y-1">
                                      <div className="flex items-center justify-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-purple-500" />
                                        <span className="font-semibold text-purple-600 dark:text-purple-400">
                                          Active Workers
                                        </span>
                                      </div>
                                      <div className="text-xl font-bold">{point.activeWorkers}</div>
                                      <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                                        {timestamp}
                                      </div>
                                      <div className={`text-xs px-2 py-1 rounded-full ${
                                        point.activeWorkers >= 3 ? 'bg-green-500/20 text-green-700 dark:text-green-300' :
                                        point.activeWorkers >= 1 ? 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300' :
                                        'bg-red-500/20 text-red-700 dark:text-red-300'
                                      }`}>
                                        {point.activeWorkers >= 3 ? 'Optimized' :
                                         point.activeWorkers >= 1 ? 'Moderate' : 'Low'}
                                      </div>
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            );
                          })}
                        </motion.div>
                        <motion.div
                          className="flex justify-between text-xs text-muted-foreground"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 1.1, duration: 0.3 }}
                        >
                          <span>10m ago</span>
                          <span>Now</span>
                        </motion.div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Combined Timeline Chart */}
<motion.div
  className={`mt-6 p-4 rounded-xl border ${
    isDark ? 'bg-slate-800/30 border-slate-700/30' : 'bg-gray-50/50 border-gray-200/50'
  }`}
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 1.0, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
>
  <motion.div
    className="flex items-center justify-between mb-4"
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: 1.2, duration: 0.4 }}
  >
    <div className="flex items-center gap-2">
      <motion.div
        initial={{ scale: 0.8, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 1.4, duration: 0.4, type: "spring", stiffness: 200 }}
      >
        <Sparkles className="h-4 w-4 text-amber-500" />
      </motion.div>
      <motion.span
        className={`text-sm font-medium ${isDark ? 'text-slate-300' : 'text-gray-700'}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.3 }}
      >
        Performance Timeline
      </motion.span>
    </div>
    <motion.span
      className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-500'}`}
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1.6, duration: 0.4 }}
    >
      Last {Math.min(performanceHistory.length, 15)} minutes
    </motion.span>
  </motion.div>
  {/* Combined Chart Area */}
  <div className="h-40 relative">
    {/* Grid Lines */}
    <div className="absolute inset-0 flex flex-col justify-between">
      {[0, 25, 50, 75, 100].map((line) => (
        <div
          key={line}
          className={`border-t ${isDark ? 'border-slate-700/50' : 'border-gray-200/50'}`}
          style={{ top: `${100 - line}%` }}
        />
      ))}
    </div>
    {/* SVG Container for All Lines */}
    <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="successGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="speedGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="workersGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      {/* Success Rate Line */}
      <motion.path
        d={(() => {
          const points = performanceHistory.slice(-15).filter(p =>
            typeof p.successRate === 'number' &&
            !isNaN(p.successRate) &&
            p.successRate >= 0 &&
            p.successRate <= 100
          );
          if (points.length < 2) return '';

          const maxX = points.length - 1;
          const successData: [number, number][] = points.map((point, index) => [
            (index / maxX) * 100,
            100 - Math.max(0, Math.min(100, point.successRate))
          ]);

          const lineGenerator = line<[number, number]>().curve(curveCatmullRom).defined(d => !isNaN(d[1]));
          return lineGenerator(successData) || '';
        })()}
        stroke="url(#successGradient)"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 1.8, duration: 1, ease: "easeInOut" }}
      />
      {/* Speed Line */}
      <motion.path
        d={(() => {
          const points = performanceHistory.slice(-15).filter(p =>
            typeof p.itemsPerMinute === 'number' &&
            !isNaN(p.itemsPerMinute) &&
            p.itemsPerMinute >= 0
          );
          if (points.length < 2) return '';

          const maxX = points.length - 1;
          const validSpeeds = points.map(p => p.itemsPerMinute).filter(s => !isNaN(s) && s >= 0);
          const maxSpeed = Math.max(...validSpeeds, 1);

          const speedData: [number, number][] = points.map((point, index) => [
            (index / maxX) * 100,
            100 - ((Math.max(0, point.itemsPerMinute) / maxSpeed) * 100)
          ]);

          const lineGenerator = line<[number, number]>().curve(curveCatmullRom).defined(d => !isNaN(d[1]));
          return lineGenerator(speedData) || '';
        })()}
        stroke="url(#speedGradient)"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 1.9, duration: 1, ease: "easeInOut" }}
      />
      {/* Workers Line */}
      <motion.path
        d={(() => {
          const points = performanceHistory.slice(-15).filter(p =>
            typeof p.activeWorkers === 'number' &&
            !isNaN(p.activeWorkers) &&
            p.activeWorkers >= 0
          );
          if (points.length < 2) return '';

          const maxX = points.length - 1;
          const workersData: [number, number][] = points.map((point, index) => [
            (index / maxX) * 100,
            100 - ((Math.max(0, Math.min(10, point.activeWorkers)) / 5) * 100)
          ]);

          const lineGenerator = line<[number, number]>().curve(curveCatmullRom).defined(d => !isNaN(d[1]));
          return lineGenerator(workersData) || '';
        })()}
        stroke="url(#workersGradient)"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 2.0, duration: 1, ease: "easeInOut" }}
      />
    </svg>
    {/* Data Points */}
    <div className="absolute inset-0 flex items-end justify-between px-2">
      {performanceHistory.slice(-15).map((point, index) => {
        const points = performanceHistory.slice(-15);
        const maxX = points.length - 1 || 1;
        const maxSpeed = Math.max(...performanceHistory.map(p => p.itemsPerMinute), 1);

        const x = (index / maxX) * 100;
        const successY = 100 - point.successRate;
        const speedY = 100 - ((point.itemsPerMinute / maxSpeed) * 100);
        const workersY = 100 - ((point.activeWorkers / 5) * 100);

        // Format timestamp for display
        const timestamp = new Date(point.timestamp).toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });

        return (
          <React.Fragment key={index}>
            {/* Success Rate Point */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    className="absolute h-2 w-2 rounded-full bg-emerald-500 transform -translate-x-1/2 -translate-y-1/2 border-2 border-white dark:border-slate-800 cursor-pointer hover:scale-125 transition-transform"
                    style={{ left: `${x}%`, top: `${successY}%` }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      delay: index * 0.05 + 2.2,
                      duration: 0.3,
                      type: "spring",
                      stiffness: 300
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent sideOffset={8} className={isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}>
                  <div className="text-center">
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">Success Rate</div>
                    <div className="text-lg font-bold">{point.successRate}%</div>
                    <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>{timestamp}</div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Speed Point */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    className="absolute h-2 w-2 rounded-full bg-blue-500 transform -translate-x-1/2 -translate-y-1/2 border-2 border-white dark:border-slate-800 cursor-pointer hover:scale-125 transition-transform"
                    style={{ left: `${x}%`, top: `${speedY}%` }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      delay: index * 0.05 + 2.3,
                      duration: 0.3,
                      type: "spring",
                      stiffness: 300
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent sideOffset={8} className={isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}>
                  <div className="text-center">
                    <div className="font-semibold text-blue-600 dark:text-blue-400">Processing Speed</div>
                    <div className="text-lg font-bold">{point.itemsPerMinute}/min</div>
                    <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>{timestamp}</div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Workers Point */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    className="absolute h-2 w-2 rounded-full bg-purple-500 transform -translate-x-1/2 -translate-y-1/2 border-2 border-white dark:border-slate-800 cursor-pointer hover:scale-125 transition-transform"
                    style={{ left: `${x}%`, top: `${workersY}%` }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      delay: index * 0.05 + 2.4,
                      duration: 0.3,
                      type: "spring",
                      stiffness: 300
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent sideOffset={8} className={isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}>
                  <div className="text-center">
                    <div className="font-semibold text-purple-600 dark:text-purple-400">Active Workers</div>
                    <div className="text-lg font-bold">{point.activeWorkers}</div>
                    <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>{timestamp}</div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </React.Fragment>
        );
      })}
    </div>
  </div>
  {/* Legend */}
  <motion.div
    className="flex items-center justify-center gap-6 mt-4"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 2.5, duration: 0.4 }}
  >
    <motion.div
      className="flex items-center gap-2"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 2.6, duration: 0.3 }}
    >
      <motion.div
        className="h-2 w-6 bg-linear-to-r from-emerald-500 to-emerald-600 rounded"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 2.7, duration: 0.3 }}
      />
      <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
        Success Rate
      </span>
    </motion.div>
    <motion.div
      className="flex items-center gap-2"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 2.8, duration: 0.3 }}
    >
      <motion.div
        className="h-2 w-6 bg-linear-to-r from-blue-500 to-cyan-500 rounded"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 2.9, duration: 0.3 }}
      />
      <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
        Processing Speed
      </span>
    </motion.div>
    <motion.div
      className="flex items-center gap-2"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 3.0, duration: 0.3 }}
    >
      <motion.div
        className="h-2 w-6 bg-linear-to-r from-purple-500 to-violet-500 rounded"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 3.1, duration: 0.3 }}
      />
      <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
        Active Workers
      </span>
    </motion.div>
  </motion.div>
</motion.div>

              {/* Performance Summary */}
              <div className="mt-4 pt-4 border-t border-border/50">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className={`text-lg font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                      {performanceMetrics.successRate >= 80 ? 'Excellent' :
                       performanceMetrics.successRate >= 60 ? 'Good' : 'Needs Attention'}
                    </div>
                    <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      Success Rate
                    </div>
                  </div>
                  <div>
                    <div className={`text-lg font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                      {performanceMetrics.itemsPerMinute >= 5 ? 'Fast' :
                       performanceMetrics.itemsPerMinute >= 2 ? 'Moderate' : 'Slow'}
                    </div>
                    <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      Processing Speed
                    </div>
                  </div>
                  <div>
                    <div className={`text-lg font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                      {performanceMetrics.activeWorkers >= 2 ? 'Optimized' : 'Under-utilized'}
                    </div>
                    <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      Worker Usage
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Performance Stats View */}
        <AnimatePresence mode="wait">
          {performanceView === 'stats' && (
            <motion.div
              key="stats-view"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{
                duration: 0.4,
                ease: [0.25, 0.1, 0.25, 1],
                type: "spring",
                stiffness: 200,
                damping: 25
              }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {/* Performance Summary */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                whileHover={{ scale: 1.02, y: -2 }}
                className={`p-5 rounded-xl border backdrop-blur-sm transition-all duration-300 ${
                  isDark ? 'bg-slate-800/50 border-slate-700/50 shadow-xl shadow-slate-900/20' : 'bg-white/50 border-gray-200/50 shadow-xl shadow-gray-200/20'
                }`}
              >
                <motion.h4
                  className={`text-sm font-semibold mb-4 ${isDark ? 'text-slate-300' : 'text-gray-700'}`}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                >
                  Performance Summary
                </motion.h4>

                <div className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                        Overall Health
                      </span>
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.4, duration: 0.3, type: "spring", stiffness: 200 }}
                      >
                        <Badge className={
                          performanceMetrics.successRate >= 80
                            ? isDark ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-100 text-emerald-700'
                            : performanceMetrics.successRate >= 60
                            ? isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-700'
                            : isDark ? 'bg-rose-500/20 text-rose-300' : 'bg-rose-100 text-rose-700'
                        }>
                          {performanceMetrics.successRate >= 80 ? 'Excellent' :
                           performanceMetrics.successRate >= 60 ? 'Good' : 'Needs Attention'}
                        </Badge>
                      </motion.div>
                    </div>
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: 0.5, duration: 0.6, ease: "easeOut" }}
                      className="origin-left"
                    >
                      <Progress
                        value={performanceMetrics.successRate}
                        className={`h-2 ${
                          performanceMetrics.successRate >= 80 ? 'bg-emerald-500/20' :
                          performanceMetrics.successRate >= 60 ? 'bg-amber-500/20' : 'bg-rose-500/20'
                        }`}
                      />
                    </motion.div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.4 }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                        Efficiency Score
                      </span>
                      <motion.span
                        className={`text-sm font-medium ${isDark ? 'text-blue-400' : 'text-blue-600'}`}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.7, duration: 0.3, type: "spring", stiffness: 200 }}
                        key={performanceMetrics.itemsPerMinute}
                      >
                        {Math.round((performanceMetrics.itemsPerMinute * performanceMetrics.successRate) / 100)} pts
                      </motion.span>
                    </div>
                    <div className="flex items-center gap-2">
                      <motion.div
                        initial={{ rotate: -180, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        transition={{ delay: 0.8, duration: 0.4, type: "spring", stiffness: 200 }}
                      >
                        <Cpu className={`h-4 w-4 ${
                          isDark ? 'text-slate-500' : 'text-gray-500'
                        }`} />
                      </motion.div>
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ delay: 0.9, duration: 0.5, ease: "easeOut" }}
                        className="origin-left flex-1"
                      >
                        <Progress
                          value={Math.min((performanceMetrics.itemsPerMinute / 10) * 100, 100)}
                          className="h-2 bg-blue-500/20"
                        />
                      </motion.div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.0, duration: 0.4 }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                        Resource Utilization
                      </span>
                      <motion.span
                        className={`text-sm font-medium ${isDark ? 'text-purple-400' : 'text-purple-600'}`}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 1.1, duration: 0.3, type: "spring", stiffness: 200 }}
                      >
                        {(performanceMetrics.activeWorkers / 5) * 100}%
                      </motion.span>
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((worker, index) => (
                        <motion.div
                          key={worker}
                          className={`h-2 flex-1 rounded ${
                            worker <= performanceMetrics.activeWorkers
                              ? 'bg-purple-500'
                              : isDark ? 'bg-slate-700' : 'bg-gray-200'
                          }`}
                          initial={{ scaleY: 0, opacity: 0 }}
                          animate={{ scaleY: 1, opacity: 1 }}
                          transition={{
                            delay: 1.2 + index * 0.1,
                            duration: 0.4,
                            ease: [0.25, 0.1, 0.25, 1]
                          }}
                        />
                      ))}
                    </div>
                  </motion.div>
                </div>
              </motion.div>

              {/* Real-time Insights */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                whileHover={{ scale: 1.02, y: -2 }}
                className={`p-5 rounded-xl border backdrop-blur-sm transition-all duration-300 ${
                  isDark ? 'bg-slate-800/50 border-slate-700/50 shadow-xl shadow-slate-900/20' : 'bg-white/50 border-gray-200/50 shadow-xl shadow-gray-200/20'
                }`}
              >
                <motion.h4
                  className={`text-sm font-semibold mb-4 ${isDark ? 'text-slate-300' : 'text-gray-700'}`}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.3 }}
                >
                  Real-time Insights
                </motion.h4>

                <div className="space-y-3">
                  <motion.div
                    className={`p-3 rounded-lg ${
                      performanceMetrics.successRateTrend > 0
                        ? isDark ? 'bg-emerald-500/10' : 'bg-emerald-50'
                        : performanceMetrics.successRateTrend < 0
                        ? isDark ? 'bg-rose-500/10' : 'bg-rose-50'
                        : isDark ? 'bg-slate-700/30' : 'bg-gray-100'
                    }`}
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.4, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>
                        Success Rate Trend
                      </span>
                      <div className="flex items-center gap-1">
                        <motion.div
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ delay: 0.5, duration: 0.4, type: "spring", stiffness: 200 }}
                        >
                          {performanceMetrics.successRateTrend > 0 ? (
                            <TrendingUp className="h-4 w-4 text-emerald-500" />
                          ) : performanceMetrics.successRateTrend < 0 ? (
                            <TrendingDown className="h-4 w-4 text-rose-500" />
                          ) : (
                            <Minus className="h-4 w-4 text-gray-500" />
                          )}
                        </motion.div>
                        <motion.span
                          className={`text-sm font-medium ${
                            performanceMetrics.successRateTrend > 0
                              ? isDark ? 'text-emerald-400' : 'text-emerald-600'
                              : performanceMetrics.successRateTrend < 0
                              ? isDark ? 'text-rose-400' : 'text-rose-600'
                              : isDark ? 'text-slate-400' : 'text-gray-600'
                          }`}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.6, duration: 0.3 }}
                          key={performanceMetrics.successRateTrend}
                        >
                          {performanceMetrics.successRateTrend > 0 ? '+' : ''}
                          {performanceMetrics.successRateTrend.toFixed(1)}%
                        </motion.span>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    className={`p-3 rounded-lg ${
                      performanceMetrics.speedTrend > 0
                        ? isDark ? 'bg-blue-500/10' : 'bg-blue-50'
                        : performanceMetrics.speedTrend < 0
                        ? isDark ? 'bg-rose-500/10' : 'bg-rose-50'
                        : isDark ? 'bg-slate-700/30' : 'bg-gray-100'
                    }`}
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.6, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>
                        Speed Trend
                      </span>
                      <div className="flex items-center gap-1">
                        <motion.div
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ delay: 0.7, duration: 0.4, type: "spring", stiffness: 200 }}
                        >
                          {performanceMetrics.speedTrend > 0 ? (
                            <Zap className="h-4 w-4 text-blue-500" />
                          ) : performanceMetrics.speedTrend < 0 ? (
                            <ZapOff className="h-4 w-4 text-rose-500" />
                          ) : (
                            <Minus className="h-4 w-4 text-gray-500" />
                          )}
                        </motion.div>
                        <motion.span
                          className={`text-sm font-medium ${
                            performanceMetrics.speedTrend > 0
                              ? isDark ? 'text-blue-400' : 'text-blue-600'
                              : performanceMetrics.speedTrend < 0
                              ? isDark ? 'text-rose-400' : 'text-rose-600'
                              : isDark ? 'text-slate-400' : 'text-gray-600'
                          }`}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.8, duration: 0.3 }}
                          key={performanceMetrics.speedTrend}
                        >
                          {performanceMetrics.speedTrend > 0 ? '+' : ''}
                          {performanceMetrics.speedTrend.toFixed(1)}/min
                        </motion.span>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    className={`p-3 rounded-lg ${
                      performanceMetrics.activeWorkers >= 3
                        ? isDark ? 'bg-purple-500/10' : 'bg-purple-50'
                        : isDark ? 'bg-amber-500/10' : 'bg-amber-50'
                    }`}
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.8, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>
                        Worker Optimization
                      </span>
                      <div className="flex items-center gap-1">
                        <motion.div
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ delay: 0.9, duration: 0.4, type: "spring", stiffness: 200 }}
                        >
                          <Cpu className={`h-4 w-4 ${
                            performanceMetrics.activeWorkers >= 3
                              ? 'text-purple-500'
                              : 'text-amber-500'
                          }`} />
                        </motion.div>
                        <motion.span
                          className={`text-sm font-medium ${
                            performanceMetrics.activeWorkers >= 3
                              ? isDark ? 'text-purple-400' : 'text-purple-600'
                              : isDark ? 'text-amber-400' : 'text-amber-600'
                          }`}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 1.0, duration: 0.3 }}
                        >
                          {performanceMetrics.activeWorkers >= 3 ? 'Optimized' : 'Underutilized'}
                        </motion.span>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Performance Insights */}
        <div className={`mt-6 p-4 rounded-xl ${
          isDark ? 'bg-slate-800/30 border border-slate-700/30' : 'bg-gray-50/50 border border-gray-200/50'
        }`}>
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            <span className={`text-sm font-medium ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>
              Performance Insights
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-3 rounded-lg ${
              isDark ? 'bg-slate-800/50' : 'bg-white/50'
            }`}>
              <div className="text-xs font-medium mb-1 opacity-75">Recommendation</div>
              <div className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>
                {performanceMetrics.successRate < 60
                  ? 'Consider reducing request frequency'
                  : 'Current configuration is optimal'}
              </div>
            </div>

            <div className={`p-3 rounded-lg ${
              isDark ? 'bg-slate-800/50' : 'bg-white/50'
            }`}>
              <div className="text-xs font-medium mb-1 opacity-75">Capacity</div>
              <div className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>
                {performanceMetrics.activeWorkers < 2
                  ? `${5 - performanceMetrics.activeWorkers} workers available`
                  : 'Near maximum capacity'}
              </div>
            </div>

            <div className={`p-3 rounded-lg ${
              isDark ? 'bg-slate-800/50' : 'bg-white/50'
            }`}>
              <div className="text-xs font-medium mb-1 opacity-75">Stability</div>
              <div className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>
                {performanceMetrics.successRate > 90
                  ? 'High reliability'
                  : performanceMetrics.successRate > 70
                  ? 'Stable operation'
                  : 'Monitor closely'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Helper component for minus icon
  const Minus = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
    </svg>
  );

  return (
    <div className="space-y-6">
      {/* Header with Modern Gradient */}
      <Card className={`relative overflow-hidden border-0 shadow-xl backdrop-blur-sm ${
        isDark ? 'bg-slate-800/95' : 'bg-white/95'
      }`}>
        <div className={`absolute inset-0 bg-linear-to-br opacity-5 ${
          clientSideScraping.isActive ? 'from-green-500 via-emerald-500 to-teal-500' : 'from-orange-500 to-red-500'
        }`} />
        <CardHeader className="relative">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl backdrop-blur-sm ${
              clientSideScraping.isActive
                ? 'bg-linear-to-r from-green-500 to-emerald-500'
                : 'bg-linear-to-r from-orange-500 to-red-500'
            }`}>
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

        {/* Status Banner */}
        <CardContent className="relative">
          <div className={`p-4 rounded-xl border backdrop-blur-sm mb-6 ${activityStatus.bg}`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${activityStatus.bg}`}>
                <StatusIcon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {activityStatus.status.charAt(0).toUpperCase() + activityStatus.status.slice(1)} Status
                </div>
                <div className={`text-sm ${activityStatus.text}`}>
                  {activityStatus.message}
                </div>
              </div>
              {clientSideScraping.isActive && (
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

            {/* Progress bar for active sessions */}
            {clientSideScraping.isActive && (
              <div className="mt-3">
                <Progress
                  value={progress}
                  className={`h-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}
                />
                <div className="flex justify-between items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
                  <span>{clientSideScraping.processedCount} processed</span>
                  <span>
                    <Wifi className="inline w-3 h-3 mr-1" />
                    {clientSideScraping.currentDeviceId.toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Success Rate Metric */}
        <Card className={`border-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] ${
          isDark ? 'bg-slate-800/95' : 'bg-white/95'
        }`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg backdrop-blur-sm ${
                successRate >= 80 ? 'bg-green-500/20' :
                successRate >= 60 ? 'bg-yellow-500/20' :
                'bg-red-500/20'
              }`}>
                <Target className={`h-5 w-5 ${
                  successRate >= 80 ? 'text-green-600 dark:text-green-400' :
                  successRate >= 60 ? 'text-yellow-600 dark:text-yellow-400' :
                  'text-red-600 dark:text-red-400'
                }`} />
              </div>
              <div>
                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {performanceMetrics.successRate}%
                </div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Success Rate
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Processing Speed */}
        <Card className={`border-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] ${
          isDark ? 'bg-slate-800/95' : 'bg-white/95'
        }`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg backdrop-blur-sm ${
                clientSideScraping.isActive
                  ? 'bg-blue-500/20'
                  : 'bg-gray-500/20'
              }`}>
                <TrendingUp className={`h-5 w-5 ${
                  clientSideScraping.isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-600'
                }`} />
              </div>
              <div>
                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {performanceMetrics.itemsPerMinute}
                </div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  items/min
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Success/Failed Counter */}
        <Card className={`border-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] ${
          isDark ? 'bg-slate-800/95' : 'bg-white/95'
        }`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/20">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {clientSideScraping.successfulCount}
                </div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Successful
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Failed Counter */}
        <Card className={`border-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] ${
          isDark ? 'bg-slate-800/95' : 'bg-white/95'
        }`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/20">
                <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {clientSideScraping.failedCount}
                </div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Failed
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Performance Dashboard */}
      {performanceHistory.length > 0 && renderPerformanceDashboard()}

      {/* Activity Timeline */}
      <Card className={`border-0 shadow-xl backdrop-blur-sm ${
        isDark ? 'bg-slate-800/95' : 'bg-white/95'
      }`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-linear-to-r from-purple-500 to-indigo-500 shadow-lg">
                <Clock className="h-5 w-5 text-white" />
              </div>
              <CardTitle className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Activity Timeline
              </CardTitle>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Current Active Device */}
          {clientSideScraping.isActive && !clientSideScraping.isPaused && (
            <div className={`p-4 rounded-xl border backdrop-blur-sm transition-all duration-300 ${
              isDark ? 'bg-green-500/10 border-green-500/20' : 'bg-green-50 border-green-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-green-500/20' : 'bg-green-100'}`}>
                    <Zap className="h-4 w-4 text-green-600 dark:text-green-400 animate-pulse" />
                  </div>
                  <div>
                    <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Processing {selectedScrapingType.label.slice(0, -1)} ID: {clientSideScraping.currentDeviceId.toLocaleString()}
                    </div>
                    <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Client-side scraping session • Auto-pause on inactivity
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className={`backdrop-blur-sm ${isDark ? 'bg-green-500/20 text-green-300' : 'bg-green-100 text-green-800'}`}>
                    <Wifi className="w-3 h-3 mr-1" />
                    Active
                  </Badge>
                  <div className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {clientSideScraping.sessionId.slice(-8)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Paused Device */}
          {clientSideScraping.isPaused && (
            <div className={`p-4 rounded-xl border backdrop-blur-sm transition-all duration-300 ${
              isDark ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-yellow-500/20' : 'bg-yellow-100'}`}>
                    <WifiOff className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Session Paused at {selectedScrapingType.label.slice(0, -1)} {clientSideScraping.currentDeviceId.toLocaleString()}
                    </div>
                    <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Auto-paused due to inactivity • Ready to resume
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className={`backdrop-blur-sm ${isDark ? 'bg-yellow-500/20 text-yellow-300' : 'bg-yellow-100 text-yellow-800'}`}>
                    <WifiOff className="w-3 h-3 mr-1" />
                    Paused
                  </Badge>
                  <div className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {clientSideScraping.sessionId.slice(-8)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Last Scraped Item - Show actual data for all types */}
          {latestDeviceData && (
            <div className={`p-4 rounded-xl border backdrop-blur-sm transition-all duration-300 hover:border-purple-300/50 ${
              isDark ? 'bg-purple-500/10 border-purple-500/20' : 'bg-purple-50 border-purple-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-purple-500/20' : 'bg-purple-100'}`}>
                    <Database className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Latest: {latestDeviceData.name || latestDeviceData.Title || latestDeviceData.FullName || latestDeviceData.Type || latestDeviceData.Fullname || latestDeviceData.deviceName || 'Unknown'}
                    </div>
                    <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Latest {selectedScrapingType.label.toLowerCase().slice(0, -1)} in database
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className={`backdrop-blur-sm ${isDark ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-800'}`}>
                    ID: {latestDeviceData.deviceId || latestDeviceData.itemId || latestDeviceData.id || 'N/A'}
                  </Badge>
                  <div className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Database
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Batch Progress Display */}
          <BatchProgressDisplay className="w-full" />

          {/* Auto-pause Warning */}
          {clientSideScraping.isActive && (
            <div className={`p-4 rounded-xl border backdrop-blur-sm ${
              isDark ? 'bg-orange-500/10 border-orange-500/20' : 'bg-orange-50 border-orange-200'
            }`}>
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
            <div className="flex justify-center pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setShowScrapingLogs(true)}
                className={`transition-all duration-300 backdrop-blur-sm border-purple-300 hover:border-purple-400 hover:bg-purple-50 hover:text-purple-700 shadow-lg hover:shadow-xl ${
                  isDark
                    ? 'bg-purple-500/10 border-purple-500/30 text-purple-300 hover:bg-purple-500/20'
                    : 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100'
                }`}
              >
                <ChevronDown className="h-5 w-5 mr-3" />
                Show Scraping Logs ({scrapingLogsLength} entries)
              </Button>
            </div>
          )}

          {/* Empty State - Show when no activity and not loading */}
          {!clientSideScraping.isActive && !clientSideScraping.isPaused && !latestDeviceData && clientSideScraping.processedCount === 0 && scrapingLogsLength === 0 && !isLoadingLatestData && (
            <div className={`p-8 rounded-xl border backdrop-blur-sm text-center ${isDark ? 'bg-gray-500/10 border-gray-500/20' : 'bg-gray-50 border-gray-200'}`}>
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

          {/* Loading State - Show when fetching latest data */}
          {isLoadingLatestData && (
            <div className={`p-8 rounded-xl border backdrop-blur-sm text-center ${isDark ? 'bg-blue-500/10 border-blue-500/20' : 'bg-blue-50 border-blue-200'}`}>
              <div className="flex flex-col items-center gap-4">
                <div className={`p-4 rounded-full ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400"></div>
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