import { NextResponse } from 'next/server';
import { getConnectionDetails } from '@/lib/connection';
import https from 'https';
import { URL } from 'url';
import zlib from 'zlib';
import * as cheerio from 'cheerio';

export async function GET(request: Request) {
  try {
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

    // Function to fetch using Node.js https module (similar to PHP)
    const fetchWithHttps = (userAgent: string): Promise<string> => {
      return new Promise((resolve, reject) => {
        const url = new URL('https://phonedb.net/');
        const options = {
          hostname: url.hostname,
          port: 443,
          path: url.pathname + url.search,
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
          rejectUnauthorized: false, // Similar to PHP's CURLOPT_SSL_VERIFYPEER => false
        };

        const req = https.request(options, (res) => {
          // Handle redirects manually
          if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            console.log(`Redirecting to: ${res.headers.location}`);
            // For simplicity, we'll reject redirects and let the retry logic handle it
            reject(new Error(`Redirect to: ${res.headers.location}`));
            return;
          }

          if (res.statusCode && res.statusCode !== 200) {
            reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
            return;
          }

          // Handle compression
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

        // Use different User-Agent for each attempt to avoid blocking
        const userAgents = [
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        ];

        html = await fetchWithHttps(userAgents[fetchAttempts - 1]);

        // Check if we got a valid HTML response
        if (!html || html.length < 1000) {
          throw new Error('Received invalid or empty HTML response');
        }

        // Check for common blocking indicators
        if (html.includes('Access Denied') || html.includes('blocked') || html.includes('403 Forbidden')) {
          throw new Error('Request appears to be blocked by the website');
        }

        console.log(`Successfully fetched homepage on attempt ${fetchAttempts} (${html.length} characters)`);
        break; // Success, exit retry loop

      } catch (fetchError: any) {
        console.error(`Fetch attempt ${fetchAttempts} failed:`, {
          name: fetchError.name,
          message: fetchError.message,
          code: fetchError.code,
          cause: fetchError.cause,
        });

        if (fetchAttempts >= maxAttempts) {
          // All attempts failed
          if (fetchError.message.includes('timeout') || fetchError.message.includes('Timeout')) {
            throw new Error('Request timeout: Website took too long to respond');
          } else if (fetchError.message.includes('ENOTFOUND') || fetchError.message.includes('ECONNREFUSED')) {
            throw new Error('Network error: Cannot connect to phonedb.net');
          } else if (fetchError.message.includes('CERT') || fetchError.message.includes('SSL')) {
            throw new Error('SSL/TLS error: Certificate or SSL verification failed');
          } else {
            throw new Error(`Failed to fetch homepage after ${maxAttempts} attempts: ${fetchError.message}`);
          }
        }

        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, 1000 * fetchAttempts));
      }
    }

    // Ensure we have HTML content
    if (!html) {
      throw new Error('Failed to fetch homepage: No HTML content retrieved after all attempts');
    }

    // === 3. Parse HTML untuk ekstrak device ===
    const devices = extractDevicesFromHTML(html);

    if (devices.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No devices found',
          message: 'Unable to extract any device from PhoneDB.net homepage.',
          debug: {
            htmlSnippet: html.substring(0, 500) + '...',
          },
        },
        { status: 404 }
      );
    }

    // === 4. Sort by ID descending (latest first) ===
    devices.sort((a, b) => b.id - a.id);

    const latestDevice = devices[0];
    const top5Devices = devices.slice(0, 5);

    // === 5. Return success ===
    return NextResponse.json({
      success: true,
      message: 'Latest devices scraped successfully',
      data: {
        latestDeviceId: latestDevice.id,
        latestDeviceName: latestDevice.name,
        totalFound: devices.length,
        latestDevices: top5Devices.map((device) => ({
          id: device.id,
          name: device.name,
          url: device.url,
        })),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error('Latest device detection error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Scraping failed',
        message: `Failed to scrape latest devices: ${error.message}`,
      },
      { status: 500 }
    );
  }
}

// === Fungsi Ekstraksi Device dari HTML menggunakan Cheerio ===
function extractDevicesFromHTML(html: string): Array<{ id: number; name: string; url: string }> {
  const devices: Array<{ id: number; name: string; url: string }> = [];

  try {
    const $ = cheerio.load(html);

    // Cari semua link yang mengarah ke device pages
    // Pola utama: index.php?m=device&id=XXXXX
    $('a[href*="index.php?m=device&id="]').each((index, element) => {
      const $link = $(element);
      const href = $link.attr('href');
      const text = $link.text().trim();

      if (href && text) {
        // Extract device ID from URL
        const urlMatch = href.match(/index\.php\?m=device&id=(\d+)/);
        if (urlMatch) {
          const deviceId = parseInt(urlMatch[1], 10);

          // Clean device name - cheerio already decodes HTML entities
          const cleanName = text
            .replace(/\s+/g, ' ')
            .trim();

          // Validasi device
          if (deviceId && cleanName && cleanName.length > 3) {
            // Cek apakah device sudah ada (hindari duplikat)
            if (!devices.some((d) => d.id === deviceId)) {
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
      }
    });

    // Fallback: cari link dengan pola device.php?id=XXXXX
    if (devices.length === 0) {
      $('a[href*="device.php?id="]').each((index, element) => {
        const $link = $(element);
        const href = $link.attr('href');
        const text = $link.text().trim();

        if (href && text) {
          const urlMatch = href.match(/device\.php\?id=(\d+)/);
          if (urlMatch) {
            const deviceId = parseInt(urlMatch[1], 10);

            const cleanName = text
              .replace(/\s+/g, ' ')
              .trim();

            if (deviceId && cleanName && cleanName.length > 3) {
              if (!devices.some((d) => d.id === deviceId)) {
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
        }
      });
    }

    console.log(`Extracted ${devices.length} devices using Cheerio`);
  } catch (parseError) {
    console.error('HTML parsing error with Cheerio:', parseError);
  }

  return devices;
}
