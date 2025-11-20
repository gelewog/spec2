'use client';
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { AlertTriangle, CheckCircle, Database, Play, RefreshCw, Sparkles, Square, TestTube } from 'lucide-react';
import { toast } from 'react-toastify';

interface LatestDeviceData {
  latestDeviceId: number;
  latestDeviceName: string;
  latestDevices?: Array<{ name: string }>;
}

interface DbScraperStats {
  lastScrapedDevice?: {
    id: number;
    brand: string;
    model: string;
  };
}

interface TestResult {
  testResult: string;
  message: string;
  details?: {
    responseTime?: number;
    statusCode?: number;
    deviceCount?: number;
    error?: string;
  };
}

interface QuickScrapingActionsSectionProps {
  isDark: boolean;
  latestDeviceData: LatestDeviceData | null;
  dbScraperStats: DbScraperStats | null;
  saveToDatabase: boolean;
  setSaveToDatabase: (value: boolean) => void;
  isScraping: boolean;
  scrapingProgress: number;
  abortController: AbortController | null;
  autoRefresh: boolean;
  setAutoRefresh: (value: boolean) => void;
  isStopping: boolean;
  isTestingSource: boolean;
  isRefreshing: boolean;
  testResult: TestResult | null;
  refreshError: string | null;
  handleStartScraping: () => Promise<void>;
  handleStopScraping: () => void;
  handleTestSource: (sourceUrl?: string, sourceName?: string) => Promise<void>;
  handleRefreshAll: () => Promise<void>;
  badgeData: {
    difference: number;
    variant: "destructive" | "secondary";
    className: string;
    text: string;
  } | null;
}

export default function QuickScrapingActionsSection({
  isDark,
  latestDeviceData,
  dbScraperStats,
  saveToDatabase,
  setSaveToDatabase,
  isScraping,
  scrapingProgress,
  abortController,
  autoRefresh,
  setAutoRefresh,
  isStopping,
  isTestingSource,
  isRefreshing,
  testResult,
  refreshError,
  handleStartScraping,
  handleStopScraping,
  handleTestSource,
  handleRefreshAll,
  badgeData,
}: QuickScrapingActionsSectionProps) {
  return (
    <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          <Play className="h-5 w-5 text-green-600" />
          Quick Scraping Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Latest Device Info */}
        {latestDeviceData && dbScraperStats && (
          <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  Latest Device: {latestDeviceData.latestDeviceName}
                </span>
              </div>
              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                ID: {latestDeviceData.latestDeviceId}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-blue-700 dark:text-blue-300">
                {latestDeviceData.latestDevices?.[0]?.name || 'Unknown Device'}
              </span>
              {badgeData && (
                <Badge
                  variant={badgeData.variant}
                  className={badgeData.className}
                >
                  {badgeData.text}
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Database Save Toggle */}
        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-amber-600" />
            <div>
              <div className="text-sm font-medium text-amber-900 dark:text-amber-100">
                Save to Database
              </div>
              <div className="text-xs text-amber-700 dark:text-amber-300">
                {saveToDatabase ? 'Scraped data will be saved to database' : 'Scraped data will not be saved (dry run)'}
              </div>
            </div>
          </div>
          <Switch
            checked={saveToDatabase}
            onCheckedChange={setSaveToDatabase}
            className={`${isDark ? 'data-[state=checked]:bg-amber-600 data-[state=unchecked]:bg-slate-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-amber-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`}
          />
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleStartScraping}
            disabled={isScraping}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            <Play className="h-4 w-4 mr-2" />
            {isScraping ? 'Scraping...' : 'Start Scraping'}
          </Button>
          <Button
            onClick={handleStopScraping}
            disabled={!isScraping || isStopping}
            variant="outline"
            className="flex-1"
          >
            {isStopping ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Stopping...
              </>
            ) : (
              <>
                <Square className="h-4 w-4 mr-2" />
                Stop
              </>
            )}
          </Button>
        </div>

        {isScraping && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{Math.round(scrapingProgress)}%</span>
            </div>
            <Progress value={scrapingProgress} className="h-2" />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleTestSource()}
            disabled={isTestingSource}
          >
            <TestTube className="h-4 w-4 mr-2" />
            {isTestingSource ? 'Testing...' : 'Test Source'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefreshAll}
            disabled={isRefreshing || isScraping}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Refreshing...' : 'Refresh All'}
          </Button>
        </div>

        {/* Auto-refresh toggle */}
        <div className="flex items-center gap-2">
          <Switch className={`${isDark ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`}
            checked={autoRefresh}
            onCheckedChange={setAutoRefresh}
            disabled={isScraping}
          />
          <span className="text-sm">Auto-refresh (30s)</span>
        </div>

        {/* Test Result Display */}
        {testResult && (
          <div className={`p-3 rounded-lg border ${testResult.testResult === 'success'
            ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
            : testResult.testResult === 'warning'
            ? 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800'
            : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              {testResult.testResult === 'success' ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : testResult.testResult === 'warning' ? (
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
              ) : (
                <CheckCircle className="h-4 w-4 text-red-600" />
              )}
              <span className={`text-sm font-medium ${testResult.testResult === 'success'
                ? 'text-green-900 dark:text-green-100'
                : testResult.testResult === 'warning'
                ? 'text-yellow-900 dark:text-yellow-100'
                : 'text-red-900 dark:text-red-100'
              }`}>
                Test Result: {testResult.testResult.toUpperCase()}
              </span>
            </div>
            <p className={`text-sm ${testResult.testResult === 'success'
              ? 'text-green-700 dark:text-green-300'
              : testResult.testResult === 'warning'
              ? 'text-yellow-700 dark:text-yellow-300'
              : 'text-red-700 dark:text-red-300'
            }`}>
              {testResult.message}
            </p>
            {testResult.details && (
              <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                <div>Response Time: {testResult.details.responseTime}ms</div>
                <div>Status Code: {testResult.details.statusCode}</div>
                {testResult.details.deviceCount && testResult.details.deviceCount > 0 && (
                  <div>Device Links Found: {testResult.details.deviceCount}</div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Refresh Error Notification */}
        {refreshError && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <span className="text-sm text-red-900 dark:text-red-100">
                {refreshError}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
