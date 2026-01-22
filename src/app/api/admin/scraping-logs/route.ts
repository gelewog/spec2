import { NextResponse } from 'next/server';
import { pool } from '@/lib/database';

export interface ScrapingLogRecord {
  id: number;
  time: string;
  level: 'info' | 'warning' | 'error' | 'success';
  source: string;
  message: string;
  type: 'devices' | 'news' | 'images' | 'glossary';
  duration?: number | null;
  action?: any;
  item_id?: number | null;
  item_name?: string | null;
}

// GET - Mengambil scraping logs
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const level = searchParams.get('level');
    const source = searchParams.get('source');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const connection = await pool.getConnection();

    // Build query with filters
    let query = 'SELECT * FROM scraping_logs WHERE 1=1';
    const params: any[] = [];

    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }

    if (level) {
      query += ' AND level = ?';
      params.push(level);
    }

    if (source) {
      query += ' AND source = ?';
      params.push(source);
    }

    if (startDate) {
      query += ' AND time >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND time <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY time DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await connection.execute(query, params);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM scraping_logs WHERE 1=1';
    const countParams: any[] = [];

    if (type) {
      countQuery += ' AND type = ?';
      countParams.push(type);
    }

    if (level) {
      countQuery += ' AND level = ?';
      countParams.push(level);
    }

    if (source) {
      countQuery += ' AND source = ?';
      countParams.push(source);
    }

    if (startDate) {
      countQuery += ' AND time >= ?';
      countParams.push(startDate);
    }

    if (endDate) {
      countQuery += ' AND time <= ?';
      countParams.push(endDate);
    }

    const [countResult] = await connection.execute(countQuery, countParams);
    const total = (countResult as any)[0].total;

    connection.release();

    const results = rows as ScrapingLogRecord[];

    // Parse JSON action field
    const parsedResults = results.map(log => ({
      ...log,
      action: log.action ? JSON.parse(log.action) : null
    }));

    return NextResponse.json({
      success: true,
      data: parsedResults,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      },
      message: `Retrieved ${parsedResults.length} scraping logs`
    });
  } catch (error: any) {
    console.error('Error retrieving scraping logs:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve scraping logs',
        details: error.message
      },
      { status: 500 }
    );
  }
}

// POST - Add new log entry (hanya INSERT, tidak perlu UPDATE)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      level, 
      source, 
      message, 
      type = 'devices', 
      duration, 
      action, 
      item_id, 
      item_name
    } = body;

    if (!level || !source || !message) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'level, source, and message are required' 
        },
        { status: 400 }
      );
    }

    // Validasi level
    const validLevels = ['info', 'warning', 'error', 'success'];
    if (!validLevels.includes(level)) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Invalid level. Must be one of: ${validLevels.join(', ')}` 
        },
        { status: 400 }
      );
    }

    // Validasi type
    const validTypes = ['devices', 'news', 'images', 'glossary'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Invalid type. Must be one of: ${validTypes.join(', ')}` 
        },
        { status: 400 }
      );
    }

    const connection = await pool.getConnection();

    // FIX: Skip "Processing started" logs - tidak perlu disimpan ke database
    // Skeleton di frontend sudah handle state ini
    if (message.includes('Processing started')) {
      connection.release();
      console.log(`⏭️ Skipping "Processing started" log for item_id ${item_id} - skeleton handles this`);
      
      return NextResponse.json({
        success: true,
        data: {
          skipped: true,
          reason: 'Processing started logs are handled by skeleton UI'
        },
        message: 'Log skipped (handled by skeleton)'
      });
    }

    // INSERT new log (hanya final results: success/error/warning)
    const insertSQL = `
      INSERT INTO scraping_logs 
        (level, source, message, type, duration, action, item_id, item_name, time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    const actionJson = action ? JSON.stringify(action) : null;
    const [result] = await connection.execute(insertSQL, [
      level,
      source,
      message,
      type,
      duration || null,
      actionJson,
      item_id || null,
      item_name || null
    ]);

    connection.release();

    console.log(`✅ Scraping log added: ${level} - ${source} - ${message}`);

    return NextResponse.json({
      success: true,
      data: {
        id: (result as any).insertId,
        level,
        source,
        message,
        type,
        duration: duration || null,
        action,
        item_id: item_id || null,
        item_name: item_name || null,
        time: new Date().toISOString()
      },
      message: 'Scraping log added successfully',
      affectedRows: (result as any).affectedRows
    });
  } catch (error: any) {
    console.error('Error adding scraping log:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to add scraping log', 
        details: error.message 
      },
      { status: 500 }
    );
  }
}

// DELETE - Clear old logs (optional cleanup)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const daysOld = parseInt(searchParams.get('daysOld') || '30');

    if (daysOld < 1) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'daysOld must be at least 1' 
        },
        { status: 400 }
      );
    }

    const connection = await pool.getConnection();

    const deleteSQL = `
      DELETE FROM scraping_logs 
      WHERE time < DATE_SUB(NOW(), INTERVAL ? DAY)
    `;

    const [result] = await connection.execute(deleteSQL, [daysOld]);

    connection.release();

    console.log(`🗑️ Deleted ${(result as any).affectedRows} logs older than ${daysOld} days`);

    return NextResponse.json({
      success: true,
      data: {
        deletedCount: (result as any).affectedRows,
        daysOld
      },
      message: `Deleted ${(result as any).affectedRows} logs older than ${daysOld} days`
    });
  } catch (error: any) {
    console.error('Error deleting old logs:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to delete old logs', 
        details: error.message 
      },
      { status: 500 }
    );
  }
}