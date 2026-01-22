import { NextResponse } from 'next/server';
import { deviceFeaturesDB, devicesDB } from '@/lib/database';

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

    // First try to fetch features from device_features table
    let features: Array<{src: string, alt: string, title: string}> = [];
    const dbFeatures = await deviceFeaturesDB.getDeviceFeatures(deviceId);

    // Normalize features to consistent format (remove database fields)
    if (dbFeatures && dbFeatures.length > 0) {
      features = dbFeatures.map(feature => ({
        src: feature.src,
        alt: feature.alt,
        title: feature.title
      }));
    }

    // If no features found in device_features table, try to extract from device specs
    if (!features || features.length === 0) {
      console.log(`No features found in device_features table for ${deviceId}, trying to extract from specs...`);

      // Get device specs from devices table
      const device = await devicesDB.findDeviceById(deviceId);
      if (device && device.specs) {
        features = extractFeaturesFromSpecs(device.specs, deviceId);
        console.log(`Extracted ${features.length} features from device specs`);
      }
    }

    return NextResponse.json({
      success: true,
      features: features || [],
    });

  } catch (error: any) {
    console.error('Error fetching device features:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch device features',
        details: error.message
      },
      { status: 500 }
    );
  }
}

// Function to extract features from device specs string
function extractFeaturesFromSpecs(specs: string, deviceId: string): Array<{src: string, alt: string, title: string}> {
  const features: Array<{src: string, alt: string, title: string}> = [];

  // Common feature patterns found in PhoneDB specs
  const featurePatterns = [
    // Platform features
    { pattern: /Platform:\s*(.+?)(?:\n|$)/i, icon: 'android', title: 'Platform' },
    { pattern: /Operating System:\s*(.+?)(?:\n|$)/i, icon: 'android', title: 'Platform' },

    // Audio features
    { pattern: /Audio Output:\s*(.+?)(?:\n|$)/i, icon: 'audio_jack', title: 'Audio Output' },

    // Cellular features
    { pattern: /Supported Cellular Bands:\s*(.+?)(?:\n|$)/i, icon: 'gsm', title: 'Supported Cellular Bands' },
    { pattern: /Supported Cellular Data Links:\s*(.+?)(?:\n|$)/i, icon: 'gprs', title: 'Supported Cellular Data Links' },
    { pattern: /Dual Cellular Network Operation/i, icon: 'dual_sim', title: 'Dual Cellular Network Operation' },

    // Connectivity features
    { pattern: /Expansion Interfaces:\s*(.+?)(?:\n|$)/i, icon: 'memory_card', title: 'Expansion Interfaces' },
    { pattern: /USB:\s*(.+?)(?:\n|$)/i, icon: 'usb3', title: 'USB' },
    { pattern: /USB Services:\s*(.+?)(?:\n|$)/i, icon: 'usb_otg', title: 'USB Services' },
    { pattern: /USB Connector:\s*(.+?)(?:\n|$)/i, icon: 'usb_c', title: 'USB Connector' },
    { pattern: /Bluetooth/i, icon: 'bluetooth', title: 'Bluetooth' },
    { pattern: /Wireless LAN/i, icon: 'wlan', title: 'Wireless LAN' },
    { pattern: /NFC/i, icon: 'nfc', title: 'NFC' },
    { pattern: /FM Radio Receiver/i, icon: 'fm', title: 'FM Radio Receiver' },

    // Navigation features
    { pattern: /Supported GPS protocol/i, icon: 'gps', title: 'Supported GPS protocol(s)' },
    { pattern: /Supported GLONASS protocol/i, icon: 'glonass', title: 'Supported GLONASS protocol(s)' },
    { pattern: /Supported BeiDou system/i, icon: 'bds', title: 'Supported BeiDou system (BDS)' },

    // Camera features
    { pattern: /(\d+\.?\d*)\s*MP camera/i, icon: 'cam', title: '$1 MP camera' },
    { pattern: /(\d+\.?\d*)\s*MP sec\. cam/i, icon: 'cam2', title: '$1 MP sec. cam' },
    { pattern: /(\d+\.?\d*)\s*MP aux\. cam/i, icon: 'cam_dual', title: '$1 MP aux. cam' },

    // Sensors
    { pattern: /Built-in compass/i, icon: 'compass', title: 'Built-in compass' },
    { pattern: /Built-in accelerometer/i, icon: 'acc', title: 'Built-in accelerometer' },
    { pattern: /Built-in gyroscope/i, icon: 'gyro', title: 'Built-in gyroscope' },
    { pattern: /Additional sensors:\s*(.+?)(?:\n|$)/i, icon: 'barometer', title: 'Additional sensors' },

    // Protection
    { pattern: /Protection from liquids:\s*(.+?)(?:\n|$)/i, icon: 'waterproof', title: 'Protection from liquids' },

    // Battery
    { pattern: /Wireless Charging/i, icon: 'wlc', title: 'Wireless Charging' },
  ];

  for (const { pattern, icon, title } of featurePatterns) {
    const match = specs.match(pattern);
    if (match) {
      const value = match[1] || match[0];
      features.push({
        src: `icons/32x32/${icon}.gif`,
        alt: `${title}: ${value}`,
        title: title
      });
    }
  }

  return features;
}
