import { BaseScraper, ScrapedData, ScraperConfig } from './base-scraper';
import * as cheerio from 'cheerio';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import crypto from 'crypto';
import mysql from 'mysql2/promise';
import https from 'https';
import { DeviceImageService } from './services/device-image-service';
import { DeviceFeatureService } from './services/device-feature-service';
import { DeviceDataService, DeviceRecord } from './services/device-data-service';
import { logDeviceScraped, logDeviceScrapingFailed } from '@/lib/scraping-logs';
import { SCRAPER_CONFIG } from '@/lib/scraper-config';
import { nameMappingDB, createDeviceWithId, deviceFeaturesDB, pool } from '@/lib/database';

export interface DeviceData {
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
  gallery: Array<{
    src: string;
    alt: string;
  }>;
  sections: Array<{
    name: string;
    items: Array<{
      key: string;
      value: string;
    }>;
  }>;
  notFound?: boolean;
  reason?: string;
}

// Function to generate deterministic UUID with devices_{id} format
function generateDeterministicUuid(deviceId: string): string {
  // Create deterministic UUID with device prefix (consistent with other scrapers)
  const hash = crypto.createHash('md5').update(`device_${deviceId}`).digest('hex');
  // Convert to UUID format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
  return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-4${hash.substring(13, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
}

// Function to convert section name to table name with "device_" prefix (consistent with other scrapers)
function sectionNameToTableName(sectionName: string, itemId?: string): string {
  // Apply the actual transformation: lowercase, remove colons and special chars, keep alphanumeric
  const transformed = sectionName
    .toLowerCase()
    .replace(/:/g, '') // Remove colons
    .replace(/[^a-z0-9]/g, '') // Remove special characters, keep only letters and numbers
    .trim();

  // Add "device_" prefix - consistent with BaseScraper pattern
  const prefixedTableName = `device_${transformed}`;

  // Return the prefixed table name directly - don't use nameMappingDB for table names
  return prefixedTableName;
}

// Function to transform scraped keys to exact database column names using mapping database
async function transformKeyToDatabaseColumn(key: string, sectionName?: string, deviceId?: string): Promise<string> {
  // Use the mapping database to get transformed name, fallback to default transformation
  const transformed = await nameMappingDB.getTransformedName(
    'column',
    key,
    deviceId,
    sectionName,
    (name: string) => {
      // Special case mapping for known problematic keys
      const specialMappings: Record<string, string> = {
        'Data Integrity': 'DataIntegrity',
        'Nominal Cell Capacity (1st cell)': 'NominalCellCapacity1stCell',
        'Nominal Cell Voltage (1st cell)': 'NominalCellVoltage1stCell',
        'Estimated Battery Life': 'EstimatedBatteryLife',
        'Estimated Average Current': 'EstimatedAverageCurrent'
      };

      if (specialMappings[name]) {
        return specialMappings[name];
      }

      // Default transformation: remove spaces and special characters, keep original case
      return name
        .replace(/\s+/g, '') // Remove spaces
        .replace(/\([^)]*\)/g, '') // Remove parenthetical content
        .replace(/[^a-zA-Z0-9]/g, ''); // Keep only alphanumeric (preserve case)
    }
    );

    return transformed;
}

// Generic function to save data to any section table with UUID primary keys (consistent with BaseScraper)
async function saveToSectionTable(tableName: string, data: Record<string, string>): Promise<boolean> {
  const connection = await pool.getConnection();

  try {
    // Step 1: Extract the UUID and original item ID properly
    const itemUuid = data.item_uuid || data.device_uuid || data.itemId; // UUID from items table or device_uuid
    const originalItemId = data.itemId || data.deviceId; // Original web item ID

    // Step 2: Transform column names (use UUID as primary key, consistent with BaseScraper)
    const transformedData: Record<string, string> = {
      id: itemUuid, // Use UUID as primary key
      itemId: originalItemId, // Keep original web item ID
      itemType: data.itemType || 'device' // Add type identifier
    };

    const columnMappings: Record<string, string> = {}; // Store mapping for logging

    for (const [key, value] of Object.entries(data)) {
      if (key !== 'itemId' && key !== 'item_uuid' && key !== 'device_uuid' && key !== 'deviceId') { // Don't transform these special fields
        const transformedKey = await transformKeyToDatabaseColumn(key, tableName, itemUuid);
        transformedData[transformedKey] = value;
        columnMappings[key] = transformedKey;
      }
    }

    // Column transformations completed

    // Step 2: Check if table exists, create it if not
    const [tables] = await connection.execute(`SHOW TABLES LIKE '${tableName}'`);

    if ((tables as any[]).length === 0) {
      // Create table with UUID primary key consistent with BaseScraper
      await connection.execute(`
        CREATE TABLE \`${tableName}\` (
          id VARCHAR(36) PRIMARY KEY,
          itemId VARCHAR(50) NOT NULL COMMENT 'Original web item ID',
          itemType VARCHAR(20) NOT NULL COMMENT 'Type of scraped item',
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

    } else {
      // Table exists - check if it has timestamp columns and UUID primary key
      const [existingColumns] = await connection.execute(`DESCRIBE \`${tableName}\``);

      const existingColumnNames = (existingColumns as any[]).map(col =>
        col.Field ? col.Field.toLowerCase() : ''
      );

      // Check if this is an old auto-increment table that needs to be upgraded
      const hasAutoIncrement = (existingColumns as any[]).some(col =>
        col.Field === 'id' && col.Type.includes('int') && col.Extra.includes('auto_increment')
      );

      if (hasAutoIncrement) {
        try {
          // Rename old table and create new UUID-based table
          await connection.execute(`RENAME TABLE \`${tableName}\` TO \`${tableName}_legacy\``);

          await connection.execute(`
            CREATE TABLE \`${tableName}\` (
              id VARCHAR(36) PRIMARY KEY,
              itemId VARCHAR(50) NOT NULL COMMENT 'Original web item ID',
              itemType VARCHAR(20) NOT NULL COMMENT 'Type of scraped item',
              createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
          `);

        } catch (upgradeError) {
          // Continue with existing table structure if upgrade fails
        }
      }
    }

    // Step 3: Check existing columns and add missing ones
    const [existingColumns] = await connection.execute(`
      DESCRIBE \`${tableName}\`
    `);

    const existingColumnNames = (existingColumns as any[]).map(col => col.Field ? col.Field.toLowerCase() : '');

    for (const columnName in transformedData) {
      if (!existingColumnNames.includes(columnName.toLowerCase())) {

        // Add column with appropriate data type based on content
        const sampleValue = transformedData[columnName];
        let columnType = 'TEXT';

        // Try to determine appropriate data type
        if (sampleValue && sampleValue.length <= 255) {
          columnType = 'VARCHAR(255)';
        } else if (sampleValue && /^\d+(\.\d+)?$/.test(sampleValue)) {
          // Numeric
          if (sampleValue.includes('.')) {
            columnType = 'DECIMAL(10,2)';
          } else {
            columnType = 'INT';
          }
        }

        try {
          await connection.execute(`
            ALTER TABLE \`${tableName}\`
            ADD COLUMN \`${columnName}\` ${columnType} NULL
          `);

        } catch (alterError) {
          // Continue without this column
          delete transformedData[columnName];
        }
      }
    }

    // Step 4: Insert the data - sanitize values to prevent undefined
    const columns = Object.keys(transformedData);
    if (columns.length <= 3) { // Only id, itemId, itemType, nothing else to save
      return true;
    }

    // Sanitize values - ensure no undefined values (MySQL doesn't accept undefined in bind parameters)
    const values = columns.map(col => {
      const value = transformedData[col];
      return value !== undefined ? value : null; // Convert undefined to null
    });

    const placeholders = columns.map(() => '?').join(', ');

    const sql = `INSERT INTO \`${tableName}\` (${columns.map(c => `\`${c}\``).join(', ')})
                 VALUES (${placeholders})
                 ON DUPLICATE KEY UPDATE updatedAt = CURRENT_TIMESTAMP`;

    const [result] = await connection.execute(sql, values);

    return true;
  } catch (error) {
    return false;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

export class DeviceScraper extends BaseScraper {
  private imageService = new DeviceImageService();
  private featureService = new DeviceFeatureService();
  private dataService = new DeviceDataService();

  constructor() {
    const config: ScraperConfig = {
      type: 'device',
      baseUrl: 'https://phonedb.net',
      urlTemplate: 'https://phonedb.net/index.php?m=device&id={id}&d=detailed_specs',
      defaultId: '7750'
    };
    super(config);
  }

  protected parseData(html: string): ScrapedData {
    const deviceData = this.parseDeviceData(html);

    // Convert DeviceData to ScrapedData format
    return {
      name: deviceData.device_name,
      main_image: deviceData.main_image,
      features: deviceData.features,
      sections: deviceData.sections,
      notFound: deviceData.notFound,
      reason: deviceData.reason
    } as ScrapedData & { notFound?: boolean; reason?: string };
  }

  /**
   * Download an image from URL and save it to public/img/ folder
   * Returns the local path if successful, or original URL if failed
   */
  private async downloadImage(imageUrl: string, deviceId: string): Promise<string> {
    if (!imageUrl) {
      return imageUrl; // Return as-is if empty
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

    try {
      // Create img directory if it doesn't exist
      const imgDir = path.join(process.cwd(), 'public', 'img');
      if (!fs.existsSync(imgDir)) {
        fs.mkdirSync(imgDir, { recursive: true });
      }

      // Use the original filename from the scraped data
      const urlParts = imageUrl.split('/');
      const originalFilename = urlParts[urlParts.length - 1] || 'image.jpg';
      const filename = originalFilename;
      const localPath = path.join(imgDir, filename);

      // Download the image with retry mechanism
      const MAX_RETRIES = 3;
      let response: any = null;

      for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
          response = await axios.get(fullImageUrl, {
            responseType: 'arraybuffer',
            timeout: 60000, // Increased timeout to 60 seconds
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            },
            httpsAgent: new https.Agent({
              rejectUnauthorized: false
            })
          });
          break; // Success, exit retry loop
        } catch (error: any) {
          if (attempt === MAX_RETRIES) {
            throw error; // Re-throw on final attempt
          }
          // Wait before retry (exponential backoff)
          const delay = 2000 * attempt; // 2s, 4s, 6s
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }

      // Save to file
      if (response && response.data) {
        fs.writeFileSync(localPath, response.data);
      } else {
        throw new Error('Failed to get response data after all retry attempts');
      }

      // Return the web-accessible path
      return `/img/${filename}`;

    } catch (error) {
      return imageUrl; // Return original URL if download fails
    }
  }

  async scrapeDevice(deviceId: string = '7750'): Promise<DeviceData> {
    const deviceUrl = `${this.baseUrl}/index.php?m=device&id=${deviceId}&d=detailed_specs`;

    // Scrape device data with retry mechanism
    const MAX_RETRIES = 3;
    let lastError: any = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await axios.get(deviceUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9',
            'Accept-Language': 'en-US,en;q=0.9',
            'Connection': 'keep-alive'
          },
          timeout: 60000, // Increased timeout to 60 seconds
          httpsAgent: new https.Agent({
            rejectUnauthorized: false
          })
        });

        const deviceData = this.parseDeviceData(response.data);

        // Download main image if available
        if (deviceData.main_image.src) {
          const localImagePath = await this.downloadImage(deviceData.main_image.src, deviceId);
          deviceData.main_image.src = localImagePath; // Update to local path
        }

        return deviceData;
      } catch (error: any) {
        lastError = error;

        if (attempt === MAX_RETRIES) {
          throw new Error(`Failed to scrape device data after ${MAX_RETRIES} attempts: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }

        // Wait before retry (exponential backoff)
        const delay = 2000 * attempt; // 2s, 4s, 6s
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    // This should never be reached, but TypeScript needs it
    throw lastError;
  }

  private parseDeviceData(html: string): DeviceData {
    const $ = cheerio.load(html);

    const data: DeviceData = {
      device_name: '',
      main_image: { src: '', alt: '' },
      features: [],
      gallery: [],
      sections: []
    };

    // Check for "not found" indicators in the page content
    const pageText = $('body').text().toLowerCase();
    const hasNotFoundIndicators = pageText.includes('not found') ||
                                  pageText.includes('no data') ||
                                  pageText.includes('device not found') ||
                                  pageText.includes('no specifications') ||
                                  $('table[style*="width : 98%"]').length === 0;

    // Get device name from h1
    const h1 = $('h1').first();
    if (h1.length > 0) {
      const rawText = h1.text();
      data.device_name = rawText.trim();
      // Remove "Detailed Tech Specs" from device name if present
      data.device_name = data.device_name.replace(/\s*Detailed Tech Specs\s*$/i, '');
    }

    // Early detection for obvious "not found" cases
    if (hasNotFoundIndicators) {
      data.notFound = true;
      data.reason = 'Device specifications not available on phonedb.net';
      data.device_name = 'Device Not Found';
      return data;
    }

    // Additional cleanup - remove excessive whitespace and normalize
    data.device_name = data.device_name.trim().replace(/\s+/g, ' ');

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
          if (cells.length === 2 && currentSection) {
            let key = cells.eq(0).text().trim();
            key = key.replace(/:$/, ''); // Remove trailing colon
            let value = cells.eq(1).text().trim();

            // Remove info icon text if present
            const infoIcon = cells.eq(1).find('img[src*="info_gray.gif"]');
            if (infoIcon.length > 0 && value.endsWith(infoIcon.attr('alt') || '')) {
              value = value.slice(0, -((infoIcon.attr('alt') || '').length)).trim();
            }

            if (key && value && currentSection && currentSection.items) {
              currentSection.items.push({ key, value });
            }
          }
        }
      });
    });

    // Add the last section if it exists
    if (currentSection !== null) {
      const section = currentSection as {
        name: string;
        items: Array<{ key: string; value: string }>;
      };
      if (section.items.length > 0) {
        data.sections.push(section);
      }
    }

    // Final check: If no sections were found, this is likely a "not found" device
    if (data.sections.length === 0) {
      data.notFound = true;
      data.reason = 'No specification data available for this device';
      data.device_name = data.device_name || 'Device Not Found';
    }

    return data;
  }

  // Override base class saveToDatabase method with correct signature
  async saveToDatabase(scrapedData: ScrapedData, itemId: string): Promise<any> {
    // Convert ScrapedData to DeviceData format for internal processing
    const deviceData: DeviceData = {
      device_name: scrapedData.name,
      main_image: scrapedData.main_image || { src: '', alt: '' },
      features: scrapedData.features || [],
      gallery: [], // Gallery not available in base ScrapedData format
      sections: scrapedData.sections || []
    };

    return this.saveDeviceToDatabase(deviceData, itemId);
  }

  // Refactored method using services - clean and maintainable
  async saveDeviceToDatabase(deviceData: DeviceData, deviceId: string): Promise<any> {
    try {
      // Step 1: Validate and prepare device data
      const validatedData = this.prepareDeviceData(deviceData, deviceId);

      // Step 2: Save device record using DeviceDataService
      const device = await this.dataService.saveDeviceRecord(deviceId, validatedData);

      // Get the UUID from the created device record for foreign key relationships
      const deviceUuid = device.id;

      // Step 3: Save features using DeviceFeatureService (use UUID, not string deviceId)
      await this.saveDeviceFeatures(deviceData.features, deviceUuid);

      // Step 4: Save section specifications using BaseScraper (use UUID, not string deviceId)
      await this.saveSectionSpecifications(deviceData.sections, deviceUuid);

      return device;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Prepare and validate device data
   */
  private prepareDeviceData(deviceData: DeviceData, deviceId: string): DeviceRecord {
    // Validate device name
    let deviceName = deviceData.device_name?.trim() || '';
    if (!deviceName) {
      deviceName = `Unknown Device ${deviceId}`;
    }

    // Convert sections to specs string
    const specsString = this.dataService.sectionsToSpecsString(deviceData.sections || []);

    // Extract brand and model
    const { brand, model } = this.dataService.extractBrandAndModel(deviceName);

    return {
      deviceId,
      name: deviceName,
      brand,
      model,
      specs: specsString,
      imageUrl: deviceData.main_image?.src || ''
    };
  }

  /**
   * Save device features using DeviceFeatureService
   */
  private async saveDeviceFeatures(features: DeviceData['features'], deviceId: string): Promise<void> {
    if (!features || features.length === 0) {
      return;
    }

    try {
      const validatedFeatures = this.featureService.validateFeatureData(features);
      const featuresSaved = await this.featureService.saveDeviceFeatures(deviceId, validatedFeatures);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Save section specifications using BaseScraper
   */
  private async saveSectionSpecifications(sections: DeviceData['sections'], deviceId: string): Promise<void> {
    if (!sections || sections.length === 0) {
      return;
    }

    // Convert sections to ScrapedData format for BaseScraper
    // Use a placeholder name since BaseScraper requires a non-empty name
    const scrapedData: ScrapedData = {
      name: `Device-${deviceId}`, // Placeholder name for validation
      main_image: { src: '', alt: '' }, // Not needed for section saving
      features: [], // Not needed for section saving
      sections: sections
    };

    // Use BaseScraper to save sections (this handles table creation and data insertion)
    await super.saveToDatabase(scrapedData, deviceId);
  }
}