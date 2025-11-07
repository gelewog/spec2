import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get device by ID with full details
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const deviceId = parseInt(params.id);

    if (isNaN(deviceId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid device ID' },
        { status: 400 }
      );
    }

    // Get device with all related data
    const device = await prisma.device.findUnique({
      where: { id: deviceId },
      include: {
        brandRef: true,
        features: {
          orderBy: { id: 'asc' }
        },
        keyFeatures: true,
        specsSections: {
          include: {
            specs: {
              orderBy: { specOrder: 'asc' }
            }
          },
          orderBy: { sectionOrder: 'asc' }
        },
        gallery: {
          orderBy: { imageOrder: 'asc' }
        }
      }
    });

    if (!device) {
      return NextResponse.json(
        { success: false, error: 'Device not found' },
        { status: 404 }
      );
    }

    // Transform data to match existing API structure
    const transformedDevice = {
      id: device.id,
      name: device.deviceName,
      brand: device.brand,
      brandId: device.brandId,
      releaseDate: device.releaseDate?.toISOString().split('T')[0],
      price: device.price,
      marketPrice: device.marketPrice,
      availability: device.availability,
      rating: device.rating,
      reviewCount: device.reviewCount,
      image: device.mainImageUrl || device.gallery[0]?.imageUrl || 'https://via.placeholder.com/300x400.jpg?text=No+Image',
      keyFeatures: device.keyFeatures.reduce((acc: Record<string, string>, kf) => {
        acc[kf.featureType] = kf.value;
        return acc;
      }, {}),
      specs: {
        ram: device.keyFeatures.find(kf => kf.featureType === 'ram')?.value || 'Unknown',
        storage: device.keyFeatures.find(kf => kf.featureType === 'storage')?.value || 'Unknown',
        camera: device.keyFeatures.find(kf => kf.featureType === 'camera')?.value || 'Unknown',
        os: device.keyFeatures.find(kf => kf.featureType === 'os')?.value || 'Unknown',
        network: {
          technology: 'GSM / HSPA / LTE / 5G',
          bands: 'Various'
        },
        launch: {
          announced: device.releaseDate?.toLocaleDateString() || 'Unknown',
          status: device.availability
        },
        body: {
          dimensions: 'Unknown',
          weight: 'Unknown',
          build: 'Unknown'
        }
      },
      category: device.category,
      status: device.status,
      has5G: device.has5G,
      popular: device.popular,
      scrapedFrom: device.scrapedFrom,
      scrapedAt: device.scrapedAt,

      // Additional detailed data
      features: device.features.map(f => ({
        id: f.id,
        name: f.featureName,
        iconUrl: f.iconUrl,
        iconAlt: f.iconAlt,
        title: f.title
      })),

      gallery: device.gallery.map(g => ({
        id: g.id,
        imageUrl: g.imageUrl,
        thumbnailUrl: g.thumbnailUrl,
        bigImageUrl: g.bigImageUrl,
        altText: g.altText,
        title: g.title,
        order: g.imageOrder
      })),

      detailedSpecs: device.specsSections.map(section => ({
        id: section.id,
        name: section.sectionName,
        items: section.specs.map(spec => ({
          id: spec.id,
          key: spec.specKey,
          value: spec.specValue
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
  } finally {
    await prisma.$disconnect();
  }
}

// Update device
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const deviceId = parseInt(params.id);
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
      brandId,
      releaseDate,
      price,
      marketPrice,
      availability,
      rating,
      reviewCount,
      image,
      category,
      status,
      keyFeatures
    } = body;

    // Update device
    const updatedDevice = await prisma.device.update({
      where: { id: deviceId },
      data: {
        deviceName: name,
        brand,
        brandId,
        model: name.replace(brand, '').trim(),
        releaseDate: releaseDate ? new Date(releaseDate) : null,
        mainImageUrl: image,
        price,
        marketPrice,
        availability,
        rating,
        reviewCount,
        category,
        status,
        has5G: keyFeatures?.display?.includes('5G') || false,
        popular: category === 'new',
        updatedAt: new Date()
      },
      include: {
        brandRef: true,
        features: true,
        keyFeatures: true,
        gallery: true
      }
    });

    // Update key features if provided
    if (keyFeatures) {
      // Delete existing key features
      await prisma.deviceKeyFeature.deleteMany({
        where: { deviceId }
      });

      // Add new key features
      const keyFeaturePromises = Object.entries(keyFeatures).map(([type, value]) =>
        prisma.deviceKeyFeature.create({
          data: {
            deviceId,
            featureType: type,
            value: String(value)
          }
        })
      );
      await Promise.all(keyFeaturePromises);
    }

    // Add activity log entry
    await prisma.activity.create({
      data: {
        type: 'device',
        description: `Updated device: ${name}`,
        userName: 'Admin'
      }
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
  } finally {
    await prisma.$disconnect();
  }
}

// Delete device
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const deviceId = parseInt(params.id);

    if (isNaN(deviceId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid device ID' },
        { status: 400 }
      );
    }

    // Get device name for activity log
    const device = await prisma.device.findUnique({
      where: { id: deviceId },
      select: { deviceName: true, brandId: true }
    });

    if (!device) {
      return NextResponse.json(
        { success: false, error: 'Device not found' },
        { status: 404 }
      );
    }

    // Soft delete by setting isActive to false
    await prisma.device.update({
      where: { id: deviceId },
      data: { isActive: false }
    });

    // Decrement brand device count
    await prisma.brand.update({
      where: { brandId: device.brandId },
      data: { deviceCount: { decrement: 1 } }
    });

    // Add activity log entry
    await prisma.activity.create({
      data: {
        type: 'device',
        description: `Deleted device: ${device.deviceName}`,
        userName: 'Admin'
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Device deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting device:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete device' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
