// src/lib/scraping-logs.ts

/**
 * Utility functions untuk mengelola scraping logs
 */

import { pool } from '@/lib/database';

export interface ScrapingLogEntry {
  level: 'info' | 'warning' | 'error' | 'success';
  source: string;
  message: string;
  type?: 'devices' | 'news' | 'images' | 'glossary' | 'repository' | 'opsys' | 'vendor' | 'processor';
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
 * Generic scraping log functions with configurable type
 */
export async function logScrapingSuccess(source: string, itemId: number, itemName: string, type: ScrapingLogEntry['type'], duration?: number, saveToDatabase?: boolean, extra?: any) {
  const actionData = {
    ...extra,
    dryRun: saveToDatabase === false
  };

  return logSuccess(source, `Successfully scraped ${type} ${itemName}`, {
    type,
    duration,
    item_id: itemId,
    item_name: itemName,
    action: actionData
  });
}

export async function logScrapingFailed(source: string, itemId: number, itemName: string, type: ScrapingLogEntry['type'], error: string, saveToDatabase?: boolean, extra?: any) {
  const actionData = {
    ...extra,
    dryRun: saveToDatabase === false
  };

  return logError(source, `Failed to scrape ${type} ${itemName}: ${error}`, {
    type,
    item_id: itemId,
    item_name: itemName,
    action: actionData
  });
}

/**
 * Log device scraping activity (legacy functions for backward compatibility)
 */
export async function logDeviceScraped(source: string, deviceId: number, deviceName: string, duration?: number, saveToDatabase?: boolean, extra?: any) {
  return logScrapingSuccess(source, deviceId, deviceName, 'devices', duration, saveToDatabase, extra);
}

export async function logDeviceScrapingFailed(source: string, deviceId: number, deviceName: string, error: string, saveToDatabase?: boolean, extra?: any) {
  return logScrapingFailed(source, deviceId, deviceName, 'devices', error, saveToDatabase, extra);
}

/**
 * Log operating system scraping activity
 */
export async function logOpsysScraped(source: string, opsysId: number, opsysName: string, duration?: number, saveToDatabase?: boolean, extra?: any) {
  return logScrapingSuccess(source, opsysId, opsysName, 'opsys', duration, saveToDatabase, extra);
}

export async function logOpsysScrapingFailed(source: string, opsysId: number, opsysName: string, error: string, saveToDatabase?: boolean, extra?: any) {
  return logScrapingFailed(source, opsysId, opsysName, 'opsys', error, saveToDatabase, extra);
}

/**
 * Log processor scraping activity
 */
export async function logProcessorScraped(source: string, processorId: number, processorName: string, duration?: number, saveToDatabase?: boolean, extra?: any) {
  return logScrapingSuccess(source, processorId, processorName, 'processor', duration, saveToDatabase, extra);
}

export async function logProcessorScrapingFailed(source: string, processorId: number, processorName: string, error: string, saveToDatabase?: boolean, extra?: any) {
  return logScrapingFailed(source, processorId, processorName, 'processor', error, saveToDatabase, extra);
}

/**
 * Log vendor scraping activity
 */
export async function logVendorScraped(source: string, vendorId: number, vendorName: string, duration?: number, saveToDatabase?: boolean, extra?: any) {
  return logScrapingSuccess(source, vendorId, vendorName, 'vendor', duration, saveToDatabase, extra);
}

export async function logVendorScrapingFailed(source: string, vendorId: number, vendorName: string, error: string, saveToDatabase?: boolean, extra?: any) {
  return logScrapingFailed(source, vendorId, vendorName, 'vendor', error, saveToDatabase, extra);
}

/**
 * Log repository (firmware) scraping activity
 */
export async function logRepositoryScraped(source: string, repositoryId: number, repositoryName: string, duration?: number, saveToDatabase?: boolean, extra?: any) {
  return logScrapingSuccess(source, repositoryId, repositoryName, 'repository', duration, saveToDatabase, extra);
}

export async function logRepositoryScrapingFailed(source: string, repositoryId: number, repositoryName: string, error: string, saveToDatabase?: boolean, extra?: any) {
  return logScrapingFailed(source, repositoryId, repositoryName, 'repository', error, saveToDatabase, extra);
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
