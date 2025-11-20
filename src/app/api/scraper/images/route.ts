import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { websitePrisma } from '@/lib/database';

interface GalleryData {
  metadata: string;
  images: Array<{
    src: string;
    alt: string;
    href: string;
    title: string;
    big_src: string;
  }>;
}

interface ImageDownloadResult {
  success: boolean;
  downloaded: number;
  failed: number;
  total: number;
  errors: Array<{
    url: string;
    error: string;
  }>;
}

class ImageScraper {
  private baseUrl = 'https://phonedb.net';

  async scrapeGallery(deviceId: string): Promise<GalleryData> {
    const galleryUrl = `${this.baseUrl}/index.php?m=gallery&id=${deviceId}`;

    try {
      console.log(`Scraping gallery data from: ${galleryUrl}`);
      const response = await axios.get(galleryUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Connection': 'keep-alive'
        },
        timeout: 30000,
        httpsAgent: new (require('https').Agent)({
          rejectUnauthorized: false
        })
      });

      return this.parseGalleryData(response.data);
    } catch (error) {
      console.error('Error scraping gallery data:', error);
      throw new Error(`Failed to scrape gallery data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private parseGalleryData(html: string): GalleryData {
    const $ = cheerio.load(html);

    const data: GalleryData = {
      metadata: '',
      images: []
    };

    // Extract metadata
    const canvasDiv = $('div.canvas div').first();
    if (canvasDiv.length > 0) {
      const text = canvasDiv.text().trim();
      const match = text.match(/^(.+?)\s*\.\s*Click on the center image/);
      if (match) {
        data.metadata = match[1].trim();
      }
    }

    // Extract gallery images
    $('img').each((_, element) => {
      const img = $(element);
      const src = img.attr('src') || '';

      if (src.includes('gallery')) {
        const alt = img.attr('alt') || '';
        const href = img.parent('a').attr('href') || '';
        const title = img.parent('a').attr('title') || '';

        // Generate big image path
        const filename = path.basename(src);
        const bigSrc = src.replace(filename, `big/${filename}`);

        data.images.push({
          src,
          alt,
          href,
          title,
          big_src: bigSrc
        });
      }
    });

    return data;
  }

  async downloadImage(imageUrl: string, savePath: string): Promise<void> {
    try {
      const fullUrl = imageUrl.startsWith('http') ? imageUrl : `${this.baseUrl}${imageUrl}`;

      const response = await axios.get(fullUrl, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8'
        },
        timeout: 30000
      });

      // Ensure directory exists
      const dir = path.dirname(savePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(savePath, response.data);
      console.log(`Downloaded image: ${savePath}`);
    } catch (error) {
      console.error(`Failed to download ${imageUrl}:`, error);
      throw error;
    }
  }

  async downloadGalleryImages(deviceId: string, galleryData: GalleryData): Promise<ImageDownloadResult> {
    const result: ImageDownloadResult = {
      success: true,
      downloaded: 0,
      failed: 0,
      total: galleryData.images.length,
      errors: []
    };

    const galleryDir = path.join(process.cwd(), 'public', 'scrap', 'gallery');

    // Ensure gallery directory exists
    if (!fs.existsSync(galleryDir)) {
      fs.mkdirSync(galleryDir, { recursive: true });
    }

    // Download gallery images
    for (const image of galleryData.images) {
      try {
        // Download thumbnail
        const fullSrc = image.src.startsWith('http') ? image.src : `${this.baseUrl}${image.src}`;
        const filename = path.basename(image.src);
        const savePath = path.join(galleryDir, filename);
        await this.downloadImage(fullSrc, savePath);

        // Download big image
        if (image.big_src) {
          const fullBigSrc = image.big_src.startsWith('http') ? image.big_src : `${this.baseUrl}${image.big_src}`;
          const bigFilename = `big_${path.basename(image.big_src)}`;
          const bigSavePath = path.join(galleryDir, bigFilename);
          await this.downloadImage(fullBigSrc, bigSavePath);
        }

        result.downloaded++;
        console.log(`Downloaded gallery image ${result.downloaded}/${result.total}: ${filename}`);
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        console.warn(`Failed to download image ${image.src}:`, errorMsg);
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

  async downloadMainImage(deviceId: string, mainImageUrl: string): Promise<ImageDownloadResult> {
    const result: ImageDownloadResult = {
      success: true,
      downloaded: 0,
      failed: 0,
      total: 1,
      errors: []
    };

    try {
      const imagesDir = path.join(process.cwd(), 'public', 'scrap', 'images');

      // Ensure images directory exists
      if (!fs.existsSync(imagesDir)) {
        fs.mkdirSync(imagesDir, { recursive: true });
      }

      const filename = `device_${deviceId}_main${path.extname(mainImageUrl) || '.jpg'}`;
      const savePath = path.join(imagesDir, filename);

      await this.downloadImage(mainImageUrl, savePath);
      result.downloaded++;
      console.log(`Downloaded main image for device ${deviceId}`);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      console.warn(`Failed to download main image for device ${deviceId}:`, errorMsg);
      result.failed++;
      result.errors.push({
        url: mainImageUrl,
        error: errorMsg
      });
      result.success = false;
    }

    return result;
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const deviceId = searchParams.get('deviceId');
    const type = searchParams.get('type') || 'gallery'; // 'gallery' or 'main'

    if (!deviceId) {
      return NextResponse.json(
        { success: false, error: 'deviceId parameter is required' },
        { status: 400 }
      );
    }

    console.log(`Starting image scraping for device ID: ${deviceId}, type: ${type}`);

    const scraper = new ImageScraper();

    if (type === 'gallery') {
      // Scrape and download gallery images
      const galleryData = await scraper.scrapeGallery(deviceId);
      console.log(`Found ${galleryData.images.length} gallery images for device ${deviceId}`);

      const downloadResult = await scraper.downloadGalleryImages(deviceId, galleryData);

      // Log activity
      try {
        await websitePrisma.activity.create({
          data: {
            type: 'image_scraper',
            description: `Downloaded ${downloadResult.downloaded} gallery images for device ${deviceId}`,
            userName: 'System',
            metadata: {
              deviceId,
              type: 'gallery',
              totalImages: galleryData.images.length,
              downloaded: downloadResult.downloaded,
              failed: downloadResult.failed,
              errors: downloadResult.errors
            }
          }
        });
      } catch (logError) {
        console.warn('Failed to log activity:', logError);
      }

      return NextResponse.json({
        success: downloadResult.success,
        message: `Gallery image download completed: ${downloadResult.downloaded} downloaded, ${downloadResult.failed} failed`,
        data: {
          deviceId,
          type: 'gallery',
          metadata: galleryData.metadata,
          totalImages: galleryData.images.length,
          downloaded: downloadResult.downloaded,
          failed: downloadResult.failed,
          errors: downloadResult.errors,
          images: galleryData.images.slice(0, 10) // Preview first 10 images
        }
      });

    } else if (type === 'main') {
      // Download main image (requires mainImageUrl parameter)
      const mainImageUrl = searchParams.get('mainImageUrl');

      if (!mainImageUrl) {
        return NextResponse.json(
          { success: false, error: 'mainImageUrl parameter is required for main image download' },
          { status: 400 }
        );
      }

      const downloadResult = await scraper.downloadMainImage(deviceId, mainImageUrl);

      // Log activity
      try {
        await websitePrisma.activity.create({
          data: {
            type: 'image_scraper',
            description: `Downloaded main image for device ${deviceId}`,
            userName: 'System',
            metadata: {
              deviceId,
              type: 'main',
              mainImageUrl,
              downloaded: downloadResult.downloaded,
              failed: downloadResult.failed,
              errors: downloadResult.errors
            }
          }
        });
      } catch (logError) {
        console.warn('Failed to log activity:', logError);
      }

      return NextResponse.json({
        success: downloadResult.success,
        message: downloadResult.success ? 'Main image downloaded successfully' : 'Failed to download main image',
        data: {
          deviceId,
          type: 'main',
          mainImageUrl,
          downloaded: downloadResult.downloaded,
          failed: downloadResult.failed,
          errors: downloadResult.errors
        }
      });

    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid type parameter. Use "gallery" or "main"' },
        { status: 400 }
      );
    }

  } catch (error: any) {
    console.error('Image scraper error:', error);

    // Log error activity
    try {
      await websitePrisma.activity.create({
        data: {
          type: 'image_scraper',
          description: `Image scraping failed: ${error.message}`,
          userName: 'System',
          metadata: { error: error.message }
        }
      });
    } catch (logError) {
      console.warn('Failed to log error activity:', logError);
    }

    return NextResponse.json(
      {
        success: false,
        error: error.message,
        details: 'Failed to scrape/download images'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { deviceId, type = 'gallery', mainImageUrl, galleryData } = body;

    if (!deviceId) {
      return NextResponse.json(
        { success: false, error: 'deviceId is required' },
        { status: 400 }
      );
    }

    console.log(`Starting image download for device ID: ${deviceId}, type: ${type}`);

    const scraper = new ImageScraper();

    if (type === 'gallery') {
      let galleryImages: GalleryData;

      if (galleryData) {
        // Use provided gallery data
        galleryImages = galleryData;
      } else {
        // Scrape gallery data first
        galleryImages = await scraper.scrapeGallery(deviceId);
      }

      console.log(`Processing ${galleryImages.images.length} gallery images for device ${deviceId}`);

      const downloadResult = await scraper.downloadGalleryImages(deviceId, galleryImages);

      // Log activity
      await websitePrisma.activity.create({
        data: {
          type: 'image_scraper',
          description: `Downloaded ${downloadResult.downloaded} gallery images for device ${deviceId}`,
          userName: 'System',
          metadata: {
            deviceId,
            type: 'gallery',
            totalImages: galleryImages.images.length,
            downloaded: downloadResult.downloaded,
            failed: downloadResult.failed,
            errors: downloadResult.errors
          }
        }
      });

      return NextResponse.json({
        success: downloadResult.success,
        message: `Gallery image download completed: ${downloadResult.downloaded} downloaded, ${downloadResult.failed} failed`,
        data: {
          deviceId,
          type: 'gallery',
          totalImages: galleryImages.images.length,
          downloaded: downloadResult.downloaded,
          failed: downloadResult.failed,
          errors: downloadResult.errors
        }
      });

    } else if (type === 'main') {
      if (!mainImageUrl) {
        return NextResponse.json(
          { success: false, error: 'mainImageUrl is required for main image download' },
          { status: 400 }
        );
      }

      const downloadResult = await scraper.downloadMainImage(deviceId, mainImageUrl);

      // Log activity
      await websitePrisma.activity.create({
        data: {
          type: 'image_scraper',
          description: `Downloaded main image for device ${deviceId}`,
          userName: 'System',
          metadata: {
            deviceId,
            type: 'main',
            mainImageUrl,
            downloaded: downloadResult.downloaded,
            failed: downloadResult.failed,
            errors: downloadResult.errors
          }
        }
      });

      return NextResponse.json({
        success: downloadResult.success,
        message: downloadResult.success ? 'Main image downloaded successfully' : 'Failed to download main image',
        data: {
          deviceId,
          type: 'main',
          mainImageUrl,
          downloaded: downloadResult.downloaded,
          failed: downloadResult.failed,
          errors: downloadResult.errors
        }
      });

    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid type parameter. Use "gallery" or "main"' },
        { status: 400 }
      );
    }

  } catch (error: any) {
    console.error('Image scraper POST error:', error);

    await websitePrisma.activity.create({
      data: {
        type: 'image_scraper',
        description: `Image scraping failed: ${error.message}`,
        userName: 'System',
        metadata: { error: error.message }
      }
    });

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
