/**
 * @swagger
 * /api/scraper/start:
 *   post:
 *     tags:
 *       - Scraper
 *     summary: Start direct scraping session
 *     description: Start scraping devices directly without background queues
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               startDeviceId:
 *                 type: integer
 *                 description: Starting device ID (will start from last scraped + 1 if not provided)
 *                 example: 1
 *               endDeviceId:
 *                 type: integer
 *                 description: Ending device ID (latest device ID if not provided)
 *               saveToDatabase:
 *                 type: boolean
 *                 default: true
 *                 description: Whether to save scraped data to database
 *               backgroundMode:
 *                 type: boolean
 *                 default: false
 *                 description: Always false for direct processing
 *               source:
 *                 type: string
 *                 description: Source of the scraping request
 *                 example: "admin_page_load"
 *             required:
 *               - saveToDatabase
 *     responses:
 *       200:
 *         description: Scraping completed successfully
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
 *                   example: "Scraping completed successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     sessionId:
 *                       type: string
 *                       example: "session_1738781234567"
 *                     startDeviceId:
 *                       type: integer
 *                       example: 1
 *                     endDeviceId:
 *                       type: integer
 *                       example: 100
 *                     processedCount:
 *                       type: integer
 *                       description: Total devices processed
 *                     successfulScrapes:
 *                       type: integer
 *                       description: Number of successful scrapes
 *                     failedScrapes:
 *                       type: integer
 *                       description: Number of failed scrapes
 *       400:
 *         description: Invalid request data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Another scraping session is already active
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
 *                   example: "Another scraping session is already active"
 *       500:
 *         description: Error during scraping session
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
import { NextResponse } from 'next/server';
import { scrapeDeviceRange } from '@/lib/scraper/scraper';
import { addScrapingLog } from '@/lib/scraping-logs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      startDeviceId,
      endDeviceId,
      saveToDatabase = true,
      backgroundMode = false,
      source = 'api_call'
    } = body;

    // Validate required fields
    if (typeof saveToDatabase !== 'boolean') {
      return NextResponse.json(
        {
          success: false,
          error: 'saveToDatabase must be a boolean'
        },
        { status: 400 }
      );
    }

    // For now, we'll allow concurrent sessions since we're doing direct processing
    // In the future, we could add database-based session locking if needed

    // Determine start and end device IDs
    let finalStartDeviceId = startDeviceId;
    let finalEndDeviceId = endDeviceId;

    if (!finalStartDeviceId || !finalEndDeviceId) {
      try {
        // Get latest device data from /api/scraper/latest
        const latestResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/scraper/latest`);
        if (latestResponse.ok) {
          const latestData = await latestResponse.json();
          if (latestData.success && latestData.data) {
            finalEndDeviceId = finalEndDeviceId || latestData.data.latestDeviceId;
          }
        }

        // Get last scraped device ID if startDeviceId not provided
        if (!finalStartDeviceId) {
          try {
            const { getLastScrapedDeviceId } = await import('@/lib/scraper/scraper');
            const lastScrapedId = await getLastScrapedDeviceId();
            finalStartDeviceId = lastScrapedId ? lastScrapedId + 1 : 1;
          } catch (error) {
            console.warn('Could not get last scraped device ID, starting from 1:', error);
            finalStartDeviceId = 1;
          }
        }
      } catch (error) {
        console.warn('Could not fetch latest device data:', error);
        // Fallback values
        finalStartDeviceId = finalStartDeviceId || 1;
        finalEndDeviceId = finalEndDeviceId || 1000;
      }
    }

    // Validate device ID range
    if (!finalStartDeviceId || !finalEndDeviceId || finalStartDeviceId > finalEndDeviceId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid device ID range'
        },
        { status: 400 }
      );
    }

    // Create unique session ID
    const sessionId = `session_${Date.now()}_${source}_${finalStartDeviceId}_${finalEndDeviceId}`;

    // Log the start of scraping session
    await addScrapingLog({
      level: 'info',
      source: `Direct Scraper API (${source})`,
      message: `Started direct scraping session ${sessionId}: devices ${finalStartDeviceId} to ${finalEndDeviceId}`,
      type: 'devices',
      item_id: finalStartDeviceId,
      item_name: `Session ${sessionId}`,
      action: {
        sessionId,
        startDeviceId: finalStartDeviceId,
        endDeviceId: finalEndDeviceId,
        saveToDatabase,
        backgroundMode: false,
        source
      }
    });

    console.log(`🚀 Starting direct scraping session ${sessionId} - devices ${finalStartDeviceId} to ${finalEndDeviceId}`);

    // Perform the scraping directly
    try {
      const scrapingResult = await scrapeDeviceRange({
        startDeviceId: finalStartDeviceId,
        endDeviceId: finalEndDeviceId,
        saveToDatabase,
        sessionId
      });

      // Log the completion of scraping session
      const successCount = scrapingResult.filter(r => r.success).length;
      const failCount = scrapingResult.filter(r => !r.success).length;

      await addScrapingLog({
        level: 'info',
        source: `Direct Scraper API (${source})`,
        message: `Completed direct scraping session ${sessionId}: ${successCount} success, ${failCount} failed`,
        type: 'devices',
        item_id: finalEndDeviceId,
        item_name: `Session ${sessionId}`,
        action: {
          sessionId,
          processedCount: scrapingResult.length,
          successfulScrapes: successCount,
          failedScrapes: failCount,
          startDeviceId: finalStartDeviceId,
          endDeviceId: finalEndDeviceId
        }
      });

      console.log(`✅ Completed direct scraping session ${sessionId}: ${successCount} success, ${failCount} failed`);

      return NextResponse.json({
        success: true,
        message: 'Scraping completed successfully',
        data: {
          sessionId,
          startDeviceId: finalStartDeviceId,
          endDeviceId: finalEndDeviceId,
          processedCount: scrapingResult.length,
          successfulScrapes: successCount,
          failedScrapes: failCount,
          saveToDatabase,
          backgroundMode: false,
          source,
          results: scrapingResult
        }
      });

    } catch (scrapingError: any) {
      console.error('Error during scraping:', scrapingError);

      // Log the scraping error
      await addScrapingLog({
        level: 'error',
        source: `Direct Scraper API (${source})`,
        message: `Error during direct scraping session ${sessionId}: ${scrapingError.message}`,
        type: 'devices',
        item_id: finalStartDeviceId,
        item_name: `Session ${sessionId}`,
        action: {
          sessionId,
          error: scrapingError.message,
          stack: scrapingError.stack
        }
      });

      return NextResponse.json(
        {
          success: false,
          error: 'Error during scraping process',
          details: scrapingError.message,
          sessionId
        },
        { status: 500 }
      );
    }

  } catch (error: any) {
    console.error('Error starting scraping session:', error);

    // Log the error
    await addScrapingLog({
      level: 'error',
      source: 'Direct Scraper API',
      message: `Failed to start direct scraping session: ${error.message}`,
      type: 'devices',
      action: { error: error.message }
    });

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to start scraping session',
        details: error.message
      },
      { status: 500 }
    );
  }
}
