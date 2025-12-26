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
    const { id: opsysId } = await params;
    console.log(`[OPSYS DETAIL API] Fetching opsys: ${opsysId}`);

    if (!opsysId) {
      return NextResponse.json(
        { success: false, error: 'Opsys ID is required' },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    // Get the main opsys data from generalattributes table
    const [rows] = await connection.execute(
      'SELECT * FROM opsys_generalattributes WHERE itemId = ? AND itemType = "opsys"',
      [opsysId]
    );

    const rowsArray = Array.isArray(rows) ? rows : [];
    if (rowsArray.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Opsys not found' },
        { status: 404 }
      );
    }

    const opsys = rowsArray[0] as any;

    // Get all related data from other opsys tables
    const relatedData = await getAllOpsysData(connection, opsysId);

    // Combine all data into a comprehensive response
    const fullOpsysData = {
      id: opsys.id,
      itemId: opsys.itemId,
      itemType: opsys.itemType,
      ...opsys,
      ...relatedData,
      createdAt: opsys.createdAt,
      updatedAt: opsys.updatedAt
    };

    console.log(`[OPSYS DETAIL API] Returning detailed data for opsys ${opsysId}`);
    return NextResponse.json({
      success: true,
      opsys: fullOpsysData,
    });

  } catch (error: any) {
    console.error('[OPSYS DETAIL API] Error fetching opsys:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch opsys details',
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

// Function to get all related opsys data from different tables
async function getAllOpsysData(connection: any, opsysId: string): Promise<any> {
  const relatedData: any = {};

  // Define all opsys-related tables and their data
  const opsysTables = [
    'opsys_generalattributes',
    'opsys_datasheetattributes',
    'opsys_hardwareenvironment',
    'opsys_platform'
  ];

  for (const tableName of opsysTables) {
    try {
      const [rows] = await connection.execute(
        `SELECT * FROM ${tableName} WHERE itemId = ? AND itemType = 'opsys'`,
        [opsysId]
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

        // Use table name without 'opsys_' prefix for cleaner keys
        const cleanTableName = tableName.replace('opsys_', '');
        relatedData[cleanTableName] = tableData;
      }
    } catch (error) {
      console.warn(`Could not get data from ${tableName}:`, error);
      // Continue with other tables
    }
  }

  return relatedData;
}
