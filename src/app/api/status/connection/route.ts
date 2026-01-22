import { NextResponse } from 'next/server';
import { getConnectionDetails } from '@/lib/connection';

export async function GET(request: Request) {
  try {
    const connectionDetails = await getConnectionDetails();

    // Return appropriate HTTP status based on connection
    const statusCode = connectionDetails.isConnected ? 200 : 503;

    return NextResponse.json({
      success: connectionDetails.isConnected,
      message: connectionDetails.isConnected
        ? 'Internet connection is available'
        : 'Internet connection is not available',
      data: {
        isConnected: connectionDetails.isConnected,
        latency: connectionDetails.latency,
        timestamp: connectionDetails.timestamp
      }
    }, { status: statusCode });

  } catch (error: any) {
    console.error('Connection status check error:', error);

    return NextResponse.json({
      success: false,
      message: 'Failed to check connection status',
      error: error.message,
      data: {
        isConnected: false,
        timestamp: new Date().toISOString()
      }
    }, { status: 500 });
  }
}

// Optional: POST endpoint for more detailed diagnostics
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { testUrls = [], timeout = 5000 } = body;

    const results = [];

    // Test default URLs plus any custom URLs provided
    const urlsToTest = [
      'https://www.google.com',
      'https://www.cloudflare.com',
      'https://1.1.1.1',
      ...testUrls
    ];

    for (const url of urlsToTest) {
      const startTime = Date.now();

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
          method: 'HEAD',
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; ConnectionChecker/1.0)'
          }
        });

        clearTimeout(timeoutId);
        const latency = Date.now() - startTime;

        results.push({
          url,
          reachable: response.ok,
          statusCode: response.status,
          latency,
          timestamp: new Date().toISOString()
        });

      } catch (error: any) {
        const latency = Date.now() - startTime;

        results.push({
          url,
          reachable: false,
          error: error.message,
          latency,
          timestamp: new Date().toISOString()
        });
      }
    }

    const overallConnected = results.some(result => result.reachable);

    return NextResponse.json({
      success: true,
      message: overallConnected
        ? 'Connection diagnostics completed'
        : 'No internet connection detected',
      data: {
        overallConnected,
        results,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error: any) {
    console.error('Connection diagnostics error:', error);

    return NextResponse.json({
      success: false,
      message: 'Failed to run connection diagnostics',
      error: error.message
    }, { status: 500 });
  }
}
