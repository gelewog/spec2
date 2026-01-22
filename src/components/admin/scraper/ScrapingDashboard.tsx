'use client';

import React, { useState, useEffect } from 'react';
import DeviceStatsCards from './components/DeviceStatsCards';
import QuickScrapingActionsSection from './QuickScrapingActionsSection';
import RecentActivitySection from './RecentActivitySection';
import ScrapingLogTableSection from './ScrapingLogTableSection';
import { ScrapingProvider, useScrapingContext } from './ScrapingContext';
import { getDefaultScrapingType } from './scraping-config';
import type { ScraperStats, DatabaseStats, SystemStats } from '@/lib/services/scraper-stats-service';

interface ScrapingDashboardProps {
  initialData: {
    scraperStats: ScraperStats & {
      activeSources: number;
      successLogs: number;
      failedLogs: number;
      avgSuccessRate: string;
      recentLogs: number;
    };
    databaseStats?: DatabaseStats | null;
    systemStats?: SystemStats | null;
  };
}

function ScrapingDashboardContent({ initialData }: ScrapingDashboardProps) {
  const { state: scrapingState, actions: scrapingActions } = useScrapingContext();

  // Historical logs state
  const [historicalLogs, setHistoricalLogs] = useState<any[]>([]);
  const [isLoadingHistoricalLogs, setIsLoadingHistoricalLogs] = useState(true);

  // Local state for UI
  const [selectedScrapingType, setSelectedScrapingType] = React.useState(getDefaultScrapingType());
  const [showJsonModal, setShowJsonModal] = React.useState(false);
  const [showTableModal, setShowTableModal] = React.useState(false);

  // Local state for database stats to ensure reactivity
  const [databaseStats, setDatabaseStats] = React.useState(initialData.databaseStats);

  // Update database stats when initialData changes
  React.useEffect(() => {
    setDatabaseStats(initialData.databaseStats);
  }, [initialData.databaseStats]);

  // Use context state for client-side scraping data
  const clientSideScraping = React.useMemo(() => ({
    isActive: scrapingState.session?.isActive || false,
    isPaused: scrapingState.session?.isPaused || false,
    currentDeviceId: scrapingState.session?.currentItemId || 0,
    totalDevices: scrapingState.session?.totalItems || 0,
    processedCount: scrapingState.session?.processedItems || 0,
    successfulCount: scrapingState.session?.successfulItems || 0,
    failedCount: scrapingState.session?.failedItems || 0,
    sessionId: scrapingState.session?.sessionId || '',
    shouldPause: false,
    currentBatch: scrapingState.session?.batchProgress?.currentBatch || [],
    completedBatches: scrapingState.session?.completedBatches || 0,
    totalBatches: scrapingState.session?.totalBatches || 0,
    activeWorkers: scrapingState.session?.activeWorkers || 0,
    batchProgress: scrapingState.session?.batchProgress
  }), [scrapingState.session]);

  // Use initial data for scraper stats
  const scraperStats = React.useMemo(() => {
    return initialData.scraperStats;
  }, [initialData.scraperStats]);

  // Determine if we should show loading skeleton
  // Show skeleton if data is still at default values (empty state)
  const isLoadingStats = React.useMemo(() => {
    return initialData.scraperStats.totalDevices === 0 &&
           initialData.scraperStats.successRate === '0.0' &&
           initialData.scraperStats.recentActivities === 0;
  }, [initialData.scraperStats]);

  // Empty array for real-time scraping logs (disabled)
  const scrapingLogs = React.useMemo(() => {
    return [];
  }, []);

  // Fetch historical logs from scraping-logs API with AbortController
  useEffect(() => {
    const abortController = new AbortController();

    const fetchHistoricalLogs = async () => {
      try {
        console.log('Fetching historical logs from scraping-logs API...');

        const response = await fetch('/api/admin/scraping-logs?limit=20', {
          headers: {
            'Content-Type': 'application/json',
          },
          signal: abortController.signal,
        });

        console.log('Response status:', response.status);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        console.log('API Response received:', result);

        if (result.success && result.data) {
          // Transform historical logs to match the expected format for ScrapingLogTableSection
          const transformedLogs = result.data.map((log: any) => ({
            ...log,
            rowClass: log.level === 'success' ? 'database-data' : '',
            isSkeleton: false,
            deviceData: null,
          }));

          setHistoricalLogs(transformedLogs);
          console.log(`Loaded ${transformedLogs.length} historical logs successfully`);
        } else {
          throw new Error(result.error || 'Invalid response format');
        }
      } catch (error: any) {
        if (error.name === 'AbortError') {
          console.log('Historical logs fetch was aborted');
          return;
        }
        console.error('Error loading historical logs:', error);
        setHistoricalLogs([]);
      } finally {
        if (!abortController.signal.aborted) {
          console.log('Setting loading to false');
          setIsLoadingHistoricalLogs(false);
        }
      }
    };

    fetchHistoricalLogs();

    // Cleanup function to abort ongoing requests
    return () => {
      console.log('Aborting historical logs fetch');
      abortController.abort();
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Device Stats Cards */}
      <DeviceStatsCards
        isDark={false}
        scraperStats={scraperStats}
        latestDeviceData={null}
        dbScraperStats={null}
        realTimeTotalDevices={scraperStats.totalDevices}
        databaseStats={initialData.databaseStats || null}
        systemStats={initialData.systemStats || null}
        isLoading={isLoadingStats}
        onRefresh={async () => {
          window.location.reload();
        }}
      />

      {/* Quick Actions & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickScrapingActionsSection
          isDark={false}
          selectedScrapingType={selectedScrapingType}
          setSelectedScrapingType={setSelectedScrapingType}
          updateScrapedData={() => {}} // Simplified callback
          databaseStats={databaseStats ? { ranges: databaseStats.ranges } : undefined}
        />

        <RecentActivitySection
          isDark={false}
          clientSideScraping={clientSideScraping}
          latestDeviceData={null}
          showScrapingLogs={true}
          setShowScrapingLogs={() => {}}
          scrapingLogsLength={scrapingLogs?.length || 0}
          selectedScrapingType={selectedScrapingType}
          isLoadingLatestData={false}
        />
      </div>



      {/* Scraping Logs Table Section */}
      <ScrapingLogTableSection
        isDark={false}
        showScrapingLogs={true}
        scrapingLogs={scrapingLogs}
        clientSideScraping={clientSideScraping}
        isLoadingHistoricalLogs={isLoadingHistoricalLogs}
        historicalLogs={historicalLogs}
        handleRetryDevice={async () => {}}
        setSelectedDeviceForModal={() => {}}
        setShowJsonModal={setShowJsonModal}
        setShowTableModal={setShowTableModal}
        selectedScrapingType={selectedScrapingType}
      />
    </div>
  );
}

export default function ScrapingDashboard({ initialData }: ScrapingDashboardProps) {
  return (
    <ScrapingProvider>
      <ScrapingDashboardContent initialData={initialData} />
    </ScrapingProvider>
  );
}