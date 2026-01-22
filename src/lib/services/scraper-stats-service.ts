// Scraper Stats Service
// Provides functions to fetch scraper statistics and dashboard data

export interface DatabaseStats {
  totalDevices: number;
  totalGalleryImages: number;
  totalDeviceFeatures: number;
  totalRepositories: number;
  totalOpsys: number;
  totalProcessors: number;
  totalVendors: number;
  recentActivities: number;
  successRate: string;
  activeSources: number;
  ranges: {
    device: { min: number; max: number };
    repository: { min: number; max: number };
    opsys: { min: number; max: number };
    processor: { min: number; max: number };
    vendor: { min: number; max: number };
  };
  scrapingSettings: any;
  lastUpdated: string;
  latestSource: string;
}

export interface SystemStats {
  responseTimeMs: number;
  apiHealth: string;
  dataFreshness: string;
  storageUsed: string;
}

export interface ScraperStats {
  totalDevices: number;
  successRate: string;
  recentActivities: number;
  lastScrapedAt?: string;
}

export interface DashboardStatsData {
  scrapingStatus: any;
  databaseStats: DatabaseStats;
  systemStats: SystemStats;
}

// Fallback scraper stats when API is unavailable
const fallbackScraperStats: ScraperStats = {
  totalDevices: 0,
  successRate: '0.0',
  recentActivities: 0,
  lastScrapedAt: undefined,
};

// Fallback dashboard stats
const fallbackDashboardStats: DashboardStatsData = {
  scrapingStatus: null,
  databaseStats: {
    totalDevices: 0,
    totalGalleryImages: 0,
    totalDeviceFeatures: 0,
    totalRepositories: 0,
    totalOpsys: 0,
    totalProcessors: 0,
    totalVendors: 0,
    recentActivities: 0,
    successRate: '0.0',
    activeSources: 5,
    ranges: {
      device: { min: 1, max: 10000 },
      repository: { min: 1, max: 5000 },
      opsys: { min: 1, max: 1000 },
      processor: { min: 1, max: 2000 },
      vendor: { min: 1, max: 500 },
    },
    scrapingSettings: {},
    lastUpdated: new Date().toISOString(),
    latestSource: 'fallback',
  },
  systemStats: {
    responseTimeMs: 0,
    apiHealth: 'Unknown',
    dataFreshness: '0%',
    storageUsed: '0GB',
  },
};

/**
 * Get basic scraper statistics
 */
export async function getScraperStats(): Promise<ScraperStats> {
  try {
    const response = await fetch('/api/admin/scraper/dashboard-stats');

    if (!response.ok) {
      console.warn('Failed to fetch scraper stats, using fallback');
      return fallbackScraperStats;
    }

    const data = await response.json();

    if (!data.success || !data.data) {
      console.warn('Invalid scraper stats response, using fallback');
      return fallbackScraperStats;
    }

    const stats = data.data;

    return {
      totalDevices: stats.databaseStats?.totalDevices || 0,
      successRate: stats.databaseStats?.successRate || '0.0',
      recentActivities: stats.databaseStats?.recentActivities || 0,
      lastScrapedAt: stats.databaseStats?.lastUpdated,
    };
  } catch (error) {
    console.error('Error fetching scraper stats:', error);
    return fallbackScraperStats;
  }
}

/**
 * Get comprehensive dashboard statistics
 */
export async function getDashboardStats(): Promise<DashboardStatsData> {
  try {
    const response = await fetch('/api/admin/scraper/dashboard-stats');

    if (!response.ok) {
      console.warn('Failed to fetch dashboard stats, using fallback');
      return fallbackDashboardStats;
    }

    const data = await response.json();

    if (!data.success || !data.data) {
      console.warn('Invalid dashboard stats response, using fallback');
      return fallbackDashboardStats;
    }

    return data.data as DashboardStatsData;
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return fallbackDashboardStats;
  }
}