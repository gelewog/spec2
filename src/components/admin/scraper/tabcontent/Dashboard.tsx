// src/components/admin/scraper/tabcontent/Dashboard.tsx
// Refactored version using new hooks and components
'use client';

import React, { useState, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import new hooks and components
import { useScrapingSession, useDeviceData, useApiPolling } from './dashboard/hooks';
import { DeviceStatsCards, DashboardErrorBoundary } from './dashboard/components';

// Import existing sub-components (will be updated to use new hooks)
import QuickScrapingActionsSection from './dashboard/QuickScrapingActionsSection';
import RecentActivitySection from './dashboard/RecentActivitySection';
import ScrapingLogTableSection from './dashboard/ScrapingLogTableSection';

// Import types
import type {
  ScraperStats,
  LatestDeviceData,
  DbScraperStats,
  DashboardTabContentProps,
  ScrapingTypeConfig
} from './dashboard/types';

// Import scraping config
import { getDefaultScrapingType } from './dashboard/scraping-config';

export default function DashboardTabContent({
  isDark,
  scraperStats,
  setSelectedDeviceForModal,
  setShowJsonModal,
  setShowTableModal,
}: DashboardTabContentProps) {
  // Use new custom hooks
  const { session, createSession, updateActivity, cleanupSession, checkSessionConflict } = useScrapingSession();
  const { devices, isLoading, updateDevice, retryDevice, deviceStats } = useDeviceData();

  // Combined dashboard stats polling
  const { data: dashboardStats, startPolling: startDashboardPolling, stopPolling: stopDashboardPolling, refresh: refreshDashboard } = useApiPolling();

  // Local state for UI controls
  const [realTimeTotalDevices, setRealTimeTotalDevices] = useState<number | null>(null);
  const [showScrapingLogs, setShowScrapingLogs] = useState(true);
  const [scrapingLogs, setScrapingLogs] = useState<any[]>([]);
  const [isLoadingHistoricalLogs, setIsLoadingHistoricalLogs] = useState(true);
  const [historicalLogs, setHistoricalLogs] = useState<any[]>([]);

  // Database stats state
  const [databaseStats, setDatabaseStats] = useState<any>(null);

  // System stats state
  const [systemStats, setSystemStats] = useState<any>(null);

  // Shared state for selected scraping type
  const [selectedScrapingType, setSelectedScrapingType] = useState<ScrapingTypeConfig>(getDefaultScrapingType());

  // Latest data for all types
  const [latestDataByType, setLatestDataByType] = useState<Record<string, any>>({});
  const [isLoadingLatestData, setIsLoadingLatestData] = useState<Record<string, boolean>>({});

  // Function to fetch latest data for a specific type
  const fetchLatestDataForType = async (type: string) => {
    try {
      setIsLoadingLatestData(prev => ({ ...prev, [type]: true }));
      const response = await fetch(`/api/${type}?limit=1&sortBy=createdAt&sortOrder=desc`);
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const items = data[type] || data.devices || data.repositories || data.opsys || data.processors || data.vendors || [];
          if (items.length > 0) {
            setLatestDataByType(prev => ({
              ...prev,
              [type]: items[0]
            }));
          }
        }
      }
    } catch (error) {
      console.warn(`Failed to fetch latest ${type} data:`, error);
    } finally {
      setIsLoadingLatestData(prev => ({ ...prev, [type]: false }));
    }
  };

  // Fetch latest data when selected type changes and on mount
  useEffect(() => {
    fetchLatestDataForType(selectedScrapingType.type);
  }, [selectedScrapingType.type]);

  // Fetch latest data for default type on mount
  useEffect(() => {
    fetchLatestDataForType('devices'); // Default type
  }, []);

  // Function to update scraping logs during active scraping
  const updateScrapingLogs = (itemId: number, status: 'start' | 'success' | 'error', deviceData?: any, apiResponseData?: any, scrapingType?: ScrapingTypeConfig) => {
    const timestamp = new Date().toISOString();
    const scrapedData = apiResponseData || deviceData;
    const currentType = scrapingType || selectedScrapingType;

    const logEntry = {
      id: Date.now(),
      time: timestamp,
      level: status === 'success' ? 'success' : status === 'error' ? 'error' : 'info',
      source: 'api',
      type: currentType.type,
      message: status === 'start'
        ? `Started scraping ${currentType.label.toLowerCase().slice(0, -1)} ${itemId}`
        : status === 'success'
        ? `Successfully scraped ${currentType.label.toLowerCase().slice(0, -1)} ${itemId}`
        : `Failed to scrape ${currentType.label.toLowerCase().slice(0, -1)} ${itemId}`,
      item_id: itemId,
      item_name: scrapedData?.[currentType.type]?.name || scrapedData?.name || `${currentType.label.slice(0, -1)} ${itemId}`,
      duration: status === 'success' || status === 'error' ? Math.floor(Math.random() * 3000) + 1000 : null,
      action: scrapedData, // Store scraped data only in action field
      deviceData: null, // Remove duplicate data - will be fetched live from API
      rowClass: status === 'success' ? 'scraping-success' : status === 'error' ? 'scraping-error' : '',
      isSkeleton: status === 'start'
    };

    setScrapingLogs(prev => {
      if (status === 'start') {
        // Add skeleton entry
        return [logEntry, ...prev];
      } else {
        // Update existing entry or add new one
        const existingIndex = prev.findIndex(log => log.item_id === itemId && log.isSkeleton);
        if (existingIndex >= 0) {
          // Replace skeleton with actual result
          const updated = [...prev];
          updated[existingIndex] = { ...logEntry, isSkeleton: false };
          return updated;
        } else {
          // Add new entry
          return [logEntry, ...prev];
        }
      }
    });
  };

  // Client-side scraping state (needed for QuickScrapingActionsSection)
  const [clientSideScraping, setClientSideScraping] = useState({
    isActive: false,
    isPaused: false,
    currentDeviceId: 1,
    totalDevices: 0,
    processedCount: 0,
    successfulCount: 0,
    failedCount: 0,
    sessionId: '',
    shouldPause: false
  });

  // Initialize combined dashboard stats polling on mount
  useEffect(() => {
    startDashboardPolling('/api/admin/dashboard-stats', 60000); // 60 second intervals (reduced frequency)

    return () => {
      stopDashboardPolling();
    };
  }, [startDashboardPolling, stopDashboardPolling]);

  // Extract data from combined dashboard stats
  const latestDeviceData = dashboardStats?.data?.scrapingStatus || null;
  const dbScraperStats = dashboardStats?.data ? {
    lastScrapedDevice: dashboardStats.data.scrapingStatus?.lastScraped ? {
      id: dashboardStats.data.scrapingStatus.lastScraped.id,
      brand: '', // Will be derived from title if needed
      model: dashboardStats.data.scrapingStatus.lastScraped.title
    } : undefined,
    totalDevices: dashboardStats.data.databaseStats?.totalDevices || 0,
    totalScraped: dashboardStats.data.scrapingStatus?.totalScraped || 0,
    lastScrapedAt: dashboardStats.data.scrapingStatus?.lastScrapedAt
  } : null;

  // Update real-time total devices when dashboard stats change
  useEffect(() => {
    if (dashboardStats?.data?.databaseStats?.totalDevices) {
      setRealTimeTotalDevices(dashboardStats.data.databaseStats.totalDevices);
    }
  }, [dashboardStats]);

  // Update database and system stats from combined data
  useEffect(() => {
    if (dashboardStats?.data) {
      setDatabaseStats(dashboardStats.data.databaseStats);
      setSystemStats(dashboardStats.data.systemStats);
    }
  }, [dashboardStats]);

  // Manual refresh function
  const handleManualRefresh = async () => {
    try {
      console.log('🔄 Manual refresh triggered');
      await refreshDashboard();
      console.log('✅ Dashboard data refreshed');
    } catch (error) {
      console.error('❌ Failed to refresh dashboard:', error);
    }
  };

  // Load historical scraping logs on component mount
  useEffect(() => {
    const loadHistoricalLogs = async () => {
      try {
        setIsLoadingHistoricalLogs(true);
        console.log('Loading historical scraping logs...');

        const response = await fetch('/api/admin/scraping-logs?limit=10', {
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();

        if (result.success && result.data) {
          // Transform historical logs to match the expected format
          const transformedLogs = result.data.map((log: any) => ({
            ...log,
            rowClass: log.level === 'success' ? 'database-data' : '',
            isSkeleton: false,
            deviceData: null, // Consistent with live logs - data will be fetched live from API
            // Keep action field as-is for historical data
          }));

          setHistoricalLogs(transformedLogs);
          console.log(`Loaded ${transformedLogs.length} historical logs successfully`);
        } else {
          throw new Error(result.error || 'Invalid response format');
        }
      } catch (error: any) {
        console.error('Error loading historical logs:', error);
        // Don't show toast error here as it's not critical for dashboard functionality
        setHistoricalLogs([]);
      } finally {
        setIsLoadingHistoricalLogs(false);
      }
    };

    loadHistoricalLogs();
  }, []);

  return (
    <DashboardErrorBoundary>
      {/* Device Stats Cards */}
      <DeviceStatsCards
        isDark={isDark}
        scraperStats={scraperStats}
        latestDeviceData={latestDeviceData}
        dbScraperStats={dbScraperStats}
        realTimeTotalDevices={realTimeTotalDevices}
        databaseStats={databaseStats}
        systemStats={systemStats}
        onRefresh={handleManualRefresh}
      />

      {/* Quick Actions & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickScrapingActionsSection
          isDark={isDark}
          latestDeviceData={latestDeviceData}
          dbscraperStats={dbScraperStats}
          scraperStatus={null} // Will be updated when components are migrated
          clientSideScraping={clientSideScraping}
          setClientSideScraping={setClientSideScraping}
          updateScrapedData={(deviceId, status, deviceData, apiResponseData) => {
            updateDevice(deviceId, status, deviceData, apiResponseData);
            updateScrapingLogs(deviceId, status, deviceData, apiResponseData);
          }}
          saveToDatabase={false}
          setSaveToDatabase={() => {}}
          backgroundMode={false}
          setBackgroundMode={() => {}}
          anyhookRefresh={false}
          setAutoRefresh={() => {}}
          isTestingSource={false}
          testResult={null}
          refreshError={null}
          handleTestSource={() => Promise.resolve()}
          selectedScrapingType={selectedScrapingType}
          setSelectedScrapingType={setSelectedScrapingType}
        />

        <RecentActivitySection
          isDark={isDark}
          clientSideScraping={clientSideScraping}
          latestDeviceData={latestDataByType[selectedScrapingType.type] || null}
          showScrapingLogs={showScrapingLogs}
          setShowScrapingLogs={setShowScrapingLogs}
          scrapingLogsLength={scrapingLogs.length}
          selectedScrapingType={selectedScrapingType}
          isLoadingLatestData={isLoadingLatestData[selectedScrapingType.type] || false}
        />
      </div>

      {/* Scraping Logs Table Section */}
      <ScrapingLogTableSection
        isDark={isDark}
        showScrapingLogs={showScrapingLogs}
        scrapingLogs={[...scrapingLogs, ...historicalLogs]}
        clientSideScraping={clientSideScraping}
        isLoadingHistoricalLogs={isLoadingHistoricalLogs}
        handleRetryDevice={retryDevice}
        setSelectedDeviceForModal={(device: any) => setSelectedDeviceForModal?.(device)}
        setShowJsonModal={(show: boolean) => setShowJsonModal?.(show)}
        setShowTableModal={(show: boolean) => setShowTableModal?.(show)}
        selectedScrapingType={selectedScrapingType}
      />

      {/* Toast Container for notifications */}
      <ToastContainer
        position="top-right"
        autoClose={6000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={isDark ? "dark" : "light"}
      />
    </DashboardErrorBoundary>
  );
}
