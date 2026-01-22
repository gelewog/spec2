/**
 * @swagger
 * /api/processor:
 *   get:
 *     tags:
 *       - Processor
 *     summary: Get processors list
 *     description: Retrieve a paginated list of processors with sorting options
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of processors to retrieve (1-100)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [id, itemId, Designer, Type, YearReleased, Function, createdAt, updatedAt]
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
 *         description: Processors retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 processors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                         description: Processor unique identifier
 *                       itemId:
 *                         type: string
 *                         description: External processor identifier
 *                       Designer:
 *                         type: string
 *                         description: Processor designer/manufacturer
 *                       Type:
 *                         type: string
 *                         description: Processor type/model
 *                       YearReleased:
 *                         type: string
 *                         description: Year released
 *                       Function:
 *                         type: string
 *                         description: Processor function
 *                       sectionsCount:
 *                         type: integer
 *                         description: Number of specification sections
 *                       sections:
 *                         type: array
 *                         description: Processor specification sections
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
 *                         description: Processor creation timestamp
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         description: Processor last update timestamp
 *                 count:
 *                   type: integer
 *                   description: Number of processors returned
 *             example:
 *               success: true
 *               processors:
 *                 - id: "550e8400-e29b-41d4-a716-446655440000"
 *                   itemId: "1"
 *                   Designer: "Hitachi"
 *                   Type: "SuperH SH3 (SH7700)"
 *                   YearReleased: "1996"
 *                   Function: "Application Processor"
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

// Function to get processor sections from all related tables
async function getProcessorSections(processorId: string): Promise<Array<{ name: string; itemsCount: number; preview: Array<{ key: string; value: string }> }>> {
  const connection = await mysql.createConnection(dbConfig);

  try {
    const sections: Array<{ name: string; itemsCount: number; preview: Array<{ key: string; value: string }> }> = [];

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
    console.error('Error getting processor sections:', error);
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
    const allowedSortFields = ['id', 'itemId', 'Designer', 'Type', 'YearReleased', 'Function', 'createdAt', 'updatedAt'];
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

    // Get processors from database
    const [rawProcessors] = await connection.execute(
      `SELECT * FROM processor_generelcharacteristics WHERE itemType = 'processor' ${orderByClause} LIMIT ?`,
      [limit]
    );

    // Ensure rawProcessors is an array
    const processorsArray = Array.isArray(rawProcessors) ? rawProcessors : [];

    // Enhance processors with sections data
    const processors = await Promise.all(processorsArray.map(async (processor: any) => {
      try {
        // Get sections for this processor
        const sections = await getProcessorSections(processor.itemId);

        // Return processor in the expected format
        return {
          id: processor.id,
          itemId: processor.itemId,
          Designer: processor.Designer || '',
          Type: processor.Type || '',
          YearReleased: processor.YearReleased || '',
          Function: processor.Function || '',
          sectionsCount: sections.length,
          sections,
          createdAt: processor.createdAt,
          updatedAt: processor.updatedAt
        };
      } catch (error) {
        console.warn(`Error enhancing processor ${processor.id}:`, error);
        // Return basic processor data if enhancement fails
        return {
          id: processor.id,
          itemId: processor.itemId,
          Designer: processor.Designer || '',
          Type: processor.Type || '',
          YearReleased: processor.YearReleased || '',
          Function: processor.Function || '',
          sectionsCount: 0,
          sections: [],
          createdAt: processor.createdAt,
          updatedAt: processor.updatedAt
        };
      }
    }));

    return NextResponse.json({
      success: true,
      processors: processors,
      count: processors.length,
    });

  } catch (error: any) {
    console.error('Error fetching processors:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch processors',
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
