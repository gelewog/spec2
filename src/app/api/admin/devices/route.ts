import { NextResponse } from 'next/server';
import { devicesPrisma, websitePrisma } from '@/lib/database';

// Add new device (Quick Action)
export async function POST(request: Request) {
  try {
    const body = await request.json();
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
      keyFeatures,
      category = 'regular',
      status = 'new'
    } = body;

    // Validate required fields
    if (!name || !brand || !brandId) {
      return NextResponse.json(
        { success: false, error: 'Required fields: name, brand, brandId' },
        { status: 400 }
      );
    }

    // Ensure brand exists
    let brandRecord = await devicesPrisma.brand.findUnique({
      where: { brandId }
    });

    if (!brandRecord) {
      brandRecord = await devicesPrisma.brand.create({
        data: {
          name: brand,
          brandId,
          deviceCount: 1
        }
      });
    } else {
      // Increment device count
      await devicesPrisma.brand.update({
        where: { brandId },
        data: { deviceCount: { increment: 1 } }
      });
    }

    // Create device record
    const newDevice = await devicesPrisma.device.create({
      data: {
        deviceName: name,
        brand,
        brandId,
        model: name.replace(brand, '').trim(),
        releaseDate: releaseDate ? new Date(releaseDate) : null,
        deviceCategory: 'Smartphone',
        mainImageUrl: image || null,
        mainImageAlt: name,
        price: price || null,
        marketPrice: marketPrice || null,
        availability: availability || 'Available',
        rating: rating || 0,
        reviewCount: reviewCount || 0,
        category,
        status,
        has5G: keyFeatures?.display?.includes('5G') || false,
        popular: category === 'new',
        isActive: true,
        scrapedFrom: 'manual',
        scrapedAt: new Date()
      },
      include: {
        brandRef: true,
        features: true,
        keyFeatures: true,
        gallery: true
      }
    });

    // Add key features if provided
    if (keyFeatures) {
      const keyFeaturePromises = Object.entries(keyFeatures).map(([type, value]) =>
        devicesPrisma.deviceKeyFeature.create({
          data: {
            deviceId: newDevice.id,
            featureType: type,
            value: String(value)
          }
        })
      );
      await Promise.all(keyFeaturePromises);
    }

    // Add activity log entry (website database)
    await websitePrisma.activity.create({
      data: {
        type: 'device',
        description: `Added new device: ${name}`,
        userName: 'Admin'
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Device added successfully',
      device: newDevice
    });

  } catch (error) {
    console.error('Error adding device:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add device' },
      { status: 500 }
    );
  } finally {
    await devicesPrisma.$disconnect();
    await websitePrisma.$disconnect();
  }
}

// Get all devices
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const brand = searchParams.get('brand');
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {
      isActive: true
    };

    if (brand) {
      where.brandId = brand;
    }

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { deviceName: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
        { model: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Get devices with related data
    const devices = await devicesPrisma.device.findMany({
      where,
      include: {
        brandRef: true,
        features: true,
        keyFeatures: true,
        gallery: {
          orderBy: { imageOrder: 'asc' },
          take: 1 // Just get the first image for list view
        },
        _count: {
          select: {
            specsSections: true,
            gallery: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    });

    // Get total count
    const total = await devicesPrisma.device.count({ where });

    // Transform data to match existing API structure
    const transformedDevices = devices.map(device => ({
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
      galleryCount: device._count.gallery,
      specsCount: device._count.specsSections
    }));

    return NextResponse.json({
      success: true,
      devices: transformedDevices,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching devices:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch devices' },
      { status: 500 }
    );
  } finally {
    await devicesPrisma.$disconnect();
  }
}
