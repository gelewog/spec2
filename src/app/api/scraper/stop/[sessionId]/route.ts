/**
 * @swagger
 * /api/scraper/stop/{sessionId}:
 *   post:
 *     tags:
 *       - Scraper
 *     summary: Stop a scraping session
 *     description: Stop an active BullMQ scraping job by session ID
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Session ID to stop
 *         example: "session_1738781234567"
 *     responses:
 *       200:
 *         description: Scraping session stopped successfully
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
 *                   example: "Scraping session stopped successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     sessionId:
 *                       type: string
 *                       example: "session_1738781234567"
 *                     wasActive:
 *                       type: boolean
 *                       example: true
 *       404:
 *         description: Session not found or already stopped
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
 *                   example: "Session not found or already stopped"
 *       500:
 *         description: Error stopping scraping session
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
import { NextResponse } from 'next/server';
import { stopScraperJob, getJobBySessionId } from '@/lib/bullmq';
import { addScrapingLog } from '@/lib/scraping-logs';

interface RouteParams {
  params: Promise<{
    sessionId: string;
  }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const { sessionId } = await params;

  try {

    if (!sessionId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Session ID is required'
        },
        { status: 400 }
      );
    }

    console.log(`🛑 Attempting to stop scraping session: ${sessionId}`);

    // Check if the job exists and its current state
    const job = await getJobBySessionId(sessionId);
    const wasActive = !!job;

    let jobStatus = 'unknown';
    let processedCount = 0;
    let successfulScrapes = 0;
    let failedScrapes = 0;

    if (job) {
      try {
        const jobData = await job.data;
        processedCount = jobData.processedCount || 0;
        successfulScrapes = jobData.successfulScrapes || 0;
        failedScrapes = jobData.failedScrapes || 0;
        jobStatus = await job.getState();
      } catch (dataError) {
        console.warn('Could not get job data:', dataError);
      }
    }

    // Attempt to stop the job
    const stopped = await stopScraperJob(sessionId);

    if (!stopped && !wasActive) {
      return NextResponse.json(
        {
          success: false,
          error: 'Session not found or already stopped'
        },
        { status: 404 }
      );
    }

    // Log the stop action
    await addScrapingLog({
      level: 'warning',
      source: 'BullMQ Scraper API',
      message: `Stopped scraping session ${sessionId}${jobStatus ? ` (was ${jobStatus})` : ''}`,
      type: 'devices',
      item_id: processedCount,
      item_name: `Session ${sessionId}`,
      action: {
        sessionId,
        wasActive,
        jobStatus,
        finalProcessedCount: processedCount,
        finalSuccessfulScrapes: successfulScrapes,
        finalFailedScrapes: failedScrapes,
        stoppedAt: new Date().toISOString()
      }
    });

    console.log(`✅ Successfully stopped scraping session: ${sessionId}`);

    return NextResponse.json({
      success: true,
      message: 'Scraping session stopped successfully',
      data: {
        sessionId,
        wasActive,
        jobStatus,
        processedCount,
        successfulScrapes,
        failedScrapes
      }
    });

  } catch (error: any) {
    console.error('Error stopping scraping session:', error);

    // Log the error
    await addScrapingLog({
      level: 'error',
      source: 'BullMQ Scraper API',
      message: `Failed to stop scraping session: ${error.message}`,
      type: 'devices',
      action: { error: error.message, sessionId: sessionId }
    });

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to stop scraping session',
        details: error.message
      },
      { status: 500 }
    );
  }
}
