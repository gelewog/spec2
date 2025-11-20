import { NextResponse } from 'next/server';
import { dbMaintenance } from '@/lib/database';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case 'clear':
        await dbMaintenance.clearAllData();
        return NextResponse.json({
          success: true,
          message: 'All database data cleared successfully'
        });

      case 'info':
        const info = await dbMaintenance.getDatabaseInfo();
        return NextResponse.json({
          success: true,
          data: info
        });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }

  } catch (error: any) {
    console.error('Database maintenance error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        details: 'Failed to execute database maintenance operation'
      },
      { status: 500 }
    );
  }
}
