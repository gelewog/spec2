import * as cheerio from 'cheerio';
import axios from 'axios';
import { nameMappingDB } from '@/lib/database';
import crypto from 'crypto';
import { pool } from '@/lib/database'; // Use the same connection pool
import https from 'https';

export interface ScrapedData {
  name: string;
  main_image?: {
    src: string;
    alt: string;
  };
  features?: Array<{
    src: string;
    alt: string;
    title: string;
  }>;
  gallery?: Array<{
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

export interface ScraperConfig {
  type: 'repository' | 'processor' | 'opsys' | 'vendor' | 'device';
  baseUrl: string;
  urlTemplate: string;
  defaultId: string;
}

export abstract class BaseScraper {
  protected config: ScraperConfig;
  protected baseUrl = 'https://phonedb.net';

  constructor(config: ScraperConfig) {
    this.config = config;
  }

  protected getUrl(id?: string): string {
    const itemId = id || this.config.defaultId;
    return this.config.urlTemplate.replace('{id}', itemId);
  }

  async scrapeData(id?: string): Promise<ScrapedData> {
    const url = this.getUrl(id);

    try {
      console.log(`Scraping ${this.config.type} data from: ${url}`);
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9',
          'Accept-Language': 'en-US,en;q=0.9',
          'Connection': 'keep-alive'
        },
        timeout: 90000,
        httpsAgent: new https.Agent({
          rejectUnauthorized: false
        })
      });

      return this.parseData(response.data);
    } catch (error) {
      console.error(`Error scraping ${this.config.type} data:`, error);
      throw new Error(`Failed to scrape ${this.config.type} data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  protected abstract parseData(html: string): ScrapedData;

  protected parseCommonData(html: string): ScrapedData {
    const $ = cheerio.load(html);

    const data: ScrapedData & { notFound?: boolean; reason?: string } = {
      name: '',
      sections: []
    };

    // Get name from h1
    const h1 = $('h1').first();
    if (h1.length > 0) {
      data.name = h1.text().trim();
      // Remove common suffixes if present
      data.name = data.name.replace(/\s*Detailed Tech Specs\s*$/i, '');
    }

    // Check for "not found" indicators in the page content
    const pageText = $('body').text().toLowerCase();
    const hasNotFoundIndicators = pageText.includes('not found') ||
                                  pageText.includes('no data') ||
                                  pageText.includes(`${this.config.type} not found`) ||
                                  pageText.includes('no specifications') ||
                                  $('table[style*="width : 98%"]').length === 0;

    // Early detection for obvious "not found" cases
    if (hasNotFoundIndicators) {
      console.warn(`WARNING: ${this.config.type} not found indicators detected on page`);
      data.notFound = true;
      data.reason = `${this.config.type.charAt(0).toUpperCase() + this.config.type.slice(1)} specifications not available on phonedb.net`;
      data.name = `${this.config.type.charAt(0).toUpperCase() + this.config.type.slice(1)} Not Found`;
      return data;
    }

    // Get main image if available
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

    // Get features if available
    data.features = [];
    $('a[href^=#] img').each((_, element) => {
      const img = $(element);
      data.features!.push({
        src: img.attr('src') || '',
        alt: img.attr('alt') || '',
        title: img.attr('title') || ''
      });
    });



    // Extract sections using table-based approach
    const tables = $('table[style*="width : 98%"]');

    let currentSection: {
      name: string;
      items: Array<{ key: string; value: string }>;
    } | null = null;

    tables.each((tableIndex, table) => {
      const rows = $(table).find('tr');

      rows.each((rowIndex, row) => {
        const cells = $(row).find('td');

        // Check for section headers in colspan cells
        const colspanTd = cells.filter('[colspan]');
        if (colspanTd.length > 0) {
          const cellText = colspanTd.text().trim();

          // Check if this looks like a section header
          const sectionKeywords = [
            'General Attributes', 'Additional Information', 'Geographical Attributes', 'Datasheet Attributes',
            'Generel Characteristics', 'Architecture', 'Buses', 'Technology and Packaging',
            'Graphical Subsystem', 'Cellular Communication', 'Communication Interfaces',
            'Satellite Navigation'
          ];
          const foundSection = sectionKeywords.find(keyword => cellText.includes(keyword + ':'));

          if (foundSection) {

            if (currentSection !== null && currentSection.items.length > 0) {
              data.sections.push(currentSection);
            }
            currentSection = {
              name: foundSection,
              items: []
            };
          } else if (currentSection !== null && cellText.length > 10) {
            // Check if this is description content (long text that contains "Description:")
            if (cellText.includes('Description:') && !cellText.includes('adsbygoogle')) {
              // Extract description content
              const descriptionText = cellText.replace(/^.*Description:\s*/, '').trim();
              if (descriptionText.length > 10) {
                currentSection.items.push({
                  key: 'Description',
                  value: descriptionText
                });
              }
            }
          }
        } else if (cells.length === 2 && currentSection !== null) {
          // Regular data rows
          let key = cells.eq(0).text().trim();
          key = key.replace(/:$/, ''); // Remove trailing colon

          let value = '';
          const cellContent = cells.eq(1);

          // Get the full cell text first (handles cases where text is outside links)
          value = cellContent.text().trim();

          // Handle special link cases - find links with meaningful content
          const links = cellContent.find('a');
          let meaningfulLink: cheerio.Cheerio | null = null;

          // First try to find a link with "Download File" text
          links.each((_, linkElem) => {
            const $link = $(linkElem);
            const linkText = $link.text().trim();
            if (linkText.includes('Download File')) {
              meaningfulLink = $link;
              return false; // break out of each loop
            }
          });

          // If no download link, find a link with "URL" text
          if (!meaningfulLink) {
            links.each((_, linkElem) => {
              const $link = $(linkElem);
              const linkText = $link.text().trim();
              if (linkText === 'URL') {
                meaningfulLink = $link;
                return false; // break out of each loop
              }
            });
          }

          // If no specific link found, use the first link with href
          if (!meaningfulLink) {
            links.each((_, linkElem) => {
              const $link = $(linkElem);
              if ($link.attr('href')) {
                meaningfulLink = $link;
                return false; // break out of each loop
              }
            });
          }

          if (meaningfulLink && (meaningfulLink as any).length > 0) {
            const linkText = (meaningfulLink as any).text().trim();
            const href = (meaningfulLink as any).attr('href');

            if (linkText.includes('Download File')) {
              value = href || linkText;
            } else if (linkText === 'URL' && href) {
              value = href;
            }
            // For other cases, keep the full cell text (which includes link text if present)
          }

          // Remove info icon text if present
          const infoIcon = cellContent.find('img[src*="info_gray.gif"]');
          if (infoIcon.length > 0 && value.endsWith(infoIcon.attr('alt') || '')) {
            value = value.slice(0, -((infoIcon.attr('alt') || '').length)).trim();
          }

          // Clean up value
          value = value.replace(/\s+/g, ' ').trim();

          if (key && value && value !== '') {
            currentSection.items.push({ key, value });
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

    // Final check: If no sections were found, this is likely a "not found" item
    console.log(`🔍 DEBUG - Final sections check for ${this.config.type}:`, {
      sectionsCount: data.sections.length,
      sections: data.sections,
      itemName: data.name
    });

    if (data.sections.length === 0) {
      console.warn(`WARNING: No specification sections found for ${this.config.type} - treating as not found`);
      data.notFound = true;
      data.reason = `No specification data available for this ${this.config.type}`;
      data.name = data.name || `${this.config.type.charAt(0).toUpperCase() + this.config.type.slice(1)} Not Found`;
      console.log(`🔍 DEBUG - Set notFound due to empty sections for ${this.config.type}:`, {
        sectionsCount: data.sections.length,
        notFound: data.notFound,
        reason: data.reason,
        finalName: data.name
      });
    } else {
      console.log(`🔍 DEBUG - Sections found for ${this.config.type}, item is valid:`, {
        sectionsCount: data.sections.length,
        firstSection: data.sections[0]?.name
      });
    }

    return data;
  }

  // Function to convert section name to table name without type prefix
  protected async sectionNameToTableName(sectionName: string, itemId?: string): Promise<string> {
    try {


      // Apply the actual transformation: lowercase, remove colons and special chars, keep alphanumeric
      const transformed = sectionName
        .toLowerCase()
        .replace(/:/g, '') // Remove colons
        .replace(/[^a-z0-9]/g, '') // Remove special characters, keep only letters and numbers
        .trim();



      // Return transformed name directly without prefix - itemType column prevents conflicts
      return transformed;
    } catch (error) {
      console.error(`❌ Error in sectionNameToTableName:`, error);
      // Emergency fallback
      const emergency = sectionName.toLowerCase().replace(/[^a-z0-9]/g, '');

      return emergency;
    }
  }

  // Function to transform scraped keys to exact database column names
  protected async transformKeyToDatabaseColumn(key: string, sectionName?: string, itemId?: string): Promise<string> {
    // Use the mapping database to get transformed name, fallback to default transformation
    const transformed = await nameMappingDB.getTransformedName(
      'column',
      key,
      itemId,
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

  // Generic function to save data to any section table with UUID primary keys
  protected async saveToSectionTable(tableName: string, data: Record<string, string>): Promise<boolean> {
    const connection = await pool.getConnection();

    try {
      // Step 1: Extract the UUID and original item ID
      const itemUuid = data.item_uuid || data.itemId;
      const originalItemId = data.itemId;

      // Step 2: Transform column names (use UUID as primary key, remove redundant item_uuid)
      const transformedData: Record<string, string> = {
        id: itemUuid, // Use UUID as primary key
        itemId: originalItemId, // Keep original web item ID
        itemType: this.config.type // Add type identifier
      };

      const columnMappings: Record<string, string> = {}; // Store mapping for logging

      for (const [key, value] of Object.entries(data)) {
        if (key !== 'itemId' && key !== 'item_uuid') { // Don't transform these special fields
          const transformedKey = await this.transformKeyToDatabaseColumn(key, tableName, itemUuid);
          transformedData[transformedKey] = value;
          columnMappings[key] = transformedKey;
        }
      }

      // Column transformations completed

      // Step 2: Check if table exists, create it if not
      const [tables] = await connection.execute(`SHOW TABLES LIKE '${tableName}'`);

      if ((tables as any[]).length === 0) {
        console.log(`📋 Table '${tableName}' does not exist, creating it...`);

        // Create table with UUID primary key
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
      }

      // Step 3: Check existing columns and add missing ones
      const [existingColumns] = await connection.execute(`DESCRIBE \`${tableName}\``);
      const existingColumnNames = (existingColumns as any[]).map(col =>
        col.Field ? col.Field.toLowerCase() : ''
      );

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
              ADD COLUMN IF NOT EXISTS \`${columnName}\` ${columnType} NULL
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

      await connection.execute(sql, values);

      return true;
    } catch (error) {
      console.error(`❌ Failed to save data to ${tableName} table:`, error);
      console.log(`📋 Data attempted for ${tableName}:`, data);
      return false;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  async saveToDatabase(scrapedData: ScrapedData, itemId: string): Promise<any> {
    try {
      // Validate required data
      if (!scrapedData.name || scrapedData.name.trim() === '') {
        throw new Error(`${this.config.type} name is required and cannot be empty`);
      }

      if (!scrapedData.sections || scrapedData.sections.length === 0) {
        throw new Error(`${this.config.type} specs data is required`);
      }



      // Generate deterministic UUID based on type and itemId
      const deterministicUuid = this.generateDeterministicUuid(itemId);

      console.log(`🔗 ${this.config.type} ID "${itemId}" maps to deterministic UUID: "${deterministicUuid}"`);

      // Save specifications to section tables
      if (scrapedData.sections && scrapedData.sections.length > 0) {
        try {
          for (const section of scrapedData.sections) {
            if (section && section.name && section.items && Array.isArray(section.items) && section.items.length > 0) {
              const tableName = await this.sectionNameToTableName(section.name, deterministicUuid);


              // Build data object for this section
              const sectionData: Record<string, string> = {
                itemId: itemId, // Original web item ID
                item_uuid: deterministicUuid, // UUID foreign key reference
                itemType: this.config.type // Type identifier
              };

              // Add all specification items as individual columns
              const items = section.items as Array<{ key: string; value: string }>;
              for (const item of items) {
                if (item && item.key && item.value !== undefined) {
                  sectionData[item.key] = item.value;
                }
              }

              try {
                await this.saveToSectionTable(tableName, sectionData);
              } catch (sectionError) {
                console.error(`❌ Failed to save section "${section.name}" to table "${tableName}":`, sectionError);
                // Continue with other sections
              }
            }
          }

        } catch (specsError) {
          console.error(`❌ Failed to save specifications for ${this.config.type} ${deterministicUuid}:`, specsError);
          throw specsError;
        }
      }

      return {
        id: deterministicUuid,
        itemId: itemId,
        name: scrapedData.name,
        type: this.config.type,
        sectionsCount: scrapedData.sections?.length || 0
      };
    } catch (error) {
      console.error(`Error saving ${this.config.type} to database:`, error);
      throw error;
    }
  }

  protected generateDeterministicUuid(itemId: string): string {
    // Create a deterministic UUID based on type and itemId
    const hash = crypto.createHash('md5').update(`${this.config.type}_${itemId}`).digest('hex');
    // Convert to UUID format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-4${hash.substring(13, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
  }
}