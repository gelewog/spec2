// TypeScript interfaces for dashboard components
// Addresses type safety issues identified in audit

export interface ScraperStats {
  activeSources: number;
  totalDevices: number;
  avgSuccessRate: string;
  recentLogs: number;
  successLogs: number;
  failedLogs: number;
}

export interface LatestDeviceData {
  latestDeviceId: number;
  latestDeviceName: string;
  latestDevices?: Device[];
  cached?: boolean;
  mock?: boolean;
  warning?: string;
  sourceError?: string;
}

export interface DbScraperStats {
  lastScrapedDevice?: {
    id: number;
    brand: string;
    model: string;
  } | null;
  totalDevices?: number;
  totalScraped?: number;
  lastScrapedAt?: string | null;
}

export interface ScrapingResults {
  successfulScrapes: number;
  failedScrapes: number;
  totalDevices: number;
  pendingJobs: number;
  status?: 'completed' | 'stopped' | 'error';
  sessionId?: string;
  startTime?: string;
  endTime?: string;
}

export interface Device {
  id: number;
  deviceId: number;
  name: string;
  deviceName: string;
  status: 'success' | 'error' | 'scraping' | 'database' | 'latest';
  brand: string;
  model: string;
  featuresCount?: number;
  sectionsCount?: number;
  galleryCount?: number;
  savedToDatabase?: boolean;
  savedToFiles?: boolean;
  mainImage?: {
    src: string;
    alt: string;
  };
  features?: any[];
  sections?: any[];
  gallery?: Record<string, any>;
  rowClass?: string;
  isSkeleton?: boolean;
  isRetry?: boolean;
  apiResponseData?: DeviceApiResponse;
  createdAt?: string;
  imageUrl?: string;
}

export interface DeviceApiResponse {
  id: number;
  deviceId: number;
  name: string;
  brand: string;
  model: string;
  imageUrl?: string;
  createdAt?: string;
  featuresCount?: number;
  sectionsCount?: number;
  savedToDatabase?: boolean;
  savedToFiles?: boolean;
  scrapedData?: {
    deviceName: string;
    mainImage: {
      src: string;
      alt: string;
    };
    features: any[];
    sections: any[];
    gallery: Record<string, any>;
  };
}

export interface TestResult {
  testResult: 'success' | 'error';
  message: string;
  details?: {
    responseTime?: number;
    statusCode?: number;
    deviceCount?: number;
    error?: string;
  };
}

export interface ScraperStatusData {
  success: boolean;
  isActive: boolean;
  status: 'idle' | 'running' | 'paused' | 'complete';
  sessionId: string | null;
  currentDeviceId: string | null;
  nextDeviceId: string | null;
  startTime: string | null;
  endTime: string | null;
  currentUrl: string | null;
  progress: number;
  processedCount: number;
  totalDevices: number;
  successfulScrapes: number;
  failedScrapes: number;
  totalDatabaseDevices: number;
  lastScrapedDeviceId: string | null;
  estimatedEndTime: string | null;
  averageProcessingTime: number;
  processingSpeed: number;
  latestDeviceData?: any;
  saveToDatabase: boolean;
  backgroundMode: boolean;
  resumableJob?: {
    sessionId: string;
    currentDeviceId: string;
    lastProgress: number;
    stoppedAt: string;
    failedReason: string;
  } | null;
}

export interface ScrapingSession {
  sessionId: string;
  userId?: string;
  startedAt: number;
  lastActivity: number;
  isOwner: boolean;
  deviceId?: number;
}

export interface ClientSideScrapingState {
  isActive: boolean;
  isPaused: boolean;
  currentDeviceId: number;
  totalDevices: number;
  processedCount: number;
  successfulCount: number;
  failedCount: number;
  sessionId: string;
  shouldPause: boolean;
  startTime?: number;
  endTime?: number;
}

export interface AutoRange {
  start: number;
  end: number;
  total: number;
}

export interface ManualRange {
  enabled: boolean;
  start: string;
  end: string;
}

export interface DashboardTabContentProps {
  isDark: boolean;
  scraperStats: ScraperStats;
  setSelectedDeviceForModal?: (device: Device) => void;
  setShowJsonModal?: (show: boolean) => void;
  setShowTableModal?: (show: boolean) => void;
}

export interface ApiError {
  message: string;
  statusCode?: number;
  details?: any;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  metadata?: Record<string, any>;
}

export interface SystemStats {
  responseTime: number;
  dataFreshness: number;
  apiHealth: 'Healthy' | 'Degraded' | 'Unhealthy';
  storageUsed: string;
}

// Scraping types
export type ScrapingType = 'devices' | 'repository' | 'opsys' | 'processor' | 'vendor';

export interface ScrapingTypeConfig {
  type: ScrapingType;
  label: string;
  apiEndpoint: string;
  idParam: string;
  defaultId: string;
  icon: string;
  description: string;
}

// Hook return types
export interface UseScrapingSessionReturn {
  session: ScrapingSession | null;
  isSessionOwner: boolean;
  createSession: (sessionId: string) => void;
  updateActivity: () => void;
  cleanupSession: () => void;
  checkSessionConflict: (sessionId: string) => boolean;
}

export interface UseDeviceDataReturn {
  devices: Device[];
  isLoading: boolean;
  error: string | null;
  updateDevice: (deviceId: number, status: 'start' | 'success' | 'error', deviceData?: any, apiResponseData?: any) => void;
  retryDevice: (deviceId: number) => Promise<void>;
  clearDevices: () => void;
  removeSkeletonRows: () => void;
  deviceStats: {
    total: number;
    successful: number;
    errors: number;
    skeletons: number;
  };
}

export interface UseApiPollingReturn {
  data: any;
  isPolling: boolean;
  error: string | null;
  startPolling: (url: string, interval?: number) => void;
  stopPolling: () => void;
  updateInterval: (interval: number) => void;
  refresh: () => Promise<void>;
  isVisible: boolean;
}
