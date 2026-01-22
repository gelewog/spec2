import mysql from 'mysql2/promise';

// ──────────────────────────────────────────────
// Database Configuration
// ──────────────────────────────────────────────

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'spec2',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

const pool = mysql.createPool(dbConfig);

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface CountOptions {
  tableName: string;
  whereClause?: string;
  whereValues?: any[];
}

// ──────────────────────────────────────────────
// Core Counting Function
// ──────────────────────────────────────────────

/**
 * Count rows in a table with optional WHERE clause
 * @returns 0 if table doesn't exist or error occurs (non-throwing for missing table)
 */
export async function countRows({
  tableName,
  whereClause,
  whereValues = [],
}: CountOptions): Promise<number> {
  const connection = await pool.getConnection();

  try {
    let sql = `SELECT COUNT(*) as total FROM \`${tableName}\``;

    if (whereClause) {
      sql += ` WHERE ${whereClause}`;
    }

    const [rows] = await connection.execute(sql, whereValues);
    return Number((rows as any[])[0]?.total) || 0;
  } catch (err: any) {
    if (err.code === 'ER_NO_SUCH_TABLE') {
      console.warn(`Table '${tableName}' does not exist → returning 0`);
      return 0;
    }
    console.error(`Failed to count rows in ${tableName}:`, err.message);
    return 0; // atau throw error jika ingin lebih ketat
  } finally {
    connection.release();
  }
}

// ──────────────────────────────────────────────
// Specific Count Functions
// ──────────────────────────────────────────────

export async function countDevices(): Promise<number> {
  return countRows({ tableName: 'devices' });
}

export async function countDevicesByBrand(brand: string): Promise<number> {
  return countRows({
    tableName: 'devices',
    whereClause: 'brand = ?',
    whereValues: [brand],
  });
}

export async function countDevicesWithSpecs(): Promise<number> {
  return countRows({
    tableName: 'devices',
    whereClause: 'specs IS NOT NULL AND specs != ""',
  });
}

export async function countGalleryImages(deviceId?: number): Promise<number> {
  if (deviceId) {
    return countRows({
      tableName: 'gallery',
      whereClause: 'device_id = ?',
      whereValues: [deviceId],
    });
  }
  return countRows({ tableName: 'gallery' });
}

export async function countDeviceFeatures(deviceId?: string): Promise<number> {
  const connection = await pool.getConnection();

  try {
    const sql = deviceId
      ? `SELECT COUNT(*) as count FROM device_features 
         WHERE (deviceId = ? OR itemId = ?) AND itemType = 'device'`
      : `SELECT COUNT(*) as count FROM device_features 
         WHERE itemType = 'device'`;

    const params = deviceId ? [deviceId, deviceId] : [];

    const [rows] = await connection.execute(sql, params);
    return Number((rows as any[])[0]?.count) || 0;
  } catch (err: any) {
    if (err.code === 'ER_NO_SUCH_TABLE') {
      console.warn('device_features table does not exist → returning 0');
      return 0;
    }
    console.error('Error counting device features:', err.message);
    return 0;
  } finally {
    connection.release();
  }
}

// ──────────────────────────────────────────────
// Aggregated Counts (untuk dashboard/admin)
// ──────────────────────────────────────────────

export async function getDatabaseCounts(): Promise<{
  devices: number;
  gallery: number;
  deviceFeatures: number;
}> {
  const [devices, gallery, features] = await Promise.all([
    countDevices(),
    countGalleryImages(),
    countDeviceFeatures(),
  ]);

  return {
    devices,
    gallery,
    deviceFeatures: features,
  };
}

// ──────────────────────────────────────────────
// Optional: Helper untuk debugging / CLI / testing
// ──────────────────────────────────────────────

export async function printDatabaseSummary(): Promise<void> {
  const counts = await getDatabaseCounts();

  console.log('📊 Database Summary');
  console.log('───────────────────');
  console.log(`Devices         : ${counts.devices.toLocaleString()}`);
  console.log(`Gallery Images  : ${counts.gallery.toLocaleString()}`);
  console.log(`Device Features : ${counts.deviceFeatures.toLocaleString()}`);
}

// ──────────────────────────────────────────────
// React Components (placeholder / contoh penggunaan)
// ──────────────────────────────────────────────

export function DatabaseCounter({ table }: { table: string }) {
  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <h3 className="text-lg font-medium">Table: {table}</h3>
      <p className="text-sm text-gray-500 mt-1">
        Gunakan fungsi <code>countRows()</code> atau fungsi spesifik di komponen Anda
      </p>
    </div>
  );
}

export function DeviceStatsCard() {
  return (
    <div className="p-5 border rounded-xl bg-white shadow-sm">
      <h3 className="text-xl font-semibold mb-3">Device Statistics</h3>
      <p className="text-gray-600">
        Panggil <code>getDatabaseCounts()</code> di komponen untuk menampilkan data real-time
      </p>
    </div>
  );
}

export default {
  countRows,
  countDevices,
  countDevicesByBrand,
  countDevicesWithSpecs,
  countGalleryImages,
  countDeviceFeatures,
  getDatabaseCounts,
  printDatabaseSummary,
};