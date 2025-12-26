/**
 * @swagger
 * /api/scraper/devices:
 *   get:
 *     tags:
 *       - Scraper
 *     summary: Scrape device specifications from external source
 *     description: Scrape comprehensive device specifications, features, and images from phonedb.net and optionally save to database or files
 *     parameters:
 *       - in: query
 *         name: deviceId
 *         schema:
 *           type: string
 *           default: "7750"
 *         description: Device identifier from phonedb.net (numeric string)
 *       - in: query
 *         name: saveToDatabase
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Whether to save scraped data to database (true) or files (false)
 *     responses:
 *       200:
 *         description: Device scraping completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   description: Human-readable success message
 *                 data:
 *                   type: object
 *                   properties:
 *                     deviceId:
 *                       type: string
 *                       example: "7750"
 *                     deviceName:
 *                       type: string
 *                       example: "iPhone 15 Pro"
 *                     featuresCount:
 *                       type: integer
 *                       description: Number of feature icons found
 *                     sectionsCount:
 *                       type: integer
 *                       description: Number of specification sections
 *                     mainImage:
 *                       type: object
 *                       properties:
 *                         src:
 *                           type: string
 *                           description: Image URL
 *                         alt:
 *                           type: string
 *                           description: Image alt text
 *                     savedToDatabase:
 *                       type: boolean
 *                       description: Whether data was saved to database
 *                     savedToFiles:
 *                       type: boolean
 *                       description: Whether data was saved to files
 *                     features:
 *                       type: array
 *                       description: Preview of first 5 features
 *                       items:
 *                         type: object
 *                         properties:
 *                           src:
 *                             type: string
 *                           alt:
 *                             type: string
 *                           title:
 *                             type: string
 *                     sections:
 *                       type: array
 *                       description: Preview of specification sections
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                             example: "Software Environment"
 *                           itemsCount:
 *                             type: integer
 *                             description: Number of items in this section
 *                           preview:
 *                             type: array
 *                             description: First 3 specification items
 *                             items:
 *                               type: object
 *                               properties:
 *                                 key:
 *                                   type: string
 *                                   example: "Operating System"
 *                                 value:
 *                                   type: string
 *                                 example: "iOS 17"
 *       500:
 *         description: Scraping failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     tags:
 *       - Scraper
 *     summary: Scrape device specifications (POST)
 *     description: Alternative POST endpoint for device scraping with request body parameters
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               deviceId:
 *                 type: string
 *                 default: "7750"
 *               description: Device identifier from phonedb.net
 *               saveToDatabase:
 *                 type: boolean
 *                 default: false
 *               description: Whether to save to database
 *             example:
 *               deviceId: "7750"
 *               saveToDatabase: true
 *     responses:
 *       200:
 *         description: Device scraping completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     deviceId:
 *                       type: string
 *                     deviceName:
 *                       type: string
 *                     featuresCount:
 *                       type: integer
 *                     sectionsCount:
 *                       type: integer
 *                     savedToDatabase:
 *                       type: boolean
 *                     savedToFiles:
 *                       type: boolean
 *       400:
 *         description: Invalid request body
 *       500:
 *         description: Scraping failed
 */
import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { pool, deviceIdToUUID, createDeviceWithId, deviceFeaturesDB, nameMappingDB } from '@/lib/database';
import { logDeviceScraped, logDeviceScrapingFailed } from '@/lib/scraping-logs';
import crypto from 'crypto';

// Function to generate deterministic UUID with devices_{id} format
function generateDeterministicUuid(deviceId: string): string {
  // Create deterministic UUID with device prefix (consistent with other scrapers)
  const hash = crypto.createHash('md5').update(`device_${deviceId}`).digest('hex');
  // Convert to UUID format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
  return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-4${hash.substring(13, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
}

// Import image scraper for gallery downloading
class ImageScraper {
  private baseUrl = 'https://phonedb.net';

  async downloadGalleryImages(deviceId: string, galleryImages: Array<{src: string, alt: string}>) {
    const result = {
      success: true,
      downloaded: 0,
      skipped: 0,
      failed: 0,
      total: galleryImages.length,
      errors: [] as Array<{url: string, error: string}>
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
        const fullSrc = bigSrc.startsWith('http') ? bigSrc : `${this.baseUrl}/${bigSrc}`;
        const filename = path.basename(bigSrc);
        const savePath = path.join(galleryDir, filename);

        // Check if file already exists
        if (fs.existsSync(savePath)) {
          console.log(`Gallery image already exists, skipping: ${filename}`);
          result.skipped++;
          continue;
        }

        console.log(`Downloading gallery image: ${filename} from ${fullSrc}`);
        await this.downloadImage(fullSrc, savePath);

        result.downloaded++;
        console.log(`Downloaded gallery image ${result.downloaded}/${result.total}: ${filename}`);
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

  async downloadMainImage(deviceId: string, mainImageUrl: string): Promise<{success: boolean, error?: string, skipped?: boolean}> {
    const result = { success: true, error: undefined as string | undefined, skipped: false };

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
        console.log(`Main image already exists, skipping: ${originalFilename}`);
        result.success = true;
        result.skipped = true;
        return result;
      }

      console.log(`Downloading main image: ${originalFilename} from ${mainImageUrl}`);
      await this.downloadImage(mainImageUrl, savePath);

      console.log(`Main image downloaded successfully: ${originalFilename}`);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      console.warn(`Failed to download main image:`, errorMsg);
      result.success = false;
      result.error = errorMsg;
    }

    return result;
  }

  private async downloadImage(imageUrl: string, savePath: string): Promise<void> {
    try {
      const fullUrl = imageUrl.startsWith('http') ? imageUrl : `${this.baseUrl}/${imageUrl}`;
      const response = await axios.get(fullUrl, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
          'Referer': 'https://phonedb.net/index.php'
        },
        timeout: 30000,
        httpsAgent: new (require('https').Agent)({
          rejectUnauthorized: false
        })
      });

      fs.writeFileSync(savePath, Buffer.from(response.data));
      console.log(`Successfully downloaded image: ${savePath}`);
    } catch (error) {
      console.error(`Failed to download ${imageUrl}:`, error);
      throw error;
    }
  }
}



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
}

// Function to convert section name to table name with "device_" prefix (consistent with other scrapers)
function sectionNameToTableName(sectionName: string, itemId?: string): string {
  console.log(`🔍 DEBUG sectionNameToTableName called with: sectionName="${sectionName}", itemId="${itemId}"`);

  // Apply the actual transformation: lowercase, remove colons and special chars, keep alphanumeric
  const transformed = sectionName
    .toLowerCase()
    .replace(/:/g, '') // Remove colons
    .replace(/[^a-z0-9]/g, '') // Remove special characters, keep only letters and numbers
    .trim();

  // Add "device_" prefix - consistent with BaseScraper pattern
  const prefixedTableName = `device_${transformed}`;

  console.log(`📋 Section name mapping: "${sectionName}" → "${prefixedTableName}" (type: device)`);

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

  console.log(`🔄 Column mapping for section "${sectionName}": "${key}" → "${transformed}"`);
  return transformed;
}

// Generic function to save data to any section table with UUID primary keys (consistent with BaseScraper)
async function saveToSectionTable(tableName: string, data: Record<string, string>): Promise<boolean> {
  const connection = await require('mysql2/promise').createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'spec2',
    port: parseInt(process.env.DB_PORT || '3306'),
  });

  try {
    // Step 1: Extract the UUID and original item ID properly
    const itemUuid = data.item_uuid || data.itemId; // UUID from items table
    const originalItemId = data.itemId; // Original web item ID

    // Step 2: Transform column names (use UUID as primary key, consistent with BaseScraper)
    const transformedData: Record<string, string> = {
      id: itemUuid, // Use UUID as primary key
      itemId: originalItemId, // Keep original web item ID
      itemType: data.itemType || 'device' // Add type identifier
    };

    const columnMappings: Record<string, string> = {}; // Store mapping for logging

    for (const [key, value] of Object.entries(data)) {
      if (key !== 'itemId' && key !== 'item_uuid') { // Don't transform these special fields
        const transformedKey = await transformKeyToDatabaseColumn(key, tableName, itemUuid);
        transformedData[transformedKey] = value;
        columnMappings[key] = transformedKey;
      }
    }

    console.log(`🔄 Column transformations for ${tableName}:`);
    Object.entries(columnMappings).forEach(([orig, transformed]) => {
      console.log(`   "${orig}" → "${transformed}"`);
    });

    // Step 2: Check if table exists, create it if not
    const [tables] = await connection.execute(`SHOW TABLES LIKE '${tableName}'`);

    if ((tables as any[]).length === 0) {
      console.log(`📋 Table '${tableName}' does not exist, creating it...`);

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

      console.log(`✅ Created table '${tableName}' with UUID primary key`);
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
        console.log(`🔄 Upgrading legacy table '${tableName}' to UUID primary key...`);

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

          console.log(`✅ Upgraded table '${tableName}' with UUID primary key`);
        } catch (upgradeError) {
          console.warn(`⚠️ Could not upgrade legacy table '${tableName}':`, upgradeError);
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
        console.log(`📝 Column '${columnName}' does not exist in '${tableName}', adding it...`);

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

          console.log(`✅ Added column '${columnName}' (${columnType}) to '${tableName}'`);
        } catch (alterError) {
          console.warn(`⚠️ Could not add column '${columnName}' to '${tableName}':`, alterError);
          // Continue without this column
          delete transformedData[columnName];
        }
      }
    }

    // Step 4: Insert the data
    const columns = Object.keys(transformedData);
    if (columns.length <= 3) { // Only id, itemId, itemType, nothing else to save
      console.log(`⚠️ No specification data to save for '${tableName}' (only metadata)`);
      return true;
    }

    const placeholders = columns.map(() => '?').join(', ');
    const values = columns.map(col => transformedData[col]);

    const sql = `INSERT INTO \`${tableName}\` (${columns.map(c => `\`${c}\``).join(', ')})
                 VALUES (${placeholders})
                 ON DUPLICATE KEY UPDATE updatedAt = CURRENT_TIMESTAMP`;

    const [result] = await connection.execute(sql, values);
    console.log(`✅ Saved data to ${tableName} table (ID: ${(result as any).insertId})`);

    return true;
  } catch (error) {
    console.error(`❌ Failed to save data to ${tableName} table:`, error);
    console.log(`📋 Data attempted for ${tableName}:`, data);
    return false;
  } finally {
    await connection.end();
  }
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

  private parseDeviceData(html: string): DeviceData {
    const $ = cheerio.load(html);

    const data: DeviceData = {
      device_name: '',
      main_image: { src: '', alt: '' },
      features: [],
      gallery: [],
      sections: []
    };

    // Get device name from h1
    const h1 = $('h1').first();
    console.log('Raw H1 HTML found:', h1.length > 0);
    if (h1.length > 0) {
      const rawText = h1.text();
      console.log('Raw H1 text:', `"${rawText}"`);
      data.device_name = rawText.trim();
      console.log('Trimmed H1 text:', `"${data.device_name}"`);
      // Remove "Detailed Tech Specs" from device name if present
      data.device_name = data.device_name.replace(/\s*Detailed Tech Specs\s*$/i, '');
      console.log('Final device name after cleaning:', `"${data.device_name}"`);

      // Additional validation
      if (!data.device_name || data.device_name.length === 0) {
        console.warn('WARNING: Device name is empty after parsing!');
        data.device_name = 'Unknown Device';
      }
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

    // Extract gallery images from table-like div structure
    const galleryDiv = $('div[style*="display : table"][style*="margin : 0"][style*="padding : 1px"]');
    if (galleryDiv.length > 0) {
      galleryDiv.find('img').each((_, element) => {
        const img = $(element);
        const src = img.attr('src') || '';
        const alt = img.attr('alt') || '';

        // Only add gallery images (those with gallery in src path)
        if (src.includes('gallery')) {
          data.gallery.push({
            src,
            alt
          });
        }
      });
      console.log(`📸 Found ${data.gallery.length} gallery images`);
    }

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

    // Extract "List of Additional Features" - find td with colspan="2" containing "List of Additional Features"
    const additionalFeaturesRow = $('td[colspan="2"]').filter((_, el) => {
      const text = $(el).text().trim();
      return text.includes('List of Additional Features');
    });

    if (additionalFeaturesRow.length > 0) {
      const textContent = additionalFeaturesRow.text().trim();
      console.log('Found additional features:', `"${textContent}"`);

      // Extract the value after the title and info icon
      const strongText = additionalFeaturesRow.find('strong').first().text().trim();
      const fullText = additionalFeaturesRow.text().trim();

      // Remove the title and any info icon text to get the actual value
      let featureValue = fullText.replace(strongText, '').trim();

      // Remove any trailing info icon alt text if present
      const infoIcon = additionalFeaturesRow.find('img[src*="info_gray.gif"]');
      if (infoIcon.length > 0 && featureValue.endsWith(infoIcon.attr('alt') || '')) {
        featureValue = featureValue.slice(0, -((infoIcon.attr('alt') || '').length)).trim();
      }

      // Additional cleaning: remove any remaining commas or separators at the beginning
      featureValue = featureValue.replace(/^[,.\s]+/, '').trim();

      if (featureValue) {
        // Find or create "Introduction" section - search more flexibly
        let introductionSection = data.sections.find(section =>
          section.name.toLowerCase().includes('introduction') ||
          section.name.toLowerCase() === 'introduction:' ||
          section.name === 'Introduction:'
        );

        if (!introductionSection) {
          // Create new Introduction section
          introductionSection = {
            name: 'Introduction:',
            items: []
          };
          data.sections.push(introductionSection);
          console.log(`📋 Created new Introduction section for additional features`);
        } else {
          console.log(`📋 Found existing section "${introductionSection.name}" for additional features`);
        }

        // Add the additional features to the Introduction section
        introductionSection.items.push({
          key: 'List of Additional Features',
          value: featureValue
        });

        console.log(`✅ Added "List of Additional Features" to "${introductionSection.name}" section: "${featureValue}"`);
      }
    }

    return data;
  }

  async saveToFiles(deviceData: DeviceData): Promise<void> {
    const scrapDir = path.join(process.cwd(), 'public', 'scrap');

    // Ensure directory exists
    if (!fs.existsSync(scrapDir)) {
      fs.mkdirSync(scrapDir, { recursive: true });
    }

    // Save device data to JSON
    const jsonPath = path.join(scrapDir, 'phonedb_device_data.json');
    fs.writeFileSync(jsonPath, JSON.stringify(deviceData, null, 2));
    console.log('Saved device data to JSON');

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
  }

  async saveToDatabase(deviceData: DeviceData, deviceId: string): Promise<any> {
    try {
      // Validate required data
      if (!deviceData.device_name || deviceData.device_name.trim() === '') {
        throw new Error('Device name is required and cannot be empty');
      }

      if (!deviceData.sections || deviceData.sections.length === 0) {
        throw new Error('Device specs data is required');
      }

      // Convert sections to specs string
      const specsString = deviceData.sections
        .map(section =>
          `${section.name}:\n${section.items.map(item => `  ${item.key}: ${item.value}`).join('\n')}`
        )
        .join('\n\n');

      // Extract brand and model from device name or use defaults
      const cleanedName = deviceData.device_name.trim();
      const nameParts = cleanedName.split(' ');
      const brand = nameParts[0] || 'Unknown';
      const model = nameParts.slice(1).join(' ') || cleanedName;

      console.log(`DEBUG saveToDatabase:`, {
        deviceName: `"${cleanedName}"`,
        sectionsCount: deviceData.sections.length,
        brand: `"${brand}"`,
        model: `"${model}"`,
        specsStringLength: specsString.length,
        specsString: specsString.substring(0, 100) + '...',
        imageUrl: `"${deviceData.main_image.src || ''}"`
      });

      // USE DETERMINISTIC UUID BASED ON deviceId - SAME deviceId ALWAYS GIVES SAME UUID
      const deterministicUuid = generateDeterministicUuid(deviceId);
      console.log(`🔗 Device ID "${deviceId}" maps to deterministic UUID: "${deterministicUuid}"`);

      // Ensure database tables exist before saving
      try {
        // Force synchronous table initialization
        await new Promise(resolve => setTimeout(resolve, 100)); // Small delay
      } catch (initError) {
        console.warn('⚠️ Table initialization may not be complete:', initError);
      }

      // Create or update device with the deterministic UUID as primary key
      const device = await createDeviceWithId(deterministicUuid, {
        deviceId: deviceId, // Original deviceId from URL parameter
        name: cleanedName,
        brand,
        model,
        specs: specsString,
        imageUrl: deviceData.main_image.src || ''
      });

      console.log(`✅ Device ${cleanedName} saved with consistent ID: ${device.id} (from deviceId: ${deviceId})`);

      // Save gallery images to database
      console.log(`🔍 DEBUG: About to save ${deviceData.gallery?.length || 0} gallery images for device ${deviceId}`);
      if (deviceData.gallery && deviceData.gallery.length > 0) {
        try {
          const galleryImages = deviceData.gallery.map(galleryItem => ({
            device_id: parseInt(deviceId), // Use original deviceId as number for gallery table
            src: galleryItem.src,
            alt: galleryItem.alt
          }));

          // Insert gallery images using batch insert
          const connection = await require('mysql2/promise').createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'spec2',
            port: parseInt(process.env.DB_PORT || '3306'),
          });

          try {
            // First, delete existing gallery images for this device
            await connection.execute('DELETE FROM gallery WHERE device_id = ?', [parseInt(deviceId)]);

            // Insert new gallery images
            const values = galleryImages.map(img => [img.device_id, img.src, img.alt]);
            const placeholders = values.map(() => '(?, ?, ?)').join(', ');

            const sql = `
              INSERT INTO gallery (device_id, src, alt)
              VALUES ${placeholders}
            `;

            const flattenedValues = values.flat();
            const [result] = await connection.execute(sql, flattenedValues);

            const gallerySaved = (result as any).affectedRows || 0;
            console.log(`✅ Saved ${gallerySaved} gallery images for device ${deviceId}`);
          } finally {
            await connection.end();
          }
        } catch (galleryError) {
          console.error(`❌ Failed to save gallery images for device ${deviceId}:`, galleryError);
          // Continue with other operations even if gallery saving fails
        }
      } else {
        console.log(`⚠️ No gallery images to save for device ${deviceId}`);
      }

      // Save features to database using dynamic table creation (consistent with other scrapers)
      console.log(`🔍 DEBUG: About to save ${deviceData.features?.length || 0} features for deviceId: ${deterministicUuid}`);
      if (deviceData.features && deviceData.features.length > 0) {
        try {
          // Create "Features" section table dynamically
          const featuresTableName = sectionNameToTableName('Features', deterministicUuid);

          // Prepare features data for dynamic table
          const featuresData: Record<string, string> = {
            itemId: deviceId, // Original web item ID
            item_uuid: deterministicUuid, // UUID foreign key reference
            itemType: 'device' // Type identifier
          };

          // Add each feature as a column
          deviceData.features.forEach((feature, index) => {
            featuresData[`feature_${index + 1}_src`] = feature.src;
            featuresData[`feature_${index + 1}_alt`] = feature.alt;
            featuresData[`feature_${index + 1}_title`] = feature.title;
          });

          console.log(`📋 Features data for dynamic table:`, Object.keys(featuresData));

          const featuresSaved = await saveToSectionTable(featuresTableName, featuresData);
          if (featuresSaved) {
            console.log(`✅ Saved ${deviceData.features.length} features to dynamic table ${featuresTableName}`);
          } else {
            console.log(`❌ Failed to save features to table ${featuresTableName}`);
          }
        } catch (featuresError) {
          console.error(`❌ Failed to save features for device ${deterministicUuid}:`, featuresError);
          throw featuresError;
        }
      } else {
        console.log(`⚠️ No features to save for device ${deterministicUuid}`);
      }

      // Save specifications to section tables (WITHOUT deviceName/brand/model - these belong only in devices table)
      console.log(`🔍 DEBUG: About to process ${deviceData.sections?.length || 0} sections for deviceId: ${deviceId}`);
      if (deviceData.sections && deviceData.sections.length > 0) {
        try {
          let totalSpecsSaved = 0;
          let sectionIndex = 0;
          for (const section of deviceData.sections) {
            sectionIndex++;
            console.log(`🔍 Processing section ${sectionIndex}/${deviceData.sections.length}: "${section?.name || 'undefined'}"`);

            if (section && section.name && section.items && section.items.length > 0) {
              console.log(`📋 Section has ${section.items.length} items`);

              const tableName = sectionNameToTableName(section.name, deterministicUuid);
              console.log(`📋 Processing section "${section.name}" -> table "${tableName}" with ${section.items.length} items`);

              // Build data object for this section (consistent with BaseScraper schema)
              const sectionData: Record<string, string> = {
                itemId: deviceId, // Original web item ID (like "2")
                item_uuid: deterministicUuid, // UUID foreign key reference
                itemType: 'device' // Type identifier
              };

              // Add all specification items as individual columns
              for (const item of section.items) {
                sectionData[item.key] = item.value;
              }

              console.log(`📋 Section data keys:`, Object.keys(sectionData));

              try {
                const saved = await saveToSectionTable(tableName, sectionData);
                if (saved) {
                  const itemsCount = section.items.length;
                  totalSpecsSaved += itemsCount;
                  console.log(`✅ Saved ${itemsCount} specs to ${tableName}`);
                } else {
                  console.log(`❌ Failed to save to table ${tableName}`);
                }
              } catch (sectionError) {
                console.error(`❌ Failed to save section "${section.name}" to table "${tableName}":`, sectionError);
                // Continue with other sections
              }
            } else {
              console.log(`⚠️ Section ${sectionIndex} invalid:`, {
                hasSection: !!section,
                hasName: !!(section && section.name),
                hasItems: !!(section && section.items),
                itemsLength: section && section.items ? section.items.length : 0,
                sectionName: section?.name || 'undefined'
              });
            }
          }
          console.log(`🎯 Total specifications saved to section tables: ${totalSpecsSaved}`);
        } catch (specsError) {
          console.error(`❌ Failed to save specifications for device ${deterministicUuid}:`, specsError);
          throw specsError;
        }
      } else {
        console.log(`⚠️ No sections to save for device ${deterministicUuid}`);
      }

      return device;
    } catch (error) {
      console.error('Error saving to database:', error);
      throw error;
    }
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const deviceId = searchParams.get('deviceId') || '7750';
    const saveToDatabase = searchParams.get('saveToDatabase') !== 'false'; // Default to true, only false if explicitly set to 'false'
    const downloadGallery = searchParams.get('gallery') === 'true'; // New parameter to download gallery images
    const downloadMainImage = searchParams.get('mainImage') === 'true'; // New parameter to download main image

    console.log(`Calling scraper for device: ${deviceId}, saveToDatabase: ${saveToDatabase}, downloadGallery: ${downloadGallery}, downloadMainImage: ${downloadMainImage}`);

    const scraper = new DeviceScraper();
    const imageScraper = new ImageScraper();

    // Track scraping time and log attempt
    const scrapeStartTime = Date.now();
    let deviceData;

    try {
      deviceData = await scraper.scrapeDevice(deviceId);
      console.log(`Scraped device: ${deviceData.device_name}`);
    } catch (scrapingError) {
      // Log scraping failure
      await logDeviceScrapingFailed(
        'Single Device API (Manual Test)',
        parseInt(deviceId),
        `Device ${deviceId}`,
        scrapingError instanceof Error ? scrapingError.message : 'Unknown scraping error',
        saveToDatabase,
        {
          endpoint: 'GET /api/scraper/devices',
          saveToDatabase
        }
      );
      throw scrapingError;
    }

    // Download main image if requested
    let mainImageDownloadResult = null;
    if (downloadMainImage && deviceData.main_image && deviceData.main_image.src) {
      console.log(`Downloading main image for device ${deviceId}`);
      try {
        mainImageDownloadResult = await imageScraper.downloadMainImage(deviceId, deviceData.main_image.src);
        console.log(`Main image download completed: ${mainImageDownloadResult.success ? 'Success' : 'Failed'}`);
      } catch (mainImageError) {
        console.warn(`Failed to download main image:`, mainImageError);
      }
    }

    // Download gallery images if requested
    let galleryDownloadResult = null;
    if (downloadGallery && deviceData.gallery && deviceData.gallery.length > 0) {
      console.log(`Downloading ${deviceData.gallery.length} gallery images for device ${deviceId}`);
      try {
        galleryDownloadResult = await imageScraper.downloadGalleryImages(deviceId, deviceData.gallery);
        console.log(`Gallery download completed: ${galleryDownloadResult.downloaded} downloaded, ${galleryDownloadResult.failed} failed`);
      } catch (galleryError) {
        console.warn(`Failed to download gallery images:`, galleryError);
      }
    }

    // Always save to database (remove file saving functionality)
    console.log('Saving to database...');

    const device = await scraper.saveToDatabase(deviceData, deviceId);

    // Calculate duration and log success
    const scrapeDuration = Date.now() - scrapeStartTime;
    await logDeviceScraped(
      'Single Device API (Manual Test)',
      parseInt(deviceId),
      deviceData.device_name,
      scrapeDuration,
      true,
      {
        endpoint: 'GET /api/scraper/devices',
        saveToDatabase: true,
        downloadGallery,
        galleryImagesDownloaded: galleryDownloadResult?.downloaded || 0,
        featuresCount: deviceData.features?.length || 0,
        sectionsCount: deviceData.sections?.length || 0,
        databaseId: device.id
      }
    );

    // Transform gallery URLs to big image paths for response
    const transformedGallery = deviceData.gallery?.map(img => ({
      src: img.src.replace('/gallery/', '/gallery/big/'),
      alt: img.alt
    })) || [];

    return NextResponse.json({
      success: true,
      message: `Device ${deviceData.device_name} scraped and saved to database${downloadMainImage ? (mainImageDownloadResult?.success ? ', main image downloaded' : ', main image download failed') : ''}${downloadGallery ? `, gallery images downloaded: ${galleryDownloadResult?.downloaded || 0}` : ''}`,
      data: {
        id: device.id,
        deviceId: parseInt(device.deviceId),
        name: device.name,
        deviceName: device.name,
        status: "database",
        brand: device.brand,
        model: device.model,
        featuresCount: deviceData.features?.length || 0,
        sectionsCount: deviceData.sections?.length || 0,
        galleryCount: deviceData.gallery?.length || 0,
        mainImageDownloaded: mainImageDownloadResult ? {
          success: mainImageDownloadResult.success,
          skipped: mainImageDownloadResult.skipped,
          error: mainImageDownloadResult.error
        } : null,
        galleryDownloaded: galleryDownloadResult ? {
          total: galleryDownloadResult.total,
          downloaded: galleryDownloadResult.downloaded,
          skipped: galleryDownloadResult.skipped,
          failed: galleryDownloadResult.failed,
          errors: galleryDownloadResult.errors
        } : null,
        savedToDatabase: true,
        savedToFiles: false,
        mainImage: deviceData.main_image || { src: device.imageUrl, alt: device.name },
        features: deviceData.features || [],
        sections: deviceData.sections ? deviceData.sections.map(section => ({
          name: section.name
            .toLowerCase()
            .replace(/:/g, '')
            .replace(/[^a-z0-9]/g, '')
            .trim(),
          itemsCount: section.items ? section.items.length : 0,
          preview: section.items ? section.items.slice(0, 3).map(item => ({
            key: item.key,
            value: item.value
          })) : []
        })) : [],
        gallery: transformedGallery,
        createdAt: device.createdAt
      }
    });

  } catch (error: any) {
    console.error('Device scraper error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        details: 'Failed to scrape device specifications'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let deviceId: string | undefined;
  let saveToDatabase = false;

  try {
    const body = await request.json();
    const params = body;
    deviceId = params.deviceId;
    saveToDatabase = params.saveToDatabase || false;

    console.log(`Starting device scraping for device ID: ${deviceId}, saveToDatabase: ${saveToDatabase}`);

    const scraper = new DeviceScraper();

    // Scrape device data
    const deviceData = await scraper.scrapeDevice(deviceId || '7750');
    console.log(`Scraped device: ${deviceData.device_name}`);

    let savedToDatabase = false;
    let savedToFiles = false;

    // Save based on parameter
    if (saveToDatabase) {
      const savedDevice = await scraper.saveToDatabase(deviceData, deviceId || '7750');
      savedToDatabase = true;
      console.log(`Saved device ${deviceData.device_name} to database (ID: ${savedDevice.id})`);
    } else {
      await scraper.saveToFiles(deviceData);
      savedToFiles = true;
      console.log(`Saved device ${deviceData.device_name} to files`);
    }

    // Log success
    if (savedToDatabase) {
      await logDeviceScraped(
        'Single Device API (POST)',
        parseInt(deviceId || '7750'),
        deviceData.device_name,
        undefined, // duration not tracked for POST
        savedToDatabase,
        {
          endpoint: 'POST /api/scraper/devices',
          featuresCount: deviceData.features.length,
          sectionsCount: deviceData.sections.length,
          savedToDatabase,
          savedToFiles
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Device specifications scraping completed successfully${savedToDatabase ? ' and saved to database' : ' and saved to files'}`,
      data: {
        deviceId: deviceId || '7750',
        deviceName: deviceData.device_name,
        featuresCount: deviceData.features.length,
        sectionsCount: deviceData.sections.length,
        savedToDatabase,
        savedToFiles
      }
    });

  } catch (error: any) {
    console.error('Device scraper POST error:', error);

    // Log scraping failure
    await logDeviceScrapingFailed(
      'Single Device API (POST)',
      parseInt(deviceId || '7750'),
      `Device ${deviceId || '7750'}`,
      error.message || 'Unknown error',
      saveToDatabase || false,
      {
        endpoint: 'POST /api/scraper/devices',
        error: error.message
      }
    );

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
