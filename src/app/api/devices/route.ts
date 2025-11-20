/**
 * @swagger
 * /api/devices:
 *   get:
 *     tags:
 *       - Devices
 *     summary: Get devices list
 *     description: Retrieve a paginated list of devices with sorting options
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of devices to retrieve (1-100)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [id, name, brand, model, createdAt, updatedAt]
 *           default: id
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Devices retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 devices:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                         description: Device unique identifier
 *                       name:
 *                         type: string
 *                         description: Device display name
 *                       brand:
 *                         type: string
 *                         description: Device brand
 *                       model:
 *                         type: string
 *                         description: Device model
 *                       deviceId:
 *                         type: string
 *                         description: External device identifier
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         description: Device creation timestamp
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         description: Device last update timestamp
 *                 count:
 *                   type: integer
 *                   description: Number of devices returned
 *             example:
 *               success: true
 *               devices:
 *                 - id: "550e8400-e29b-41d4-a716-446655440000"
 *                   name: "iPhone 15 Pro"
 *                   brand: "Apple"
 *                   model: "iPhone 15 Pro"
 *                   deviceId: "apple_iphone_15_pro"
 *                   createdAt: "2024-01-15T10:30:00Z"
 *                   updatedAt: "2024-01-15T10:30:00Z"
 *               count: 1
 *       400:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
import { NextResponse } from 'next/server';
import { devicesPrisma } from '@/lib/database';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const sortBy = searchParams.get('sortBy') || 'id';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Validate sortBy to prevent SQL injection
    const allowedSortFields = ['id', 'name', 'brand', 'model', 'createdAt', 'updatedAt'];
    if (!allowedSortFields.includes(sortBy)) {
      return NextResponse.json(
        { success: false, error: 'Invalid sort field' },
        { status: 400 }
      );
    }

    // Validate sortOrder
    if (!['asc', 'desc'].includes(sortOrder)) {
      return NextResponse.json(
        { success: false, error: 'Invalid sort order' },
        { status: 400 }
      );
    }

    // Build orderBy object
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    // Fetch devices from database
    const devices = await devicesPrisma.device.findMany({
      take: limit,
      orderBy: orderBy,
      select: {
        id: true,
        name: true,
        brand: true,
        model: true,
        deviceId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      devices: devices,
      count: devices.length,
    });

  } catch (error: any) {
    console.error('Error fetching devices:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch devices',
        details: error.message
      },
      { status: 500 }
    );
  }
}
