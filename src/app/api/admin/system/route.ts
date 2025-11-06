import { NextResponse } from 'next/server';

// Mock system status data
const getMockSystemStatus = () => ({
  database: {
    status: 'online',
    connectionTime: '25ms',
    uptime: '99.9%',
    lastChecked: new Date().toISOString()
  },
  server: {
    status: 'online',
    uptime: '15d 4h 23m',
    memory: {
      used: 2.4,
      total: 8,
      percentage: 30
    },
    cpu: 15,
    loadAverage: [1.05, 1.12, 1.08]
  },
  backup: {
    lastBackup: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 24 hours ago
    status: 'completed',
    size: '1.2 GB',
    nextScheduled: new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString() // 12 hours from now
  },
  tasks: [
    {
      name: 'Price Scraper',
      status: 'running',
      nextRun: new Date(Date.now() + 1000 * 60 * 30).toISOString(), // 30 minutes from now
      frequency: 'Every 2 hours',
      lastRun: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() // 2 hours ago
    },
    {
      name: 'Content Updater',
      status: 'scheduled',
      nextRun: new Date(Date.now() + 1000 * 60 * 60 * 4).toISOString(), // 4 hours from now
      frequency: 'Daily at 02:00',
      lastRun: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString() // 20 hours ago
    },
    {
      name: 'Database Cleanup',
      status: 'idle',
      nextRun: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(), // 1 day from now
      frequency: 'Weekly on Sunday',
      lastRun: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString() // 5 days ago
    },
    {
      name: 'Log Archiver',
      status: 'scheduled',
      nextRun: new Date(Date.now() + 1000 * 60 * 60 * 2).toISOString(), // 2 hours from now
      frequency: 'Every 6 hours',
      lastRun: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString() // 4 hours ago
    }
  ]
});

export async function GET() {
  try {
    const systemStatus = getMockSystemStatus();

    return NextResponse.json({
      success: true,
      data: systemStatus
    });
  } catch (error) {
    console.error('Error fetching system status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch system status' },
      { status: 500 }
    );
  }
}

// Manual trigger for certain system actions (like running scraper immediately)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (!action) {
      return NextResponse.json(
        { success: false, error: 'Action is required' },
        { status: 400 }
      );
    }

    let response = {};

    switch (action) {
      case 'run-price-scraper':
        // Simulate starting the scraper
        response = {
          action: 'price-scraper-triggered',
          status: 'started',
          message: 'Price scraper execution started manually',
          timestamp: new Date().toISOString()
        };
        break;

      case 'run-database-cleanup':
        response = {
          action: 'database-cleanup-triggered',
          status: 'started',
          message: 'Database cleanup started manually',
          timestamp: new Date().toISOString()
        };
        break;

      case 'backup-database':
        response = {
          action: 'database-backup-triggered',
          status: 'started',
          message: 'Database backup started manually',
          timestamp: new Date().toISOString()
        };
        break;

      default:
        return NextResponse.json(
          { success: false, error: 'Unknown action' },
          { status: 400 }
        );
    }

    // In a real app, we would add this action to the activity log
    // await addActivity({
    //   type: 'system_action',
    //   description: `${action.replace('-', ' ')} triggered manually`,
    //   user: 'System Admin',
    //   userId: 'admin-system'
    // });

    return NextResponse.json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('Error performing system action:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to perform system action' },
      { status: 500 }
    );
  }
}
