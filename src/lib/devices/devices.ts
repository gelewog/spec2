import mysql from 'mysql2/promise';

// MySQL connection configuration (same as database.ts)
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'spec2',
  port: parseInt(process.env.DB_PORT || '3306'),
};

// Create MySQL connection pool
const pool = mysql.createPool(dbConfig);

/**
 * Get the total count of devices in the database
 * @returns Promise<number> - The total number of devices in the database
 */
export async function getTotalDeviceCount(): Promise<number> {
  const connection = await pool.getConnection();

  try {
    const [rows] = await connection.execute(`
      SELECT COUNT(*) as total FROM devices
    `);

    const result = rows as Array<{ total: number }>;
    return result[0]?.total || 0;
  } catch (error) {
    console.warn('Failed to get total device count from database:', error);
    return 0;
  } finally {
    connection.release();
  }
}
