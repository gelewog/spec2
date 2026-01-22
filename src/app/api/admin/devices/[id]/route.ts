import { NextResponse } from 'next/server';
import { devicesDB, deviceFeaturesDB, deviceSpecificationsDB, galleryDB, activitiesDB } from '@/lib/database';

interface KeyFeature {
  featureType: string;
  value: string;
}

// Get device by ID with full details
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deviceId = parseInt(id);

    if (isNaN(deviceId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid device ID' },
        { status: 400 }
      );
    }

    // Get device by integer ID (database primary key)
    const device = await devicesDB.findDeviceById(deviceId.toString());

    if (!device) {
      return NextResponse.json(
        { success: false, error: 'Device not found' },
        { status: 404 }
      );
    }

    // Get additional data
    const features = await deviceFeaturesDB.getDeviceFeatures(device.deviceId);
    const specifications = await deviceSpecificationsDB.getDeviceSpecifications(device.id);
    const gallery = await galleryDB.getGalleryImages(parseInt(device.deviceId));

    // Group specifications by section
    const specsGrouped: { [sectionName: string]: { [key: string]: string } } = {};
    specifications.forEach(spec => {
      if (!specsGrouped[spec.sectionName]) {
        specsGrouped[spec.sectionName] = {};
      }
      specsGrouped[spec.sectionName][spec.specKey] = spec.specValue;
    });

    // Extract key features from specifications or features
    const keyFeatures: Record<string, string> = {};
    // Try to extract from specs first, then from features
    Object.entries(specsGrouped).forEach(([section, specs]) => {
      if (section.toLowerCase().includes('network')) {
        if (specs.technology) keyFeatures.network = specs.technology;
        if (specs.bands) keyFeatures.network = `${specs.technology || 'GSM'} / ${specs.bands}`;
      }
      if (section.toLowerCase().includes('launch') || section.toLowerCase().includes('release')) {
        if (specs.announced) keyFeatures.launch = specs.announced;
        if (specs.status) keyFeatures.availability = specs.status;
      }
      if (section.toLowerCase().includes('body') || section.toLowerCase().includes('dimensions')) {
        if (specs.dimensions) keyFeatures.body = specs.dimensions;
        if (specs.weight) keyFeatures.body = specs.weight;
      }
    });

    // Extract from device specs string if available
    if (device.specs) {
      const specsParts = device.specs.split(',');
      specsParts.forEach(part => {
        const [key, value] = part.split(':').map(s => s.trim());
        if (key && value) {
          keyFeatures[key.toLowerCase()] = value;
        }
      });
    }

    // Transform data to match existing API structure
    const transformedDevice = {
      id: device.id,
      deviceId: device.deviceId,
      name: device.name,
      brand: device.brand,
      model: device.model,
      specs: device.specs,
      image: device.imageUrl || gallery[0]?.src || 'https://via.placeholder.com/300x400.jpg?text=No+Image',
      keyFeatures,
      category: 'new', // Default category
      status: 'active', // Default status
      has5G: device.specs?.includes('5G') || false,
      popular: false, // Default
      scrapedFrom: 'database', // Default
      scrapedAt: device.updatedAt || device.createdAt,

      // Additional detailed data
      features: features.map((f: any) => ({
        id: f.id,
        name: f.title,
        iconUrl: f.src,
        iconAlt: f.alt,
        title: f.title
      })),

      gallery: gallery.map((g: any) => ({
        id: g.id,
        imageUrl: g.src,
        thumbnailUrl: g.src,
        bigImageUrl: g.big_src,
        altText: g.alt,
        title: g.title,
        order: 0
      })),

      detailedSpecs: Object.entries(specsGrouped).map(([sectionName, specs]) => ({
        id: sectionName,
        name: sectionName,
        items: Object.entries(specs).map(([key, value]) => ({
          id: `${sectionName}-${key}`,
          key,
          value
        }))
      }))
    };

    return NextResponse.json({
      success: true,
      device: transformedDevice
    });

  } catch (error) {
    console.error('Error fetching device:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch device' },
      { status: 500 }
    );
  }
}

// Update device
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deviceId = parseInt(id);
    const body = await request.json();

    if (isNaN(deviceId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid device ID' },
        { status: 400 }
      );
    }

    const {
      name,
      brand,
      model,
      specs,
      image,
      keyFeatures,
      category,
      status
    } = body;

    // Update device using database function
    const updatedDevice = await devicesDB.updateDevice(
      name, // Using name as identifier for now, but should use ID
      {
        brand,
        model,
        specs,
        imageUrl: image,
        updatedAt: new Date().toISOString()
      }
    );

    // Save key features if provided (as specifications)
    if (keyFeatures) {
      const specifications = Object.entries(keyFeatures).map(([key, value]) => ({
        deviceId: updatedDevice.id,
        sectionName: 'Key Features',
        specKey: key,
        specValue: String(value)
      }));

      await deviceSpecificationsDB.saveDeviceSpecifications(updatedDevice.id, specifications);
    }

    // Add activity log entry
    await activitiesDB.createActivity({
      type: 'device',
      description: `Updated device: ${name}`,
      userName: 'Admin'
    });

    return NextResponse.json({
      success: true,
      message: 'Device updated successfully',
      device: updatedDevice
    });

  } catch (error) {
    console.error('Error updating device:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update device' },
      { status: 500 }
    );
  }
}

// Delete device (soft delete)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deviceId = parseInt(id);

    if (isNaN(deviceId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid device ID' },
        { status: 400 }
      );
    }

    // Get device info before deletion for activity log
    const device = await devicesDB.findDeviceById(deviceId.toString());

    if (!device) {
      return NextResponse.json(
        { success: false, error: 'Device not found' },
        { status: 404 }
      );
    }

    // For soft delete, we can either:
    // 1. Update a status field if it exists
    // 2. Delete the record entirely
    // Since the original code used soft delete, let's implement it

    // Note: The current devicesDB doesn't have a soft delete function
    // We'll need to add this functionality or use direct SQL

    // For now, we'll mark as deleted by updating with a special status
    // This is a temporary solution until the database schema supports soft deletes

    await devicesDB.updateDevice(device.name, {
      specs: `${device.specs || ''} [DELETED]`.trim(),
      updatedAt: new Date().toISOString()
    });

    // Add activity log entry
    await activitiesDB.createActivity({
      type: 'device',
      description: `Soft deleted device: ${device.name}`,
      userName: 'Admin'
    });

    return NextResponse.json({
      success: true,
      message: 'Device deleted successfully (soft delete)'
    });

  } catch (error) {
    console.error('Error deleting device:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete device' },
      { status: 500 }
    );
  }
}