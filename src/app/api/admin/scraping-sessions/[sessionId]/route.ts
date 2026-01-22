import { NextRequest, NextResponse } from 'next/server';
import { scrapingSessionsDB } from '@/lib/database';

interface RouteParams {
  params: Promise<{
    sessionId: string;
  }>;
}

// PUT /api/admin/scraping-sessions/[sessionId] - Update session
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { sessionId } = await params;
    const body = await request.json();

    // Get existing session
    const existingSession = await scrapingSessionsDB.getSession(sessionId);
    if (!existingSession) {
      return NextResponse.json(
        { success: false, error: 'Session not found' },
        { status: 404 }
      );
    }

    // Update session with provided data
    const updatedSession = {
      ...existingSession,
      status: body.status || existingSession.status,
      currentId: body.currentId !== undefined ? body.currentId : existingSession.currentId,
      processedCount: body.processedCount !== undefined ? body.processedCount : existingSession.processedCount,
      successfulCount: body.successfulCount !== undefined ? body.successfulCount : existingSession.successfulCount,
      failedCount: body.failedCount !== undefined ? body.failedCount : existingSession.failedCount,
      endTime: body.endTime || existingSession.endTime,
      updatedAt: body.updatedAt || new Date().toISOString()
    };

    await scrapingSessionsDB.saveSession(updatedSession);

    return NextResponse.json({
      success: true,
      message: 'Session updated successfully',
      data: updatedSession
    });

  } catch (error) {
    console.error('Error updating scraping session:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update session',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// GET /api/admin/scraping-sessions/[sessionId] - Get specific session
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { sessionId } = await params;

    const session = await scrapingSessionsDB.getSession(sessionId);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: session
    });

  } catch (error) {
    console.error('Error getting scraping session:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to get session',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/scraping-sessions/[sessionId] - Delete session
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { sessionId } = await params;

    const deleted = await scrapingSessionsDB.deleteSession(sessionId);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Session not found or could not be deleted' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Session deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting scraping session:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete session',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}