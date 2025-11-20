'use client';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, XCircle, Clock, Smartphone, Database } from 'lucide-react';
import { ChevronDown } from 'lucide-react';

interface ScraperStats {
  activeSources: number;
  totalDevices: number;
  avgSuccessRate: string;
  recentLogs: number;
  successLogs: number;
  failedLogs: number;
}

interface ScrapingResults {
  successfulScrapes: number;
  failedScrapes: number;
  totalDevices: number;
  pendingJobs: number;
  status?: 'completed' | 'stopped' | 'error';
}

interface DbScraperStats {
  lastScrapedDevice?: {
    id: number;
    brand: string;
    model: string;
  };
}

interface RealTimeActivity {
  successfulScrapes: number;
  failedScrapes: number;
  pendingJobs: number;
  isActive: boolean;
}

interface RecentActivitySectionProps {
  isDark: boolean;
  scraperStats: ScraperStats;
  scrapingResults: ScrapingResults | null;
  dbScraperStats: DbScraperStats | null;
  realTimeActivity: RealTimeActivity;
  realTimeTotalDevices: number | null;
  showScrapedData: boolean;
  setShowScrapedData: (value: boolean) => void;
  scrapedDataLength: number;
}

export default function RecentActivitySection({
  isDark,
  scraperStats,
  scrapingResults,
  dbScraperStats,
  realTimeActivity,
  realTimeTotalDevices,
  showScrapedData,
  setShowScrapedData,
  scrapedDataLength,
}: RecentActivitySectionProps) {
  return (
    <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          <AlertCircle className="h-5 w-5 text-orange-600" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Status banner jika stopped */}
        {scrapingResults && scrapingResults.status === 'stopped' && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg border border-yellow-200 dark:border-yellow-800 mb-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-900 dark:text-yellow-100">
                Scraping Stopped by User
              </span>
            </div>
            <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
              Completed {scrapingResults.totalDevices} devices before stopping
            </p>
          </div>
        )}

        {/* Scraping Results - Horizontal Mini Cards */}
        {scrapingResults && (
          <div className="grid grid-cols-4 gap-3 mb-4">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-3 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-xs font-medium text-green-900 dark:text-green-100">Success</span>
              </div>
              <div className="text-lg font-bold text-green-700 dark:text-green-300">
                {scrapingResults.successfulScrapes}
              </div>
            </div>
            <div className="bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
              <div className="flex items-center gap-2 mb-1">
                <XCircle className="h-4 w-4 text-red-600" />
                <span className="text-xs font-medium text-red-900 dark:text-red-100">Failed</span>
              </div>
              <div className="text-lg font-bold text-red-700 dark:text-red-300">
                {scrapingResults.failedScrapes}
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-2 mb-1">
                <Smartphone className="h-4 w-4 text-blue-600" />
                <span className="text-xs font-medium text-blue-900 dark:text-blue-100">Devices</span>
              </div>
              <div className="text-lg font-bold text-blue-700 dark:text-blue-300">
                {scrapingResults.totalDevices}
              </div>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 p-3 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="h-4 w-4 text-yellow-600" />
                <span className="text-xs font-medium text-yellow-900 dark:text-yellow-100">Pending</span>
              </div>
              <div className="text-lg font-bold text-yellow-700 dark:text-yellow-300">
                {scrapingResults.pendingJobs}
              </div>
            </div>
          </div>
        )}

        {/* Show toggle button when data is available but not shown */}
        {scrapedDataLength > 0 && !showScrapedData && (
          <div className="flex justify-center pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowScrapedData(true)}
              className="text-purple-600 border-purple-300 hover:bg-purple-50"
            >
              <ChevronDown className="h-4 w-4 mr-2" />
              Show Scraped Data ({scrapedDataLength} devices)
            </Button>
          </div>
        )}

        {/* Real-time activity counters during scraping */}
        {realTimeActivity.isActive && (
          <div className="space-y-3">
            {/* Last Scraped Device - Real-time */}
            {dbScraperStats?.lastScrapedDevice && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-purple-500" />
                  <span className="text-sm">Last scraped device</span>
                </div>
                <div className="text-right">
                  <Badge variant="outline" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                    ID: {dbScraperStats.lastScrapedDevice.id}
                  </Badge>
                  <div className="text-xs text-gray-500 mt-1">
                    {dbScraperStats.lastScrapedDevice.brand} {dbScraperStats.lastScrapedDevice.model}
                  </div>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm">Successful scrapes</span>
              </div>
              <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 animate__animated animate__pulse">
                {realTimeActivity.successfulScrapes}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm">Failed scrapes</span>
              </div>
              <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                {realTimeActivity.failedScrapes}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-500" />
                <span className="text-sm">Pending jobs</span>
              </div>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                {realTimeActivity.pendingJobs}
              </Badge>
            </div>
          </div>
        )}

        {/* Default activity items when no scraping results and not actively scraping */}
        {!scrapingResults && !realTimeActivity.isActive && (
          <div className="space-y-3">
            {/* Last Scraped Device */}
            {dbScraperStats?.lastScrapedDevice && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-purple-500" />
                  <span className="text-sm">Last scraped device</span>
                </div>
                <div className="text-right">
                  <Badge variant="outline" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                    ID: {dbScraperStats.lastScrapedDevice.id}
                  </Badge>
                  <div className="text-xs text-gray-500 mt-1">
                    {dbScraperStats.lastScrapedDevice.brand} {dbScraperStats.lastScrapedDevice.model}
                  </div>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm">Successful scrapes</span>
              </div>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                {scraperStats.successLogs}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm">Failed scrapes</span>
              </div>
              <Badge variant="secondary" className="bg-red-100 text-red-800">
                {scraperStats.failedLogs}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-500" />
                <span className="text-sm">Pending jobs</span>
              </div>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                3
              </Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
