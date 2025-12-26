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
    const { id: vendorId } = await params;
    console.log(`[VENDOR DETAIL API] Fetching vendor: ${vendorId}`);

    if (!vendorId) {
      return NextResponse.json(
        { success: false, error: 'Vendor ID is required' },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    // Get the main vendor data from generalattributes table
    const [rows] = await connection.execute(
      'SELECT * FROM vendor_generalattributes WHERE itemId = ? AND itemType = "vendor"',
      [vendorId]
    );

    const rowsArray = Array.isArray(rows) ? rows : [];
    if (rowsArray.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Vendor not found' },
        { status: 404 }
      );
    }

    const vendor = rowsArray[0] as any;

    // Get all related data from other vendor tables
    const relatedData = await getAllVendorData(connection, vendorId);

    // Combine all data into a comprehensive response
    const fullVendorData = {
      id: vendor.id,
      itemId: vendor.itemId,
      itemType: vendor.itemType,
      ...vendor,
      ...relatedData,
      createdAt: vendor.createdAt,
      updatedAt: vendor.updatedAt
    };

    console.log(`[VENDOR DETAIL API] Returning detailed data for vendor ${vendorId}`);
    return NextResponse.json({
      success: true,
      vendor: fullVendorData,
    });

  } catch (error: any) {
    console.error('[VENDOR DETAIL API] Error fetching vendor:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch vendor details',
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

// Function to get all related vendor data from different tables
async function getAllVendorData(connection: any, vendorId: string): Promise<any> {
  const relatedData: any = {};

  // Define all vendor-related tables and their data
  const vendorTables = [
    'vendor_generalattributes',
    'vendor_datasheetattributes',
    'vendor_geographicalattributes',
    'vendor_cellularnetworks'
  ];

  for (const tableName of vendorTables) {
    try {
      const [rows] = await connection.execute(
        `SELECT * FROM ${tableName} WHERE itemId = ? AND itemType = 'vendor'`,
        [vendorId]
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

        // Use table name without 'vendor_' prefix for cleaner keys
        const cleanTableName = tableName.replace('vendor_', '');
        relatedData[cleanTableName] = tableData;
      }
    } catch (error) {
      console.warn(`Could not get data from ${tableName}:`, error);
      // Continue with other tables
    }
  }

  return relatedData;
}
