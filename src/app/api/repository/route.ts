/**
 * @swagger
 * /api/repository:
 *   get:
 *     tags:
 *       - Repository
 *     summary: Get repository/firmware list
 *     description: Retrieve a paginated list of repositories/firmware with sorting options
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of repositories to retrieve (1-100)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [id, itemId, Title, Released, Version, Author, Category, createdAt, updatedAt]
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
 *         description: Repositories retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 repositories:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                         description: Repository unique identifier
 *                       itemId:
 *                         type: string
 *                         description: External repository identifier
 *                       Title:
 *                         type: string
 *                         description: Repository title
 *                       Released:
 *                         type: string
 *                         description: Release date
 *                       Version:
 *                         type: string
 *                         description: Version information
 *                       Author:
 *                         type: string
 *                         description: Author/creator
 *                       Category:
 *                         type: string
 *                         description: Repository category
 *                       File:
 *                         type: string
 *                         description: File path
 *                       sectionsCount:
 *                         type: integer
 *                         description: Number of specification sections
 *                       sections:
 *                         type: array
 *                         description: Repository specification sections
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
 *                         description: Repository creation timestamp
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         description: Repository last update timestamp
 *                 count:
 *                   type: integer
 *                   description: Number of repositories returned
 *             example:
 *               success: true
 *               repositories:
 *                 - id: "550e8400-e29b-41d4-a716-446655440000"
 *                   itemId: "1"
 *                   Title: "HTC TyTN II Kaiser Windows Mobile 6.1 Professional Upgrade"
 *                   Released: "2008 Oct 3"
 *                   Version: "3.34.721.2 WWE"
 *                   Author: "HTC"
 *                   Category: "ROM Update"
 *                   File: "download/Kaiser_HTC_ASIA_HK_WWE_3.34.721.2.rar"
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

// Function to get repository sections from all related tables
async function getRepositorySections(repositoryId: string): Promise<Array<{ name: string; itemsCount: number; preview: Array<{ key: string; value: string }> }>> {
  const connection = await mysql.createConnection(dbConfig);

  try {
    const sections: Array<{ name: string; itemsCount: number; preview: Array<{ key: string; value: string }> }> = [];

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
    console.error('Error getting repository sections:', error);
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
    const allowedSortFields = ['id', 'itemId', 'Title', 'Released', 'Version', 'Author', 'Category', 'createdAt', 'updatedAt'];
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

    // Get repositories from database
    const [rawRepositories] = await connection.execute(
      `SELECT * FROM repository_generalattributes WHERE itemType = 'repository' ${orderByClause} LIMIT ?`,
      [limit]
    );

    // Ensure rawRepositories is an array
    const repositoriesArray = Array.isArray(rawRepositories) ? rawRepositories : [];

    // Enhance repositories with sections data
    const repositories = await Promise.all(repositoriesArray.map(async (repo: any) => {
      try {
        // Get sections for this repository
        const sections = await getRepositorySections(repo.itemId);

        // Return repository in the expected format
        return {
          id: repo.id,
          itemId: repo.itemId,
          Title: repo.Title || '',
          Released: repo.Released || '',
          Version: repo.Version || '',
          Author: repo.Author || '',
          Category: repo.Category || '',
          File: repo.File || '',
          sectionsCount: sections.length,
          sections,
          createdAt: repo.createdAt,
          updatedAt: repo.updatedAt
        };
      } catch (error) {
        console.warn(`Error enhancing repository ${repo.id}:`, error);
        // Return basic repository data if enhancement fails
        return {
          id: repo.id,
          itemId: repo.itemId,
          Title: repo.Title || '',
          Released: repo.Released || '',
          Version: repo.Version || '',
          Author: repo.Author || '',
          Category: repo.Category || '',
          File: repo.File || '',
          sectionsCount: 0,
          sections: [],
          createdAt: repo.createdAt,
          updatedAt: repo.updatedAt
        };
      }
    }));

    return NextResponse.json({
      success: true,
      repositories: repositories,
      count: repositories.length,
    });

  } catch (error: any) {
    console.error('Error fetching repositories:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch repositories',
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
