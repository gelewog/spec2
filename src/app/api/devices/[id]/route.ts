import { NextResponse } from 'next/server';
import { devicesDB, pool, deviceFeaturesDB } from '@/lib/database';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: deviceId } = await params;

    if (!deviceId) {
      return NextResponse.json(
        { success: false, error: 'Device ID is required' },
        { status: 400 }
      );
    }

    // Fetch device from database - try UUID first, then deviceId
    let device = await devicesDB.findDeviceById(deviceId);

    // If not found by UUID, try searching by deviceId field (for historical logs compatibility)
    if (!device) {
      // Check if this looks like a UUID (36 chars with dashes) or a numeric ID
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(deviceId);

      if (!isUUID) {
        // Try finding by deviceId field for backward compatibility with historical logs
        const connection = await pool.getConnection();
        try {
          const [rows] = await connection.execute(`
            SELECT * FROM devices WHERE deviceId = ?
          `, [deviceId]);

          device = (rows as any[]).length > 0 ? (rows as any[])[0] : null;
        } finally {
          connection.release();
        }
      }
    }

    if (!device) {
      return NextResponse.json(
        { success: false, error: 'Device not found' },
        { status: 404 }
      );
    }

    // Fetch additional data to match /api/scraper/devices structure
    const deviceUUID = device.id;

    // Fetch features
    let features: Array<{src: string, alt: string, title: string}> = [];
    try {
      features = await deviceFeaturesDB.getDeviceFeatures(device.deviceId);
    } catch (error) {
      console.warn('Could not fetch device features:', error);
    }

    // Fetch gallery images
    let gallery: Array<{src: string, alt: string}> = [];
    try {
      const connection = await pool.getConnection();
      try {
        const [galleryRows] = await connection.execute(`
          SELECT src, alt FROM gallery WHERE device_id = ? ORDER BY created_at ASC
        `, [parseInt(device.deviceId)]);

        gallery = (galleryRows as any[]).map(row => ({
          src: row.src, // Keep original gallery image URLs
          alt: row.alt
        }));
      } finally {
        connection.release();
      }
    } catch (error) {
      console.warn('Could not fetch gallery images:', error);
    }

    // Parse specs into sections (reverse engineer from stored format)
    const sections: Array<{name: string, itemsCount: number, preview: Array<{key: string, value: string}>}> = [];
    try {
      if (device.specs) {
        const specsLines = device.specs.split('\n');
        let currentSection: {name: string, itemsCount: number, preview: Array<{key: string, value: string}>} | null = null;

        for (const line of specsLines) {
          const trimmedLine = line.trim();
          if (!trimmedLine) continue;

          // Check if this is a section header (ends with ::)
          if (trimmedLine.includes('::')) {
            // Save previous section if exists
            if (currentSection && currentSection.preview.length > 0) {
              sections.push(currentSection);
            }

            // Start new section
            const sectionName = trimmedLine.replace('::', '').trim();
            currentSection = {
              name: sectionName.toLowerCase().replace(/:/g, '').replace(/[^a-z0-9]/g, '').trim(),
              itemsCount: 0,
              preview: []
            };
          } else if (currentSection && trimmedLine.includes(':')) {
            // This is a key-value pair
            const colonIndex = trimmedLine.indexOf(':');
            if (colonIndex > 0) {
              const key = trimmedLine.substring(0, colonIndex).trim();
              const value = trimmedLine.substring(colonIndex + 1).trim();

              currentSection.itemsCount++;
              // Store all items in preview, not limited to first few
              currentSection.preview.push({ key, value });
            }
          }
        }

        // Add the last section
        if (currentSection && currentSection.preview.length > 0) {
          sections.push(currentSection);
        }
      }
    } catch (error) {
      console.warn('Could not parse device specs into sections:', error);
    }

    // Return consistent structure matching /api/scraper/devices
    return NextResponse.json({
      success: true,
      message: `Device ${device.name} retrieved successfully`,
      data: {
        id: device.id,
        deviceId: parseInt(device.deviceId),
        name: device.name,
        deviceName: device.name,
        status: "database",
        brand: device.brand,
        model: device.model,
        featuresCount: features.length,
        sectionsCount: sections.length,
        galleryCount: gallery.length,
        savedToDatabase: true,
        savedToFiles: false,
        mainImage: {
          src: device.imageUrl,
          alt: device.name
        },
        features: features,
        sections: sections,
        gallery: gallery,
        createdAt: device.createdAt,
        updatedAt: device.updatedAt
      }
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
