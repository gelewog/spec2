import { createDeviceWithId } from '@/lib/database';
import crypto from 'crypto';

export interface DeviceRecord {
  deviceId: string;  // Original deviceId dari URL parameter
  name: string;      // Nama lengkap device
  brand: string;     // Brand (dari nama)
  model: string;     // Model (dari nama)
  specs: string;     // Specs dalam format text
  imageUrl: string;  // URL main image
}

/**
 * Service untuk menangani operasi database devices table
 * Memisahkan logic device data operations dari DeviceScraper
 */
export class DeviceDataService {

  /**
   * Simpan atau update device record
   */
  async saveDeviceRecord(deviceId: string, deviceData: DeviceRecord): Promise<any> {
    try {
      // Generate deterministic UUID based on device type and ID
      const deterministicUuid = this.generateDeterministicUuid(deviceId);

      // Create or update device with the deterministic UUID as primary key
      const device = await createDeviceWithId(deterministicUuid, {
        deviceId: deviceData.deviceId,
        name: deviceData.name,
        brand: deviceData.brand,
        model: deviceData.model,
        specs: deviceData.specs,
        imageUrl: deviceData.imageUrl
      });

     // console.log(`✅ Device ${deviceData.name} saved with consistent ID: ${device.id}`); //
      return device;

    } catch (error) {
      console.error(`❌ Failed to save device record for ${deviceId}:`, error);
      throw error;
    }
  }

  /**
   * Extract brand dan model dari device name
   */
  extractBrandAndModel(deviceName: string): { brand: string; model: string } {
    const cleanedName = deviceName.trim();

    // Handle edge cases for device names
    if (!cleanedName || cleanedName.length === 0) {
      return { brand: 'Unknown', model: 'Unknown Device' };
    }

    // Split by common separators
    let nameParts = cleanedName.split(' ');

    // Handle special cases where first word might not be brand
    const firstWord = nameParts[0].toLowerCase();

    // If first word is a number or common prefix, try second word as brand
    if (/^\d+$/.test(firstWord) || ['the', 'a', 'an'].includes(firstWord)) {
      if (nameParts.length > 1) {
        nameParts = nameParts.slice(1);
      }
    }

    const brand = nameParts[0] || 'Unknown';
    const model = nameParts.slice(1).join(' ') || cleanedName;

    // Ensure we never return empty strings
    return {
      brand: brand.trim() || 'Unknown',
      model: model.trim() || cleanedName
    };
  }

  /**
   * Validasi dan clean device data
   */
  validateDeviceData(deviceData: Partial<DeviceRecord>): DeviceRecord {
    const name = deviceData.name?.trim();
    if (!name || name.length === 0) {
      throw new Error('Device name is required and cannot be empty');
    }

    const { brand, model } = this.extractBrandAndModel(name);

    return {
      deviceId: deviceData.deviceId || '',
      name,
      brand,
      model,
      specs: deviceData.specs || '',
      imageUrl: deviceData.imageUrl || ''
    };
  }

  /**
   * Generate deterministic UUID untuk device
   */
  private generateDeterministicUuid(deviceId: string): string {
    // Create deterministic UUID with device prefix
    const hash = crypto.createHash('md5').update(`device_${deviceId}`).digest('hex');
    // Convert to UUID format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-4${hash.substring(13, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
  }

  /**
   * Convert sections data to specs string
   */
  sectionsToSpecsString(sections: any[]): string {
    return sections
      .map(section =>
        `${section.name}:\n${section.items?.map((item: any) => `  ${item.key}: ${item.value}`).join('\n') || ''}`
      )
      .join('\n\n');
  }
}
