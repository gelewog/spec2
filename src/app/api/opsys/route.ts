/**
 * @swagger
 * /api/opsys:
 *   get:
 *     tags:
 *       - Opsys
 *     summary: Get operating systems list
 *     description: Retrieve a paginated list of operating systems with sorting options
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of operating systems to retrieve (1-100)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [id, itemId, Developer, FullName, Released, Codename, ShortName, createdAt, updatedAt]
 *           default: createdAt
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Operating systems retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 opsys:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                         description: Operating system unique identifier
 *                       itemId:
 *                         type: string
 *                         description: External operating system identifier
 *                       Developer:
 *                         type: string
 *                         description: Operating system developer
 *                       FullName:
 *                         type: string
 *                         description: Full operating system name
 *                       Released:
 *                         type: string
 *                         description: Release date
 *                       Codename:
 *                         type: string
 *                         description: Operating system codename
 *                       ShortName:
 *                         type: string
 *                         description: Short operating system name
 *                       sectionsCount:
 *                         type: integer
 *                         description: Number of specification sections
 *                       sections:
 *                         type: array
 *                         description: Operating system specification sections
 *                         items:
 *                           type: object
 *                           properties:
 *                             name:
 *                               type: string
 *                             itemsCount:
 *                               type: integer
 *                             preview:
 *                               type: array
 *                               items:
 *                                 type: object
 *                                 properties:
 *                                   key:
 *                                     type: string
 *                                   value:
 *                                     type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         description: Operating system creation timestamp
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         description: Operating system last update timestamp
 *                 count:
 *                   type: integer
 *                   description: Number of operating systems returned
 *             example:
 *               success: true
 *               opsys:
 *                 - id: "550e8400-e29b-41d4-a716-446655440000"
 *                   itemId: "1"
 *                   Developer: "Microsoft"
 *                   FullName: "Windows CE .NET 4.0 Core"
 *                   Released: "2002 Jan 7"
 *                   Codename: "Talisker"
 *                   ShortName: "Core 4.0"
 *                   sectionsCount: 3
 *                   sections: [...]
 *                   createdAt: "2024-01-15T10:30:00Z"
 *                   updatedAt: "2024-01-15T10:30:00Z"
 *               count: 1
 *       400:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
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

// Function to get opsys sections from all related tables
async function getOpsysSections(opsysId: string): Promise<Array<{ name: string; itemsCount: number; preview: Array<{ key: string; value: string }> }>> {
  const connection = await mysql.createConnection(dbConfig);

  try {
    const sections: Array<{ name: string; itemsCount: number; preview: Array<{ key: string; value: string }> }> = [];

    // Define the opsys tables and their mappings
    const tableConfigs = [
      {
        table: 'opsys_generalattributes',
        sectionName: 'General Attributes',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'opsys_datasheetattributes',
        sectionName: 'Datasheet Attributes',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'opsys_hardwareenvironment',
        sectionName: 'Hardware Environment',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'opsys_platform',
        sectionName: 'Platform',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      }
    ];

    for (const config of tableConfigs) {
      try {
        const [rows] = await connection.execute(
          `SELECT * FROM ${config.table} WHERE itemId = ? AND itemType = 'opsys'`,
          [opsysId]
        );

        const rowsArray = Array.isArray(rows) ? rows : [];
        if (rowsArray.length > 0) {
          const row = rowsArray[0] as any;
          const items: Array<{ key: string; value: string }> = [];

          // Get all columns except excluded ones
          for (const [key, value] of Object.entries(row)) {
            if (!config.excludeColumns.includes(key) && value !== null && value !== '') {
              const transformedKey = transformKeyToDatabaseColumn(key);
              items.push({ key: transformedKey, value: String(value) });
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
      } catch (error) {
        console.warn(`Error getting data from ${config.table}:`, error);
        // Continue with other tables
      }
    }

    return sections;
  } catch (error) {
    console.error('Error getting opsys sections:', error);
    return [];
  } finally {
    connection.end();
  }
}

export async function GET(request: Request) {
  let connection;

  try {
    connection = await mysql.createConnection(dbConfig);

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Validate sortBy to prevent SQL injection
    const allowedSortFields = ['id', 'itemId', 'Developer', 'FullName', 'Released', 'Codename', 'ShortName', 'createdAt', 'updatedAt'];
    if (!allowedSortFields.includes(sortBy)) {
      return NextResponse.json(
        { success: false, error: 'Invalid sort field' },
        { status: 400 }
      );
    }

    // Validate sortOrder
    if (!['asc', 'desc'].includes(sortOrder)) {
      return NextResponse.json(
        { success: false, error: 'Invalid sort order' },
        { status: 400 }
      );
    }

    // Build orderBy clause
    let orderByClause = '';
    if (sortBy === 'itemId') {
      orderByClause = `ORDER BY CAST(itemId AS UNSIGNED) ${sortOrder.toUpperCase()}`;
    } else {
      orderByClause = `ORDER BY \`${sortBy}\` ${sortOrder.toUpperCase()}`;
    }

    // Get opsys from database
    const [rawOpsys] = await connection.execute(
      `SELECT * FROM opsys_generalattributes WHERE itemType = 'opsys' ${orderByClause} LIMIT ?`,
      [limit]
    );

    // Ensure rawOpsys is an array
    const opsysArray = Array.isArray(rawOpsys) ? rawOpsys : [];

    // Enhance opsys with sections data
    const opsys = await Promise.all(opsysArray.map(async (os: any) => {
      try {
        // Get sections for this opsys
        const sections = await getOpsysSections(os.itemId);

        // Return opsys in the expected format
        return {
          id: os.id,
          itemId: os.itemId,
          Developer: os.Developer || '',
          FullName: os.FullName || '',
          Released: os.Released || '',
          Codename: os.Codename || '',
          ShortName: os.ShortName || '',
          sectionsCount: sections.length,
          sections,
          createdAt: os.createdAt,
          updatedAt: os.updatedAt
        };
      } catch (error) {
        console.warn(`Error enhancing opsys ${os.id}:`, error);
        // Return basic opsys data if enhancement fails
        return {
          id: os.id,
          itemId: os.itemId,
          Developer: os.Developer || '',
          FullName: os.FullName || '',
          Released: os.Released || '',
          Codename: os.Codename || '',
          ShortName: os.ShortName || '',
          sectionsCount: 0,
          sections: [],
          createdAt: os.createdAt,
          updatedAt: os.updatedAt
        };
      }
    }));

    return NextResponse.json({
      success: true,
      opsys: opsys,
      count: opsys.length,
    });

  } catch (error: any) {
    console.error('Error fetching opsys:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch operating systems',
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
