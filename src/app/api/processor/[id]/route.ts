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
    const { id: processorId } = await params;
    console.log(`[PROCESSOR DETAIL API] Fetching processor: ${processorId}`);

    if (!processorId) {
      return NextResponse.json(
        { success: false, error: 'Processor ID is required' },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    // Get the main processor data from generalcharacteristics table
    const [rows] = await connection.execute(
      'SELECT * FROM processor_generelcharacteristics WHERE itemId = ? AND itemType = "processor"',
      [processorId]
    );

    const rowsArray = Array.isArray(rows) ? rows : [];
    if (rowsArray.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Processor not found' },
        { status: 404 }
      );
    }

    const processor = rowsArray[0] as any;

    // Get all related data from other processor tables
    const relatedData = await getAllProcessorData(connection, processorId);

    // Combine all data into a comprehensive response
    const fullProcessorData = {
      id: processor.id,
      itemId: processor.itemId,
      itemType: processor.itemType,
      ...processor,
      ...relatedData,
      createdAt: processor.createdAt,
      updatedAt: processor.updatedAt
    };

    console.log(`[PROCESSOR DETAIL API] Returning detailed data for processor ${processorId}`);
    return NextResponse.json({
      success: true,
      processor: fullProcessorData,
    });

  } catch (error: any) {
    console.error('[PROCESSOR DETAIL API] Error fetching processor:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch processor details',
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

// Function to get all related processor data from different tables
async function getAllProcessorData(connection: any, processorId: string): Promise<any> {
  const relatedData: any = {};

  // Define all processor-related tables and their data
  const processorTables = [
    'processor_generelcharacteristics',
    'processor_architecture',
    'processor_buses',
    'processor_cellularcommunication',
    'processor_communicationinterfaces',
    'processor_datasheetattributes',
    'processor_graphicalsubsystem',
    'processor_satellitenavigation',
    'processor_technologyandpackaging'
  ];

  for (const tableName of processorTables) {
    try {
      const [rows] = await connection.execute(
        `SELECT * FROM ${tableName} WHERE itemId = ? AND itemType = 'processor'`,
        [processorId]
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

        // Use table name without 'processor_' prefix for cleaner keys
        const cleanTableName = tableName.replace('processor_', '');
        relatedData[cleanTableName] = tableData;
      }
    } catch (error) {
      console.warn(`Could not get data from ${tableName}:`, error);
      // Continue with other tables
    }
  }

  return relatedData;
}
