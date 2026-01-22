/**
 * @swagger
 * /api/scraper/status:
 *   get:
 *     tags:
 *       - Scraper Status
 *     summary: Get current scraper status with real-time data
 *     description: Returns comprehensive scraping status including session, progress, performance metrics
 *     responses:
 *       200:
 *         description: Successful response with scraper status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 status:
 *                   type: string
 *                   enum: [idle, running, complete, error, stopped]
 *                   example: "running"
 *                 isActive:
 *                   type: boolean
 *                   example: true
 *                 sessionId:
 *                   type: string
 *                   example: "session_1738781234567"
 *                 currentDeviceId:
 *                   type: integer
 *                   example: 12345
 *                 nextDeviceId:
 *                   type: integer
 *                   example: 12346
 *                 processedCount:
 *                   type: integer
 *                   example: 234
 *                 totalDevices:
 *                   type: integer
 *                   example: 50000
 *                 successfulScrapes:
 *                   type: integer
 *                   example: 210
 *                 failedScrapes:
 *                   type: integer
 *                   example: 24
 *                 totalDatabaseDevices:
 *                   type: integer
 *                   example: 45678
 *                 lastScrapedDeviceId:
 *                   type: integer
 *                   example: 12344
 *                 progress:
 *                   type: number
 *                   example: 56.7
 *                 averageProcessingTime:
 *                   type: number
 *                   example: 2.3
 *                 processingSpeed:
 *                   type: number
 *                   example: 25.8
 *                 estimatedEndTime:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-10-31T15:30:00Z"
 *                 currentUrl:
 *                   type: string
 *                   example: "https://phonedb.net/index.php?m=device&id=12345"
 *                 startTime:
 *                   type: string
 *                   format: date-time
 *                 endTime:
 *                   type: string
 *                   format: date-time
 *                 saveToDatabase:
 *                   type: boolean
 *                   example: true
 *                 backgroundMode:
 *                   type: boolean
 *                   example: false
 *   post:
 *     tags:
 *       - Scraper Status
 *     summary: Update scraper status
 *     description: Update current scraper session status (use by client-side scraping)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sessionId:
 *                 type: string
 *                 example: "session_1738781234567"
 *               status:
 *                 type: string
 *                 enum: [idle, running, complete, error, stopped]
 *               currentDeviceId:
 *                 type: integer
 *               nextDeviceId:
 *                 type: integer
 *               currentUrl:
 *                 type: string
 *               progress:
 *                 type: number
 *               processedCount:
 *                 type: integer
 *               totalDevices:
 *                 type: integer
 *               lastScrapedDeviceId:
 *                 type: integer
 *               totalDatabaseDevices:
 *                 type: integer
 *               saveToDatabase:
 *                 type: boolean
 *                 default: true
 *               backgroundMode:
 *                 type: boolean
 *                 default: false
 *             required:
 *               - sessionId
 *               - status
 *     responses:
 *       200:
 *         description: Status updated successfully
 *       500:
 *         description: Error updating status
 */
import { NextResponse } from 'next/server';
import { pool } from '@/lib/database';
import { getLastScrapedDeviceId } from '@/lib/scraper/scraper';

// In-memory store untuk status scraping session (sebagai cache)
// Dalam produksi ini bisa diganti dengan Redis atau database
let currentScraperStatus = {
  success: true,
  status: 'idle', // idle, running, complete, error, stopped
  isActive: false,
  sessionId: null as string | null,
  currentDeviceId: null as number | null,
  nextDeviceId: null as number | null,
  startTime: null as string | null,
  endTime: null as string | null,
  currentUrl: null as string | null,
  progress: 0,
  processedCount: 0,
  totalDevices: 0,
  successfulScrapes: 0,
  failedScrapes: 0,
  totalDatabaseDevices: 0,
  lastScrapedDeviceId: null as number | null,
  estimatedEndTime: null as string | null,
  averageProcessingTime: 0,
  processingSpeed: 0, // devices per minute
  saveToDatabase: true,
  backgroundMode: false
};

// GET endpoint untuk mengambil status scraping
export async function GET() {
  try {
    // Update real-time data dari database
    let dbConnection = null;
    try {
      dbConnection = await pool.getConnection();

      // Get total devices dari database
      try {
        const [totalResult] = await dbConnection.execute('SELECT COUNT(*) as total FROM devices');
        const totalRows = totalResult as any[];
        if (totalRows && totalRows.length > 0) {
          currentScraperStatus.totalDatabaseDevices = Number(totalRows[0].total) || 0;
        }
      } catch (countError) {
        console.warn('Could not get device count from database:', countError);
        currentScraperStatus.totalDatabaseDevices = 0;
      }

      // Get last scraped device ID
      try {
        const lastScrapedId = await getLastScrapedDeviceId();
        currentScraperStatus.lastScrapedDeviceId = lastScrapedId;
      } catch (lastScrapedError) {
        console.warn('Could not get last scraped device ID:', lastScrapedError);
        currentScraperStatus.lastScrapedDeviceId = null;
      }

    } catch (dbConnectionError) {
      console.warn('Database connection failed for scraper status:', dbConnectionError);
      // Continue with in-memory status if database is unavailable
    } finally {
      if (dbConnection) {
        try {
          dbConnection.release();
        } catch (releaseError) {
          console.warn('Error releasing database connection:', releaseError);
        }
      }
    }

    // Calculate derived values from current status (always do this regardless of DB success)
    try {
      // Hitung next device ID jika sedang running
      if (currentScraperStatus.isActive && currentScraperStatus.currentDeviceId) {
        currentScraperStatus.nextDeviceId = currentScraperStatus.currentDeviceId + 1;
      }

      // Hitung progress jika total devices diketahui
      if (currentScraperStatus.totalDevices > 0 && currentScraperStatus.processedCount > 0) {
        currentScraperStatus.progress = Math.round(
          (currentScraperStatus.processedCount / currentScraperStatus.totalDevices) * 100
        );
      }

      // Hitung processing speed jika ada startTime dan processedCount
      if (currentScraperStatus.startTime && currentScraperStatus.processedCount > 0) {
        const startTime = new Date(currentScraperStatus.startTime).getTime();
        const now = Date.now();
        const elapsedMinutes = (now - startTime) / (1000 * 60);

        if (elapsedMinutes > 0) {
          currentScraperStatus.processingSpeed = Math.round(
            (currentScraperStatus.processedCount / elapsedMinutes) * 100
          ) / 100; // round to 2 decimal places
        }

        // Estimate end time
        if (currentScraperStatus.totalDevices > 0 && currentScraperStatus.progress > 0) {
          const remainingDevices = currentScraperStatus.totalDevices - currentScraperStatus.processedCount;
          const remainingMinutes = remainingDevices / currentScraperStatus.processingSpeed;

          if (!isNaN(remainingMinutes) && isFinite(remainingMinutes)) {
            currentScraperStatus.estimatedEndTime = new Date(
              now + (remainingMinutes * 60 * 1000)
            ).toISOString();
          }
        }
      }

      // Hitung average processing time
      if (currentScraperStatus.processedCount > 0 && currentScraperStatus.startTime) {
        const startTime = new Date(currentScraperStatus.startTime).getTime();
        const elapsedMs = Date.now() - startTime;
        currentScraperStatus.averageProcessingTime = Math.round(
          (elapsedMs / currentScraperStatus.processedCount) / 1000 * 100
        ) / 100; // seconds with 2 decimal places
      }
    } catch (calcError) {
      console.warn('Error calculating derived status values:', calcError);
    }

    // Always return success with current status - never fail the API
    return NextResponse.json({
      ...currentScraperStatus,
      success: true
    });

  } catch (error: any) {
    console.error('Critical error in scraper status API:', error);

    // Return a safe fallback status instead of 500 error
    return NextResponse.json({
      success: true,
      status: 'error',
      isActive: false,
      sessionId: null,
      currentDeviceId: null,
      nextDeviceId: null,
      startTime: null,
      endTime: null,
      currentUrl: null,
      progress: 0,
      processedCount: 0,
      totalDevices: 0,
      successfulScrapes: 0,
      failedScrapes: 0,
      totalDatabaseDevices: 0,
      lastScrapedDeviceId: null,
      estimatedEndTime: null,
      averageProcessingTime: 0,
      processingSpeed: 0,
      saveToDatabase: true,
      backgroundMode: false,
      error: 'Database temporarily unavailable',
      details: error.message
    });
  }
}

// POST endpoint untuk update status (dipanggil dari client-side scraping)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      sessionId,
      status,
      currentDeviceId,
      nextDeviceId,
      currentUrl,
      progress,
      processedCount,
      totalDevices,
      lastScrapedDeviceId,
      totalDatabaseDevices,
      saveToDatabase = true,
      backgroundMode = false
    } = body;

    // Validasi required fields
    if (!sessionId || !status) {
      return NextResponse.json(
        {
          success: false,
          error: 'sessionId and status are required'
        },
        { status: 400 }
      );
    }

    // Update current scraper status
    const now = new Date().toISOString();

    // Set start time jika baru mulai
    if (status === 'running' && !currentScraperStatus.startTime) {
      currentScraperStatus.startTime = now;
    }

    // Set end time jika complete atau stopped
    if ((status === 'complete' || status === 'stopped') && !currentScraperStatus.endTime) {
      currentScraperStatus.endTime = now;
    }

    // Update status
    currentScraperStatus = {
      ...currentScraperStatus,
      success: true,
      status,
      isActive: status === 'running',
      sessionId,
      currentDeviceId: currentDeviceId || currentScraperStatus.currentDeviceId,
      nextDeviceId: nextDeviceId || currentScraperStatus.nextDeviceId,
      currentUrl: currentUrl || currentScraperStatus.currentUrl,
      progress: progress || currentScraperStatus.progress,
      processedCount: processedCount || currentScraperStatus.processedCount,
      totalDevices: totalDevices || currentScraperStatus.totalDevices,
      totalDatabaseDevices: totalDatabaseDevices || currentScraperStatus.totalDatabaseDevices,
      lastScrapedDeviceId: lastScrapedDeviceId || currentScraperStatus.lastScrapedDeviceId,
      saveToDatabase,
      backgroundMode,
      // Reset estimasi waktu jika status berubah
      estimatedEndTime: null,
      averageProcessingTime: 0,
      processingSpeed: 0
    };

    // Hitung metrics real-time jika sedang running
    if (status === 'running' && currentScraperStatus.startTime) {
      const startTime = new Date(currentScraperStatus.startTime).getTime();
      const elapsedMinutes = (Date.now() - startTime) / (1000 * 60);

      if (elapsedMinutes > 0 && currentScraperStatus.processedCount > 0) {
        currentScraperStatus.processingSpeed = Math.round(
          (currentScraperStatus.processedCount / elapsedMinutes) * 100
        ) / 100;
      }

      if (currentScraperStatus.totalDevices > 0 && currentScraperStatus.processedCount > 0) {
        currentScraperStatus.progress = Math.round(
          (currentScraperStatus.processedCount / currentScraperStatus.totalDevices) * 100
        );

        const remainingDevices = currentScraperStatus.totalDevices - currentScraperStatus.processedCount;
        const remainingMinutes = remainingDevices / currentScraperStatus.processingSpeed;

        if (!isNaN(remainingMinutes) && isFinite(remainingMinutes)) {
          currentScraperStatus.estimatedEndTime = new Date(
            Date.now() + (remainingMinutes * 60 * 1000)
          ).toISOString();
        }
      }
    }

    console.log(`Updated scraper status: ${status}, sessionId: ${sessionId}, deviceId: ${currentDeviceId}`);

    return NextResponse.json({
      success: true,
      message: 'Scraper status updated successfully',
      data: currentScraperStatus
    });

  } catch (error: any) {
    console.error('Error updating scraper status:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update scraper status',
        details: error.message
      },
      { status: 500 }
    );
  }
}
