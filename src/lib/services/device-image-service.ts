import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import https from 'https';

export interface ImageData {
  src: string;
  alt: string;
}

export interface DownloadResult {
  success: boolean;
  downloaded: number;
  skipped: number;
  failed: number;
  total: number;
  errors: Array<{ url: string; error: string }>;
}

export interface ImageDownloadResult {
  success: boolean;
  error?: string;
  skipped?: boolean;
  localPath?: string;
}

/**
 * Service untuk menangani download dan processing gambar device
 * Memisahkan logic image processing dari DeviceScraper
 */
export class DeviceImageService {
  private baseUrl = 'https://phonedb.net';

  /**
   * Download gambar utama device
   */
  async downloadMainImage(deviceId: string, mainImageUrl: string): Promise<ImageDownloadResult> {
    const result: ImageDownloadResult = { success: true, skipped: false };

    try {
      const imagesDir = path.join(process.cwd(), 'public', 'img');

      // Ensure images directory exists
      if (!fs.existsSync(imagesDir)) {
        fs.mkdirSync(imagesDir, { recursive: true });
      }

      // Use original filename from URL
      const originalFilename = path.basename(mainImageUrl);
      const savePath = path.join(imagesDir, originalFilename);

      // Check if file already exists
      if (fs.existsSync(savePath)) {
        result.success = true;
        result.skipped = true;
        result.localPath = `/img/${originalFilename}`;
        return result;
      }

      const fullImageUrl = this.processImageUrl(mainImageUrl);

      await this.downloadImageWithRetry(fullImageUrl, savePath);

      result.localPath = `/img/${originalFilename}`;

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      result.success = false;
      result.error = errorMsg;
    }

    return result;
  }

  /**
   * Download gallery images untuk device
   */
  async downloadGalleryImages(deviceId: string, galleryImages: ImageData[]): Promise<DownloadResult> {
    const result: DownloadResult = {
      success: true,
      downloaded: 0,
      skipped: 0,
      failed: 0,
      total: galleryImages.length,
      errors: []
    };

    const galleryDir = path.join(process.cwd(), 'public', 'img', 'gallery');

    // Ensure gallery directory exists
    if (!fs.existsSync(galleryDir)) {
      fs.mkdirSync(galleryDir, { recursive: true });
    }

    // Download gallery images (big images)
    for (const image of galleryImages) {
      try {
        // Convert to big image URL
        const bigSrc = image.src.replace('/gallery/', '/gallery/big/');
        const fullSrc = this.processImageUrl(bigSrc);
        const filename = path.basename(bigSrc);
        const savePath = path.join(galleryDir, filename);

        // Check if file already exists
        if (fs.existsSync(savePath)) {
          result.skipped++;
          continue;
        }

        await this.downloadImageWithRetry(fullSrc, savePath);

        result.downloaded++;
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        result.failed++;
        result.errors.push({
          url: image.src,
          error: errorMsg
        });
      }
    }

    result.success = result.failed === 0;
    return result;
  }

  /**
   * Process image URL - convert relative to absolute
   */
  private processImageUrl(imageUrl: string): string {
    if (!imageUrl) {
      return imageUrl;
    }

    // Convert relative URLs to absolute URLs
    let fullImageUrl = imageUrl;
    if (!imageUrl.startsWith('http')) {
      // Handle relative URLs by adding the base URL
      if (imageUrl.startsWith('/')) {
        fullImageUrl = `${this.baseUrl}${imageUrl}`;
      } else {
        fullImageUrl = `${this.baseUrl}/${imageUrl}`;
      }
    }

    return fullImageUrl;
  }

  /**
   * Download image dengan retry mechanism
   */
  private async downloadImageWithRetry(imageUrl: string, savePath: string): Promise<void> {
    const MAX_RETRIES = 3;
    let lastError: any = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        await this.downloadImage(imageUrl, savePath);
        return; // Success, exit retry loop
      } catch (error) {
        lastError = error;
        if (attempt === MAX_RETRIES) {
          throw error; // Re-throw on final attempt
        }
        // Wait before retry (exponential backoff)
        const delay = 2000 * attempt; // 2s, 4s, 6s
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }

  /**
   * Core image download function
   */
  private async downloadImage(imageUrl: string, savePath: string): Promise<void> {
    try {
      const response = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        timeout: 30000, // Increased timeout
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
          'Referer': 'https://phonedb.net/index.php'
        },
        httpsAgent: new https.Agent({
          rejectUnauthorized: false
        })
      });

      fs.writeFileSync(savePath, Buffer.from(response.data));
    } catch (error) {
      console.error(`Failed to download image ${imageUrl}:`, error);
      throw error;
    }
  }
}
