import { DeviceScraper } from '@/lib/device-scraper';

/**
 * Get the ID of the last scraped device (highest deviceId from devices table)
 * This should be called from an API route, not directly from client components
 * @returns Promise<number | null> - The highest deviceId from the database, or null if no devices exist
 */
export async function getLastScrapedDeviceId(): Promise<number | null> {
  // This function should only be used in server-side code (API routes)
  // For client-side usage, call the API endpoint instead
  const mysql = await import('mysql2/promise');

  // MySQL connection configuration (same as database.ts)
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'spec2',
    port: parseInt(process.env.DB_PORT || '3306'),
  };

  // Create MySQL connection pool
  const pool = mysql.default.createPool(dbConfig);
  const connection = await pool.getConnection();

  try {
    const [rows] = await connection.execute(`
      SELECT CAST(deviceId AS UNSIGNED) as deviceId
      FROM devices
      ORDER BY CAST(deviceId AS UNSIGNED) DESC
      LIMIT 1
    `);

    const devices = rows as Array<{ deviceId: number }>;
    return devices.length > 0 ? devices[0].deviceId : null;
  } catch (error) {
    console.warn('Failed to get last scraped device ID from database:', error);
    return null;
  } finally {
    connection.release();
    pool.end();
  }
}

/**
 * Scrape a range of devices directly
 * @param options Object containing scraping options
 * @returns Promise<Array<{deviceId: string, success: boolean, error?: string}>>
 */
export async function scrapeDeviceRange(options: {
  startDeviceId: number;
  endDeviceId: number;
  saveToDatabase: boolean;
  sessionId: string;
}): Promise<Array<{deviceId: string, success: boolean, error?: string, data?: any}>> {
  const { startDeviceId, endDeviceId, saveToDatabase, sessionId } = options;
  const results: Array<{deviceId: string, success: boolean, error?: string, data?: any}> = [];

  console.log(`Starting to scrape devices from ${startDeviceId} to ${endDeviceId}`);

  for (let deviceId = startDeviceId; deviceId <= endDeviceId; deviceId++) {
    try {
      console.log(`Scraping device ${deviceId}...`);

      const scraper = new DeviceScraper();
      const deviceData = await scraper.scrapeDevice(deviceId.toString());

      if (deviceData.device_name && deviceData.device_name.trim() !== '' && deviceData.sections && deviceData.sections.length > 0) {
        if (saveToDatabase) {
          const savedDevice = await scraper.saveDeviceToDatabase(deviceData, deviceId.toString());
          results.push({
            deviceId: deviceId.toString(),
            success: true,
            data: {
              deviceName: deviceData.device_name,
              savedDevice: savedDevice,
              featuresCount: deviceData.features?.length || 0,
              sectionsCount: deviceData.sections?.length || 0
            }
          });
        } else {
          // For file operations, this should be called from server-side only
          // We'll throw an error to indicate this needs to be handled by server code
          throw new Error('File saving should be handled by server-side API routes only');
        }
      } else {
        console.warn(`Device ${deviceId} has no valid data, skipping`);
        results.push({
          deviceId: deviceId.toString(),
          success: false,
          error: 'No valid data found for device'
        });
      }

      // Small delay to avoid overwhelming the target server
      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error: any) {
      console.error(`Error scraping device ${deviceId}:`, error);
      results.push({
        deviceId: deviceId.toString(),
        success: false,
        error: error.message || 'Unknown error'
      });
    }
  }

  console.log(`Completed scraping range ${startDeviceId}-${endDeviceId}. Results: ${results.filter(r => r.success).length} success, ${results.filter(r => !r.success).length} failed`);

  return results;
}
