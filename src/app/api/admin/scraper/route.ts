import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

// Temporary disabled: This route uses Prisma which is removed
// TODO: Migrate to direct MySQL queries when needed

export async function POST(request: Request) {
  return NextResponse.json({
    success: false,
    error: 'This endpoint is temporarily disabled pending Prisma migration'
  }, { status: 503 });
}

export async function GET(request: Request) {
  return NextResponse.json({
    success: false,
    error: 'This endpoint is temporarily disabled pending Prisma migration'
  }, { status: 503 });
}
