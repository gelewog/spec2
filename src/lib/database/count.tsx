import mysql from 'mysql2/promise';

// Import the existing pool from database.ts
// Note: This assumes database.ts exports the pool, if not we'll create our own
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'spec2',
  port: parseInt(process.env.DB_PORT || '3306'),
};

// Create MySQL connection pool (or import from database.ts if available)
const pool = mysql.createPool(dbConfig);

export interface CountOptions {
  tableName: string;
  whereClause?: string;
  whereValues?: any[];
}

/**
 * Generic function to count rows in any table
 * @param options - Count options with table name and optional WHERE clause
 * @returns Promise<number> - The total count, or 0 if table doesn't exist
 */
export async function countRows(options: CountOptions): Promise<number> {
  const connection = await pool.getConnection();

  try {
    let sql = `SELECT COUNT(*) as total FROM \`${options.tableName}\``;

    if (options.whereClause) {
      sql += ` WHERE ${options.whereClause}`;
    }

    const [rows] = await connection.execute(sql, options.whereValues || []);
    const result = (rows as any[])[0];

    return result?.total || 0;
  } catch (error: any) {
    // Handle table not found gracefully
    if (error.code === 'ER_NO_SUCH_TABLE') {
      console.warn(`Table '${options.tableName}' does not exist. Returning count as 0.`);
      return 0;
    }
    console.error(`Error counting rows in table ${options.tableName}:`, error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Count total devices
 * @returns Promise<number> - Total number of devices
 */
export async function countDevices(): Promise<number> {
  return await countRows({ tableName: 'devices' });
}

/**
 * Count devices by brand
 * @param brand - Brand name to filter by
 * @returns Promise<number> - Number of devices for the specified brand
 */
export async function countDevicesByBrand(brand: string): Promise<number> {
  return await countRows({
    tableName: 'devices',
    whereClause: 'brand = ?',
    whereValues: [brand]
  });
}

/**
 * Count devices with specifications
 * @returns Promise<number> - Number of devices that have specs data
 */
export async function countDevicesWithSpecs(): Promise<number> {
  return await countRows({
    tableName: 'devices',
    whereClause: 'specs IS NOT NULL AND specs != ""',
  });
}

/**
 * Count gallery images
 * @param deviceId - Optional device ID to count images for specific device
 * @returns Promise<number> - Total number of gallery images
 */
export async function countGalleryImages(deviceId?: number): Promise<number> {
  if (deviceId) {
    return await countRows({
      tableName: 'gallery',
      whereClause: 'device_id = ?',
      whereValues: [deviceId]
    });
  }
  return await countRows({ tableName: 'gallery' });
}

/**
 * Count device features
 * @param deviceId - Optional device UUID to count features for specific device
 * @returns Promise<number> - Number of device features
 */
export async function countDeviceFeatures(deviceId?: string): Promise<number> {
  const connection = await pool.getConnection();

  try {
    if (deviceId) {
      // Count features for a specific device
      const [rows] = await connection.execute(`
        SELECT * FROM device_features WHERE deviceId = ? LIMIT 1
      `, [deviceId]);

      if (rows && (rows as any[]).length > 0) {
        const row = (rows as any[])[0];
        let featureCount = 0;

        // Count features from numbered columns (feature1src, feature2src, etc.)
        for (let i = 1; i <= 21; i++) {
          const srcKey = `feature${i}src`;
          const altKey = `feature${i}alt`;
          const titleKey = `feature${i}title`;

          if (row[srcKey] && row[altKey] && row[titleKey]) {
            featureCount++;
          }
        }

        return featureCount;
      }
      return 0;
    } else {
      // Count total features across all devices
      const [rows] = await connection.execute(`
        SELECT * FROM device_features
      `);

      let totalFeatureCount = 0;
      if (rows && (rows as any[]).length > 0) {
        // For each device row, count the features
        for (const row of rows as any[]) {
          for (let i = 1; i <= 21; i++) {
            const srcKey = `feature${i}src`;
            const altKey = `feature${i}alt`;
            const titleKey = `feature${i}title`;

            if (row[srcKey] && row[altKey] && row[titleKey]) {
              totalFeatureCount++;
            }
          }
        }
      }

      return totalFeatureCount;
    }
  } catch (error) {
    console.error('Error counting device features:', error);
    return 0;
  } finally {
    connection.release();
  }
}

/**
 * Count device specifications
 * @param deviceId - Optional device UUID to count specs for specific device
 * @returns Promise<number> - Number of device specifications
 */
export async function countDeviceSpecifications(deviceId?: string): Promise<number> {
  if (deviceId) {
    return await countRows({
      tableName: 'device_specifications',
      whereClause: 'deviceId = ?',
      whereValues: [deviceId]
    });
  }
  return await countRows({ tableName: 'device_specifications' });
}

/**
 * Count activities by type
 * @param type - Activity type to filter by (optional)
 * @returns Promise<number> - Number of activities
 */
export async function countActivities(type?: string): Promise<number> {
  if (type) {
    return await countRows({
      tableName: 'activities',
      whereClause: 'type = ?',
      whereValues: [type]
    });
  }
  return await countRows({ tableName: 'activities' });
}

/**
 * Get detailed count information for multiple tables
 * @returns Promise<object> - Object with counts for different tables
 */
export async function getDatabaseCounts(): Promise<{
  devices: number;
  gallery: number;
  deviceFeatures: number;
  deviceSpecifications: number;
  activities: number;
}> {
  const [devicesCount, galleryCount, deviceFeaturesCount, deviceSpecificationsCount, activitiesCount] = await Promise.all([
    countDevices(),
    countGalleryImages(),
    countDeviceFeatures(),
    countDeviceSpecifications(),
    countActivities()
  ]);

  return {
    devices: devicesCount,
    gallery: galleryCount,
    deviceFeatures: deviceFeaturesCount,
    deviceSpecifications: deviceSpecificationsCount,
    activities: activitiesCount
  };
}

// Example usage functions (demonstrating how to use the count functions)

/**
 * Example: Display total device count
 */
export async function displayDeviceCount(): Promise<string> {
  const totalDevices = await countDevices();
  return `Total devices: ${totalDevices}`;
}

/**
 * Example: Display counts for different brands
 */
export async function displayBrandCounts(): Promise<string> {
  // Get a sample of brands first (this would need to be implemented based on your data)
  // For now, just show Apple as an example
  const appleCount = await countDevicesByBrand('Apple');

  return `Apple devices: ${appleCount}`;
}

/**
 * Example: Display comprehensive database statistics
 */
export async function displayDatabaseStats(): Promise<string> {
  const counts = await getDatabaseCounts();

  const stats = [
    `📱 Devices: ${counts.devices}`,
    `🖼️ Gallery Images: ${counts.gallery}`,
    `⭐ Device Features: ${counts.deviceFeatures}`,
    `📋 Device Specifications: ${counts.deviceSpecifications}`,
    `📝 Activities: ${counts.activities}`
  ];

  return stats.join('\n');
}

// React component examples (since this is a .tsx file)

/**
 * React component to display database counts
 * Usage: <DatabaseCounter table="devices" />
 */
export function DatabaseCounter({ table }: { table: string }) {
  // This would be used in a React component with useState/useEffect for actual implementation
  // For now it's just a placeholder to show the pattern

  // Example usage in a real component:
  /*
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    const loadCount = async () => {
      try {
        const result = await countRows({ tableName: table });
        setCount(result);
      } catch (error) {
        console.error('Error loading count:', error);
      }
    };

    loadCount();
  }, [table]);

  return (
    <div>
      <h3>Total rows in {table}: {count}</h3>
    </div>
  );
  */

  return (
    <div className="p-4 border rounded-lg">
      <h3 className="text-lg font-semibold">Count for table: {table}</h3>
      <p className="text-gray-600 mt-2">This is a placeholder. Use the async functions above.</p>
    </div>
  );
}

/**
 * React component specifically for device counts
 */
export function DeviceCounter() {
  return (
    <div className="p-4 border rounded-lg bg-blue-50">
      <h3 className="text-lg font-semibold">Device Statistics</h3>
      <p className="text-gray-600 mt-2">Use countDevices() and related functions in your components.</p>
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
  countDeviceSpecifications,
  countActivities,
  getDatabaseCounts,
  displayDeviceCount,
  displayBrandCounts,
  displayDatabaseStats
};
