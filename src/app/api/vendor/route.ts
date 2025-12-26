/**
 * @swagger
 * /api/vendor:
 *   get:
 *     tags:
 *       - Vendor
 *     summary: Get vendors list
 *     description: Retrieve a paginated list of vendors with sorting options
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of vendors to retrieve (1-100)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [id, itemId, Fullname, Shortname, Headquarters, Founded, createdAt, updatedAt]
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
 *         description: Vendors retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 vendors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                         description: Vendor unique identifier
 *                       itemId:
 *                         type: string
 *                         description: External vendor identifier
 *                       Fullname:
 *                         type: string
 *                         description: Vendor full name
 *                       Shortname:
 *                         type: string
 *                         description: Vendor short name
 *                       Headquarters:
 *                         type: string
 *                         description: Vendor headquarters location
 *                       Founded:
 *                         type: string
 *                         description: Year founded
 *                       sectionsCount:
 *                         type: integer
 *                         description: Number of specification sections
 *                       sections:
 *                         type: array
 *                         description: Vendor specification sections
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
 *                         description: Vendor creation timestamp
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         description: Vendor last update timestamp
 *                 count:
 *                   type: integer
 *                   description: Number of vendors returned
 *             example:
 *               success: true
 *               vendors:
 *                 - id: "550e8400-e29b-41d4-a716-446655440000"
 *                   itemId: "1"
 *                   Fullname: "Telekom Hungary"
 *                   Shortname: "Telekom HU"
 *                   Headquarters: "Budapest"
 *                   Founded: "1993"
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

// Function to get vendor sections from all related tables
async function getVendorSections(vendorId: string): Promise<Array<{ name: string; itemsCount: number; preview: Array<{ key: string; value: string }> }>> {
  const connection = await mysql.createConnection(dbConfig);

  try {
    const sections: Array<{ name: string; itemsCount: number; preview: Array<{ key: string; value: string }> }> = [];

    // Define the vendor tables and their mappings
    const tableConfigs = [
      {
        table: 'vendor_generalattributes',
        sectionName: 'General Attributes',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'vendor_datasheetattributes',
        sectionName: 'Datasheet Attributes',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'vendor_geographicalattributes',
        sectionName: 'Geographical Attributes',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      },
      {
        table: 'vendor_cellularnetworks',
        sectionName: 'Cellular Networks',
        excludeColumns: ['id', 'itemId', 'itemType', 'createdAt', 'updatedAt']
      }
    ];

    for (const config of tableConfigs) {
      try {
        const [rows] = await connection.execute(
          `SELECT * FROM ${config.table} WHERE itemId = ? AND itemType = 'vendor'`,
          [vendorId]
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
    console.error('Error getting vendor sections:', error);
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
    const allowedSortFields = ['id', 'itemId', 'Fullname', 'Shortname', 'Headquarters', 'Founded', 'createdAt', 'updatedAt'];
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

    // Get vendors from database
    const [rawVendors] = await connection.execute(
      `SELECT * FROM vendor_generalattributes WHERE itemType = 'vendor' ${orderByClause} LIMIT ?`,
      [limit]
    );

    // Ensure rawVendors is an array
    const vendorsArray = Array.isArray(rawVendors) ? rawVendors : [];

    // Enhance vendors with sections data
    const vendors = await Promise.all(vendorsArray.map(async (vendor: any) => {
      try {
        // Get sections for this vendor
        const sections = await getVendorSections(vendor.itemId);

        // Return vendor in the expected format
        return {
          id: vendor.id,
          itemId: vendor.itemId,
          Fullname: vendor.Fullname || '',
          Shortname: vendor.Shortname || '',
          Headquarters: vendor.Headquarters || '',
          Founded: vendor.Founded || '',
          sectionsCount: sections.length,
          sections,
          createdAt: vendor.createdAt,
          updatedAt: vendor.updatedAt
        };
      } catch (error) {
        console.warn(`Error enhancing vendor ${vendor.id}:`, error);
        // Return basic vendor data if enhancement fails
        return {
          id: vendor.id,
          itemId: vendor.itemId,
          Fullname: vendor.Fullname || '',
          Shortname: vendor.Shortname || '',
          Headquarters: vendor.Headquarters || '',
          Founded: vendor.Founded || '',
          sectionsCount: 0,
          sections: [],
          createdAt: vendor.createdAt,
          updatedAt: vendor.updatedAt
        };
      }
    }));

    return NextResponse.json({
      success: true,
      vendors: vendors,
      count: vendors.length,
    });

  } catch (error: any) {
    console.error('Error fetching vendors:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch vendors',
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
