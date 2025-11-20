// src/components/admin/scraper/tabcontent/Dashboard.tsx
'use client';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  Globe,
  Database,
  Smartphone,
  TrendingUp,
  Target,
  Activity,
  Clock,
  CheckCircle,
} from 'lucide-react';

// Import sub-components
import QuickScrapingActionsSection from './dashboard/QuickScrapingActionsSection';
import RecentActivitySection from './dashboard/RecentActivitySection';
import ScrapedDataTableSection from './dashboard/ScrapedDataTableSection';

// Custom component for typing animation
const TypingText: React.FC<{
  text: string;
  className?: string;
  onComplete?: () => void;
}> = ({ text, className = '', onComplete }) => {
  const elRef = useRef<HTMLSpanElement>(null);
  const typedRef = useRef<Typed | null>(null);
  useEffect(() => {
    if (elRef.current && text) {
      // Destroy previous instance if exists
      if (typedRef.current) {
        typedRef.current.destroy();
      }
      // Create new typed instance
      typedRef.current = new Typed(elRef.current, {
        strings: [text],
        typeSpeed: 50,
        showCursor: false,
        onComplete: () => {
          onComplete?.();
        }
      });
    }
    return () => {
      if (typedRef.current) {
        typedRef.current.destroy();
      }
    };
  }, [text, onComplete]);
  return <span ref={elRef} className={className}></span>;
};

// Import Typed for typing animation
import Typed from 'typed.js';

interface ScraperStats {
  activeSources: number;
  totalDevices: number;
  avgSuccessRate: string;
  recentLogs: number;
  successLogs: number;
  failedLogs: number;
}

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

interface ScrapingResults {
  successfulScrapes: number;
  failedScrapes: number;
  totalDevices: number;
  pendingJobs: number;
  status?: 'completed' | 'stopped' | 'error';
}

interface Device {
  id: number;
  deviceId: number;
  name: string;
  deviceName: string;
  status: string;
  brand: string;
  model: string;
  rowClass?: string;
  isSkeleton?: boolean;
  isRetry?: boolean;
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

// Session ownership interface for localStorage
interface ScrapingSession {
  sessionId: string;
  userId?: string; // optional jika ada auth
  startedAt: number;
  lastActivity: number;
  isOwner: boolean;
}

interface DashboardTabContentProps {
  isDark: boolean;
  scraperStats: ScraperStats;
  setSelectedDeviceForModal: (device: Device) => void;
  setShowJsonModal: (value: boolean) => void;
  setShowTableModal: (value: boolean) => void;
}

export default function DashboardTabContent({
  isDark,
  scraperStats,
  setSelectedDeviceForModal,
  setShowJsonModal,
  setShowTableModal,
}: DashboardTabContentProps) {
  const [latestDeviceData, setLatestDeviceData] = useState<LatestDeviceData | null>(null);
  const [dbScraperStats, setDbScraperStats] = useState<DbScraperStats | null>(null);
  const [saveToDatabase, setSaveToDatabase] = useState(false); // Start with false for testing
  const [scrapedData, setScrapedData] = useState<Device[]>([]);
  const [scrapingResults, setScrapingResults] = useState<ScrapingResults | null>(null);
  const [showScrapedData, setShowScrapedData] = useState(true);
  const [isLoadingHistoricalData, setIsLoadingHistoricalData] = useState(true);
  const [currentScrapingDeviceId, setCurrentScrapingDeviceId] = useState<number | null>(null);
  const [isScraping, setIsScraping] = useState(false);
  const [scrapingProgress, setScrapingProgress] = useState(0);
  const [isTestingSource, setIsTestingSource] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [isStopping, setIsStopping] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  // Real-time activity counters
  const [realTimeActivity, setRealTimeActivity] = useState({
    successfulScrapes: 0,
    failedScrapes: 0,
    pendingJobs: 0,
    isActive: false
  });
  // Real-time total devices counter
  const [realTimeTotalDevices, setRealTimeTotalDevices] = useState<number | null>(null);
  // Background scraping detection and management
  const [backgroundScrapingDetected, setBackgroundScrapingDetected] = useState(false);
  const [backgroundScrapingSession, setBackgroundScrapingSession] = useState<any>(null);

  // Helper function to remove skeleton rows
  const removeSkeletonRows = () => {
    setScrapedData(prev => prev.filter(device => !device.isSkeleton));
  };

  // Session ownership management functions
  const createScrapingSession = (sessionId: string) => {
    const session: ScrapingSession = {
      sessionId,
      startedAt: Date.now(),
      lastActivity: Date.now(),
      isOwner: true
    };
    localStorage.setItem('scraping_session', JSON.stringify(session));
    console.log('Created scraping session:', session);
    return session;
  };

  const updateSessionActivity = () => {
    const sessionStr = localStorage.getItem('scraping_session');
    if (sessionStr) {
      const session = JSON.parse(sessionStr);
      session.lastActivity = Date.now();
      localStorage.setItem('scraping_session', JSON.stringify(session));
    }
  };

  const getLocalSession = (): ScrapingSession | null => {
    const sessionStr = localStorage.getItem('scraping_session');
    return sessionStr ? JSON.parse(sessionStr) : null;
  };

  const cleanupSession = () => {
    localStorage.removeItem('scraping_session');
    setIsScraping(false);
    setBackgroundScrapingDetected(false);
    setBackgroundScrapingSession(null);
  };

  // Function to check for background scraping sessions with smart ownership detection
  const checkBackgroundScraping = async () => {
    try {
      // For now, disable background scraping check since the endpoint doesn't exist
      // This prevents the HTML parsing error
      console.log('Background scraping check disabled - endpoint not available');
      return;

      // Original code commented out:
      /*
      const response = await fetch('/api/admin/scraper/status');
      const result = await response.json();
      // ... rest of the original code
      */
    } catch (error) {
      console.warn('Error checking background scraping:', error);
    }
  };

  // Function to stop background scraping
  const stopBackgroundScraping = async () => {
    if (!backgroundScrapingSession) return;
    try {
      const response = await fetch('/api/admin/scraper/stop', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: backgroundScrapingSession.id
        }),
      });
      const result = await response.json();
      if (result.success) {
        // Reset local scraping state since background scraping was stopped
        setIsScraping(false);
        setCurrentScrapingDeviceId(null);
        setScrapingProgress(0);
        setBackgroundScrapingDetected(false);
        setBackgroundScrapingSession(null);
        toast.success('Background scraping stopped successfully', {
          autoClose: 3000,
        });
        // Refresh stats
        await handleRefreshAll();
      } else {
        toast.error(`Failed to stop background scraping: ${result.message}`, {
          autoClose: 5000,
        });
      }
    } catch (error) {
      console.error('Error stopping background scraping:', error);
      toast.error('Error stopping background scraping', {
        autoClose: 5000,
      });
    }
  };

  // Function to retry scraping a specific device
  const handleRetryDevice = async (deviceId: number) => {
    try {
      // Add skeleton row for the retrying device
      const retrySkeletonDevice = {
        id: deviceId,
        deviceId: deviceId,
        name: `Retrying Device ${deviceId}...`,
        deviceName: `Retrying Device ${deviceId}...`,
        status: 'scraping',
        brand: 'Loading...',
        model: 'Loading...',
        featuresCount: 0,
        sectionsCount: 0,
        galleryCount: 0,
        savedToDatabase: saveToDatabase,
        savedToFiles: false,
        mainImage: { src: '', alt: '' },
        features: [],
        sections: [],
        gallery: {},
        isSkeleton: true,
        isRetry: true // Mark as retry operation
      };
      // Replace the error row with skeleton
      setScrapedData(prev => prev.map(device =>
        device.deviceId === deviceId ? retrySkeletonDevice : device
      ));
      // Call the scraper API for this specific device
      const apiUrl = `/api/scraper/devices?deviceId=${deviceId}&saveToDatabase=${saveToDatabase}`;
      console.log(`Retrying device ID ${deviceId}...`);
      const response = await fetch(apiUrl);
      const result = await response.json();
      console.log(`Retry API Response for device ${deviceId}:`, result);
      // Check for new columns and show toast notification
      if (result && result.success && result.metadata && result.metadata.newColumns && result.metadata.newColumns.length > 0) {
        const newColumns = result.metadata.newColumns;
        const totalNewColumns = newColumns.length;
        // Group columns by table for better display
        const columnsByTable = newColumns.reduce((acc: any, col: any) => {
          if (!acc[col.table]) {
            acc[col.table] = [];
          }
          // Format: columnName (dataType) - includes nama kolom dan type kolom
          acc[col.table].push(`${col.column} (${col.type})`);
          return acc;
        }, {});
        // Create detailed message with nama tabel, nama kolom, dan type kolom
        const tableDetails = Object.entries(columnsByTable)
          .map(([tableName, columns]) => {
            // Format: TableName: columnName (dataType), anotherColumn (dataType)
            return `${tableName}: ${(columns as string[]).join(', ')}`;
          })
          .join('; ');
        toast.info(
          <div>
            <div className="font-semibold">New database columns detected!</div>
            <div className="text-sm mt-1">
              {totalNewColumns} column{totalNewColumns > 1 ? 's' : ''} added: {tableDetails}
            </div>
          </div>,
          {
            autoClose: 8000,
          }
        );
      }
      let retryDevice: any;
      if (result && result.success && result.device) {
        // Use the actual API response data from result.device
        const deviceData = result.device;
        const metadata = result.metadata || {};
        retryDevice = {
          id: metadata.deviceId || deviceId,
          deviceId: metadata.deviceId || deviceId,
          name: deviceData.device_name || `Device ${deviceId}`,
          deviceName: deviceData.device_name || `Device ${deviceId}`,
          status: 'success',
          brand: metadata.brand || 'Unknown Brand',
          model: metadata.model || deviceData.device_name || `Model ${deviceId}`,
          featuresCount: metadata.featuresCount || deviceData.features?.length || 0,
          sectionsCount: metadata.sectionsCount || deviceData.sections?.length || 0,
          galleryCount: metadata.galleryCount || deviceData.gallery?.images?.length || 0,
          savedToDatabase: metadata.savedToDatabase || saveToDatabase,
          savedToFiles: metadata.savedToFiles || false,
          mainImage: deviceData.main_image || { src: '', alt: '' },
          features: Array.isArray(deviceData.features) ? deviceData.features : [],
          sections: Array.isArray(deviceData.sections) ? deviceData.sections : [],
          gallery: deviceData.gallery || {},
          rowClass: 'scraping-success', // Add success class
          isSkeleton: false,
          isRetry: false
        };
        console.log(`Successfully retried device ${deviceId}:`, retryDevice.name);
        // Show success toast
        toast.success(`Device ${deviceId} scraped successfully!`, {
          autoClose: 3000,
        });
      } else {
        // Device not found or API error
        retryDevice = {
          id: deviceId,
          deviceId: deviceId,
          name: `Device ${deviceId} - Not Found`,
          deviceName: `Device ${deviceId} - Not Found`,
          status: 'error',
          brand: 'N/A',
          model: 'N/A',
          featuresCount: 0,
          sectionsCount: 0,
          galleryCount: 0,
          savedToDatabase: false,
          savedToFiles: false,
          mainImage: { src: '', alt: '' },
          features: [],
          sections: [],
          gallery: {},
          rowClass: 'scraping-error', // Add error class
          isSkeleton: false,
          isRetry: false
        };
        console.log(`Retry failed for device ${deviceId}`);
        // Show error toast
        toast.error(`Failed to scrape device ${deviceId}`, {
          autoClose: 5000,
        });
      }
      // Replace the skeleton with the result
      setScrapedData(prev => prev.map(device =>
        device.deviceId === deviceId && device.isRetry ? retryDevice : device
      ));
      // Refresh database stats if successful
      if (retryDevice.status === 'success' && saveToDatabase) {
        try {
          console.log(`Refreshing database stats after successful retry of device ${deviceId}...`);
          const dbResponse = await fetch('/api/admin/scraper');
          const dbResult = await dbResponse.json();
          if (dbResult.success) {
            console.log(`Updated dbScraperStats after retry of device ${deviceId}:`, dbResult.data);
            setDbScraperStats(dbResult.data);
            // Update real-time total devices count
            setRealTimeTotalDevices(dbResult.data.totalDevices || scraperStats.totalDevices);
          }
        } catch (refreshError) {
          console.warn(`Failed to refresh database stats after retry of device ${deviceId}:`, refreshError);
        }
      }
    } catch (error: any) {
      console.error(`Error retrying device ${deviceId}:`, error);
      // Show error state
      const errorDevice = {
        id: deviceId,
        deviceId: deviceId,
        name: `Device ${deviceId} - Error`,
        deviceName: `Device ${deviceId} - Error`,
        status: 'error',
        brand: 'N/A',
        model: 'N/A',
        featuresCount: 0,
        sectionsCount: 0,
        galleryCount: 0,
        savedToDatabase: false,
        savedToFiles: false,
        mainImage: { src: '', alt: '' },
        features: [],
        sections: [],
        gallery: {},
        rowClass: 'scraping-error',
        isSkeleton: false,
        isRetry: false
      };
      // Replace the skeleton with error state
      setScrapedData(prev => prev.map(device =>
        device.deviceId === deviceId && device.isRetry ? errorDevice : device
      ));
      // Show error toast
      toast.error(`Network error while retrying device ${deviceId}`, {
        autoClose: 5000,
      });
    }
  };

  const handleStartScraping = async () => {
    // Create abort controller for stopping the scraping process
    const controller = new AbortController();
    setAbortController(controller);
    setIsScraping(true);
    setScrapingProgress(0);
    setScrapingResults(null);
    // Initialize real-time activity counters
    setRealTimeActivity({
      successfulScrapes: 0,
      failedScrapes: 0,
      pendingJobs: 0,
      isActive: true
    });
    // Create scraping session for background tracking
    const sessionId = `session_${Date.now()}`;
    // Create local session ownership
    createScrapingSession(sessionId);
    try {
      await fetch('/api/admin/scraper/status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: sessionId,
          status: 'active',
          progress: 0,
          processedCount: 0,
          totalDevices: 0 // Will be updated as we go
        }),
      });
    } catch (error) {
      console.warn('Failed to initialize scraping session:', error);
    }
    try {
      // Get the last scraped device ID from database
      let startDeviceId = 1; // Default start from 1
      if (dbScraperStats?.lastScrapedDevice?.id) {
        startDeviceId = dbScraperStats.lastScrapedDevice.id + 1;
      }
      // Get the target device ID (latest from PhoneDB.net)
      const targetDeviceId = latestDeviceData?.latestDeviceId || startDeviceId + 10; // Fallback if no latest data
      console.log(`Starting batch scraping from device ID ${startDeviceId} to ${targetDeviceId}`);
      // Immediately show skeleton data section with animation
      setShowScrapedData(true);
      const totalDevices = targetDeviceId - startDeviceId + 1;
      let completedDevices = 0;
      let successfulScrapes = 0;
      let failedScrapes = 0;
      // Loop through device IDs from start to target
      for (let currentId = startDeviceId; currentId <= targetDeviceId; currentId++) {
        // Check if scraping was aborted
        if (controller.signal.aborted) {
          console.log('Scraping aborted by user');
          break;
        }
        setCurrentScrapingDeviceId(currentId);
        // Add skeleton row at the top for current device being scraped
        const skeletonDevice = {
          id: currentId,
          deviceId: currentId,
          name: `Scraping Device ${currentId}...`,
          deviceName: `Scraping Device ${currentId}...`,
          status: 'scraping',
          brand: 'Loading...',
          model: 'Loading...',
          featuresCount: 0,
          sectionsCount: 0,
          galleryCount: 0,
          savedToDatabase: saveToDatabase,
          savedToFiles: false,
          mainImage: { src: '', alt: '' },
          features: [],
          sections: [],
          gallery: {},
          isSkeleton: true // Mark as skeleton
        };
        // Prepend skeleton to the top (add as first row), keeping all existing data below
        setScrapedData(prev => [skeletonDevice, ...prev]);
        // Check if scraping session has been stopped before proceeding
        try {
          const sessionCheckResponse = await fetch('/api/admin/scraper/status');
          const sessionCheck = await sessionCheckResponse.json();
          if (!sessionCheck.success || !sessionCheck.isActive) {
            console.log('Scraping session has been stopped, aborting current device scrape');
            setIsScraping(false);
            setCurrentScrapingDeviceId(null);
            setScrapingProgress(0);
            setBackgroundScrapingDetected(false);
            setBackgroundScrapingSession(null);
            removeSkeletonRows();
            break;
          }
        } catch (sessionError) {
          console.warn('Failed to check session status:', sessionError);
          // Continue scraping if we can't check session status
        }
        try {
          // Call the scraper API for current device ID
          const apiUrl = `/api/scraper/devices?deviceId=${currentId}&saveToDatabase=${saveToDatabase}`;
          console.log(`Scraping device ID ${currentId}...`);
          const response = await fetch(apiUrl);
          const result = await response.json();
          console.log(`API Response for device ${currentId}:`, result);
          // Update scraping session with current progress
          try {
            const currentProgress = (completedDevices / totalDevices) * 100;
            await fetch('/api/admin/scraper/status', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                sessionId: sessionId,
                currentDeviceId: currentId,
                progress: currentProgress,
                processedCount: completedDevices,
                totalDevices: totalDevices,
                status: 'active'
              }),
            });
          } catch (sessionError) {
            console.warn('Failed to update scraping session:', sessionError);
          }
          // Check for new columns and show toast notification
          if (result && result.success && result.metadata && result.metadata.newColumns && result.metadata.newColumns.length > 0) {
            const newColumns = result.metadata.newColumns;
            const totalNewColumns = newColumns.length;
            // Group columns by table for better display
            const columnsByTable = newColumns.reduce((acc: any, col: any) => {
              if (!acc[col.table]) {
                acc[col.table] = [];
              }
              // Format: columnName (dataType) - includes nama kolom dan type kolom
              acc[col.table].push(`${col.column} (${col.type})`);
              return acc;
            }, {});
            // Create detailed message with nama tabel, nama kolom, dan type kolom
            const tableDetails = Object.entries(columnsByTable)
              .map(([tableName, columns]) => {
                // Format: TableName: columnName (dataType), anotherColumn (dataType)
                return `${tableName}: ${(columns as string[]).join(', ')}`;
              })
              .join('; ');
            toast.info(
              <div>
                <div className="font-semibold">New database columns detected!</div>
                <div className="text-sm mt-1">
                  {totalNewColumns} column{totalNewColumns > 1 ? 's' : ''} added: {tableDetails}
                </div>
              </div>,
              {
                autoClose: 8000,
              }
            );
          }
          let scrapedDevice: any;
          if (result && result.success && result.device) {
            // Use the actual API response data from result.device
            const deviceData = result.device;
            const metadata = result.metadata || {};
            scrapedDevice = {
              id: metadata.deviceId || currentId,
              deviceId: metadata.deviceId || currentId,
              name: deviceData.device_name || `Device ${currentId}`,
              deviceName: deviceData.device_name || `Device ${currentId}`,
              status: 'success',
              brand: metadata.brand || 'Unknown Brand',
              model: metadata.model || deviceData.device_name || `Model ${currentId}`,
              featuresCount: metadata.featuresCount || deviceData.features?.length || 0,
              sectionsCount: metadata.sectionsCount || deviceData.sections?.length || 0,
              galleryCount: metadata.galleryCount || deviceData.gallery?.images?.length || 0,
              savedToDatabase: metadata.savedToDatabase || saveToDatabase,
              savedToFiles: metadata.savedToFiles || false,
              mainImage: deviceData.main_image || { src: '', alt: '' },
              features: Array.isArray(deviceData.features) ? deviceData.features : [],
              sections: Array.isArray(deviceData.sections) ? deviceData.sections : [],
              gallery: deviceData.gallery || {},
              rowClass: 'scraping-success', // Add success class
              isSkeleton: false // Explicitly mark as non-skeleton
            };
            successfulScrapes++;
            // Update real-time activity counters
            setRealTimeActivity(prev => ({
              ...prev,
              successfulScrapes: prev.successfulScrapes + 1
            }));
            console.log(`Successfully scraped device ${currentId}:`, scrapedDevice.name);
          } else {
            // Device not found or API error
            scrapedDevice = {
              id: currentId,
              deviceId: currentId,
              name: `Device ${currentId} - Not Found`,
              deviceName: `Device ${currentId} - Not Found`,
              status: 'error',
              brand: 'N/A',
              model: 'N/A',
              featuresCount: 0,
              sectionsCount: 0,
              galleryCount: 0,
              savedToDatabase: false,
              savedToFiles: false,
              mainImage: { src: '', alt: '' },
              features: [],
              sections: [],
              gallery: {},
              rowClass: 'scraping-error', // Add error class
              isSkeleton: false // Explicitly mark as non-skeleton
            };
            failedScrapes++;
            // Update real-time activity counters
            setRealTimeActivity(prev => ({
              ...prev,
              failedScrapes: prev.failedScrapes + 1
            }));
            console.log(`Device ${currentId} not found or failed to scrape`);
          }
          completedDevices++;
          // Update progress
          const progressPercent = (completedDevices / totalDevices) * 100;
          setScrapingProgress(progressPercent);
          // Replace the skeleton (which is now at the top) with the completed device data
          setScrapedData(prev => {
            return prev.map(device =>
              device.deviceId === currentId && device.isSkeleton
                ? scrapedDevice
                : device
            );
          });
          // Update real-time total devices count immediately when device is successfully saved
          if (saveToDatabase && scrapedDevice.status === 'success') {
            setRealTimeTotalDevices(prev => (prev || scraperStats.totalDevices) + 1);
            // Also refresh database stats in background for accuracy, but only update if API returns higher count
            try {
              console.log(`Refreshing database stats after successful scrape of device ${currentId}...`);
              const dbResponse = await fetch('/api/admin/scraper');
              const dbResult = await dbResponse.json();
              if (dbResult.success) {
                console.log(`Updated dbScraperStats after device ${currentId}:`, dbResult.data);
                setDbScraperStats(dbResult.data);
                // Only sync with API result if it's higher than current count (to avoid going backwards)
                setRealTimeTotalDevices(prev => {
                  const apiCount = dbResult.data.totalDevices || scraperStats.totalDevices;
                  const currentCount = prev || scraperStats.totalDevices;
                  return apiCount > currentCount ? apiCount : currentCount;
                });
              }
            } catch (refreshError) {
              console.warn(`Failed to refresh database stats after device ${currentId}:`, refreshError);
            }
          }
          // Small delay between requests to avoid overwhelming the API
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error: any) {
          console.error(`Error scraping device ${currentId}:`, error);
          // Mark as error
          const errorDevice = {
            id: currentId,
            deviceId: currentId,
            name: `Device ${currentId} - Error`,
            deviceName: `Device ${currentId} - Error`,
            status: 'error',
            brand: 'N/A',
            model: 'N/A',
            featuresCount: 0,
            sectionsCount: 0,
            galleryCount: 0,
            savedToDatabase: false,
            savedToFiles: false,
            mainImage: { src: '', alt: '' },
            features: [],
            sections: [],
            gallery: {},
            rowClass: 'scraping-error',
            isSkeleton: false // Explicitly mark as non-skeleton
          };
          failedScrapes++;
          completedDevices++;
          // Update real-time activity counters
          setRealTimeActivity(prev => ({
            ...prev,
            failedScrapes: prev.failedScrapes + 1
          }));
          // Update progress
          const progressPercent = (completedDevices / totalDevices) * 100;
          setScrapingProgress(progressPercent);
          // Replace the skeleton (at the top) with error device
          setScrapedData(prev => {
            return prev.map(device =>
              device.deviceId === currentId && device.isSkeleton
                ? errorDevice
                : device
            );
          });
        }
      }
      // Cleanup skeleton rows yang masih ada
      setScrapedData(prev => prev.filter(device => !device.isSkeleton));
      // Check if aborted
      const wasAborted = controller.signal.aborted;
      // Update final results dengan status yang benar
      setScrapingResults({
        totalDevices: completedDevices,
        successfulScrapes: successfulScrapes,
        failedScrapes: failedScrapes,
        pendingJobs: 0,
        status: wasAborted ? 'stopped' : 'completed' // tambah field status
      });
      console.log(`Batch scraping ${wasAborted ? 'stopped' : 'completed'}: ${successfulScrapes} success, ${failedScrapes} failed`);
      // Refresh database stats to update the "new devices" badge in real-time
      if (saveToDatabase && successfulScrapes > 0) {
        try {
          console.log('Refreshing database stats for real-time badge update...');
          const dbResponse = await fetch('/api/admin/scraper');
          const dbResult = await dbResponse.json();
          if (dbResult.success) {
            console.log('New database stats:', dbResult.data);
            setDbScraperStats(dbResult.data);
          } else {
            console.warn('Failed to fetch database stats:', dbResult);
          }
        } catch (error) {
          console.warn('Failed to refresh database stats:', error);
        }
      }
    } catch (error: any) {
      console.error('Batch scraping error:', error);
      setScrapingProgress(100);
      setScrapingResults({
        totalDevices: 0,
        successfulScrapes: 0,
        failedScrapes: 1,
        pendingJobs: 0
      });
    } finally {
      // Remove any remaining skeleton rows
      removeSkeletonRows();
      setIsScraping(false);
      setIsStopping(false); // Reset stopping state
      setCurrentScrapingDeviceId(null);
      setAbortController(null); // Clean up abort controller
      // JANGAN reset progress di sini - biarkan tetap
    }
  };

  const handleStopScraping = () => {
    setIsStopping(true); // Set loading state
    if (abortController) {
      abortController.abort();
      console.log('Scraping stopped by user');
    }
    // JANGAN reset state di sini - biarkan loop selesai cleanup
    // State akan direset di handleStartScraping() finally block
  };

  const handleTestSource = async (sourceUrl?: string, sourceName?: string) => {
    // If no specific source provided, test PhoneDB.net by default
    const testUrl = sourceUrl || 'https://phonedb.net';
    const testName = sourceName || 'PhoneDB.net';
    setIsTestingSource(true);
    setTestResult(null);
    try {
      const response = await fetch('/api/admin/scraper/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sourceUrl: testUrl,
          sourceName: testName,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setTestResult(result);
      } else {
        setTestResult({
          testResult: 'error',
          message: result.message || 'Test failed',
          details: result.details || {}
        });
      }
    } catch (error: any) {
      setTestResult({
        testResult: 'error',
        message: `Failed to test source: ${error.message}`,
        details: { error: error.message }
      });
    } finally {
      setIsTestingSource(false);
    }
  };

  // Fetch latest devices from PhoneDB.net and populate table
  const fetchLatestDevicesFromPhoneDB = async () => {
    try {
      setIsLoadingHistoricalData(true);
      console.log('Fetching latest devices from PhoneDB.net...');

      // Fetch latest devices from /api/scraper/latest
      const latestResponse = await fetch('/api/scraper/latest');
      const latestResult = await latestResponse.json();

      if (latestResult.success && latestResult.data) {
        const { latestDevices } = latestResult.data;

        // Convert the latest devices data to the format expected by the table
        const latestDevicesFormatted = latestDevices.map((device: any) => ({
          id: device.id,
          deviceId: device.id,
          name: device.name,
          deviceName: device.name,
          status: 'latest', // Mark as latest from PhoneDB.net
          brand: 'Unknown', // Will be determined when scraped
          model: '',
          featuresCount: 0,
          sectionsCount: 0,
          galleryCount: 0,
          savedToDatabase: false,
          savedToFiles: false,
          mainImage: { src: '', alt: '' },
          features: [],
          sections: [],
          gallery: {},
          rowClass: 'latest-device' // Special class for latest devices
        }));

        setScrapedData(latestDevicesFormatted);
        console.log(`Loaded ${latestDevicesFormatted.length} latest devices from PhoneDB.net`);
      } else {
        console.warn('Failed to fetch latest devices from PhoneDB.net:', latestResult);
        // Fallback to database devices if latest fetch fails
        await fetchLatestDevicesFromDatabase();
      }
    } catch (error) {
      console.error('Error fetching latest devices from PhoneDB.net:', error);
      // Fallback to database devices
      await fetchLatestDevicesFromDatabase();
    } finally {
      setIsLoadingHistoricalData(false);
    }
  };

  // Fetch latest scraped devices from database (fallback function)
  const fetchLatestDevicesFromDatabase = async () => {
    try {
      setIsLoadingHistoricalData(true);
      // Fetch latest devices from MySQL database (most recently scraped)
      const devicesResponse = await fetch('/api/devices?limit=5&sortBy=updatedAt&sortOrder=desc');
      const devicesResult = await devicesResponse.json();
      if (devicesResult.success && devicesResult.devices) {
        // For each device, fetch the complete data from /api/devices/[id] to get full scraper format
        const latestDevices = await Promise.all(
          devicesResult.devices.map(async (device: any) => {
            try {
              // Fetch complete device data using the database UUID
              const detailResponse = await fetch(`/api/devices/${device.id}`);
              const detailResult = await detailResponse.json();
              if (detailResult.success && detailResult.device) {
                // Use the complete scraper-format data
                const fullDevice = detailResult.device;
                return {
                  id: device.id, // Keep database UUID for API calls
                  deviceId: device.deviceId,
                  name: fullDevice.device_name || device.name,
                  deviceName: fullDevice.device_name || device.name,
                  status: 'completed', // Database data is already scraped
                  brand: device.brand || 'Unknown',
                  model: device.model || '',
                  featuresCount: fullDevice.features?.length || 0,
                  sectionsCount: fullDevice.sections?.length || 0,
                  galleryCount: fullDevice.gallery?.images?.length || 0,
                  savedToDatabase: true, // Already in database
                  savedToFiles: true, // Database data was saved to files during scraping
                  mainImage: fullDevice.main_image || { src: '', alt: '' },
                  features: fullDevice.features || [],
                  sections: fullDevice.sections || [],
                  gallery: fullDevice.gallery || {},
                  rowClass: 'database-data' // Special class for database data
                };
              } else {
                // Fallback to basic format if detail fetch fails
                console.warn(`Failed to fetch details for device ${device.id}, using basic format`);
                return {
                  id: device.id,
                  deviceId: device.deviceId,
                  name: device.name || device.deviceName || `Device ${device.id}`,
                  deviceName: device.name || device.deviceName || `Device ${device.id}`,
                  status: 'completed',
                  brand: device.brand || 'Unknown',
                  model: device.model || '',
                  featuresCount: device.featuresCount || 0,
                  sectionsCount: 0,
                  galleryCount: device.galleryCount || 0,
                  savedToDatabase: true,
                  savedToFiles: false,
                  mainImage: { src: '', alt: '' },
                  features: [],
                  sections: [],
                  gallery: {},
                  rowClass: 'database-data'
                };
              }
            } catch (detailError) {
              console.warn(`Error fetching details for device ${device.id}:`, detailError);
              // Fallback to basic format
              return {
                id: device.id,
                deviceId: device.deviceId,
                name: device.name || device.deviceName || `Device ${device.id}`,
                deviceName: device.name || device.deviceName || `Device ${device.id}`,
                status: 'completed',
                brand: device.brand || 'Unknown',
                model: device.model || '',
                featuresCount: device.featuresCount || 0,
                sectionsCount: 0,
                galleryCount: device.galleryCount || 0,
                savedToDatabase: true,
                savedToFiles: false,
                mainImage: { src: '', alt: '' },
                features: [],
                sections: [],
                gallery: {},
                rowClass: 'database-data'
              };
            }
          })
        );
        setScrapedData(latestDevices);
        console.log(`Loaded ${latestDevices.length} latest devices from database with full details`);
      }
    } catch (error) {
      console.error('Error fetching latest devices from database:', error);
    } finally {
      setIsLoadingHistoricalData(false);
    }
  };

  // Separate fetch functions for refresh functionality
  const fetchLatestDeviceData = async () => {
    const latestResponse = await fetch('/api/scraper/latest');
    const latestResult = await latestResponse.json();
    if (latestResult.success) {
      setLatestDeviceData(latestResult.data);
    }
  };

  const fetchDatabaseStats = async () => {
    const dbResponse = await fetch('/api/admin/scraper');
    const dbResult = await dbResponse.json();
    console.log('Database stats API response:', dbResult);
    if (dbResult.success) {
      console.log('Setting dbScraperStats to:', dbResult.data);
      setDbScraperStats(dbResult.data);
      // Update real-time total devices count
      setRealTimeTotalDevices(dbResult.data.totalDevices || scraperStats.totalDevices);
    } else {
      console.warn('Database stats API failed:', dbResult);
    }
  };

  // Comprehensive refresh all function
  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    setRefreshError(null);
    try {
      // Refresh semua data secara parallel untuk performa lebih baik
      await Promise.all([
        fetchLatestDeviceData(),
        fetchDatabaseStats(),
        fetchLatestDevicesFromDatabase(),
        // Trigger refresh stats dari parent jika perlu
      ]);
      // Success notification atau toast
      console.log('All data refreshed successfully');
    } catch (error: any) {
      console.error('Error refreshing data:', error);
      setRefreshError(error.message || 'Failed to refresh data');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Fetch latest device data and database stats on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch latest device data from API
        const latestResponse = await fetch('/api/scraper/latest');
        const latestResult = await latestResponse.json();
        if (latestResult.success) {
          setLatestDeviceData(latestResult.data);
        }
        // Fetch database scraper stats
        const dbResponse = await fetch('/api/admin/scraper');
        const dbResult = await dbResponse.json();
        if (dbResult.success) {
          setDbScraperStats(dbResult.data);
        }
      } catch (error) {
        console.error('Error fetching scraper data:', error);
      }
    };
    fetchData();
    fetchLatestDevicesFromDatabase(); // Load latest scraped devices from database on mount
    // Delayed background check with grace period (3 seconds)
    const gracePeriodTimer = setTimeout(() => {
      checkBackgroundScraping();
    }, 3000);
    // Add beforeunload event listener to warn users when leaving during scraping
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isScraping) {
        e.preventDefault();
        e.returnValue = 'Scraping is currently in progress. Are you sure you want to leave? The scraping will continue in the background.';
        return e.returnValue;
      }
    };
    // Add page visibility change listener to check for background scraping when page becomes visible
    const handleVisibilityChange = () => {
      if (!document.hidden && !isScraping) {
        // Page became visible and we're not currently scraping, check for background sessions
        checkBackgroundScraping();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    // Cleanup function to abort any ongoing scraping on component unmount
    return () => {
      clearTimeout(gracePeriodTimer);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (abortController) {
        abortController.abort();
        console.log('Component unmounting - aborting scraping');
      }
    };
  }, []);

  // Auto-refresh functionality
  useEffect(() => {
    if (autoRefresh && !isScraping) {
      const interval = setInterval(() => {
        handleRefreshAll();
      }, 30000); // Refresh setiap 30 detik
      return () => clearInterval(interval);
    }
  }, [autoRefresh, isScraping]);

  // Heartbeat mechanism for session ownership
  useEffect(() => {
    if (isScraping) {
      const heartbeat = setInterval(() => {
        updateSessionActivity();
      }, 30000); // Update lastActivity setiap 30 detik selama scraping aktif
      return () => clearInterval(heartbeat);
    }
  }, [isScraping]);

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
    <>
      {/* Scraper Status Panel */}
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

      {/* Quick Actions & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickScrapingActionsSection
          isDark={isDark}
          latestDeviceData={latestDeviceData}
          dbScraperStats={dbScraperStats}
          saveToDatabase={saveToDatabase}
          setSaveToDatabase={setSaveToDatabase}
          isScraping={isScraping}
          scrapingProgress={scrapingProgress}
          abortController={abortController}
          autoRefresh={autoRefresh}
          setAutoRefresh={setAutoRefresh}
          isStopping={isStopping}
          isTestingSource={isTestingSource}
          isRefreshing={isRefreshing}
          testResult={testResult}
          refreshError={refreshError}
          handleStartScraping={handleStartScraping}
          handleStopScraping={handleStopScraping}
          handleTestSource={handleTestSource}
          handleRefreshAll={handleRefreshAll}
          badgeData={badgeData}
        />

        <RecentActivitySection
          isDark={isDark}
          scraperStats={scraperStats}
          scrapingResults={scrapingResults}
          dbScraperStats={dbScraperStats}
          realTimeActivity={realTimeActivity}
          realTimeTotalDevices={realTimeTotalDevices}
          showScrapedData={showScrapedData}
          setShowScrapedData={setShowScrapedData}
          scrapedDataLength={scrapedData.length}
        />
      </div>

      {/* Scraped Data Table Section */}
      <ScrapedDataTableSection
        isDark={isDark}
        showScrapedData={showScrapedData}
        scrapedData={scrapedData}
        currentScrapingDeviceId={currentScrapingDeviceId}
        isLoadingHistoricalData={isLoadingHistoricalData}
        handleRetryDevice={handleRetryDevice}
        setSelectedDeviceForModal={setSelectedDeviceForModal}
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
    </>
  );
}
