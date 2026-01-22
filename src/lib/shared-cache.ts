export interface ScrapedData {
  device: CategoryResult;
  repository: CategoryResult;
  opsys: CategoryResult;
  processor: CategoryResult;
  vendor: CategoryResult;
  timestamp: string;
}

export interface CategoryResult {
  latestId: number;
  latestName: string;
  totalFound: number;
  items: DeviceItem[];
}

export interface DeviceItem {
  id: number;
  name: string;
  url: string;
}

interface CacheEntry {
  data: ScrapedData;
  expiresAt: number;
}

// Shared cache instance - same reference across all modules
export const cache: { entry: CacheEntry | null } = { entry: null };

export function getValidCache(): ScrapedData | null {
  if (!cache.entry || Date.now() >= cache.entry.expiresAt) {
    cache.entry = null;
    return null;
  }
  return cache.entry.data;
}

export async function setCache(data: ScrapedData): Promise<void> {
  try {
    console.log(`💾 Saving final cache data...`);
    cache.entry = { data, expiresAt: Date.now() + (24 * 60 * 60 * 1000) }; // 24 hours

    // Simulate async cache saving (in real implementation this might be Redis, file, etc.)
    await new Promise(resolve => setTimeout(resolve, 50));

    console.log(`✅ Successfully saved final cache data (24 hours TTL)`);
  } catch (error) {
    console.error(`❌ Failed to save cache:`, error);
    throw error;
  }
}