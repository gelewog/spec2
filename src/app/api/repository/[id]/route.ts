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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;

  try {
    const { id: repositoryId } = await params;
    console.log(`[REPOSITORY DETAIL API] Fetching repository: ${repositoryId}`);

    if (!repositoryId) {
      return NextResponse.json(
        { success: false, error: 'Repository ID is required' },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    // Get the main repository data from generalattributes table
    const [rows] = await connection.execute(
      'SELECT * FROM repository_generalattributes WHERE itemId = ? AND itemType = "repository"',
      [repositoryId]
    );

    const rowsArray = Array.isArray(rows) ? rows : [];
    if (rowsArray.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Repository not found' },
        { status: 404 }
      );
    }

    const repository = rowsArray[0] as any;

    // Get all related data from other repository tables
    const relatedData = await getAllRepositoryData(connection, repositoryId);

    // Combine all data into a comprehensive response
    const fullRepositoryData = {
      id: repository.id,
      itemId: repository.itemId,
      itemType: repository.itemType,
      ...repository,
      ...relatedData,
      createdAt: repository.createdAt,
      updatedAt: repository.updatedAt
    };

    console.log(`[REPOSITORY DETAIL API] Returning detailed data for repository ${repositoryId}`);
    return NextResponse.json({
      success: true,
      repository: fullRepositoryData,
    });

  } catch (error: any) {
    console.error('[REPOSITORY DETAIL API] Error fetching repository:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch repository details',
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

// Function to get all related repository data from different tables
async function getAllRepositoryData(connection: any, repositoryId: string): Promise<any> {
  const relatedData: any = {};

  // Define all repository-related tables and their data
  const repositoryTables = [
    'repository_generalattributes',
    'repository_datasheetattributes',
    'repository_geographicalattributes',
    'repository_additionalinformation'
  ];

  for (const tableName of repositoryTables) {
    try {
      const [rows] = await connection.execute(
        `SELECT * FROM ${tableName} WHERE itemId = ? AND itemType = 'repository'`,
        [repositoryId]
      );

      const rowsArray = Array.isArray(rows) ? rows : [];
      if (rowsArray.length > 0) {
        const row = rowsArray[0] as any;

        // Add table data to relatedData, excluding system columns
        const tableData: any = {};
        for (const [key, value] of Object.entries(row)) {
          if (!['id', 'itemId', 'itemType', 'createdAt', 'updatedAt'].includes(key)) {
            tableData[key] = value;
          }
        }

        // Use table name without 'repository_' prefix for cleaner keys
        const cleanTableName = tableName.replace('repository_', '');
        relatedData[cleanTableName] = tableData;
      }
    } catch (error) {
      console.warn(`Could not get data from ${tableName}:`, error);
      // Continue with other tables
    }
  }

  return relatedData;
}
