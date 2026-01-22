import { deviceFeaturesDB } from '@/lib/database';

export interface FeatureData {
  src: string;
  alt: string;
  title: string;
}

export interface GalleryData {
  src: string;
  alt: string;
}

/**
 * Service untuk menangani penyimpanan device features dan gallery
 * Memisahkan logic database operations dari DeviceScraper
 */
export class DeviceFeatureService {

  /**
   * Simpan device features ke database
   */
  async saveDeviceFeatures(deviceId: string, features: FeatureData[]): Promise<number> {
    try {
      if (!features || features.length === 0) {
        console.log(`⚠️ No features to save for device ${deviceId}`);
        return 0;
      }



      const featuresToSave = features.map(f => ({
        deviceId,
        src: f.src,
        alt: f.alt,
        title: f.title
      }));

      const featuresSaved = await deviceFeaturesDB.saveDeviceFeatures(deviceId, featuresToSave);
      console.log(`✅ Saved ${featuresSaved} features for device ${deviceId}`);

      return featuresSaved;
    } catch (error) {
      console.error(`❌ Failed to save features for device ${deviceId}:`, error);
      throw error;
    }
  }

  /**
   * Simpan device gallery ke database
   * Note: Gallery data biasanya disimpan sebagai metadata, bukan sebagai tabel terpisah
   */
  async saveDeviceGallery(deviceId: string, gallery: GalleryData[]): Promise<number> {
    try {
      if (!gallery || gallery.length === 0) {
        console.log(`⚠️ No gallery images to save for device ${deviceId}`);
        return 0;
      }



      // Gallery biasanya disimpan sebagai JSON di kolom devices.gallery atau tabel terpisah
      // Untuk saat ini, kita log saja karena implementasi tergantung struktur database
      console.log(`📝 Gallery data for device ${deviceId}:`, gallery.slice(0, 3));

      // TODO: Implement actual gallery storage based on database schema
      // This might involve:
      // 1. Storing as JSON in devices.gallery column
      // 2. Creating separate gallery table
      // 3. Storing in device_images table

      return gallery.length;
    } catch (error) {
      console.error(`❌ Failed to process gallery for device ${deviceId}:`, error);
      throw error;
    }
  }

  /**
   * Validasi dan clean feature data
   */
  validateFeatureData(features: FeatureData[]): FeatureData[] {
    return features.filter(feature =>
      feature &&
      typeof feature.src === 'string' &&
      feature.src.trim().length > 0
    ).map(feature => ({
      src: feature.src.trim(),
      alt: (feature.alt || '').trim(),
      title: (feature.title || '').trim()
    }));
  }

  /**
   * Validasi dan clean gallery data
   */
  validateGalleryData(gallery: GalleryData[]): GalleryData[] {
    return gallery.filter(image =>
      image &&
      typeof image.src === 'string' &&
      image.src.trim().length > 0
    ).map(image => ({
      src: image.src.trim(),
      alt: (image.alt || '').trim()
    }));
  }
}
