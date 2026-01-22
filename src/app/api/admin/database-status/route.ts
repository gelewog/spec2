import { NextResponse } from 'next/server';
import { pool } from '@/lib/database';

export async function GET() {
  try {
    // Try to get a connection from the pool
    const connection = await pool.getConnection();

    // Test the connection with a simple query
    const startTime = Date.now();
    await connection.execute('SELECT 1');
    const latency = Date.now() - startTime;

    // Release the connection back to pool
    connection.release();

    return NextResponse.json({
      success: true,
      data: {
        isConnected: true,
        latency,
        timestamp: new Date().toISOString(),
        message: 'Database connection is healthy'
      }
    });
  } catch (error: any) {
    console.error('Database connection error:', error);

    return NextResponse.json({
      success: false,
      data: {
        isConnected: false,
        latency: 0,
        timestamp: new Date().toISOString(),
        message: 'Database connection failed',
        error: error.message
      }
    }, { status: 500 });
  }
}