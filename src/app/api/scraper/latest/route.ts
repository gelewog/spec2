import { NextResponse } from 'next/server';
import { getConnectionDetails } from '@/lib/connection';
import https from 'https';
import { URL } from 'url';
import zlib from 'zlib';
import * as cheerio from 'cheerio';
import { devicesDB } from '@/lib/database';

// === In-memory cache dengan TTL 24 jam ===
interface CacheData {
  data: any;
  timestamp: number;
  expiresAt: number;
}

let scrapedDataCache: CacheData | null = null;
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 jam dalam milliseconds

// Function untuk check apakah cache masih valid
function isCacheValid(): boolean {
  if (!scrapedDataCache) return false;
  
  const now = Date.now();
  const isValid = now < scrapedDataCache.expiresAt;
  
  if (!isValid) {
    console.log('⏰ Cache expired, clearing...');
    scrapedDataCache = null;
  }
  
  return isValid;
}

// Function untuk set cache
function setCache(data: any): void {
  const now = Date.now();
  scrapedDataCache = {
    data,
    timestamp: now,
    expiresAt: now + CACHE_TTL,
  };
  
  const expiresIn = new Date(scrapedDataCache.expiresAt).toLocaleString('id-ID');
  console.log(`✅ Cache set successfully. Expires at: ${expiresIn}`);
}

// Function untuk get cache
function getCache(): any | null {
  if (isCacheValid()) {
    const age = Math.floor((Date.now() - scrapedDataCache!.timestamp) / 1000 / 60); // dalam menit
    const expiresIn = Math.floor((scrapedDataCache!.expiresAt - Date.now()) / 1000 / 60); // dalam menit
    console.log(`📦 Cache hit! Age: ${age} minutes, Expires in: ${expiresIn} minutes`);
    return scrapedDataCache!.data;
  }
  return null;
}

export async function GET(request: Request) {
  try {
    // === STEP 0: Check cache terlebih dahulu ===
    const cachedData = getCache();
    if (cachedData) {
      console.log('🚀 Returning cached data (no scraping needed)');
      return NextResponse.json({
        ...cachedData,
        cached: true,
        cacheAge: Math.floor((Date.now() - scrapedDataCache!.timestamp) / 1000 / 60), // dalam menit
        cacheExpiresIn: Math.floor((scrapedDataCache!.expiresAt - Date.now()) / 1000 / 60), // dalam menit
      });
    }

    console.log('🔄 Cache miss or expired, starting fresh scrape...');

    // === 1. Cek koneksi internet ===
    const connectionDetails = await getConnectionDetails();

    if (!connectionDetails.isConnected) {
      return NextResponse.json(
        {
          success: false,
          error: 'No internet connection',
          message: 'Internet connection is not available. Cannot run scraper.',
          details: {
            connectionStatus: connectionDetails,
            timestamp: new Date().toISOString(),
          },
        },
        { status: 503 }
      );
    }

    // === 2. Fetch homepage PhoneDB.net ===
    let html: string | undefined;
    let fetchAttempts = 0;
    const maxAttempts = 3;

    // Function to fetch using Node.js https module
    const fetchWithHttps = (url: string, userAgent: string): Promise<string> => {
      return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const options = {
          hostname: urlObj.hostname,
          port: 443,
          path: urlObj.pathname + urlObj.search,
          method: 'GET',
          headers: {
            'User-Agent': userAgent,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept-Encoding': 'gzip, deflate, br',
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
          },
          timeout: 30000,
          rejectUnauthorized: false,
        };

        const req = https.request(options, (res) => {
          if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            console.log(`Redirecting to: ${res.headers.location}`);
            reject(new Error(`Redirect to: ${res.headers.location}`));
            return;
          }

          if (res.statusCode && res.statusCode !== 200) {
            reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
            return;
          }

          const encoding = res.headers['content-encoding'];
          let stream: NodeJS.ReadableStream = res;

          if (encoding === 'gzip') {
            stream = res.pipe(zlib.createGunzip());
          } else if (encoding === 'deflate') {
            stream = res.pipe(zlib.createInflate());
          } else if (encoding === 'br') {
            stream = res.pipe(zlib.createBrotliDecompress());
          }

          let data = '';
          stream.on('data', (chunk) => {
            data += chunk;
          });

          stream.on('end', () => {
            resolve(data);
          });

          stream.on('error', (error) => {
            reject(error);
          });
        });

        req.on('error', (error) => {
          reject(error);
        });

        req.on('timeout', () => {
          req.destroy();
          reject(new Error('Request timeout'));
        });

        req.end();
      });
    };

    while (fetchAttempts < maxAttempts) {
      try {
        fetchAttempts++;
        console.log(`Attempt ${fetchAttempts}/${maxAttempts} to fetch PhoneDB.net homepage`);

        const userAgents = [
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        ];

        html = await fetchWithHttps('https://phonedb.net/', userAgents[fetchAttempts - 1]);

        if (!html || html.length < 1000) {
          throw new Error('Received invalid or empty HTML response');
        }

        if (html.includes('Access Denied') || html.includes('blocked') || html.includes('403 Forbidden')) {
          throw new Error('Request appears to be blocked by the website');
        }

        console.log(`Successfully fetched homepage on attempt ${fetchAttempts} (${html.length} characters)`);
        break;

      } catch (fetchError: any) {
        console.error(`Fetch attempt ${fetchAttempts} failed:`, {
          name: fetchError.name,
          message: fetchError.message,
        });

        if (fetchAttempts >= maxAttempts) {
          if (fetchError.message.includes('timeout') || fetchError.message.includes('Timeout')) {
            throw new Error('Request timeout: Website took too long to respond');
          } else if (fetchError.message.includes('ENOTFOUND') || fetchError.message.includes('ECONNREFUSED')) {
            throw new Error('Source website unavailable: PhoneDB.net is currently down or inaccessible.');
          } else if (fetchError.message.includes('CERT') || fetchError.message.includes('SSL')) {
            throw new Error('SSL/TLS error: Certificate or SSL verification failed');
          } else {
            throw new Error(`Failed to fetch homepage after ${maxAttempts} attempts: ${fetchError.message}`);
          }
        }

        await new Promise(resolve => setTimeout(resolve, 1000 * fetchAttempts));
      }
    }

    if (!html) {
      throw new Error('Failed to fetch homepage: No HTML content retrieved after all attempts');
    }

    // === 3. Extract devices from homepage ===
    const devices = extractDevicesFromHTML(html);

    if (devices.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No devices found',
          message: 'Unable to extract any devices from PhoneDB.net homepage.',
        },
        { status: 404 }
      );
    }

    // === 4. Scrape latest IDs for each type ===
    console.log('🔍 Scraping latest IDs for all types...');

    const latestData = await scrapeLatestIdsForAllTypes(fetchWithHttps);

    // === 5. Sort devices by ID descending ===
    const sortedDevices = devices.sort((a: any, b: any) => b.id - a.id);

    // === 6. Prepare response data ===
    const responseData = {
      success: true,
      message: 'Latest data scraped successfully from all types',
      data: {
        // Devices
        latestDeviceId: sortedDevices[0]?.id || 0,
        latestDeviceName: sortedDevices[0]?.name || '',
        totalDevicesFound: sortedDevices.length,
        latestDevices: sortedDevices.slice(0, 5).map((device: any) => ({
          id: device.id,
          name: device.name,
          url: device.url,
        })),

        // Repository
        latestRepositoryId: latestData.repository?.latestId || 0,
        latestRepositoryName: latestData.repository?.latestName || '',
        totalRepositoryFound: latestData.repository?.totalFound || 0,
        latestRepository: latestData.repository?.items?.slice(0, 5) || [],

        // Operating Systems
        latestOpsysId: latestData.opsys?.latestId || 0,
        latestOpsysName: latestData.opsys?.latestName || '',
        totalOpsysFound: latestData.opsys?.totalFound || 0,
        latestOpsys: latestData.opsys?.items?.slice(0, 5) || [],

        // Processors
        latestProcessorId: latestData.processor?.latestId || 0,
        latestProcessorName: latestData.processor?.latestName || '',
        totalProcessorFound: latestData.processor?.totalFound || 0,
        latestProcessor: latestData.processor?.items?.slice(0, 5) || [],

        // Vendors
        latestVendorId: latestData.vendor?.latestId || 0,
        latestVendorName: latestData.vendor?.latestName || '',
        totalVendorFound: latestData.vendor?.totalFound || 0,
        latestVendor: latestData.vendor?.items?.slice(0, 5) || [],

        timestamp: new Date().toISOString(),
      },
    };

    // === 7. Simpan ke cache ===
    setCache(responseData);

    // === 8. Return response ===
    return NextResponse.json({
      ...responseData,
      cached: false,
      freshScrape: true,
    });

  } catch (error: any) {
    console.error('Latest device detection error:', error);

    // === Fallback 1: Cek apakah ada cache expired (better than no data) ===
    if (scrapedDataCache && scrapedDataCache.data) {
      console.log('⚠️ Using expired cache data as fallback');
      return NextResponse.json({
        ...scrapedDataCache.data,
        cached: true,
        expired: true,
        warning: 'Using expired cache data due to scraping error',
        sourceError: error.message,
      });
    }

    // === Fallback 2: Return cached data from database ===
    try {
      console.log('Attempting to return cached device data from database...');
      const cachedDevices = await devicesDB.getDevices(5, { updatedAt: 'desc' });

      if (cachedDevices && cachedDevices.length > 0) {
        console.log(`Found ${cachedDevices.length} cached devices in database`);

        const latestDevice = cachedDevices[0];

        const dbResponse = {
          success: true,
          message: 'Using cached device data - source website is currently unavailable',
          warning: 'PhoneDB.net is down. Showing cached data from database.',
          data: {
            latestDeviceId: parseInt(latestDevice.deviceId || '0'),
            latestDeviceName: latestDevice.name,
            totalFound: cachedDevices.length,
            latestDevices: cachedDevices.map((device) => ({
              id: parseInt(device.deviceId || '0'),
              name: device.name,
              url: `https://phonedb.net/index.php?m=device&id=${device.deviceId}`,
            })),
            timestamp: new Date().toISOString(),
            sourceError: error.message
          },
        };

        // Simpan ke cache juga (agar request berikutnya lebih cepat)
        setCache(dbResponse);

        return NextResponse.json({
          ...dbResponse,
          cached: false,
          fromDatabase: true,
        });
      }
    } catch (dbError) {
      console.error('Failed to retrieve cached data:', dbError);
    }

    // === Fallback 3: Return mock data ===
    console.log('No cached data available, returning mock data...');

    const mockDevices = [
      { id: 99999, name: 'Samsung Galaxy S24 Ultra', url: 'https://phonedb.net/index.php?m=device&id=99999' },
      { id: 99998, name: 'iPhone 15 Pro Max', url: 'https://phonedb.net/index.php?m=device&id=99998' },
      { id: 99997, name: 'Google Pixel 8 Pro', url: 'https://phonedb.net/index.php?m=device&id=99997' },
      { id: 99996, name: 'OnePlus 12', url: 'https://phonedb.net/index.php?m=device&id=99996' },
      { id: 99995, name: 'Xiaomi 14 Pro', url: 'https://phonedb.net/index.php?m=device&id=99995' }
    ];

    return NextResponse.json({
      success: true,
      message: 'Using mock device data - source website is unavailable',
      warning: 'PhoneDB.net is unavailable. Showing mock data for development/testing.',
      data: {
        latestDeviceId: 99999,
        latestDeviceName: 'Samsung Galaxy S24 Ultra',
        totalFound: mockDevices.length,
        latestDevices: mockDevices,
        timestamp: new Date().toISOString(),
        mock: true,
        sourceError: error.message
      },
    });
  }
}

// === Function to extract devices from HTML ===
function extractDevicesFromHTML(html: string): Array<{ id: number; name: string; url: string }> {
  const devices: Array<{ id: number; name: string; url: string }> = [];

  try {
    const $ = cheerio.load(html);

    console.log('🔍 Extracting devices from HTML...');

    const devicePattern = /index\.php\?m=device&[^=]*id=(\d+)/;

    $('a[href*="index.php?m=device"]').each((index, element) => {
      const $link = $(element);
      const href = $link.attr('href');
      const text = $link.text().trim();

      if (href && text && text.length > 3) {
        const urlMatch = href.match(devicePattern);
        if (urlMatch) {
          const deviceId = parseInt(urlMatch[1], 10);
          const cleanName = text.replace(/\s+/g, ' ').trim();

          if (deviceId && cleanName && !devices.some(d => d.id === deviceId)) {
            const fullUrl = href.startsWith('http')
              ? href
              : `https://phonedb.net/${href.replace(/^\//, '')}`;

            devices.push({
              id: deviceId,
              name: cleanName,
              url: fullUrl,
            });
          }
        }
      }
    });

    console.log(`📱 Found ${devices.length} devices`);

  } catch (parseError) {
    console.error('HTML parsing error:', parseError);
  }

  return devices;
}

// === Function to scrape latest IDs for all types ===
async function scrapeLatestIdsForAllTypes(
  fetchFunction: (url: string, userAgent: string) => Promise<string>
): Promise<{
  repository: { latestId: number; latestName: string; totalFound: number; items: Array<{ id: number; name: string; url: string }> };
  opsys: { latestId: number; latestName: string; totalFound: number; items: Array<{ id: number; name: string; url: string }> };
  processor: { latestId: number; latestName: string; totalFound: number; items: Array<{ id: number; name: string; url: string }> };
  vendor: { latestId: number; latestName: string; totalFound: number; items: Array<{ id: number; name: string; url: string }> };
}> {
  const result = {
    repository: { latestId: 0, latestName: '', totalFound: 0, items: [] as Array<{ id: number; name: string; url: string }> },
    opsys: { latestId: 0, latestName: '', totalFound: 0, items: [] as Array<{ id: number; name: string; url: string }> },
    processor: { latestId: 0, latestName: '', totalFound: 0, items: [] as Array<{ id: number; name: string; url: string }> },
    vendor: { latestId: 0, latestName: '', totalFound: 0, items: [] as Array<{ id: number; name: string; url: string }> },
  };

  const types = ['repository', 'opsys', 'processor', 'vendor'];
  const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

  for (const type of types) {
    try {
      console.log(`🌐 Scraping latest ${type} IDs...`);

      let html: string | null = null;
      let retries = 2;

      while (retries > 0 && !html) {
        try {
          html = await fetchFunction(`https://phonedb.net/index.php?m=${type}`, userAgent);
          
          if (!html || html.length < 500) {
            throw new Error('Invalid response');
          }
          
          if (html.includes('Access Denied') || html.includes('blocked')) {
            throw new Error('Blocked');
          }
        } catch (err: any) {
          console.warn(`⚠️ Failed to fetch ${type} page (${3 - retries}/2):`, err.message);
          retries--;
          if (retries > 0) {
            await new Promise(resolve => setTimeout(resolve, 2000));
          }
        }
      }

      if (!html) {
        console.error(`❌ Failed to fetch ${type} page after retries`);
        continue;
      }

      const $ = cheerio.load(html);
      const items: Array<{ id: number; name: string; url: string }> = [];

      const patterns = [
        new RegExp(`index\\.php\\?m=${type}&id=(\\d+)`, 'g'),
        new RegExp(`index\\.php\\?m=${type}&[^=]*id=(\\d+)`, 'g'),
        new RegExp(`\\?m=${type}&id=(\\d+)`, 'g'),
      ];

      $('a[href]').each((index, element) => {
        const $link = $(element);
        const href = $link.attr('href');
        const text = $link.text().trim();

        if (href && text && text.length > 2) {
          for (const pattern of patterns) {
            const matches = [...href.matchAll(pattern)];
            for (const match of matches) {
              if (match[1]) {
                const itemId = parseInt(match[1], 10);
                const cleanName = text.replace(/\s+/g, ' ').trim();

                if (itemId && cleanName && !items.some(item => item.id === itemId)) {
                  const fullUrl = href.startsWith('http') 
                    ? href 
                    : `https://phonedb.net/${href.replace(/^\//, '')}`;
                  
                  items.push({
                    id: itemId,
                    name: cleanName,
                    url: fullUrl,
                  });
                }
              }
            }
          }
        }
      });

      $('table tr, ul li, ol li').each((index, element) => {
        const $elem = $(element);
        const $link = $elem.find('a[href]').first();
        const href = $link.attr('href');
        const text = $link.text().trim() || $elem.text().trim();

        if (href && text && text.length > 2) {
          for (const pattern of patterns) {
            const matches = [...href.matchAll(pattern)];
            for (const match of matches) {
              if (match[1]) {
                const itemId = parseInt(match[1], 10);
                const cleanName = text.replace(/\s+/g, ' ').trim();

                if (itemId && cleanName && !items.some(item => item.id === itemId)) {
                  const fullUrl = href.startsWith('http') 
                    ? href 
                    : `https://phonedb.net/${href.replace(/^\//, '')}`;
                  
                  items.push({
                    id: itemId,
                    name: cleanName,
                    url: fullUrl,
                  });
                }
              }
            }
          }
        }
      });

      items.sort((a, b) => b.id - a.id);

      if (items.length > 0) {
        result[type as keyof typeof result] = {
          latestId: items[0].id,
          latestName: items[0].name,
          totalFound: items.length,
          items: items.slice(0, 10),
        };
        console.log(`✅ Found ${items.length} ${type} items, latest ID: ${items[0].id} (${items[0].name})`);
      } else {
        console.log(`⚠️ No ${type} items found on page`);
      }

      await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error: any) {
      console.error(`❌ Error scraping ${type}:`, error.message);
    }
  }

  console.log('📊 Scraping complete for all types');
  console.log(`   Repository: ${result.repository.totalFound} items (latest ID: ${result.repository.latestId})`);
  console.log(`   Opsys: ${result.opsys.totalFound} items (latest ID: ${result.opsys.latestId})`);
  console.log(`   Processor: ${result.processor.totalFound} items (latest ID: ${result.processor.latestId})`);
  console.log(`   Vendor: ${result.vendor.totalFound} items (latest ID: ${result.vendor.latestId})`);

  return result;
}