import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

interface GalleryData {
  metadata: string;
  images: Array<{
    src: string;
    alt: string;
    href: string;
    title: string;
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

// Constants
const HTTP_CONFIG = {
  timeout: 30000,
  maxRedirects: 5,
};

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
  'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
  'Referer': 'https://phonedb.net/index.php'
};

const SCRAPING_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.5',
  'Connection': 'keep-alive'
};

// Helper Functions
const ensureDirectory = (dirPath: string): void => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const constructFullUrl = (imageUrl: string, baseUrl: string): string => {
  if (imageUrl.startsWith('http')) {
    return imageUrl;
  }
  return imageUrl.startsWith('/') ? `${baseUrl}${imageUrl}` : `${baseUrl}/${imageUrl}`;
};

const createApiResponse = (success: boolean, message: string, data: any) => ({
  success,
  message,
  data
});

const handleApiError = (error: any, context: string) => {
  console.error(`${context}:`, error);
  return NextResponse.json(
    {
      success: false,
      error: error.message,
      details: `Failed to process ${context.toLowerCase()}`
    },
    { status: 500 }
  );
};

// Unified handler for both GET and POST
const handleImageRequest = async (params: {
  deviceId: string;
  type: string;
  mainImageUrl?: string;
  galleryData?: GalleryData;
}) => {
  const { deviceId, type, mainImageUrl, galleryData } = params;

  console.log(`Processing image request for device ID: ${deviceId}, type: ${type}`);

  const scraper = new ImageScraper();

  if (type === 'gallery') {
    let galleryImages: GalleryData;

    if (galleryData) {
      galleryImages = galleryData;
    } else {
      galleryImages = await scraper.scrapeGallery(deviceId);
    }

    console.log(`Processing ${galleryImages.images.length} gallery images for device ${deviceId}`);
    const downloadResult = await scraper.downloadGalleryImages(deviceId, galleryImages);

    console.log(`Image scraper activity: Downloaded ${downloadResult.downloaded} gallery images for device ${deviceId}`);

    return createApiResponse(
      downloadResult.success,
      `Gallery image download completed: ${downloadResult.downloaded} downloaded, ${downloadResult.failed} failed`,
      {
        deviceId,
        type: 'gallery',
        metadata: galleryImages.metadata,
        totalImages: galleryImages.images.length,
        downloaded: downloadResult.downloaded,
        failed: downloadResult.failed,
        errors: downloadResult.errors,
        images: galleryImages.images.slice(0, 10)
      }
    );

  } else if (type === 'main') {
    if (!mainImageUrl) {
      throw new Error('mainImageUrl parameter is required for main image download');
    }

    const downloadResult = await scraper.downloadMainImage(deviceId, mainImageUrl);
    console.log(`Image scraper activity: Downloaded main image for device ${deviceId}`);

    return createApiResponse(
      downloadResult.success,
      downloadResult.success ? 'Main image downloaded successfully' : 'Failed to download main image',
      {
        deviceId,
        type: 'main',
        mainImageUrl,
        downloaded: downloadResult.downloaded,
        failed: downloadResult.failed,
        errors: downloadResult.errors
      }
    );
  } else {
    throw new Error('Invalid type parameter. Use "gallery" or "main"');
  }
};

class ImageScraper {
  private baseUrl = 'https://phonedb.net';

  async scrapeGallery(deviceId: string): Promise<GalleryData> {
    const galleryUrl = `${this.baseUrl}/index.php?m=gallery&id=${deviceId}`;

    try {
      console.log(`Scraping gallery data from: ${galleryUrl}`);
      const response = await axios.get(galleryUrl, {
        headers: SCRAPING_HEADERS,
        timeout: HTTP_CONFIG.timeout,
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

        // Generate big image path and use it as src
        const filename = path.basename(src);
        const bigSrc = src.replace(filename, `big/${filename}`);

        data.images.push({
          src: bigSrc, // Use big image URL as src
          alt,
          href,
          title
        });
      }
    });

    return data;
  }

  async downloadImage(imageUrl: string, savePath: string): Promise<void> {
    try {
      const fullUrl = constructFullUrl(imageUrl, this.baseUrl);
      console.log(`Attempting to download image from: ${fullUrl}`);

      // Try with axios first
      let response;
      try {
        response = await axios.get(fullUrl, {
          responseType: 'arraybuffer',
          headers: HEADERS,
          ...HTTP_CONFIG,
          httpsAgent: new (require('https').Agent)({
            rejectUnauthorized: false,
            keepAlive: true,
            timeout: HTTP_CONFIG.timeout,
            family: 4  // Force IPv4
          })
        });
      } catch (axiosError) {
        console.warn(`Axios failed for ${fullUrl}, trying with fetch...`);
        // Fallback to fetch if axios fails
        try {
          const fetchResponse = await fetch(fullUrl, {
            headers: HEADERS,
            signal: AbortSignal.timeout(HTTP_CONFIG.timeout)
          });

          if (!fetchResponse.ok) {
            throw new Error(`HTTP ${fetchResponse.status}: ${fetchResponse.statusText}`);
          }

          response = {
            data: new Uint8Array(await fetchResponse.arrayBuffer())
          };
        } catch (fetchError) {
          console.warn(`Both axios and fetch failed for ${fullUrl}`);
          throw fetchError;
        }
      }

      // Ensure directory exists
      ensureDirectory(path.dirname(savePath));

      fs.writeFileSync(savePath, Buffer.from(response.data));
      console.log(`Successfully downloaded image: ${savePath}`);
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

    const galleryDir = path.join(process.cwd(), 'public', 'img', 'gallery');

    // Ensure gallery directory exists
    if (!fs.existsSync(galleryDir)) {
      fs.mkdirSync(galleryDir, { recursive: true });
    }

    // Download gallery images (big images only)
    for (const image of galleryData.images) {
      try {
        // Download big image from src (which now contains the big image URL)
        if (image.src) {
          const fullSrc = image.src.startsWith('http') ? image.src : `${this.baseUrl}/${image.src}`;
          const filename = path.basename(image.src);
          const savePath = path.join(galleryDir, filename);

          console.log(`Downloading gallery image: ${filename} from ${fullSrc}`);
          await this.downloadImage(fullSrc, savePath);

          result.downloaded++;
          console.log(`Downloaded gallery image ${result.downloaded}/${result.total}: ${filename}`);
        } else {
          console.warn(`No image URL available for gallery image`);
          result.failed++;
          result.errors.push({
            url: image.src,
            error: 'No image URL available'
          });
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        console.warn(`Failed to download gallery image:`, errorMsg);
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
      const imagesDir = path.join(process.cwd(), 'public', 'img');

      // Ensure images directory exists
      if (!fs.existsSync(imagesDir)) {
        fs.mkdirSync(imagesDir, { recursive: true });
      }

      // Use original filename from URL
      const originalFilename = path.basename(mainImageUrl);
      const savePath = path.join(imagesDir, originalFilename);

      await this.downloadImage(mainImageUrl, savePath);
      result.downloaded++;
      console.log(`Downloaded main image: ${originalFilename}`);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      console.warn(`Failed to download main image:`, errorMsg);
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

    if (!deviceId) {
      return NextResponse.json(
        { success: false, error: 'deviceId parameter is required' },
        { status: 400 }
      );
    }

    const params = {
      deviceId,
      type: searchParams.get('type') || 'gallery',
      mainImageUrl: searchParams.get('mainImageUrl') || undefined
    };

    const response = await handleImageRequest(params);
    return NextResponse.json(response);

  } catch (error: any) {
    return handleApiError(error, 'Image scraper GET');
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

    const params = { deviceId, type, mainImageUrl, galleryData };
    const response = await handleImageRequest(params);
    return NextResponse.json(response);

  } catch (error: any) {
    return handleApiError(error, 'Image scraper POST');
  }
}
