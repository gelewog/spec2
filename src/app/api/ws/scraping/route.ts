import { NextRequest } from 'next/server';

// WebSocket API route placeholder for scraping progress updates
// Note: Next.js App Router doesn't support WebSocket connections in API routes
// WebSocket connections are handled at the server level via server.js
export async function GET(request: NextRequest) {
  return new Response('WebSocket endpoint - connections handled at server level via server.js', {
    status: 200,
    headers: {
      'Content-Type': 'text/plain',
      'X-WebSocket-Support': 'server-level'
    }
  });
}

export async function POST(request: NextRequest) {
  return new Response('WebSocket endpoint - use GET for status', {
    status: 405,
    headers: { 'Content-Type': 'text/plain' }
  });
}

