import { NextRequest, NextResponse } from 'next/server';
import { scrapingSessionsDB } from '@/lib/database';

// POST /api/admin/scraping-sessions - Create new session
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const sessionData = {
      sessionId: body.sessionId,
      type: body.type,
      status: body.status,
      startId: body.startId,
      endId: body.endId,
      currentId: body.currentId || null,
      processedCount: body.processedCount || 0,
      successfulCount: body.successfulCount || 0,
      failedCount: body.failedCount || 0,
      config: body.config || {},
      startTime: body.startTime || null,
      endTime: body.endTime || null,
      createdAt: body.createdAt || new Date().toISOString(),
      updatedAt: body.updatedAt || new Date().toISOString()
    };

    await scrapingSessionsDB.saveSession(sessionData);

    return NextResponse.json({
      success: true,
      message: 'Session saved successfully',
      data: sessionData
    });

  } catch (error) {
    console.error('Error saving scraping session:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to save session',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// GET /api/admin/scraping-sessions - Get all sessions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const sessions = await scrapingSessionsDB.getSessions(status || undefined);

    return NextResponse.json({
      success: true,
      data: sessions
    });

  } catch (error) {
    console.error('Error getting scraping sessions:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to get sessions',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}