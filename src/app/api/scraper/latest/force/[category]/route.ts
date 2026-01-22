/**
 * @swagger
 * /api/scraper/latest/force/{category}:
 *   post:
 *     tags:
 *       - Latest Scraper
 *     summary: Force refresh a specific category in latest scraper data
 *     description: Manually refresh data for a specific category (device, repository, opsys, processor, vendor) without waiting for cache expiration
 *     parameters:
 *       - name: category
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           enum: [device, repository, opsys, processor, vendor]
 *         description: The category to force refresh
 *     responses:
 *       200:
 *         description: Category data successfully refreshed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Successfully refreshed repository data"
 *                 data:
 *                   type: object
 *                   properties:
 *                     category:
 *                       type: string
 *                       example: "repository"
 *                     result:
 *                       type: object
 *                       properties:
 *                         latestId:
 *                           type: number
 *                           example: 12345
 *                         latestName:
 *                           type: string
 *                           example: "Samsung Galaxy S24"
 *                         totalFound:
 *                           type: number
 *                           example: 150
 *                         items:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: number
 *                               name:
 *                                 type: string
 *                               url:
 *                                 type: string
 *                 processingTimeMs:
 *                   type: number
 *                   example: 1250
 *       400:
 *         description: Invalid category provided
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Invalid category: invalid_category"
 *       500:
 *         description: Server error during force refresh
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Failed to refresh category data"
 *                 details:
 *                   type: string
 *                   example: "Network timeout"
 *                 processingTimeMs:
 *                   type: number
 *                   example: 30000
 */
import { NextRequest, NextResponse } from 'next/server';
import https from 'https';
import { URL } from 'url';
import zlib from 'zlib';
import * as cheerio from 'cheerio';
import { getConnectionDetails } from '@/lib/connection';
import { getValidCache, setCache, type ScrapedData, type CategoryResult, type DeviceItem } from '@/lib/shared-cache';

// Re-use constants from latest route
const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Linux; Android 13; SM-S908B) AppleWebKit/537.36 Chrome/112.0.0.0 Mobile Safari/537.36',
];

const REQUEST_TIMEOUT_MS = 30_000;
const MAX_RETRIES = 3;
const MAX_REDIRECTS = 4;

const agent = new https.Agent({
  rejectUnauthorized: false, // Development mode
  keepAlive: true,
  maxSockets: 10,
});

const VALID_CATEGORIES = ['device', 'repository', 'opsys', 'processor', 'vendor'] as const;
type ValidCategory = typeof VALID_CATEGORIES[number];

// Re-use fetch function from latest route
async function fetchHtml(url: string, attempt = 1): Promise<string> {
  if (attempt > MAX_RETRIES) {
    throw new Error(`Failed to fetch ${url} after ${MAX_RETRIES} attempts`);
  }

  return new Promise<string>((resolve, reject) => {
    const u = new URL(url);
    const req = https.request(
      {
        hostname: u.hostname,
        path: u.pathname + u.search,
        agent,
        headers: {
          'User-Agent': USER_AGENTS[(attempt - 1) % USER_AGENTS.length],
          'Accept-Encoding': 'gzip, deflate, br',
          'Accept': 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        },
        timeout: REQUEST_TIMEOUT_MS,
      },
      (res) => {
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const nextUrl = new URL(res.headers.location, url).toString();
          if (attempt > MAX_REDIRECTS) return reject(new Error('Too many redirects'));
          return fetchHtml(nextUrl, attempt).then(resolve).catch(reject);
        }

        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode}`));
        }

        let stream: NodeJS.ReadableStream = res;
        const enc = res.headers['content-encoding'];
        if (enc === 'gzip') stream = res.pipe(zlib.createGunzip());
        else if (enc === 'deflate') stream = res.pipe(zlib.createInflate());
        else if (enc === 'br') stream = res.pipe(zlib.createBrotliDecompress());

        let body = '';
        stream.on('data', (chunk) => (body += chunk));
        stream.on('end', () => resolve(body));
        stream.on('error', reject);
      },
    );

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  }).catch((err) => {
    if (attempt < MAX_RETRIES) {
      return new Promise((r) => setTimeout(r, 1000 * attempt)).then(() =>
        fetchHtml(url, attempt + 1),
      );
    }
    throw err;
  });
}

// Re-use extractor function from latest route
function extractItems(html: string): DeviceItem[] {
  const $ = cheerio.load(html);
  const items: DeviceItem[] = [];
  const seen = new Set<number>();

  const idRegex = /[?&]id=(\d+)/i;

  $('a[href]').each((_, el) => {
    const $a = $(el);
    const href = $a.attr('href')?.trim() || '';
    let name = ($a.text() || $a.attr('title') || '').trim();

    if (!name) {
      name = $a.closest('td, li, tr').text().replace(/\s+/g, ' ').trim();
    }

    if (!name || name.length < 4) return;

    const match = href.match(idRegex);
    if (!match) return;

    const id = parseInt(match[1], 10);
    if (id <= 0 || seen.has(id)) return;

    seen.add(id);

    const fullUrl = href.startsWith('http')
      ? href
      : `https://phonedb.net${href.startsWith('/') ? '' : '/'}${href}`;

    items.push({ id, name, url: fullUrl });
  });

  return items.sort((a, b) => b.id - a.id);
}

async function handleForceRefresh(
  request: NextRequest,
  paramsPromise: Promise<{ category: string }>
) {
  const start = Date.now();

  try {
    const resolvedParams = await paramsPromise;
    const category = resolvedParams.category;

    // Validate category
    if (!VALID_CATEGORIES.includes(category as ValidCategory)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid category: ${category}. Valid categories: ${VALID_CATEGORIES.join(', ')}`
        },
        { status: 400 }
      );
    }

    // Type assertion after validation
    const validCategory = category as ValidCategory;

    console.log(`🔄 Force refreshing ${validCategory} data...`);

    // Check internet connection
    const connection = await getConnectionDetails();
    if (!connection.isConnected) {
      throw new Error('No internet connection');
    }

    // Determine URL based on category
    const url = validCategory === 'device'
      ? 'https://phonedb.net/'
      : `https://phonedb.net/index.php?m=${validCategory}`;

    console.log(`🔄 Scraping data [${validCategory}]...`);

    // Fetch HTML
    const html = await fetchHtml(url);
    console.log(`✅ Successfully fetched HTML for [${validCategory}]`);

    // Extract items
    const items = extractItems(html);
    console.log(`📊 Extracted ${items.length} items for [${validCategory}]`);

    // Create result
    const result = {
      latestId: items[0]?.id ?? 0,
      latestName: items[0]?.name ?? '',
      totalFound: items.length,
      items: items.slice(0, 10), // Same limit as latest API
    };

    // Validate we got data
    if (result.totalFound === 0) {
      throw new Error(`No ${validCategory} data found - required category failed`);
    }

    console.log(`💾 Saving cache data [${validCategory}]...`);

    // Update global cache with fresh data for this category
    const currentCache = getValidCache();
    if (currentCache) {
      // Merge fresh data with existing cache
      const updatedCache: ScrapedData = {
        ...currentCache,
        [validCategory]: result,
        timestamp: new Date().toISOString(),
      };

      // Save updated cache
      await setCache(updatedCache);
      console.log(`🔄 Updated global cache with fresh [${validCategory}] data`);
    } else {
      console.log(`⚠️ No existing cache to update, force refresh completed locally`);
    }

    console.log(`✅ Successfully refreshed ${validCategory}: ${result.totalFound} items found`);

    return NextResponse.json({
      success: true,
      message: `Successfully refreshed ${validCategory} data and updated cache`,
      data: {
        category: validCategory,
        result,
      },
      cacheUpdated: !!currentCache,
      processingTimeMs: Date.now() - start,
    });

  } catch (error: any) {
    const resolvedParams = await paramsPromise;
    console.error(`❌ Force refresh failed for category ${resolvedParams.category}:`, error);

    return NextResponse.json(
      {
        success: false,
        error: `Failed to refresh category data`,
        details: error.message || 'Unknown error',
        processingTimeMs: Date.now() - start,
      },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ category: string }> }
) {
  return handleForceRefresh(request, params);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ category: string }> }
) {
  return handleForceRefresh(request, params);
}
