import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { devicesPrisma, websitePrisma } from '@/lib/database';

interface DeviceData {
  device_name: string;
  main_image: {
    src: string;
    alt: string;
  };
  features: Array<{
    src: string;
    alt: string;
    title: string;
  }>;
  sections: Array<{
    name: string;
    items: Array<{
      key: string;
      value: string;
    }>;
  }>;
  gallery?: GalleryData;
}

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

class DeviceScraper {
  private baseUrl = 'https://phonedb.net';

  async scrapeDevice(deviceId: string = '7750'): Promise<DeviceData> {
    const deviceUrl = `${this.baseUrl}/index.php?m=device&id=${deviceId}&d=detailed_specs`;

    try {
      console.log(`Scraping device data from: ${deviceUrl}`);
      const response = await axios.get(deviceUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9',
          'Accept-Language': 'en-US,en;q=0.9',
          'Connection': 'keep-alive'
        },
        timeout: 30000,
        httpsAgent: new (require('https').Agent)({
          rejectUnauthorized: false
        })
      });

      return this.parseDeviceData(response.data);
    } catch (error) {
      console.error('Error scraping device data:', error);
      throw new Error(`Failed to scrape device data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async scrapeGallery(deviceId: string = '7750'): Promise<GalleryData> {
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

  private parseDeviceData(html: string): DeviceData {
    const $ = cheerio.load(html);

    const data: DeviceData = {
      device_name: '',
      main_image: { src: '', alt: '' },
      features: [],
      sections: []
    };

    // Get device name from h1
    const h1 = $('h1').first();
    if (h1.length > 0) {
      data.device_name = h1.text().trim();
    }

    // Get main image (first img in the center-aligned div)
    const mainImgDiv = $('div[style*="text-align : center"]').eq(2);
    if (mainImgDiv.length > 0) {
      const mainImg = mainImgDiv.find('img').first();
      if (mainImg.length > 0) {
        data.main_image = {
          src: mainImg.attr('src') || '',
          alt: mainImg.attr('alt') || ''
        };
      }
    }

    // Get all feature icons (images with links that have anchors)
    $('a[href^=#] img').each((_, element) => {
      const img = $(element);
      data.features.push({
        src: img.attr('src') || '',
        alt: img.attr('alt') || '',
        title: img.attr('title') || ''
      });
    });

    // Extract sections
    let currentSection: { name: string; items: Array<{ key: string; value: string }> } | null = null;
    const tables = $('table[style*="width : 98%"]');

    tables.each((_, table) => {
      const rows = $(table).find('tr');

      rows.each((_, row) => {
        const cells = $(row).find('td');

        // Check for section headers
        const colspanTd = cells.filter('[colspan="2"]');
        if (colspanTd.length > 0) {
          const sectionTitle = colspanTd.find('h4, h5').first();
          if (sectionTitle.length > 0) {
            if (currentSection && currentSection.items.length > 0) {
              data.sections.push(currentSection);
            }
            currentSection = {
              name: sectionTitle.text().trim(),
              items: []
            };
          }
        } else {
          // Regular data rows
          if (cells.length === 2 && currentSection !== null) {
            let key = cells.eq(0).text().trim();
            key = key.replace(/:$/, ''); // Remove trailing colon
            let value = cells.eq(1).text().trim();

            // Remove info icon text if present
            const infoIcon = cells.eq(1).find('img[src*="info_gray.gif"]');
            if (infoIcon.length > 0 && value.endsWith(infoIcon.attr('alt') || '')) {
              value = value.slice(0, -((infoIcon.attr('alt') || '').length)).trim();
            }

            if (key && value) {
              currentSection.items.push({ key, value });
            }
          }
        }
      });
    });

    // Add the last section if it exists
    if (currentSection && currentSection.items.length > 0) {
      data.sections.push(currentSection);
    }

    return data;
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

  async saveToFiles(deviceData: DeviceData, galleryData: GalleryData): Promise<void> {
    const scrapDir = path.join(process.cwd(), 'public', 'scrap');

    // Ensure directory exists
    if (!fs.existsSync(scrapDir)) {
      fs.mkdirSync(scrapDir, { recursive: true });
    }

    // Combine data
    const fullData = { ...deviceData, gallery: galleryData };

    // Save combined data to JSON
    const jsonPath = path.join(scrapDir, 'phonedb_combined_data.json');
    fs.writeFileSync(jsonPath, JSON.stringify(fullData, null, 2));
    console.log('Saved combined data to JSON');

    // Save specs to CSV
    const csvPath = path.join(scrapDir, 'phonedb_specs.csv');
    const csvData: string[] = ['Section,Key,Value'];

    for (const section of deviceData.sections) {
      for (const item of section.items) {
        csvData.push(`"${section.name}","${item.key}","${item.value}"`);
      }
    }

    fs.writeFileSync(csvPath, csvData.join('\n'));
    console.log('Saved specs to CSV');

    // Create gallery folder and download images
    const galleryDir = path.join(scrapDir, 'gallery');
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
      } catch (error) {
        console.warn(`Failed to download image ${image.src}:`, error);
      }
    }
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const deviceId = searchParams.get('deviceId') || '7750';

    console.log(`Starting device scraping for device ID: ${deviceId}`);

    const scraper = new DeviceScraper();

    // Scrape device data
    const deviceData = await scraper.scrapeDevice(deviceId);
    console.log(`Scraped device: ${deviceData.device_name}`);

    // Scrape gallery data
    const galleryData = await scraper.scrapeGallery(deviceId);
    console.log(`Scraped ${galleryData.images.length} gallery images`);

    // Save to files
    await scraper.saveToFiles(deviceData, galleryData);

    // Log activity
    try {
      await websitePrisma.activity.create({
        data: {
          type: 'scraper',
          description: `Successfully scraped device: ${deviceData.device_name}`,
          userName: 'System',
          metadata: {
            deviceId,
            deviceName: deviceData.device_name,
            featuresCount: deviceData.features.length,
            sectionsCount: deviceData.sections.length,
            galleryCount: galleryData.images.length
          }
        }
      });
    } catch (logError) {
      console.warn('Failed to log activity:', logError);
    }

    return NextResponse.json({
      success: true,
      message: 'Device scraping completed successfully',
      data: {
        deviceId,
        deviceName: deviceData.device_name,
        featuresCount: deviceData.features.length,
        sectionsCount: deviceData.sections.length,
        galleryCount: galleryData.images.length,
        mainImage: deviceData.main_image,
        features: deviceData.features.slice(0, 5), // Preview first 5 features
        sections: deviceData.sections.map(section => ({
          name: section.name,
          itemsCount: section.items.length,
          preview: section.items.slice(0, 3) // Preview first 3 items
        })),
        gallery: {
          metadata: galleryData.metadata,
          images: galleryData.images.slice(0, 5) // Preview first 5 images
        }
      }
    });

  } catch (error: any) {
    console.error('Device scraper error:', error);

    // Log error activity
    try {
      await websitePrisma.activity.create({
        data: {
          type: 'scraper',
          description: `Device scraping failed: ${error.message}`,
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
        details: 'Failed to scrape device data'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { deviceId, saveToDatabase = false } = body;

    const scraper = new DeviceScraper();

    // Scrape device data
    const deviceData = await scraper.scrapeDevice(deviceId || '7750');
    const galleryData = await scraper.scrapeGallery(deviceId || '7750');

    // Save to files
    await scraper.saveToFiles(deviceData, galleryData);

    // Optionally save to database
    if (saveToDatabase) {
      // Import to database logic would go here
      // This could call an existing import script or implement database saving
      console.log('Database import requested but not implemented yet');
    }

    // Log activity
    await websitePrisma.activity.create({
      data: {
        type: 'scraper',
        description: `Successfully scraped device: ${deviceData.device_name}`,
        userName: 'System',
        metadata: {
          deviceId: deviceId || '7750',
          deviceName: deviceData.device_name,
          featuresCount: deviceData.features.length,
          sectionsCount: deviceData.sections.length,
          galleryCount: galleryData.images.length,
          savedToDatabase: saveToDatabase
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Device scraping completed successfully',
      data: {
        deviceId: deviceId || '7750',
        deviceName: deviceData.device_name,
        featuresCount: deviceData.features.length,
        sectionsCount: deviceData.sections.length,
        galleryCount: galleryData.images.length,
        savedToDatabase: saveToDatabase
      }
    });

  } catch (error: any) {
    console.error('Device scraper POST error:', error);

    await websitePrisma.activity.create({
      data: {
        type: 'scraper',
        description: `Device scraping failed: ${error.message}`,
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
