import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

// MySQL connection configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'spec2',
  port: parseInt(process.env.DB_PORT || '3306'),
};

// Function to transform keys to database column names (same as scraper)
function transformKeyToDatabaseColumn(key: string): string {
  // Special case mapping for known problematic keys
  const specialMappings: Record<string, string> = {
    'Data Integrity': 'DataIntegrity',
  };

  if (specialMappings[key]) {
    return specialMappings[key];
  }

  // Default transformation: remove spaces and special characters, keep original case
  return key
    .replace(/\s+/g, '') // Remove spaces
    .replace(/\([^)]*\)/g, '') // Remove parenthetical content
    .replace(/[^a-zA-Z0-9]/g, ''); // Keep only alphanumeric (preserve case)
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;

  try {
    const { id: processorId } = await params;
    console.log(`[PROCESSOR SECTIONS API] Fetching sections for processor: ${processorId}`);

    if (!processorId) {
      return NextResponse.json(
        { success: false, error: 'Processor ID is required' },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    // Check if processor exists first
    const [checkRows] = await connection.execute(
      'SELECT id FROM processor_generelcharacteristics WHERE itemId = ? AND itemType = "processor"',
      [processorId]
    );

    if (!Array.isArray(checkRows) || checkRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Processor not found' },
        { status: 404 }
      );
    }

    // Get sections from database tables
    const sections = await getProcessorSectionsFromDatabase(connection, processorId);

    console.log(`[PROCESSOR SECTIONS API] Returning ${sections.length} sections for processor ${processorId}`);
    return NextResponse.json({
      success: true,
      sections: sections,
    });

  } catch (error: any) {
    console.error('[PROCESSOR SECTIONS API] Error fetching processor sections:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch processor sections',
        details: error?.message || error?.toString() || 'Unknown error',
        stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
      },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.end();
    }
  }
}

// Function to get processor sections from database tables
async function getProcessorSectionsFromDatabase(connection: any, processorId: string): Promise<Array<{name: string, itemsCount: number, preview: Array<{key: string, value: string}>}>> {
  const sections: Array<{name: string, itemsCount: number, preview: Array<{key: string, value: string}>}> = [];

  try {
    // Define the processor tables and their mappings
    const tableConfigs = [
      {
        table: 'processor_generelcharacteristics',
        sectionName: 'General Characteristics',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'processor_architecture',
        sectionName: 'Architecture',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'processor_buses',
        sectionName: 'Buses',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'processor_cellularcommunication',
        sectionName: 'Cellular Communication',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'processor_communicationinterfaces',
        sectionName: 'Communication Interfaces',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'processor_datasheetattributes',
        sectionName: 'Datasheet Attributes',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'processor_graphicalsubsystem',
        sectionName: 'Graphical Subsystem',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'processor_satellitenavigation',
        sectionName: 'Satellite Navigation',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'processor_technologyandpackaging',
        sectionName: 'Technology and Packaging',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      }
    ];

    for (const config of tableConfigs) {
      try {
        const [rows] = await connection.execute(
          `SELECT * FROM ${config.table} WHERE itemId = ? AND itemType = 'processor'`,
          [processorId]
        );

        const rowsArray = Array.isArray(rows) ? rows : [];
        if (rowsArray.length > 0) {
          const row = rowsArray[0] as any;
          const items: Array<{ key: string; value: string }> = [];

          // Get all columns except excluded ones
          for (const [key, value] of Object.entries(row)) {
            if (!config.excludeColumns.includes(key) && value !== null && value !== '') {
              // Transform database column names to readable format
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

              items.push({
                key: readableKey,
                value: String(value)
              });
            }
          }

          if (items.length > 0) {
            // Get first 3 items as preview
            const preview = items.slice(0, 3);

            sections.push({
              name: config.sectionName.toLowerCase().replace(/\s+/g, ''),
              itemsCount: items.length,
              preview
            });
          }
        }
      } catch (tableError) {
        console.warn(`Could not query table ${config.table}:`, tableError);
        // Continue with other tables
      }
    }

  } catch (error) {
    console.warn('Error fetching processor sections from database:', error);
  }

  return sections;
}
