import { NextResponse } from 'next/server';
import { devicesDB } from '@/lib/database';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: deviceId } = await params;
    console.log(`[SECTIONS API] Fetching sections for device: ${deviceId}`);

    if (!deviceId) {
      return NextResponse.json(
        { success: false, error: 'Device ID is required' },
        { status: 400 }
      );
    }

    let sections: Array<{name: string, itemsCount: number, preview: Array<{key: string, value: string}>}> = [];

    // First try to find device by deviceId (PhoneDB ID) instead of UUID
    const mysql = await import('mysql2/promise');
    const dbConfig = {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'spec2',
      port: parseInt(process.env.DB_PORT || '3306'),
    };

    const pool = mysql.default.createPool(dbConfig);
    const connection = await pool.getConnection();

    try {
      // Find device by deviceId field (PhoneDB ID)
      const [deviceRows] = await connection.execute(
        'SELECT * FROM devices WHERE deviceId = ?',
        [deviceId]
      );

      const device = (deviceRows as any[]).length > 0 ? (deviceRows as any[])[0] : null;

      if (device && device.specs) {
        sections = extractSectionsFromSpecs(device.specs);
        console.log(`[SECTIONS API] Extracted ${sections.length} sections from device specs`);
      }
    } finally {
      if (connection) {
        connection.release();
      }
      if (pool) {
        pool.end();
      }
    }

    // If no sections from specs, try database tables as fallback
    if (!sections || sections.length === 0) {
      console.log(`[SECTIONS API] No sections found from specs, trying database tables...`);
      sections = await getSectionsFromDatabase(deviceId);
      console.log(`[SECTIONS API] Found ${sections.length} sections from database tables`);
    }

    console.log(`[SECTIONS API] Returning ${sections.length} sections`);
    return NextResponse.json({
      success: true,
      sections: sections || [],
    });

  } catch (error: any) {
    console.error('[SECTIONS API] Error fetching device sections:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch device sections',
        details: error.message
      },
      { status: 500 }
    );
  }
}

// Function to get sections from database tables
async function getSectionsFromDatabase(deviceId: string): Promise<Array<{name: string, itemsCount: number, preview: Array<{key: string, value: string}>}>> {
  const sections: Array<{name: string, itemsCount: number, preview: Array<{key: string, value: string}>}> = [];

  try {
    // Get all section tables that contain data for this device
    const mysql = await import('mysql2/promise');
    const dbConfig = {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'spec2',
      port: parseInt(process.env.DB_PORT || '3306'),
    };

    const pool = mysql.default.createPool(dbConfig);
    const connection = await pool.getConnection();

    try {
      // Get all tables that start with section names (skip system tables)
      const [tables] = await connection.execute(`
        SHOW TABLES LIKE '%'
      `);

      const tableNames = (tables as any[]).map(row => Object.values(row)[0] as string);

      // Filter for section tables (exclude system tables and known non-section tables)
      const sectionTables = tableNames.filter(tableName =>
        !['devices', 'device_features', 'scraping_logs', 'lastscraped', 'migrations', 'activities', 'gallery'].includes(tableName) &&
        !tableName.startsWith('sqlite_') &&
        !tableName.startsWith('schema_')
      );

      console.log(`Found ${sectionTables.length} potential section tables for device ${deviceId}`);

      // For each section table, try to get data for this device
      for (const tableName of sectionTables) {
        try {
          const [rows] = await connection.execute(`
            SELECT * FROM \`${tableName}\`
            WHERE id = ? OR deviceId = ?
            LIMIT 1
          `, [deviceId, deviceId]);

          if ((rows as any[]).length > 0) {
            const row = (rows as any[])[0];

            // Convert database row to section format
            const sectionItems = [];
            for (const [key, value] of Object.entries(row)) {
              // Skip system columns - keep all data columns
              if (!['id', 'deviceId', 'deviceuuid', 'createdAt', 'updatedAt'].includes(key) && value !== null && value !== '') {
                // Convert database column names to readable format
                // Handle known problematic patterns from database
                let readableKey = key
                  .replace(/\s+/g, ' ') // Normalize spaces
                  .trim();

                // Fix over-spaced acronyms like "C P U Clock" -> "CPU Clock"
                if (readableKey.includes(' ')) {
                  const words = readableKey.split(' ');
                  if (words.length >= 2) {
                    // Check if it looks like "C P U Clock" pattern
                    const isOverSpaced = words.every(word => word.length === 1) ||
                                        (words.length >= 3 && words.slice(0, 3).every(word => word.length === 1));

                    if (isOverSpaced) {
                      if (words.every(word => word.length === 1)) {
                        // All single characters like "C P U" -> "CPU"
                        readableKey = words.join('');
                      } else {
                        // Mixed like "C P U Clock" -> "CPU Clock"
                        const lastWordIndex = words.findIndex(word => word.length > 1);
                        if (lastWordIndex > 0) {
                          const acronym = words.slice(0, lastWordIndex).join('');
                          const rest = words.slice(lastWordIndex).join(' ');
                          readableKey = acronym + ' ' + rest;
                        }
                      }
                    }
                  }
                }

                // Capitalize first letter
                readableKey = readableKey.replace(/^./, str => str.toUpperCase());

                sectionItems.push({
                  key: readableKey,
                  value: String(value)
                });
              }
            }

            if (sectionItems.length > 0) {
              // Convert table name to proper section name format (like live scraping)
              const sectionName = tableName
                .replace(/([A-Z])/g, ' $1') // Add spaces before capital letters
                .replace(/^./, str => str.toUpperCase()) // Capitalize first letter
                .replace(/([a-z])([A-Z])/g, '$1 $2') // Add space between lowercase and uppercase
                .trim();

              sections.push({
                name: sectionName,
                itemsCount: sectionItems.length,
                preview: sectionItems
              });
            }
          }
        } catch (tableError) {
          console.warn(`Could not query table ${tableName}:`, tableError);
          // Continue with other tables
        }
      }

    } finally {
      if (connection) {
        connection.release();
      }
      if (pool) {
        pool.end();
      }
    }
  } catch (error) {
    console.warn('Error fetching sections from database:', error);
  }

  return sections;
}

// Function to extract sections from device specs string
function extractSectionsFromSpecs(specs: string): Array<{name: string, itemsCount: number, preview: Array<{key: string, value: string}>}> {
  const sections: Array<{name: string, itemsCount: number, preview: Array<{key: string, value: string}>}> = [];

  // Split specs by double newlines to get sections
  const sectionBlocks = specs.split('\n\n');

  for (const block of sectionBlocks) {
    const lines = block.trim().split('\n');
    if (lines.length === 0) continue;

    // First line should be the section name (ends with ::)
    const firstLine = lines[0].trim();
    if (!firstLine.includes('::')) continue;

    const sectionName = firstLine.replace('::', '').trim();
    const items: Array<{key: string, value: string}> = [];

    // Process remaining lines as key-value pairs
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.includes(':')) {
        const colonIndex = line.indexOf(':');
        const key = line.substring(0, colonIndex).trim();
        let value = line.substring(colonIndex + 1).trim();

        // Clean up value (remove extra spaces, handle line continuations)
        value = value.replace(/\s+/g, ' ');

        if (key && value) {
          items.push({ key, value });
        }
      }
    }

    if (items.length > 0) {
      sections.push({
        name: sectionName,
        itemsCount: items.length,
        preview: items // All items, not limited to preview
      });
    }
  }

  return sections;
}
