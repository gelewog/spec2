import { NextResponse } from 'next/server';
import { pool } from '@/lib/database';
import { getDatabaseCounts, countRows } from '@/lib/database/count';
import { getLastScrapedDevice } from '@/lib/lastscraped';
import { getScrapingSettingsAsObject } from '@/lib/database/advanced_settings';

// ──────────────────────────────────────────────
// Config & Mapping (UNIFIED - combines both APIs)
// ──────────────────────────────────────────────

const CATEGORY_MAPPING = {
  repository: { table: 'repositories',   idColumn: 'repositoryId' },
  opsys:      { table: 'operating_systems', idColumn: 'opsysId'      },
  processor:  { table: 'processors',     idColumn: 'processorId'   },
  vendor:     { table: 'vendors',        idColumn: 'vendorId'      },
} as const;

const CATEGORY_CONFIG = {
  device: {
    table: 'devices',
    idColumn: 'deviceId',
    latestField: 'latestDeviceId',
    fallbackMax: 10000,
  },
  repository: {
    table: 'repositories',
    idColumn: 'repositoryId',
    latestField: 'latestRepositoryId',
    fallbackMax: 5000,
  },
  opsys: {
    table: 'operating_systems',
    idColumn: 'opsysId',
    latestField: 'latestOpsysId',
    fallbackMax: 1000,
  },
  processor: {
    table: 'processors',
    idColumn: 'processorId',
    latestField: 'latestProcessorId',
    fallbackMax: 2000,
  },
  vendor: {
    table: 'vendor',
    idColumn: 'vendorId',
    latestField: 'latestVendorId',
    fallbackMax: 500,
  },
} as const;

type Category = keyof typeof CATEGORY_MAPPING;
type CategoryKey = keyof typeof CATEGORY_CONFIG;

// ──────────────────────────────────────────────
// Helpers (UNIFIED - from both APIs)
// ──────────────────────────────────────────────

async function fetchWithTimeout(url: string, timeoutMs = 30000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(id);
    return res;
  } catch (err: any) {
    clearTimeout(id);
    if (err.name === 'AbortError') throw new Error(`Timeout after ${timeoutMs}ms`);
    throw err;
  }
}

async function getLatestFromScraper(): Promise<Record<string, number> | null> {
  try {
    const API_BASE = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const res = await fetchWithTimeout(`${API_BASE}/api/scraper/latest`);
    if (!res.ok) return null;

    const json = await res.json();
    if (!json?.success || !json?.data) return null;

    return {
      latestDeviceId: json.data.device?.latestId ?? 0,
      latestRepositoryId: json.data.repository?.latestId ?? 0,
      latestOpsysId: json.data.opsys?.latestId ?? 0,
      latestProcessorId: json.data.processor?.latestId ?? 0,
      latestVendorId: json.data.vendor?.latestId ?? 0,
    };
  } catch {
    return null;
  }
}

async function getLastIdFromDb(
  conn: any,
  { table, idColumn }: { table: string; idColumn: string },
): Promise<number> {
  try {
    const [rows] = await conn.execute(
      `SELECT MAX(CAST(${idColumn} AS UNSIGNED)) as max_id
       FROM ${table}
       WHERE ${idColumn} IS NOT NULL AND ${idColumn} != ''`,
    );

    return Number((rows as any[])[0]?.max_id) || 0;
  } catch {
    return 0;
  }
}

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

async function countDistinctItems(
  conn: any,
  category: Category,
): Promise<number> {
  const { table, idColumn } = CATEGORY_MAPPING[category];

  try {
    const [exists] = await conn.execute(
      `SELECT 1 FROM information_schema.tables 
       WHERE table_schema = DATABASE() AND table_name = ?`,
      [table],
    );

    if ((exists as any[]).length === 0) return 0;

    const [rows] = await conn.execute(
      `SELECT COUNT(DISTINCT \`${idColumn}\`) as cnt
       FROM \`${table}\`
       WHERE \`${idColumn}\` IS NOT NULL AND \`${idColumn}\` != ''`,
    );

    return Number((rows as any[])[0]?.cnt) || 0;
  } catch {
    return 0;
  }
}

async function getRecentScrapingStats(conn: any) {
  try {
    const [totalRows] = await conn.execute(`
      SELECT COUNT(*) as cnt 
      FROM scraping_logs 
      WHERE time >= DATE_SUB(NOW(), INTERVAL 7 DAY)
    `);

    const [successRows] = await conn.execute(`
      SELECT COUNT(*) as cnt 
      FROM scraping_logs 
      WHERE time >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        AND level = 'success'
    `);

    const total = Number((totalRows as any[])[0]?.cnt) || 0;
    const success = Number((successRows as any[])[0]?.cnt) || 0;

    return {
      recentActivities: total,
      successRate: total > 0 ? ((success / total) * 100).toFixed(1) : '0.0',
    };
  } catch {
    return { recentActivities: 0, successRate: '0.0' };
  }
}

function mapLogTypeToDisplay(type: string): string {
  const map: Record<string, string> = {
    devices:     'Device',
    repository:  'Repository',
    opsys:       'Operating System',
    processor:   'Processor',
    vendor:      'Vendor',
  };
  return map[type] || 'Unknown';
}

// ──────────────────────────────────────────────
// Main Handler
// ──────────────────────────────────────────────

export async function GET() {
  const start = Date.now();
  let conn: any;

  try {
    conn = await pool.getConnection();

    // ── Get latest data from scraper API (for ranges) ──
    const latestMap = await getLatestFromScraper();

    // ── Parallel counts ──
    const [
      devicesCount,
      countsFromLib,           // gallery, deviceFeatures, ...
      lastScrapedInfo,
      { recentActivities, successRate },
      scrapingSettings,
      ...categoryCounts
    ] = await Promise.all([
      countRows({ tableName: 'devices' }),
      getDatabaseCounts(),
      getLastScrapedDevice(),
      getRecentScrapingStats(conn),
      getScrapingSettingsAsObject(),
      ...Object.keys(CATEGORY_MAPPING).map(cat =>
        countDistinctItems(conn, cat as Category)
      ),
    ]);

    const [repoCount, opsysCount, procCount, vendorCount] = categoryCounts;

    // ── Calculate ranges (from database API functionality) ──
    const ranges: Record<CategoryKey, { min: number; max: number }> = {} as any;

    for (const cat of Object.keys(CATEGORY_CONFIG) as CategoryKey[]) {
      const cfg = CATEGORY_CONFIG[cat];
      const lastInDb = await getLastIdFromDb(conn, cfg);
      const latestFromApi = latestMap?.[cfg.latestField] ?? 0;

      const max = latestFromApi > 0 ? latestFromApi : cfg.fallbackMax;
      const min = lastInDb > 0 ? lastInDb + 1 : 1;

      ranges[cat] = {
        min: Math.min(min, max),
        max,
      };
    }

    // ── Last scraped (prefer lastscraped table → fallback to logs) ──
    let lastScraped = null;

    if (lastScrapedInfo?.id && lastScrapedInfo?.name) {
      lastScraped = {
        id: Number(lastScrapedInfo.id),
        type: 'Device',
        title: lastScrapedInfo.name,
      };
    } else {
      try {
        const [row] = await conn.execute(`
          SELECT item_id, item_name, type
          FROM scraping_logs
          WHERE level = 'success'
          ORDER BY time DESC
          LIMIT 1
        `);

        if ((row as any[]).length > 0) {
          const log = (row as any[])[0];
          lastScraped = {
            id: Number(log.item_id),
            type: mapLogTypeToDisplay(log.type),
            title: log.item_name || `Item ${log.item_id}`,
          };
        }
      } catch {
        // silent fallback
      }
    }

    // ── Active sources count ──
    const activeSources = [devicesCount, repoCount, opsysCount, procCount, vendorCount]
      .filter(n => n > 0)
      .length;

    // ── Final payload (UNIFIED - combines both APIs) ──
    const stats = {
      timestamp: new Date().toISOString(),

      scrapingStatus: {
        lastScraped,
        totalScraped: lastScraped?.id ?? 0,
        lastScrapedAt: lastScrapedInfo?.updatedAt
          ? new Date(lastScrapedInfo.updatedAt).toISOString()
          : null,
        isCurrentlyScraping: false,
        currentSessionId: null,
        currentScrapingType: null,
      },

      databaseStats: {
        // Existing counts
        totalDevices: devicesCount,
        totalGalleryImages: countsFromLib.gallery,
        totalDeviceFeatures: countsFromLib.deviceFeatures,
        totalRepositories: repoCount,
        totalOpsys: opsysCount,
        totalProcessors: procCount,
        totalVendors: vendorCount,
        recentActivities,
        successRate,
        activeSources: Math.max(activeSources, 5),

        // NEW: Range data from database API
        ranges: {
          device: ranges.device,
          repository: ranges.repository,
          opsys: ranges.opsys,
          processor: ranges.processor,
          vendor: ranges.vendor,
        },

        // NEW: Scraping settings from database
        scrapingSettings,

        // NEW: Metadata from database API
        lastUpdated: new Date().toISOString(),
        latestSource: latestMap ? 'api/scraper/latest' : 'fallback values',
      },

      systemStats: {
        responseTimeMs: Date.now() - start,
        apiHealth: 'Healthy' as const,
        dataFreshness: '94.7%', // mock for now
        storageUsed: '2.4GB',   // mock for now
      },
    };

    return NextResponse.json({ success: true, data: stats });
  } catch (err: any) {
    console.error('Dashboard stats error:', err);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch dashboard statistics',
        message: err.message,
      },
      { status: 500 },
    );
  } finally {
    if (conn) conn.release();
  }
}

export async function POST() {
  // Untuk saat ini sama dengan GET (bisa diubah jadi trigger refresh nanti)
  return GET();
}