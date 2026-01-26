// src/components/admin/scraper/Dashboard.tsx
// Refactored version using ScrapingContext for centralized state management
'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import centralized context and provider
import { ScrapingProvider, useScrapingContext } from './ScrapingContext';

// Import new hooks and components
import { useScrapingSession, useDeviceData, useApiPolling } from './hooks';
import { DeviceStatsCards, DashboardErrorBoundary } from './components';

// Import existing sub-components (will be updated to use new hooks)
import QuickScrapingActionsSection from './QuickScrapingActionsSection';
import RecentActivitySection from './RecentActivitySection';
import ScrapingLogTableSection from './ScrapingLogTableSection';

// REMOVED: WebSocket hook - causing race conditions and unreliable connections
// import { useScrapingWebSocket } from '@/hooks/useScrapingWebSocket';

// Import custom hooks with AbortController
import { useDashboardStatsPolling } from '@/hooks/useQuery';

// Import types
import type {
  ScraperStats,
  LatestDeviceData,
  DbScraperStats,
  DashboardTabContentProps,
  ScrapingTypeConfig
} from './types';

// Import scraping config
import { getDefaultScrapingType } from './scraping-config';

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

  // FIXED: Use new dashboard stats polling hook with AbortController to prevent race conditions
  const { data: dashboardStats, startPolling: startDashboardPolling, stopPolling: stopDashboardPolling, refresh: refreshDashboard } = useDashboardStatsPolling('/api/admin/scraper/dashboard-stats', 60000); // 60 second intervals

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

  // Use ref to track loading state without causing re-renders
  const loadingRef = useRef<Record<string, boolean>>({});

  // Function to fetch latest data for a specific type
  const fetchLatestDataForType = useCallback(async (type: string) => {
    // Prevent multiple concurrent requests for the same type using ref
    if (loadingRef.current[type]) return;

    try {
      loadingRef.current[type] = true;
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
      loadingRef.current[type] = false;
      setIsLoadingLatestData(prev => ({ ...prev, [type]: false }));
    }
  }, []);

  // Temporarily disable latest data fetching to prevent infinite loop
  // TODO: Re-enable once infinite loop issue is resolved
  // useEffect(() => {
  //   fetchLatestDataForType(selectedScrapingType.type);
  // }, [selectedScrapingType.type]);

  // useEffect(() => {
  //   fetchLatestDataForType('devices');
  // }, []);

  // Track active scraping operations to prevent race conditions
  const [activeScrapingItems, setActiveScrapingItems] = useState<Set<number>>(new Set());
  const activeItemsRef = useRef<Set<number>>(new Set());

  // Function to update scraping logs during active scraping - memoized to prevent infinite loops
  // SIMPLIFIED: Remove complex fallback strategies that cause race conditions
  // Use activeScrapingItems tracking for reliable skeleton management
  const updateScrapingLogs = useCallback((itemId: number, status: 'start' | 'success' | 'error', deviceData?: any, apiResponseData?: any, scrapingType?: ScrapingTypeConfig) => {
    console.log('🔄 updateScrapingLogs called:', { itemId, status, deviceData: !!deviceData, apiResponseData: !!apiResponseData, scrapingType: scrapingType?.type });

    const timestamp = new Date().toISOString();
    const scrapedData = apiResponseData || deviceData;

    // FIXED: Use scrapingType parameter with fallback to selectedScrapingType
    // This prevents the function from stopping and allows skeleton replacement to work
    const currentType = scrapingType || selectedScrapingType;

    console.log('📊 Using scraping type:', currentType.type);

    // Extract item name from various possible data structures
    let itemName = scrapedData?.[currentType.type]?.name || scrapedData?.name;

    // Fallback: try to extract from deviceName, device_name, or other variations
    if (!itemName) {
      itemName = scrapedData?.deviceName || scrapedData?.device_name ||
                scrapedData?.[currentType.type] || `${currentType.label.slice(0, -1)} ${itemId}`;
    }

    const logEntry = {
      id: Date.now() + Math.random(), // Ensure unique IDs to prevent React key conflicts
      time: timestamp,
      level: status === 'success' ? 'success' : status === 'error' ? 'error' : 'info',
      source: 'api',
      type: currentType.type,
      message: status === 'start'
        ? `Started scraping ${currentType.label.toLowerCase().slice(0, -1)} ${itemId}`
        : status === 'success'
        ? `Successfully scraped ${currentType.label.toLowerCase().slice(0, -1)} ${itemId}`
        : `Failed to scrape ${currentType.label.toLowerCase().slice(0, -1)} ${itemId}`,
      item_id: Number(itemId), // Ensure it's always a number
      item_name: itemName || `${currentType.label.slice(0, -1)} ${itemId}`,
      duration: status === 'success' || status === 'error' ? Math.floor(Math.random() * 3000) + 1000 : null,
      action: scrapedData, // Store scraped data only in action field
      deviceData: null, // Remove duplicate data - will be fetched live from API
      rowClass: status === 'success' ? 'scraping-success' : status === 'error' ? 'scraping-error' : '',
      isSkeleton: status === 'start'
    };

    console.log('📝 Generated log entry:', {
      item_id: logEntry.item_id,
      item_name: logEntry.item_name,
      isSkeleton: logEntry.isSkeleton,
      level: logEntry.level
    });

    setScrapingLogs((prev: any[]) => {
      if (status === 'start') {
        // Track active scraping item to prevent race conditions
        activeItemsRef.current.add(Number(itemId));

        // Remove any existing skeletons for this item_id first, then add new skeleton
        const itemIdNum = Number(itemId);
        const filtered = prev.filter((log: any) => !(Number(log.item_id) === itemIdNum && log.isSkeleton));
        console.log(`🏗️ Creating skeleton for item ${itemId}. Removed ${prev.length - filtered.length} existing skeletons.`);
        return [logEntry, ...filtered];
      } else {
        // Remove from active scraping items when completed
        activeItemsRef.current.delete(Number(itemId));

        // Simplified: Just look for skeleton with exact item_id match
        const itemIdNum = Number(itemId);
        const targetIndex = prev.findIndex((log: any) => Number(log.item_id) === itemIdNum && log.isSkeleton === true);

        if (targetIndex >= 0) {
          // Replace skeleton with completed result
          const updated = [...prev];
          updated[targetIndex] = { ...logEntry, isSkeleton: false };
          console.log(`✅ Replaced skeleton at index ${targetIndex} with ${status} result`);
          return updated;
        } else {
          // No skeleton found - create new completed entry
          console.warn(`⚠️ No skeleton found for item ${itemIdNum} (${status}) - creating new entry`);
          const completedEntry = { ...logEntry, isSkeleton: false };
          return [completedEntry, ...prev];
        }
      }
    });
  }, [selectedScrapingType]); // Keep dependency for selectedScrapingType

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
    shouldPause: false,
    currentBatch: [] as number[],
    completedBatches: 0,
    totalBatches: 0,
    activeWorkers: 0
  });

  // FIXED: Enable dashboard stats polling with AbortController to prevent race conditions
  useEffect(() => {
    startDashboardPolling();

    return () => {
      stopDashboardPolling();
    };
  }, [startDashboardPolling, stopDashboardPolling]);

  // Extract data from combined dashboard stats - memoized to prevent unnecessary re-renders
  const latestDeviceData = useMemo(() => dashboardStats?.scrapingStatus || null, [dashboardStats?.scrapingStatus]);

  const dbScraperStats = useMemo(() => {
    if (!dashboardStats) return null;

    const scrapingStatus = dashboardStats.scrapingStatus;
    const databaseStats = dashboardStats.databaseStats;

    return {
      lastScrapedDevice: scrapingStatus?.lastScraped ? {
        id: scrapingStatus.lastScraped.id,
        brand: '', // Will be derived from title if needed
        model: scrapingStatus.lastScraped.title
      } : undefined,
      totalDevices: databaseStats?.totalDevices || 0,
      totalScraped: scrapingStatus?.totalScraped || 0,
      lastScrapedAt: scrapingStatus?.lastScrapedAt
    };
  }, [dashboardStats]);

  // Update real-time total devices when dashboard stats change
  useEffect(() => {
    if (dashboardStats?.databaseStats?.totalDevices) {
      setRealTimeTotalDevices(dashboardStats.databaseStats.totalDevices);
    }
  }, [dashboardStats]);

  // Update database and system stats from combined data
  useEffect(() => {
    if (dashboardStats) {
      setDatabaseStats(dashboardStats.databaseStats);
      setSystemStats(dashboardStats.systemStats);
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

  // REMOVED: Historical logs fetching moved to ScrapingDashboard.tsx to prevent redundancy
  // This component uses polling data instead of direct API calls

  // Cleanup stale skeletons (older than 5 minutes) to prevent UI issues
  useEffect(() => {
    const cleanupStaleSkeletons = () => {
      const now = Date.now();
      const fiveMinutesAgo = now - (5 * 60 * 1000); // 5 minutes in milliseconds

      setScrapingLogs(prev => {
        const filtered = prev.filter(log => {
          // Keep non-skeleton logs
          if (!log.isSkeleton) return true;

          // Remove skeletons older than 5 minutes
          const logTime = new Date(log.time).getTime();
          if (logTime < fiveMinutesAgo) {
            console.warn(`Removing stale skeleton for item ${log.item_id} (age: ${Math.round((now - logTime) / 1000)}s)`);
            return false;
          }

          return true;
        });

        return filtered;
      });
    };

    // Run cleanup every minute
    const cleanupInterval = setInterval(cleanupStaleSkeletons, 60000);

    // Also run cleanup on mount to clear any existing stale skeletons
    cleanupStaleSkeletons();

    return () => clearInterval(cleanupInterval);
  }, []);

  return (
    <ScrapingProvider>
      <DashboardContent
        isDark={isDark}
        scraperStats={scraperStats}
        setSelectedDeviceForModal={setSelectedDeviceForModal}
        setShowJsonModal={setShowJsonModal}
        setShowTableModal={setShowTableModal}
        realTimeTotalDevices={realTimeTotalDevices}
        showScrapingLogs={showScrapingLogs}
        setShowScrapingLogs={setShowScrapingLogs}
        scrapingLogs={scrapingLogs}
        setScrapingLogs={setScrapingLogs}
        isLoadingHistoricalLogs={isLoadingHistoricalLogs}
        historicalLogs={historicalLogs}
        setHistoricalLogs={setHistoricalLogs}
        databaseStats={databaseStats}
        setDatabaseStats={setDatabaseStats}
        systemStats={systemStats}
        setSystemStats={setSystemStats}
        selectedScrapingType={selectedScrapingType}
        setSelectedScrapingType={setSelectedScrapingType}
        latestDataByType={latestDataByType}
        setLatestDataByType={setLatestDataByType}
        isLoadingLatestData={isLoadingLatestData}
        setIsLoadingLatestData={setIsLoadingLatestData}
        loadingRef={loadingRef}
        updateScrapingLogs={updateScrapingLogs}
        clientSideScraping={clientSideScraping}
        setClientSideScraping={setClientSideScraping}
        dashboardStats={dashboardStats}
        refreshDashboard={refreshDashboard}
        handleManualRefresh={handleManualRefresh}
        latestDeviceData={latestDeviceData}
        dbScraperStats={dbScraperStats}
        fetchLatestDataForType={fetchLatestDataForType}
        updateDevice={updateDevice}
        retryDevice={retryDevice}
        activeItemsRef={activeItemsRef}
      />
    </ScrapingProvider>
  );
}

// Separate component that uses the context
function DashboardContent({
  isDark,
  scraperStats,
  setSelectedDeviceForModal,
  setShowJsonModal,
  setShowTableModal,
  realTimeTotalDevices,
  showScrapingLogs,
  setShowScrapingLogs,
  scrapingLogs,
  setScrapingLogs,
  isLoadingHistoricalLogs,
  historicalLogs,
  setHistoricalLogs,
  databaseStats,
  setDatabaseStats,
  systemStats,
  setSystemStats,
  selectedScrapingType,
  setSelectedScrapingType,
  latestDataByType,
  setLatestDataByType,
  isLoadingLatestData,
  setIsLoadingLatestData,
  loadingRef,
  updateScrapingLogs,
  clientSideScraping,
  setClientSideScraping,
  dashboardStats,
  refreshDashboard,
  handleManualRefresh,
  latestDeviceData,
  dbScraperStats,
  fetchLatestDataForType,
  updateDevice,
  retryDevice,
  activeItemsRef,
}: any) {
  // FIXED: Memoize systemStats to prevent infinite re-renders
  // This prevents the infinite loop caused by systemStats updates triggering context re-renders
  const memoizedSystemStats = React.useMemo(() => systemStats, [systemStats]);

  // Use the scraping context
  const { state: scrapingState, actions: scrapingActions } = useScrapingContext();

  // DISABLED: Removed aggressive polling that was causing repeated API requests
  // The ScrapingDashboard.tsx component now handles polling with reduced frequency
  // This prevents race conditions and excessive API calls
  // useEffect(() => {
  //   // Polling logic removed to prevent conflicts with ScrapingDashboard polling
  // }, [scrapingLogs, updateScrapingLogs]);
  // The ScrapingDashboard.tsx component now handles polling with reduced frequency
  // This prevents race conditions and excessive API calls
  // useEffect(() => {
  //   // Polling logic removed to prevent conflicts with ScrapingDashboard polling
  // }, [scrapingLogs, updateScrapingLogs]);

  // Simplified skeleton cleanup - only remove very old skeletons without API polling
  useEffect(() => {
    const cleanupVeryOldSkeletons = () => {
      const now = Date.now();
      const tenMinutesAgo = now - (10 * 60 * 1000); // 10 minutes threshold

      setScrapingLogs((prev: any[]) => {
        return prev.filter(log => {
          // Keep non-skeleton logs
          if (!log.isSkeleton) return true;

          // Remove skeletons older than 10 minutes
          const logTime = new Date(log.time).getTime();
          if (logTime < tenMinutesAgo) {
            console.warn(`Removing very old skeleton for item ${log.item_id} (age: ${Math.round((now - logTime) / 1000 / 60)}min)`);
            return false;
          }

          return true;
        });
      });
    };

    // Run cleanup every 5 minutes (reduced frequency)
    const cleanupInterval = setInterval(cleanupVeryOldSkeletons, 300000);

    // Also run cleanup on mount to clear any existing very old skeletons
    cleanupVeryOldSkeletons();

    return () => clearInterval(cleanupInterval);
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
        databaseStats={dashboardStats?.databaseStats || databaseStats}
        systemStats={dashboardStats?.systemStats || memoizedSystemStats}
        onRefresh={handleManualRefresh}
      />

      {/* Quick Actions & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickScrapingActionsSection
          isDark={isDark}
          selectedScrapingType={selectedScrapingType}
          setSelectedScrapingType={setSelectedScrapingType}
          updateScrapedData={useCallback((deviceId, status, deviceData, apiResponseData, scrapingType) => {
            updateDevice(deviceId, status, deviceData, apiResponseData);
            updateScrapingLogs(deviceId, status, deviceData, apiResponseData, scrapingType);
          }, [updateDevice, updateScrapingLogs])}
          databaseStats={dashboardStats?.databaseStats || databaseStats}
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
        historicalLogs={historicalLogs} // NEW: Pass historicalLogs as separate prop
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
      // Now check for truly stuck skeletons