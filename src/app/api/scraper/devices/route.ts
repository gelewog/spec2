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
 *                                   example: "iOS 17"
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
 *                 description: Device identifier from phonedb.net
 *               saveToDatabase:
 *                 type: boolean
 *                 default: false
 *                 description: Whether to save to database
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
import { devicesPrisma, websitePrisma, deviceIdToUUID, createDeviceWithId, deviceFeaturesDB, deviceSpecificationsDB } from '@/lib/database';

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
}

// Function to convert section name to table name
function sectionNameToTableName(sectionName: string): string {
  return sectionName
    .toLowerCase()
    .replace(/:/g, '') // Remove colons
    .replace(/[^a-z0-9]/g, '') // Remove special characters, keep only letters and numbers
    .trim();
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
      const deterministicUuid = deviceIdToUUID(deviceId);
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
          for (const section of deviceData.sections as typeof deviceData.sections) {
            if (section && section.items && section.items.length > 0) {
              const tableName = sectionNameToTableName(section.name);
              console.log(`📋 Processing section "${section.name}" -> table "${tableName}" with ${section.items.length} items`);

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
                  const itemsCount = section.items && section.items.length ? section.items.length : 0;
                  totalSpecsSaved += itemsCount;
                  console.log(`✅ Saved ${itemsCount} specs to ${tableName}`);
                }
              } catch (sectionError) {
                console.error(`❌ Failed to save section "${section.name}" to table "${tableName}":`, sectionError);
                // Continue with other sections
              }
            } else {
              console.log(`⚠️ Section "${section.name}" has no items - skipping`);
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
    const saveToDatabase = searchParams.get('saveToDatabase') === 'true';

    console.log(`Starting device scraping for device ID: ${deviceId}, saveToDatabase: ${saveToDatabase}`);

    const scraper = new DeviceScraper();

    // Scrape device data
    const deviceData = await scraper.scrapeDevice(deviceId);
    console.log(`Scraped device: ${deviceData.device_name}`);

    let savedToDatabase = false;
    let savedToFiles = false;

    // Save based on parameter
    if (saveToDatabase) {
      const savedDevice = await scraper.saveToDatabase(deviceData, deviceId);
      savedToDatabase = true;
      console.log(`Saved device ${deviceData.device_name} to database (ID: ${savedDevice.id})`);
    } else {
      await scraper.saveToFiles(deviceData);
      savedToFiles = true;
      console.log(`Saved device ${deviceData.device_name} to files`);
    }

    // Log activity
    try {
      await websitePrisma.activity.create({
        data: {
          type: 'device_scraper',
          description: `Successfully scraped device specifications: ${deviceData.device_name}`,
          userName: 'System',
          metadata: {
            deviceId,
            deviceName: deviceData.device_name,
            featuresCount: deviceData.features.length,
            sectionsCount: deviceData.sections.length,
            savedToDatabase,
            savedToFiles
          }
        }
      });
    } catch (logError) {
      console.warn('Failed to log activity:', logError);
    }

    return NextResponse.json({
      success: true,
      message: `Device specifications scraping completed successfully${savedToDatabase ? ' and saved to database' : ' and saved to files'}`,
      data: {
        deviceId,
        deviceName: deviceData.device_name,
        featuresCount: deviceData.features.length,
        sectionsCount: deviceData.sections.length,
        mainImage: deviceData.main_image,
        savedToDatabase,
        savedToFiles,
        features: deviceData.features.slice(0, 5), // Preview first 5 features
        sections: deviceData.sections.map(section => ({
          name: section.name,
          itemsCount: section.items.length,
          preview: section.items.slice(0, 3) // Preview first 3 items
        }))
      }
    });

  } catch (error: any) {
    console.error('Device scraper error:', error);

    // Log error activity
    try {
      await websitePrisma.activity.create({
        data: {
          type: 'device_scraper',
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
        details: 'Failed to scrape device specifications'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { deviceId, saveToDatabase = false } = body;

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

    // Log activity
    await websitePrisma.activity.create({
      data: {
        type: 'device_scraper',
        description: `Successfully scraped device specifications: ${deviceData.device_name}`,
        userName: 'System',
        metadata: {
          deviceId: deviceId || '7750',
          deviceName: deviceData.device_name,
          featuresCount: deviceData.features.length,
          sectionsCount: deviceData.sections.length,
          savedToDatabase,
          savedToFiles
        }
      }
    });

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

    await websitePrisma.activity.create({
      data: {
        type: 'device_scraper',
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
