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
 *           enum: [id, name, brand, model, createdAt, updatedAt, deviceId]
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
import { devicesDB, deviceFeaturesDB, deviceSpecificationsDB, galleryDB } from '@/lib/database';

// Function to transform scraped keys to database column names (same as scraper)
function transformKeyToDatabaseColumn(key: string): string {
  // Special case mapping for known problematic keys
  const specialMappings: Record<string, string> = {
    'Data Integrity': 'DataIntegrity',
    'Nominal Cell Capacity (1st cell)': 'NominalCellCapacity1stCell',
    'Nominal Cell Voltage (1st cell)': 'NominalCellVoltage1stCell',
    'Estimated Battery Life': 'EstimatedBatteryLife',
    'Estimated Average Current': 'EstimatedAverageCurrent'
  };

  if (specialMappings[key]) {
    return specialMappings[key];
  }

  // Default transformation: remove spaces and special characters, keep original case
  return key
    .replace(/\s+/g, '') // Remove spaces
    .replace(/\([^)]*\)/g, '') // Remove parenthetical content
    .replace(/[^a-zA-Z0-9]/g, ''); // Keep only alphanumeric (preserve case)
}

// Function to parse device specs from TEXT field into sections format
function parseDeviceSpecs(specsText: string): Array<{ name: string; itemsCount: number; preview: Array<{ key: string; value: string }> }> {
  if (!specsText || specsText.trim() === '') {
    return [];
  }

  const sections: Array<{ name: string; itemsCount: number; preview: Array<{ key: string; value: string }> }> = [];

  try {
    // Split by double newlines to get sections
    const sectionBlocks = specsText.split('\n\n').filter(block => block.trim() !== '');

    for (const block of sectionBlocks) {
      const lines = block.split('\n').filter(line => line.trim() !== '');

      if (lines.length === 0) continue;

      // First line is typically the section name (ends with ::)
      let sectionName = lines[0].replace(/::$/, '').trim();

      // Clean up section name - remove extra punctuation and normalize
      sectionName = sectionName.replace(/:$/, '').trim();

      // Transform section name to lowercase format for API response (remove spaces/symbols, lowercase)
      sectionName = transformKeyToDatabaseColumn(sectionName).toLowerCase();

      // If no section name marker, try to infer from content
     

      // Parse key-value pairs from remaining lines
      const items: Array<{ key: string; value: string }> = [];

      // Determine if we need to skip the first line (which contains the section name)
      const shouldSkipFirstLine = lines[0].includes('::');
      const startIndex = shouldSkipFirstLine ? 1 : 0;

      for (let i = startIndex; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line.includes(': ')) {
          const [key, ...valueParts] = line.split(': ');
          const value = valueParts.join(': ').trim();
          if (key && value) {
            // Transform key to database column name (remove spaces/symbols)
            const transformedKey = transformKeyToDatabaseColumn(key.trim());
            items.push({ key: transformedKey, value });
          }
        } else if (line.includes(':') && !line.includes(': ')) {
          // Handle cases like "Bluetooth: Bluetooth 4.2"
          const [key, ...valueParts] = line.split(':');
          const value = valueParts.join(':').trim();
          if (key && value) {
            // Transform key to database column name (remove spaces/symbols)
            const transformedKey = transformKeyToDatabaseColumn(key.trim());
            items.push({ key: transformedKey, value });
          }
        }
      }

      if (items.length > 0) {
        // Get first 3 items as preview
        const preview = items;

        sections.push({
          name: sectionName,
          itemsCount: items.length,
          preview
        });
      }
    }
  } catch (error) {
    console.warn('Error parsing device specs:', error);
    return [];
  }

  return sections;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const sortBy = searchParams.get('sortBy') || 'id';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Validate sortBy to prevent SQL injection
    const allowedSortFields = ['id', 'name', 'brand', 'model', 'createdAt', 'updatedAt', 'deviceId'];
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
    const rawDevices = await devicesDB.getDevices(limit, orderBy);

    // Enhance devices with scraped data structure to match fresh scraping format
    const devices = await Promise.all(rawDevices.map(async (device: any) => {
      try {
        // Get features for this device
        const features = await deviceFeaturesDB.getDeviceFeatures(device.deviceId);

        // Parse specifications from the specs TEXT field
        const sections = parseDeviceSpecs(device.specs || '');

        // Get features count - use features table if available, otherwise estimate from sections
        const featuresCount = features.length > 0 ? features.length : sections.reduce((count: number, section: any) => {
          // Count features in sections that typically contain features
          if (section.name.toLowerCase().includes('feature') ||
              section.name.toLowerCase().includes('platform') ||
              section.name.toLowerCase().includes('connectivity')) {
            return count + section.itemsCount;
          }
          return count;
        }, 0);

        // Get gallery images
        const galleryImages = await galleryDB.getGalleryImages(parseInt(device.deviceId));

        // Convert gallery images to the format expected by the UI
        const gallery = galleryImages.length > 0 ? {
          images: galleryImages.map(img => ({
            src: img.src,
            alt: img.alt,
            href: img.href,
            title: img.title,
            big_src: img.big_src
          }))
        } : {};

        // Return device in the same format as fresh scraping
        return {
          id: device.id,
          deviceId: parseInt(device.deviceId),
          name: device.name,
          deviceName: device.name,
          status: "database",
          brand: device.brand,
          model: device.model,
          featuresCount: features.length,
          sectionsCount: sections.length,
          galleryCount: galleryImages.length,
          savedToDatabase: true,
          savedToFiles: false,
          mainImage: {
            src: device.imageUrl || "",
            alt: device.name
          },
          features: features.map(f => ({
            src: f.src,
            alt: f.alt,
            title: f.title
          })),
          sections,
          gallery,
          createdAt: device.createdAt
        };
      } catch (error) {
        console.warn(`Error enhancing device ${device.id}:`, error);
        // Return basic device data if enhancement fails
        return {
          id: device.id,
          deviceId: parseInt(device.deviceId),
          name: device.name,
          deviceName: device.name,
          status: "database",
          brand: device.brand,
          model: device.model,
          featuresCount: 0,
          sectionsCount: 0,
          galleryCount: 0,
          savedToDatabase: true,
          savedToFiles: false,
          mainImage: {
            src: device.imageUrl || "",
            alt: device.name
          },
          features: [],
          sections: [],
          gallery: {},
          createdAt: device.createdAt
        };
      }
    }));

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
        details: error?.message || error?.toString() || 'Unknown error',
        stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
      },
      { status: 500 }
    );
  }
}
