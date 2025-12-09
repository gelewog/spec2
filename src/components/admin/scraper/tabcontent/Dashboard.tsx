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
import ScrapedDataTableSection from './dashboard/ScrapedDataTableSection';

// Import types
import type {
  ScraperStats,
  LatestDeviceData,
  DbScraperStats,
  DashboardTabContentProps
} from './dashboard/types';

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

  // Separate polling hooks for different endpoints
  const { data: latestDeviceData, startPolling: startLatestPolling, stopPolling: stopLatestPolling } = useApiPolling();
  const { data: dbScraperStats, startPolling: startDbPolling, stopPolling: stopDbPolling } = useApiPolling();

  // Local state for UI controls
  const [realTimeTotalDevices, setRealTimeTotalDevices] = useState<number | null>(null);
  const [showScrapedData, setShowScrapedData] = useState(true);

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

  // Initialize API polling on mount
  useEffect(() => {
    startLatestPolling('/api/scraper/latest');
    startDbPolling('/api/admin/scraper');

    return () => {
      stopLatestPolling();
      stopDbPolling();
    };
  }, [startLatestPolling, startDbPolling, stopLatestPolling, stopDbPolling]);

  // Update real-time total devices when db stats change
  useEffect(() => {
    if (dbScraperStats?.totalDevices) {
      setRealTimeTotalDevices(dbScraperStats.totalDevices);
    }
  }, [dbScraperStats]);

  return (
    <DashboardErrorBoundary>
      {/* Device Stats Cards */}
      <DeviceStatsCards
        isDark={isDark}
        scraperStats={scraperStats}
        latestDeviceData={latestDeviceData}
        dbScraperStats={dbScraperStats}
        realTimeTotalDevices={realTimeTotalDevices}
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
          updateScrapedData={updateDevice}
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
        />

        <RecentActivitySection
          isDark={isDark}
          clientSideScraping={clientSideScraping}
          latestDeviceData={latestDeviceData}
          showScrapedData={showScrapedData}
          setShowScrapedData={setShowScrapedData}
          scrapedDataLength={devices.length}
        />
      </div>

      {/* Scraped Data Table Section */}
      <ScrapedDataTableSection
        isDark={isDark}
        showScrapedData={showScrapedData}
        scrapedData={devices}
        clientSideScraping={clientSideScraping}
        isLoadingHistoricalData={isLoading}
        handleRetryDevice={retryDevice}
        setSelectedDeviceForModal={(device: any) => setSelectedDeviceForModal(device)}
        setShowJsonModal={setShowJsonModal}
        setShowTableModal={setShowTableModal}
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
