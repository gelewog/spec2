// src/lib/scraping-logs.ts

/**
 * Utility functions untuk mengelola scraping logs
 */

import { pool } from '@/lib/database';

export interface ScrapingLogEntry {
  level: 'info' | 'warning' | 'error' | 'success';
  source: string;
  message: string;
  type?: 'devices' | 'news' | 'images' | 'glossary';
  duration?: number;
  action?: any;
  item_id?: number;
  item_name?: string;
}

/**
 * Add new scraping log entry
 */
export async function addScrapingLog(entry: ScrapingLogEntry): Promise<number> {
  const connection = await pool.getConnection();

  try {
    const {
      level,
      source,
      message,
      type = 'devices',
      duration,
      action,
      item_id,
      item_name
    } = entry;

    const insertSQL = `
      INSERT INTO scraping_logs
      (level, source, message, type, duration, action, item_id, item_name, time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    const actionJson = action ? JSON.stringify(action) : null;

    const [result] = await connection.execute(insertSQL, [
      level,
      source,
      message,
      type,
      duration || null,
      actionJson,
      item_id || null,
      item_name || null
    ]);

    console.log(`📝 [${level.toUpperCase()}] ${source}: ${message}`);

    return (result as any).insertId;
  } catch (error) {
    console.error('❌ Failed to add scraping log:', error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Get scraping logs with filters
 */
export async function getScrapingLogs(filters: {
  type?: string;
  level?: string;
  source?: string;
  limit?: number;
  offset?: number;
  startDate?: string;
  endDate?: string;
} = {}) {
  const connection = await pool.getConnection();

  try {
    const {
      type,
      level,
      source,
      limit = 50,
      offset = 0,
      startDate,
      endDate
    } = filters;

    // Build query with filters
    let query = 'SELECT * FROM scraping_logs WHERE 1=1';
    let params: any[] = [];

    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }

    if (level) {
      query += ' AND level = ?';
      params.push(level);
    }

    if (source) {
      query += ' AND source = ?';
      params.push(source);
    }

    if (startDate) {
      query += ' AND time >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND time <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY time DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await connection.execute(query, params);

    const results = rows as any[];
    // Parse JSON action field for each result
    const parsedResults = results.map(log => ({
      ...log,
      action: log.action ? JSON.parse(log.action) : null
    }));

    return parsedResults;
  } catch (error) {
    console.error('Error getting scraping logs:', error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Convenience functions for different log levels
 */
export async function logSuccess(source: string, message: string, extra: Partial<ScrapingLogEntry> = {}) {
  return addScrapingLog({
    level: 'success',
    source,
    message,
    ...extra
  });
}

export async function logError(source: string, message: string, extra: Partial<ScrapingLogEntry> = {}) {
  return addScrapingLog({
    level: 'error',
    source,
    message,
    ...extra
  });
}

export async function logWarning(source: string, message: string, extra: Partial<ScrapingLogEntry> = {}) {
  return addScrapingLog({
    level: 'warning',
    source,
    message,
    ...extra
  });
}

export async function logInfo(source: string, message: string, extra: Partial<ScrapingLogEntry> = {}) {
  return addScrapingLog({
    level: 'info',
    source,
    message,
    ...extra
  });
}

/**
 * Log device scraping activity
 */
export async function logDeviceScraped(source: string, deviceId: number, deviceName: string, duration?: number, saveToDatabase?: boolean, extra?: any) {
  const actionData = {
    ...extra,
    dryRun: saveToDatabase === false
  };

  return logSuccess(source, `Successfully scraped device ${deviceName}`, {
    type: 'devices',
    duration,
    item_id: deviceId,
    item_name: deviceName,
    action: actionData
  });
}

export async function logDeviceScrapingFailed(source: string, deviceId: number, deviceName: string, error: string, saveToDatabase?: boolean, extra?: any) {
  const actionData = {
    ...extra,
    dryRun: saveToDatabase === false
  };

  return logError(source, `Failed to scrape device ${deviceName}: ${error}`, {
    type: 'devices',
    item_id: deviceId,
    item_name: deviceName,
    action: actionData
  });
}

/**
 * Clear old logs
 */
export async function clearOldLogs(daysOld: number = 30): Promise<number> {
  const connection = await pool.getConnection();

  try {
    const deleteSQL = `
      DELETE FROM scraping_logs
      WHERE time < DATE_SUB(NOW(), INTERVAL ? DAY)
    `;

    const [result] = await connection.execute(deleteSQL, [daysOld]);
    const deletedCount = (result as any).affectedRows;

    console.log(`🗑️  Cleared ${deletedCount} logs older than ${daysOld} days`);
    return deletedCount;
  } catch (error) {
    console.error('Error clearing old logs:', error);
    throw error;
  } finally {
    connection.release();
  }
}
