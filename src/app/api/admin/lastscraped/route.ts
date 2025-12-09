/**
 * API endpoint untuk mengelola data lastscraped
 * GET - Mengambil semua data lastscraped atau berdasarkan type
 * POST - Update lastscraped untuk type tertentu
 */
import { NextResponse } from 'next/server';
import { pool } from '@/lib/database';

export interface LastscrapedRecord {
  id: number;
  type: 'devices' | 'news' | 'images' | 'glossary';
  last_scraped_id: number;
  last_scraped_name: string | null;
  updated_at: string;
  created_at: string;
}

// GET - Mengambil data lastscraped
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // Optional filter by type

    const connection = await pool.getConnection();

    let query = 'SELECT * FROM lastscraped';
    let params: any[] = [];

    if (type) {
      query += ' WHERE type = ?';
      params = [type];
    }

    query += ' ORDER BY updated_at DESC';

    const [rows] = await connection.execute(query, params);
    connection.release();

    const results = rows as LastscrapedRecord[];

    return NextResponse.json({
      success: true,
      data: results,
      message: type ? `Lastscraped data for type: ${type}` : 'All lastscraped data retrieved'
    });

  } catch (error: any) {
    console.error('Error retrieving lastscraped data:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve lastscraped data',
        details: error.message
      },
      { status: 500 }
    );
  }
}

// POST - Update lastscraped untuk type tertentu
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, last_scraped_id, last_scraped_name } = body;

    if (!type) {
      return NextResponse.json(
        {
          success: false,
          error: 'type is required'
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

    // Update or insert
    const upsertSQL = `
      INSERT INTO lastscraped (type, last_scraped_id, last_scraped_name)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE
      last_scraped_id = VALUES(last_scraped_id),
      last_scraped_name = VALUES(last_scraped_name)
    `;

    const [result] = await connection.execute(upsertSQL, [
      type,
      last_scraped_id || 0,
      last_scraped_name || null
    ]);

    connection.release();

    console.log(`Lastscraped updated: ${type} -> ${last_scraped_id} (${last_scraped_name || 'no name'})`);

    return NextResponse.json({
      success: true,
      data: {
        type,
        last_scraped_id: last_scraped_id || 0,
        last_scraped_name: last_scraped_name || null,
        updated_at: new Date().toISOString()
      },
      message: `Lastscraped updated for type: ${type}`,
      affectedRows: (result as any).affectedRows
    });

  } catch (error: any) {
    console.error('Error updating lastscraped:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update lastscraped',
        details: error.message
      },
      { status: 500 }
    );
  }
}

// PUT - Batch update multiple types
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const updates = body.updates || [body]; // Support both single and batch updates

    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'updates array is required'
        },
        { status: 400 }
      );
    }

    const connection = await pool.getConnection();
    let successCount = 0;
    const errors: string[] = [];

    for (const update of updates) {
      const { type, last_scraped_id, last_scraped_name } = update;

      if (!type) {
        errors.push('type is required for each update');
        continue;
      }

      const validTypes = ['devices', 'news', 'images', 'glossary'];
      if (!validTypes.includes(type)) {
        errors.push(`Invalid type: ${type}`);
        continue;
      }

      try {
        const upsertSQL = `
          INSERT INTO lastscraped (type, last_scraped_id, last_scraped_name)
          VALUES (?, ?, ?)
          ON DUPLICATE KEY UPDATE
          last_scraped_id = VALUES(last_scraped_id),
          last_scraped_name = VALUES(last_scraped_name)
        `;

        await connection.execute(upsertSQL, [
          type,
          last_scraped_id || 0,
          last_scraped_name || null
        ]);

        successCount++;
        console.log(`Lastscraped updated: ${type} -> ${last_scraped_id} (${last_scraped_name || 'no name'})`);

      } catch (updateError: any) {
        console.error(`Error updating ${type}:`, updateError.message);
        errors.push(`Failed to update ${type}: ${updateError.message}`);
      }
    }

    connection.release();

    return NextResponse.json({
      success: true,
      data: {
        successCount,
        totalRequested: updates.length,
        errors: errors.length > 0 ? errors : undefined
      },
      message: `Updated ${successCount} of ${updates.length} lastscraped records`
    });

  } catch (error: any) {
    console.error('Error batch updating lastscraped:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to batch update lastscraped',
        details: error.message
      },
      { status: 500 }
    );
  }
}
