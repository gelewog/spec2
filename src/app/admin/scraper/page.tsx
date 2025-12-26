'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Zap } from 'lucide-react';

// Import dashboard tab component only
import DashboardTabContent from '@/components/admin/scraper/tabcontent/Dashboard';
// Import scraping config to get dynamic active sources
import { SCRAPING_TYPES } from '@/components/admin/scraper/tabcontent/dashboard/scraping-config';

export default function WebScraperManagementPage() {
  const { isDark } = useTheme();

  // Dynamic scraper stats - will be populated from real API data
  const [scraperStats, setScraperStats] = useState({
    activeSources: SCRAPING_TYPES.length, // Dynamic based on configured scraping types
    totalDevices: 0,
    avgSuccessRate: '0.0',
    recentLogs: 0,
    successLogs: 0,
    failedLogs: 0
  });

  // Fetch real scraper stats on component mount
  useEffect(() => {
    const fetchScraperStats = async () => {
      try {
        const response = await fetch('/api/admin/dashboard-stats');
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data?.databaseStats) {
            const dbStats = data.data.databaseStats;
            setScraperStats(prev => ({
              ...prev,
              totalDevices: dbStats.totalDevices || 0,
              avgSuccessRate: dbStats.successRate || '0.0',
              recentLogs: dbStats.recentActivities || 0,
              // Calculate success/failed logs if available
              successLogs: Math.round((dbStats.recentActivities || 0) * (parseFloat(dbStats.successRate || '0') / 100)),
            }));
          }
        }
      } catch (error) {
        console.warn('Failed to fetch scraper stats:', error);
        // Keep fallback values
      }
    };

    fetchScraperStats();
  }, []);

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-900 text-white border-slate-800' : 'bg-gradient-to-br from-white via-gray-50 to-gray-100 text-gray-900 border-gray-200'}`}>
      <div className="max-w-8xl mx-auto p-6 space-y-6">
        {/* Enhanced Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className={`text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent`}>
                  Web Scraper Management
                </h1>
                <p className={`text-lg mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Comprehensive web scraping control and monitoring system
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Buttons removed as per user request */}
          </div>
        </div>

        {/* Dashboard Content */}
        <DashboardTabContent
          isDark={isDark}
          scraperStats={scraperStats}
        />

      </div>
    </div>
  );
}
