/**
 * Utility functions untuk mengelola lastscraped table
 * Digunakan untuk tracking last scraped ID per tipe content
 */

import { pool } from '@/lib/database';

export interface LastscrapedUpdate {
  type: 'devices' | 'news' | 'images' | 'glossary';
  last_scraped_id: number;
  last_scraped_name?: string;
}

/**
 * Update last scraped untuk tipe tertentu
 */
export async function updateLastScraped(update: LastscrapedUpdate): Promise<void> {
  const connection = await pool.getConnection();

  try {
    // Check if table exists, create it if not
    const [tables] = await connection.execute(`
      SHOW TABLES LIKE 'lastscraped'
    `);

    if ((tables as any[]).length === 0) {
      console.log('📋 Table lastscraped does not exist, creating it...');
      await connection.execute(`
        CREATE TABLE lastscraped (
          type VARCHAR(20) PRIMARY KEY,
          last_scraped_id VARCHAR(50) NULL,
          last_scraped_name VARCHAR(255) NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      console.log('✅ Created table lastscraped');
    }

    const { type, last_scraped_id, last_scraped_name } = update;

    const upsertSQL = `
      INSERT INTO lastscraped (type, last_scraped_id, last_scraped_name)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE
      last_scraped_id = VALUES(last_scraped_id),
      last_scraped_name = VALUES(last_scraped_name)
    `;

    await connection.execute(upsertSQL, [
      type,
      last_scraped_id,
      last_scraped_name || null
    ]);

    console.log(`✅ Lastscraped updated: ${type} -> ${last_scraped_id} (${last_scraped_name || 'no name'})`);

  } catch (error) {
    console.error(`❌ Error updating lastscraped for ${update.type}:`, error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Get last scraped info untuk tipe tertentu
 */
export async function getLastScraped(type: 'devices' | 'news' | 'images' | 'glossary') {
  const connection = await pool.getConnection();

  try {
    // Check if table exists, create it if not
    const [tables] = await connection.execute(`
      SHOW TABLES LIKE 'lastscraped'
    `);

    if ((tables as any[]).length === 0) {
      console.log('📋 Table lastscraped does not exist, creating it...');
      await connection.execute(`
        CREATE TABLE lastscraped (
          type VARCHAR(20) PRIMARY KEY,
          last_scraped_id VARCHAR(50) NULL,
          last_scraped_name VARCHAR(255) NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      console.log('✅ Created table lastscraped');
    }

    const [rows] = await connection.execute(`
      SELECT last_scraped_id, last_scraped_name, updated_at
      FROM lastscraped
      WHERE type = ?
      LIMIT 1
    `, [type]);

    if ((rows as any[]).length > 0) {
      const row = (rows as any[])[0];
      return {
        id: row.last_scraped_id ? row.last_scraped_id.toString() : null,
        name: row.last_scraped_name || null,
        updatedAt: row.updated_at
      };
    }

    return { id: null, name: null, updatedAt: null };

  } catch (error) {
    console.error(`Error getting lastscraped for ${type}:`, error);
    return { id: null, name: null, updatedAt: null };
  } finally {
    connection.release();
  }
}

/**
 * Get all lastscraped data
 */
export async function getAllLastscraped() {
  const connection = await pool.getConnection();

  try {
    // Check if table exists, create it if not
    const [tables] = await connection.execute(`
      SHOW TABLES LIKE 'lastscraped'
    `);

    if ((tables as any[]).length === 0) {
      console.log('📋 Table lastscraped does not exist, creating it...');
      await connection.execute(`
        CREATE TABLE lastscraped (
          type VARCHAR(20) PRIMARY KEY,
          last_scraped_id VARCHAR(50) NULL,
          last_scraped_name VARCHAR(255) NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      console.log('✅ Created table lastscraped');
      return []; // Return empty array for new table
    }

    const [rows] = await connection.execute(`
      SELECT * FROM lastscraped ORDER BY updated_at DESC
    `);

    return rows;

  } catch (error) {
    console.error('Error getting all lastscraped:', error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Update lastscraped for devices - convenience function
 */
export async function updateLastScrapedDevice(deviceId: number, deviceName?: string): Promise<void> {
  await updateLastScraped({
    type: 'devices',
    last_scraped_id: deviceId,
    last_scraped_name: deviceName
  });
}

/**
 * Get last scraped device
 */
export async function getLastScrapedDevice() {
  return await getLastScraped('devices');
}
