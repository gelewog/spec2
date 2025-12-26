import { NextResponse } from 'next/server';
import { pool } from '@/lib/database';
import { getLastScrapedDevice } from '@/lib/lastscraped';
import { countRows } from '@/lib/database/count';

export async function GET(request: Request) {
  try {
    console.log('📊 Fetching admin scraper stats...');

    // Get last scraped device information
    const lastScrapedInfo = await getLastScrapedDevice();

    // Get total devices count
    const totalDevices = await countRows({ tableName: 'devices' });

    // Get total scraped count (this would be more complex to calculate accurately)
    // For now, we'll use the last scraped ID as an approximation
    const totalScraped = lastScrapedInfo.id ? parseInt(lastScrapedInfo.id) : 0;

    // If we have last scraped device info, get the device details
    let lastScrapedDevice = null;
    if (lastScrapedInfo.id && lastScrapedInfo.name) {
      const connection = await pool.getConnection();
      try {
        // Try to get device details from database if it exists
        const [deviceRows] = await connection.execute(`
          SELECT id, brand, model FROM devices WHERE id = ? LIMIT 1
        `, [lastScrapedInfo.id]);

        if ((deviceRows as any[]).length > 0) {
          const device = (deviceRows as any[])[0];
          lastScrapedDevice = {
            id: device.id,
            brand: device.brand || 'Unknown',
            model: device.model || 'Unknown'
          };
        } else {
          // If device not found in database, use the info from lastscraped table
          lastScrapedDevice = {
            id: parseInt(lastScrapedInfo.id),
            brand: 'Unknown',
            model: lastScrapedInfo.name || 'Unknown'
          };
        }
      } catch (error) {
        console.warn('Could not fetch device details:', error);
        // Fallback to lastscraped info
        lastScrapedDevice = {
          id: parseInt(lastScrapedInfo.id),
          brand: 'Unknown',
          model: lastScrapedInfo.name || 'Unknown'
        };
      } finally {
        connection.release();
      }
    }

    const scraperStats = {
      lastScrapedDevice,
      totalDevices,
      totalScraped,
      lastScrapedAt: lastScrapedInfo.updatedAt ? new Date(lastScrapedInfo.updatedAt).toISOString() : null
    };

    console.log('✅ Admin scraper stats retrieved:', scraperStats);

    return NextResponse.json({
      success: true,
      data: scraperStats
    });

  } catch (error: any) {
    console.error('❌ Error fetching admin scraper stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch scraper statistics',
        message: error.message
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  return NextResponse.json({
    success: false,
    error: 'POST method not implemented for this endpoint'
  }, { status: 501 });
}
