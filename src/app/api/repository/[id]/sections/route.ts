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
    const { id: repositoryId } = await params;
    console.log(`[REPOSITORY SECTIONS API] Fetching sections for repository: ${repositoryId}`);

    if (!repositoryId) {
      return NextResponse.json(
        { success: false, error: 'Repository ID is required' },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    // Check if repository exists first
    const [checkRows] = await connection.execute(
      'SELECT id FROM repository_generalattributes WHERE itemId = ? AND itemType = "repository"',
      [repositoryId]
    );

    if (!Array.isArray(checkRows) || checkRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Repository not found' },
        { status: 404 }
      );
    }

    // Get sections from database tables
    const sections = await getRepositorySectionsFromDatabase(connection, repositoryId);

    console.log(`[REPOSITORY SECTIONS API] Returning ${sections.length} sections for repository ${repositoryId}`);
    return NextResponse.json({
      success: true,
      sections: sections,
    });

  } catch (error: any) {
    console.error('[REPOSITORY SECTIONS API] Error fetching repository sections:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch repository sections',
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

// Function to get repository sections from database tables
async function getRepositorySectionsFromDatabase(connection: any, repositoryId: string): Promise<Array<{name: string, itemsCount: number, preview: Array<{key: string, value: string}>}>> {
  const sections: Array<{name: string, itemsCount: number, preview: Array<{key: string, value: string}>}> = [];

  try {
    // Define the repository tables and their mappings
    const tableConfigs = [
      {
        table: 'repository_generalattributes',
        sectionName: 'General Attributes',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'repository_datasheetattributes',
        sectionName: 'Datasheet Attributes',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'repository_geographicalattributes',
        sectionName: 'Geographical Attributes',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'repository_additionalinformation',
        sectionName: 'Additional Information',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      }
    ];

    for (const config of tableConfigs) {
      try {
        const [rows] = await connection.execute(
          `SELECT * FROM ${config.table} WHERE itemId = ? AND itemType = 'repository'`,
          [repositoryId]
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
    console.warn('Error fetching repository sections from database:', error);
  }

  return sections;
}
