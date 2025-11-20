import { NextResponse } from 'next/server';
import { devicesPrisma } from '@/lib/database';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const deviceId = params.id;

    if (!deviceId) {
      return NextResponse.json(
        { success: false, error: 'Device ID is required' },
        { status: 400 }
      );
    }

    // Fetch device from database
    const device = await devicesPrisma.device.findUnique({
      where: { id: deviceId },
    });

    if (!device) {
      return NextResponse.json(
        { success: false, error: 'Device not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      device: device,
    });

  } catch (error: any) {
    console.error('Error fetching device:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch device',
        details: error.message
      },
      { status: 500 }
    );
  }
}
