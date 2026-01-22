// Export all dashboard hooks
export { useScrapingSession } from './useScrapingSession';
export { useDeviceData } from './useDeviceData';
export { useApiPolling } from './useApiPolling';

// Re-export types for convenience
export type {
  ScraperStats,
  LatestDeviceData,
  DbScraperStats,
  ScrapingResults,
  Device,
  DeviceApiResponse,
  TestResult,
  ScraperStatusData,
  ScrapingSession,
  ClientSideScrapingState,
  AutoRange,
  ManualRange,
  DashboardTabContentProps,
  ApiError,
  ApiResponse,
  UseScrapingSessionReturn,
  UseDeviceDataReturn,
  UseApiPollingReturn
} from '../types';
