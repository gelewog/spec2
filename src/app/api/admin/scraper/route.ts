import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';
import { devicesPrisma, websitePrisma } from '@/lib/database';

const execAsync = promisify(exec);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, deviceId, url } = body;

    if (action === 'scrape') {
      // Jalankan PHP scraper
      const scraperPath = path.join(process.cwd(), 'public', 'scrap', 'scrapall.php');

      // Pastikan file PHP ada
      if (!fs.existsSync(scraperPath)) {
        return NextResponse.json(
          { success: false, error: 'Scraper file not found' },
          { status: 404 }
        );
      }

      try {
        // Jalankan PHP script
        const { stdout, stderr } = await execAsync(`php "${scraperPath}"`, {
          cwd: path.join(process.cwd(), 'public', 'scrap'),
          timeout: 300000, // 5 minutes timeout
        });

        if (stderr) {
          console.warn('PHP stderr:', stderr);
        }

        // Baca hasil JSON yang dihasilkan
        const jsonPath = path.join(process.cwd(), 'public', 'scrap', 'phonedb_combined_data.json');

        if (fs.existsSync(jsonPath)) {
          const jsonData = fs.readFileSync(jsonPath, 'utf8');
          const scrapedData = JSON.parse(jsonData);

          // Import ke database menggunakan script yang sudah ada
          const { execSync } = require('child_process');
          execSync('node scripts/import-devices-data.js', {
            stdio: 'inherit',
            cwd: process.cwd()
          });

          // Log aktivitas
          await websitePrisma.activity.create({
            data: {
              type: 'scraper',
              description: `Successfully scraped device: ${scrapedData.device_name}`,
              userName: 'System',
              metadata: {
                deviceName: scrapedData.device_name,
                featuresCount: scrapedData.features?.length || 0,
                sectionsCount: scrapedData.sections?.length || 0,
                galleryCount: scrapedData.gallery?.images?.length || 0
              }
            }
          });

          return NextResponse.json({
            success: true,
            message: 'Scraping completed successfully',
            data: {
              deviceName: scrapedData.device_name,
              featuresCount: scrapedData.features?.length || 0,
              sectionsCount: scrapedData.sections?.length || 0,
              galleryCount: scrapedData.gallery?.images?.length || 0
            }
          });
        } else {
          return NextResponse.json(
            { success: false, error: 'Scraped data file not found' },
            { status: 500 }
          );
        }

      } catch (execError: any) {
        console.error('PHP execution error:', execError);

        // Log error activity
        await websitePrisma.activity.create({
          data: {
            type: 'scraper',
            description: `Scraping failed: ${execError.message}`,
            userName: 'System',
            metadata: { error: execError.message }
          }
        });

        return NextResponse.json(
          { success: false, error: `Scraping failed: ${execError.message}` },
          { status: 500 }
        );
      }
    }

    if (action === 'test') {
      // Test koneksi ke scraper
      const scraperPath = path.join(process.cwd(), 'public', 'scrap', 'scrapall.php');

      if (!fs.existsSync(scraperPath)) {
        return NextResponse.json(
          { success: false, error: 'Scraper file not found' },
          { status: 404 }
        );
      }

      // Cek PHP availability
      try {
        await execAsync('php -v', { timeout: 5000 });
      } catch (phpError) {
        return NextResponse.json(
          { success: false, error: 'PHP is not available on the system' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Scraper test passed',
        data: {
          phpAvailable: true,
          scraperFileExists: true,
          scraperPath: scraperPath
        }
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    );

  } catch (error: any) {
    console.error('Scraper API error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// GET endpoint untuk mendapatkan status scraper dan riwayat
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');

    // Get recent scraping activities
    const activities = await websitePrisma.activity.findMany({
      where: {
        type: 'scraper'
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit
    });

    // Get device statistics
    const deviceStats = await devicesPrisma.device.aggregate({
      _count: {
        id: true
      },
      where: {
        isActive: true
      }
    });

    const brandStats = await devicesPrisma.brand.aggregate({
      _count: {
        id: true
      }
    });

    // Check if scraper files exist
    const scraperPath = path.join(process.cwd(), 'public', 'scrap', 'scrapall.php');
    const jsonPath = path.join(process.cwd(), 'public', 'scrap', 'phonedb_combined_data.json');

    return NextResponse.json({
      success: true,
      data: {
        scraperStatus: {
          phpAvailable: true, // We'll assume it's available if we get here
          scraperFileExists: fs.existsSync(scraperPath),
          dataFileExists: fs.existsSync(jsonPath),
          lastModified: fs.existsSync(jsonPath) ? fs.statSync(jsonPath).mtime : null
        },
        statistics: {
          totalDevices: deviceStats._count.id,
          totalBrands: brandStats._count.id,
          recentActivities: activities.length
        },
        recentActivities: activities.map(activity => ({
          id: activity.id,
          type: activity.type,
          description: activity.description,
          timestamp: activity.createdAt,
          metadata: activity.metadata
        }))
      }
    });

  } catch (error: any) {
    console.error('Scraper GET error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
