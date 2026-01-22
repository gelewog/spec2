
'use client';

import { useState, useEffect } from 'react';
import ScrapingDashboard from '@/components/admin/scraper/ScrapingDashboard';
import { getScraperStats, getDashboardStats, type DatabaseStats, type SystemStats } from '@/lib/services/scraper-stats-service';

interface ScraperStatsData {
  scraperStats: {
    totalDevices: number;
    successRate: string;
    recentActivities: number;
    lastScrapedAt?: string;
    activeSources: number;
    successLogs: number;
    failedLogs: number;
    avgSuccessRate: string;
    recentLogs: number;
  };
  databaseStats?: DatabaseStats | null;
  systemStats?: SystemStats | null;
}

export default function WebScraperManagementPage() {
  const [initialData, setInitialData] = useState<ScraperStatsData>({
    scraperStats: {
      totalDevices: 0,
      successRate: '0.0',
      recentActivities: 0,
      activeSources: 5,
      successLogs: 0,
      failedLogs: 0,
      avgSuccessRate: '0.0',
      recentLogs: 0,
    },
    databaseStats: null,
    systemStats: null,
  });
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const abortController = new AbortController();

    const fetchInitialData = async () => {
      try {
        const dashboardData = await getDashboardStats();

        // Check if component was unmounted
        if (abortController.signal.aborted) return;

        const data = {
          scraperStats: {
            // ScraperStats interface properties - get from databaseStats since that's where the totals are
            totalDevices: dashboardData.databaseStats?.totalDevices || 0,
            successRate: dashboardData.databaseStats?.successRate || '0.0',
            recentActivities: dashboardData.databaseStats?.recentActivities || 0,
            lastScrapedAt: dashboardData.databaseStats?.lastUpdated,

            // Additional properties
            activeSources: dashboardData.databaseStats?.activeSources || 5, // devices, opsys, vendor, processor, repository
            successLogs: Math.round((dashboardData.databaseStats?.recentActivities || 0) * (parseFloat(dashboardData.databaseStats?.successRate || '0') / 100)),
            failedLogs: Math.round((dashboardData.databaseStats?.recentActivities || 0) * (1 - (parseFloat(dashboardData.databaseStats?.successRate || '0') / 100))),
            avgSuccessRate: dashboardData.databaseStats?.successRate || '0.0',
            recentLogs: dashboardData.databaseStats?.recentActivities || 0,
          },
          databaseStats: dashboardData.databaseStats,
          systemStats: dashboardData.systemStats,
        };
        setInitialData(data);
      } catch (error) {
        if (abortController.signal.aborted) return;

        console.warn('Failed to fetch initial dashboard stats:', error);
        // Try fallback to basic stats
        try {
          const stats = await getScraperStats();

          // Check if component was unmounted during fallback fetch
          if (abortController.signal.aborted) return;

          const data = {
            scraperStats: {
              totalDevices: stats.totalDevices || 0,
              successRate: stats.successRate || '0.0',
              recentActivities: stats.recentActivities || 0,
              lastScrapedAt: stats.lastScrapedAt,
              activeSources: 5,
              successLogs: Math.round((stats.recentActivities || 0) * (parseFloat(stats.successRate || '0') / 100)),
              failedLogs: Math.round((stats.recentActivities || 0) * (1 - (parseFloat(stats.successRate || '0') / 100))),
              avgSuccessRate: stats.successRate || '0.0',
              recentLogs: stats.recentActivities || 0,
            },
            databaseStats: null,
            systemStats: null,
          };
          setInitialData(data);
        } catch (fallbackError) {
          if (abortController.signal.aborted) return;

          console.warn('Fallback stats fetch also failed:', fallbackError);
          // Keep the initial default data on error
        }
      } finally {
        // Loading state removed - skeleton will handle UI feedback
      }
    };

    fetchInitialData();

    // Cleanup function to abort ongoing requests
    return () => {
      abortController.abort();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100 text-gray-900 border-gray-200">
      <div className="max-w-8xl mx-auto p-6 space-y-6">
        {/* Enhanced Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Web Scraper Management
                </h1>
                <p className="text-lg mt-2 text-gray-600">
                  Comprehensive web scraping control and monitoring system
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <ScrapingDashboard initialData={initialData} />
      </div>
    </div>
  );
}