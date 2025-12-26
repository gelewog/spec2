'use client';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  Smartphone,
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
  AlertTriangle
} from 'lucide-react';
import { ChevronDown } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { ScrapingTypeConfig } from './types';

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

interface RangeInfo {
  start: number;
  end: number;
  total: number;
}

interface ManualRange {
  enabled: boolean;
  start: string;
  end: string;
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

export default function RecentActivitySection({
  isDark,
  clientSideScraping,
  latestDeviceData,
  showScrapingLogs,
  setShowScrapingLogs,
  scrapingLogsLength,
  selectedScrapingType,
  isLoadingLatestData,
}: RecentActivitySectionProps) {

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

  // Get activity status indicators from client state
  const getActivityStatus = () => {
    if (clientSideScraping.isPaused) {
      return {
        status: 'paused',
        message: `Scraping paused at ${selectedScrapingType.label.toLowerCase().slice(0, -1)} ${clientSideScraping.currentDeviceId.toLocaleString()}`,
        bg: isDark ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200',
        text: isDark ? 'text-yellow-200' : 'text-yellow-700',
        icon: Square
      };
    }

    if (clientSideScraping.isActive) {
      return {
        status: 'active',
        message: `Currently processing ${selectedScrapingType.label.toLowerCase().slice(0, -1)} ${clientSideScraping.currentDeviceId.toLocaleString()}`,
        bg: isDark ? 'bg-green-500/10 border-green-500/20' : 'bg-green-50 border-green-200',
        text: isDark ? 'text-green-200' : 'text-green-700',
        icon: Play
      };
    }

    return {
      status: 'idle',
      message: 'Scraper is idle and ready',
      bg: isDark ? 'bg-gray-500/10 border-gray-500/20' : 'bg-gray-50 border-gray-200',
      text: isDark ? 'text-gray-300' : 'text-gray-700',
      icon: Clock
    };
  };

  const activityStatus = getActivityStatus();
  const StatusIcon = activityStatus.icon;
  const successRate = calculateSuccessRate();
  const progress = calculateProgress();

  return (
    <div className="space-y-6">
      {/* Header with Modern Gradient */}
      <Card className={`relative overflow-hidden border-0 shadow-xl backdrop-blur-sm ${
        isDark ? 'bg-slate-800/95' : 'bg-white/95'
      }`}>
        <div className={`absolute inset-0 bg-gradient-to-br opacity-5 ${
          clientSideScraping.isActive ? 'from-green-500 via-emerald-500 to-teal-500' : 'from-orange-500 to-red-500'
        }`} />
        <CardHeader className="relative">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl backdrop-blur-sm ${
              clientSideScraping.isActive
                ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                : 'bg-gradient-to-r from-orange-500 to-red-500'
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
        <Card className={`border-0 shadow-lg backdrop-blur-sm ${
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
                  {successRate}%
                </div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Success Rate
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Processing Speed */}
        <Card className={`border-0 shadow-lg backdrop-blur-sm ${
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
                  {clientSideScraping.isActive ? '~6' : '0'}
                </div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Sec/Device
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Success/Failed Counter */}
        <Card className={`border-0 shadow-lg backdrop-blur-sm ${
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
        <Card className={`border-0 shadow-lg backdrop-lg backdrop-blur-sm ${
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

      {/* Activity Timeline */}
      <Card className={`border-0 shadow-xl backdrop-blur-sm ${
        isDark ? 'bg-slate-800/95' : 'bg-white/95'
      }`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 shadow-lg">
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

          {/* Session Statistics */}
          {clientSideScraping.processedCount > 0 && (
            <div className={`p-4 rounded-xl border backdrop-blur-sm ${
              isDark ? 'bg-slate-700/50 border-slate-600/50' : 'bg-gray-50/50 border-gray-200/50'
            }`}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-indigo-500/20">
                  <BarChart3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Session Overview
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <div className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {clientSideScraping.totalDevices.toLocaleString()}
                  </div>
                  <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Total {selectedScrapingType.label}
                  </div>
                </div>
                <div className="text-center p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                  <div className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {clientSideScraping.failedCount}
                  </div>
                  <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Failed
                  </div>
                </div>
              </div>
            </div>
          )}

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
}
