import { NextResponse } from 'next/server';
import { smartphones } from '@/app/mockData';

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
    if (!name || !brand || !brandId || !price) {
      return NextResponse.json(
        { success: false, error: 'Required fields: name, brand, brandId, price' },
        { status: 400 }
      );
    }

    // Create new device object
    const newDevice = {
      id: Date.now(), // In a real app, use proper ID generation
      name,
      brand,
      brandId,
      releaseDate: releaseDate || new Date().toISOString().split('T')[0],
      price,
      marketPrice: marketPrice || price,
      availability: availability || 'Available',
      rating: rating || 0,
      reviewCount: reviewCount || 0,
      image: image || 'https://via.placeholder.com/300x400.jpg?text=New+Device',
      keyFeatures: keyFeatures || {
        display: 'Unknown',
        chipset: 'Unknown',
        ram: 'Unknown',
        storage: 'Unknown',
        camera: 'Unknown',
        battery: 'Unknown',
        os: 'Unknown'
      },
      specs: {
        ram: keyFeatures?.ram || 'Unknown',
        storage: keyFeatures?.storage || 'Unknown',
        camera: keyFeatures?.camera || 'Unknown',
        os: keyFeatures?.os || 'Unknown',
        network: {
          technology: 'Unknown',
          bands: 'Unknown'
        },
        launch: {
          announced: releaseDate || new Date().toLocaleDateString(),
          status: availability || 'Available'
        },
        body: {
          dimensions: 'Unknown',
          weight: 'Unknown',
          build: 'Unknown'
        }
      },
      category,
      status,
      has5G: keyFeatures?.display?.includes('5G') || false,
      popular: category === 'new'
    };

    // In a real app, save to database
    // await saveDevice(newDevice);

    // Add activity log entry
    // await addActivity({
    //   type: 'device',
    //   description: `Added new device: ${name}`,
    //   user: 'Admin',
    //   userId: 'admin'
    // });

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
  }
}
