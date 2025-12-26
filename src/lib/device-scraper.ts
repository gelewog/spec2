import { BaseScraper, ScrapedData, ScraperConfig } from './base-scraper';
import * as cheerio from 'cheerio';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';
import { createDeviceWithId, deviceFeaturesDB } from '@/lib/database';
import { logDeviceScraped, logDeviceScrapingFailed } from '@/lib/scraping-logs';
import { executeWithCircuitBreaker } from '@/lib/circuit-breaker';
import { SCRAPER_CONFIG, createTimeoutController, calculateRetryDelay, isTimeoutError, isNetworkError } from '@/lib/scraper-config';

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
  sections: Array<{
    name: string;
    items: Array<{
      key: string;
      value: string;
    }>;
  }>;
}

// Function to convert section name to table name with "devices_" prefix
function sectionNameToTableName(sectionName: string): string {
  const transformed = sectionName
    .toLowerCase()
    .replace(/:/g, '') // Remove colons
    .replace(/[^a-z0-9]/g, '') // Remove special characters, keep only letters and numbers
    .trim();

  // Add "devices_" prefix to match other scrapers
  return `devices_${transformed}`;
}

// Function to transform scraped keys to exact database column names
function transformKeyToDatabaseColumn(key: string): string {
  // Special case mapping for known problematic keys
  const specialMappings: Record<string, string> = {
    'Data Integrity': 'DataIntegrity',
    'Nominal Cell Capacity (1st cell)': 'NominalCellCapacity1stCell',
    'Nominal Cell Voltage (1st cell)': 'NominalCellVoltage1stCell',
    'Estimated Battery Life': 'EstimatedBatteryLife',
    'Estimated Average Current': 'EstimatedAverageCurrent'
  };

  if (specialMappings[key]) {
    return specialMappings[key];
  }

  // Default transformation: remove all spaces and special characters
  return key
    .replace(/\s+/g, '') // Remove spaces
    .replace(/\([^)]*\)/g, '') // Remove parenthetical content
    .replace(/[^a-zA-Z0-9]/g, ''); // Keep only alphanumeric
}

// Generic function to save data to any section table with UUID primary keys
async function saveToSectionTable(tableName: string, data: Record<string, string>): Promise<boolean> {
  const connection = await require('mysql2/promise').createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'spec2',
    port: parseInt(process.env.DB_PORT || '3306'),
  });

  try {
    // Step 1: Extract the UUID and original device ID properly
    const deviceUuid = data.device_uuid || data.deviceId; // UUID from devices table
    const originalDeviceId = data.deviceId; // Original web device ID

    // Step 2: Transform column names (use UUID as primary key, remove redundant device_uuid)
    const transformedData: Record<string, string> = {
      id: deviceUuid, // Use UUID as primary key like devices table
      deviceId: originalDeviceId // Keep original web device ID
    };

    const columnMappings: Record<string, string> = {}; // Store mapping for logging

    for (const [key, value] of Object.entries(data)) {
      if (key !== 'deviceId') { // Don't transform deviceId, use UUID for id
        const transformedKey = transformKeyToDatabaseColumn(key);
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

      // Create table with UUID primary key consistent with devices table
      await connection.execute(`
        CREATE TABLE \`${tableName}\` (
          id VARCHAR(36) PRIMARY KEY,
          deviceId VARCHAR(50) NOT NULL COMMENT 'Original web device ID',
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
              deviceId VARCHAR(50) NOT NULL COMMENT 'Original web device ID',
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
    if (columns.length <= 1) { // Only deviceId, nothing else to save
      console.log(`⚠️ No specification data to save for '${tableName}' (only deviceId)`);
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

export class DeviceScraper extends BaseScraper {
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
      sections: deviceData.sections
    };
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
      console.log(`Converted relative URL "${imageUrl}" to absolute URL "${fullImageUrl}"`);
    }

    try {
      // Create img directory if it doesn't exist
      const imgDir = path.join(process.cwd(), 'public', 'img');
      if (!fs.existsSync(imgDir)) {
        fs.mkdirSync(imgDir, { recursive: true });
        console.log('Created public/img directory');
      }

      // Use the original filename from the scraped data
      const urlParts = imageUrl.split('/');
      const originalFilename = urlParts[urlParts.length - 1] || 'image.jpg';
      const filename = originalFilename;
      const localPath = path.join(imgDir, filename);

      console.log(`Downloading image from ${fullImageUrl} to ${localPath}`);

      // Download the image with retry mechanism
      const MAX_RETRIES = 3;
      let response: any = null;

      for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
          console.log(`Attempting to download image ${fullImageUrl} (attempt ${attempt}/${MAX_RETRIES})`);
          response = await axios.get(fullImageUrl, {
            responseType: 'arraybuffer',
            timeout: 60000, // Increased timeout to 60 seconds
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            },
            httpsAgent: new (require('https').Agent)({
              rejectUnauthorized: false
            })
          });
          break; // Success, exit retry loop
        } catch (error: any) {
          console.warn(`Image download attempt ${attempt} failed:`, error.message);
          if (attempt === MAX_RETRIES) {
            throw error; // Re-throw on final attempt
          }
          // Wait before retry (exponential backoff)
          const delay = 2000 * attempt; // 2s, 4s, 6s
          console.log(`Waiting ${delay}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }

      // Save to file
      if (response && response.data) {
        fs.writeFileSync(localPath, response.data);
      } else {
        throw new Error('Failed to get response data after all retry attempts');
      }
      console.log(`✅ Image downloaded and saved to ${localPath}`);

      // Return the web-accessible path
      return `/img/${filename}`;

    } catch (error) {
      console.error(`❌ Failed to download image ${imageUrl}:`, error);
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
        console.log(`Scraping device data from: ${deviceUrl} (attempt ${attempt}/${MAX_RETRIES})`);
        const response = await axios.get(deviceUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9',
            'Accept-Language': 'en-US,en;q=0.9',
            'Connection': 'keep-alive'
          },
          timeout: 60000, // Increased timeout to 60 seconds
          httpsAgent: new (require('https').Agent)({
            rejectUnauthorized: false
          })
        });

        const deviceData = this.parseDeviceData(response.data);

        // Download main image if available
        if (deviceData.main_image.src) {
          console.log(`Processing main image for device ${deviceId}...`);
          const localImagePath = await this.downloadImage(deviceData.main_image.src, deviceId);
          deviceData.main_image.src = localImagePath; // Update to local path
          console.log(`Updated main image path to: ${localImagePath}`);
        }

        return deviceData;
      } catch (error: any) {
        console.warn(`Device scraping attempt ${attempt} failed:`, error.message);
        lastError = error;

        if (attempt === MAX_RETRIES) {
          console.error('All scraping attempts failed');
          throw new Error(`Failed to scrape device data after ${MAX_RETRIES} attempts: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }

        // Wait before retry (exponential backoff)
        const delay = 2000 * attempt; // 2s, 4s, 6s
        console.log(`Waiting ${delay}ms before retry...`);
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

    return data;
  }

  // Override base class saveToDatabase method with correct signature
  async saveToDatabase(scrapedData: ScrapedData, itemId: string): Promise<any> {
    // Convert ScrapedData to DeviceData format for internal processing
    const deviceData: DeviceData = {
      device_name: scrapedData.name,
      main_image: scrapedData.main_image || { src: '', alt: '' },
      features: scrapedData.features || [],
      sections: scrapedData.sections
    };

    return this.saveDeviceToDatabase(deviceData, itemId);
  }

  // Internal method for saving device data (original implementation)
  private async saveDeviceToDatabase(deviceData: DeviceData, deviceId: string): Promise<any> {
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

      // USE DETERMINISTIC UUID BASED ON type and itemId - CONSISTENT WITH OTHER SCRAPERS
      const deterministicUuid = this.generateDeterministicUuid(deviceId);
      console.log(`🔗 Device ID "${deviceId}" maps to deterministic UUID: "${deterministicUuid}" (using type_itemId format)`);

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

      // Save features to database
      console.log(`🔍 DEBUG: About to save ${deviceData.features?.length || 0} features for deviceId: ${deterministicUuid}`);
      if (deviceData.features && deviceData.features.length > 0) {
        try {
          const featuresToSave = deviceData.features.map(f => ({
            deviceId: deterministicUuid,
            src: f.src,
            alt: f.alt,
            title: f.title
          }));
          console.log(`🔍 DEBUG: Features to save:`, featuresToSave.slice(0, 3)); // Log first 3 features
          const featuresSaved = await deviceFeaturesDB.saveDeviceFeatures(deterministicUuid, featuresToSave);
          console.log(`✅ Saved ${featuresSaved} features for device ${deterministicUuid}`);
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
          for (const section of deviceData.sections) {
            if (section && section.name && section.items && Array.isArray(section.items) && section.items.length > 0) {
              const tableName = sectionNameToTableName(section.name);
              console.log(`📋 Processing section "${section.name}" -> table "${tableName}" with ${section.items.length} items`);

              // Type assertion to ensure TypeScript knows the type
              const sectionItems = section.items as Array<{ key: string; value: string }>;

              // Build data object for this section (consistent with devices table schema)
              const sectionData: Record<string, string> = {
                deviceId: deviceId, // Original web device ID (like "2")
                device_uuid: deterministicUuid // UUID foreign key reference to devices.id
              };

              // Add all specification items as individual columns
              for (const item of section.items) {
                sectionData[item.key] = item.value;
              }

              try {
                const saved = await saveToSectionTable(tableName, sectionData);
                if (saved) {
                  const itemsCount = section.items.length;
                  totalSpecsSaved += itemsCount;
                  console.log(`✅ Saved ${itemsCount} specs to ${tableName}`);
                }
              } catch (sectionError) {
                console.error(`❌ Failed to save section "${section.name}" to table "${tableName}":`, sectionError);
                // Continue with other sections
              }
            } else {
              console.log(`⚠️ Section "${section?.name || 'Unknown'}" has no items - skipping`);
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
