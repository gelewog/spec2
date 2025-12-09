// DeviceStatsCards component
// Extracted from monolithic Dashboard component to improve maintainability

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ScraperStats, LatestDeviceData, DbScraperStats } from '../types';
import {
  Globe,
  Database,
  Smartphone,
  TrendingUp,
  Target,
  Activity,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface DeviceStatsCardsProps {
  isDark: boolean;
  scraperStats: ScraperStats;
  latestDeviceData: LatestDeviceData | null;
  dbScraperStats: DbScraperStats | null;
  realTimeTotalDevices: number | null;
}

export default function DeviceStatsCards({
  isDark,
  scraperStats,
  latestDeviceData,
  dbScraperStats,
  realTimeTotalDevices,
}: DeviceStatsCardsProps) {
  // Calculate badge data for real-time updates
  const badgeData = React.useMemo(() => {
    if (!latestDeviceData || !dbScraperStats) return null;
    const latestId = latestDeviceData.latestDeviceId;
    const lastScrapedId = dbScraperStats.lastScrapedDevice?.id || 0;
    const difference = latestId - lastScrapedId;
    return {
      difference,
      variant: (difference > 0 ? "destructive" : "secondary") as "destructive" | "secondary",
      className: difference > 0 ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200" : "",
      text: difference > 0 ? `+${difference} new devices` : difference === 0 ? 'Up to date' : 'Behind'
    };
  }, [latestDeviceData, dbScraperStats]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
      <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white overflow-hidden">
        <CardContent className="p-6 relative">
          <div className="absolute top-4 right-4 opacity-20">
            <Globe className="h-12 w-12" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-100">Active Sources</p>
              <h3 className="text-3xl font-bold mt-2">{scraperStats.activeSources}</h3>
            </div>
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <CheckCircle className="h-6 w-6" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white overflow-hidden">
        <CardContent className="p-6 relative">
          <div className="absolute top-4 right-4 opacity-20">
            <Database className="h-12 w-12" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-100">Total Devices</p>
              <h3 className="text-3xl font-bold mt-2">{(realTimeTotalDevices ?? scraperStats.totalDevices).toLocaleString()}</h3>
              {badgeData && (
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-2 ${badgeData.className}`}>
                  {badgeData.text}
                </span>
              )}
            </div>
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <Smartphone className="h-6 w-6" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-500 to-indigo-600 text-white overflow-hidden">
        <CardContent className="p-6 relative">
          <div className="absolute top-4 right-4 opacity-20">
            <TrendingUp className="h-12 w-12" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-100">Success Rate</p>
              <h3 className="text-3xl font-bold mt-2">{scraperStats.avgSuccessRate}%</h3>
            </div>
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <Target className="h-6 w-6" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-500 to-red-600 text-white overflow-hidden">
        <CardContent className="p-6 relative">
          <div className="absolute top-4 right-4 opacity-20">
            <Activity className="h-12 w-12" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-100">Recent Activity</p>
              <h3 className="text-3xl font-bold mt-2">{scraperStats.recentLogs}</h3>
            </div>
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <Clock className="h-6 w-6" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
