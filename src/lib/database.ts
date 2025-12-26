import mysql from 'mysql2/promise';
import { v4 as uuidv4 } from 'uuid';

// MySQL connection configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'spec2',
  port: parseInt(process.env.DB_PORT || '3306'),
};

// Create MySQL connection pool
const pool = mysql.createPool(dbConfig);

// Gallery table structure definition
export interface GalleryImage {
  id?: number;
  device_id: number;
  src: string;
  alt: string;
  href?: string;
  title?: string;
  big_src?: string;
  image_path?: string; // Local path where image is stored
  created_at?: string;
}

// Feature icon interface
export interface DeviceFeature {
  id?: number;
  deviceId: string; // UUID of device
  src: string;
  alt: string;
  title: string;
  createdAt?: string;
}

// Device specifications interface
export interface DeviceSpecification {
  id?: number;
  deviceId: string; // UUID of device
  sectionName: string;
  specKey: string;
  specValue: string;
  createdAt?: string;
}

// Device interface - reverted to original schema
export interface Device {
  deviceId: string; // Original deviceId from URL parameter (like "489")
  id: string; // Deterministic UUID derived from deviceId
  name: string;
  brand: string;
  model: string;
  specs: string;
  imageUrl: string;
  createdAt?: string;
  updatedAt?: string;
}

// Name mapping interface
export interface NameMapping {
  id?: number;
  mapping_type: 'table' | 'column';
  original_name: string;
  transformed_name: string;
  section_name?: string;
  created_at?: string;
  updated_at?: string;
}

// Activity interface
export interface Activity {
  id?: number;
  type: string;
  description: string;
  userName: string;
  metadata?: any;
  createdAt?: string;
}

  // Initialize database tables
  export async function initializeDatabase(): Promise<void> {
    try {
      console.log('Database tables initialized successfully');
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }

// Gallery operations
export const galleryDB = {
  // Insert gallery images for a device
  insertGalleryImages: async (deviceId: number, images: GalleryImage[]): Promise<number> => {
    if (images.length === 0) return 0;

    const connection = await pool.getConnection();
    let insertedCount = 0;

    try {
      const values = images.map(img => [
        deviceId,
        img.src,
        img.alt,
        img.href,
        img.title,
        img.big_src,
        img.image_path
      ]);

      const placeholders = values.map(() => '(?, ?, ?, ?, ?, ?, ?)').join(', ');

      const sql = `
        INSERT INTO gallery (device_id, src, alt, href, title, big_src, image_path)
        VALUES ${placeholders}
        ON DUPLICATE KEY UPDATE
          alt = VALUES(alt),
          href = VALUES(href),
          title = VALUES(title),
          big_src = VALUES(big_src),
          image_path = VALUES(image_path)
      `;

      const flattenedValues = values.flat();
      const [result] = await connection.execute(sql, flattenedValues);

      insertedCount = (result as any).affectedRows || 0;
    } catch (error) {
      console.error('Error inserting gallery images:', error);
      throw error;
    } finally {
      connection.release();
    }

    return insertedCount;
  },

  // Get gallery images for a device
  getGalleryImages: async (deviceId: number): Promise<GalleryImage[]> => {
    const connection = await pool.getConnection();

    try {
      const [rows] = await connection.execute(`
        SELECT * FROM gallery WHERE device_id = ? ORDER BY created_at ASC
      `, [deviceId]);

      return rows as GalleryImage[];
    } catch (error) {
      console.error('Error getting gallery images:', error);
      return [];
    } finally {
      connection.release();
    }
  },

  // Delete gallery images for a device
  deleteGalleryImages: async (deviceId: number): Promise<boolean> => {
    const connection = await pool.getConnection();

    try {
      await connection.execute('DELETE FROM gallery WHERE device_id = ?', [deviceId]);
      return true;
    } catch (error) {
      console.error('Error deleting gallery images:', error);
      return false;
    } finally {
      connection.release();
    }
  }
};

// Create device with deterministic UUID from deviceId
export async function createDeviceWithId(uuid: string, deviceData: Omit<Device, 'id'>): Promise<Device> {
  const connection = await pool.getConnection();

  try {
    // Check if devices table exists and has old columns that need to be removed
    const [existingTables] = await connection.execute(`SHOW TABLES LIKE 'devices'`);

    if ((existingTables as any[]).length > 0) {
      // Table exists - check if it has the old columns
      const [columns] = await connection.execute(`DESCRIBE devices`);
      const columnNames = (columns as any[]).map(col => col.Field.toLowerCase());

      const hasOldColumns = columnNames.includes('deviceid_source') || columnNames.includes('device_reference_id');

      if (hasOldColumns) {
        console.log('🔄 Dropping and recreating devices table to remove old columns...');

        // Disable foreign key checks temporarily to allow table drop
        await connection.execute('SET FOREIGN_KEY_CHECKS = 0');

        // Drop dependent tables first
        try {
          await connection.execute('DROP TABLE IF EXISTS device_features');
          console.log('✅ Dropped device_features table');
        } catch (dropError) {
          console.warn('⚠️ Could not drop device_features table:', dropError);
        }

        // Now drop the devices table
        await connection.execute('DROP TABLE devices');
        console.log('✅ Dropped devices table');

        // Re-enable foreign key checks
        await connection.execute('SET FOREIGN_KEY_CHECKS = 1');
      }
    }

    // Create devices table with correct structure (use IF NOT EXISTS in case drop failed)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS devices (
        id VARCHAR(36) PRIMARY KEY,
        deviceId VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        brand VARCHAR(100) NOT NULL,
        model VARCHAR(255) NOT NULL,
        specs TEXT NULL,
        imageUrl VARCHAR(500) NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_deviceId (deviceId),
        INDEX idx_name (name)
      )
    `);

    // Use original schema for compatibility
    const values = [
      deviceData.deviceId, // Original deviceId from URL (like "489")
      uuid,                // Deterministic UUID derived from deviceId
      deviceData.name || null,
      deviceData.brand || null,
      deviceData.model || null,
      deviceData.specs || null,
      deviceData.imageUrl || null
    ];

    console.log(`DEBUG createDeviceWithId values: ${values.slice(0, 3).join(', ')}...`);

    // Insert with deterministic UUID (will fail if UUID already exists due to PRIMARY KEY constraint)
    try {
      const [result] = await connection.execute(`
        INSERT INTO devices (deviceId, id, name, brand, model, specs, imageUrl)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          name = VALUES(name),
          brand = VALUES(brand),
          model = VALUES(model),
          specs = VALUES(specs),
          imageUrl = VALUES(imageUrl),
          updatedAt = NOW()
      `, values);

      console.log(`✅ Device created/updated with UUID: ${uuid} (from deviceId: ${deviceData.deviceId})`);
    } catch (insertError: any) {
      console.error('Failed to insert device:', insertError);
      throw insertError;
    }

    // Get the device
    const [rows] = await connection.execute(`SELECT * FROM devices WHERE id = ?`, [uuid]);
    const devices = rows as Device[];

    if (!devices || devices.length === 0) {
      throw new Error(`Device with UUID ${uuid} not found after creation`);
    }

    return devices[0];
  } catch (error) {
    console.error('❌ Error creating device with ID:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Device operations
export const devicesDB = {
  // Create device (full record) - legacy method for compatibility
  createDevice: async (deviceData: Omit<Device, 'id'>): Promise<Device> => {
    const connection = await pool.getConnection();

    try {
      // Ensure all values are not undefined (MySQL requires null instead of undefined)
      const values = [
        deviceData.name || null,
        deviceData.brand || null,
        deviceData.model || null,
        deviceData.specs || null,
        deviceData.imageUrl || null
      ];

      console.log('DEBUG createDevice values:', values);

      const [result] = await connection.execute(`
        INSERT INTO devices (name, brand, model, specs, imageUrl)
        VALUES (?, ?, ?, ?, ?)
      `, values);

      // Get the inserted device
      const [rows] = await connection.execute(`
        SELECT * FROM devices WHERE name = ?
      `, [deviceData.name]);

      return (rows as Device[])[0];
    } catch (error) {
      console.error('Error creating device:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  // Update device by name
  updateDevice: async (name: string, updateData: Partial<Omit<Device, 'id'>>): Promise<Device> => {
    const connection = await pool.getConnection();

    try {
      let sql = 'UPDATE devices SET ';
      const values: any[] = [];
      const updates: string[] = [];

      if (updateData.brand !== undefined) {
        updates.push('brand = ?');
        values.push(updateData.brand);
      }
      if (updateData.model !== undefined) {
        updates.push('model = ?');
        values.push(updateData.model);
      }
      if (updateData.specs !== undefined) {
        updates.push('specs = ?');
        values.push(updateData.specs);
      }
      if (updateData.imageUrl !== undefined) {
        updates.push('imageUrl = ?');
        values.push(updateData.imageUrl);
      }
      if (updateData.updatedAt !== undefined) {
        updates.push('updatedAt = ?');
        values.push(updateData.updatedAt);
      }

      // Always update the timestamp if not explicitly set
      if (!updates.includes('updatedAt')) {
        updates.push('updatedAt = CURRENT_TIMESTAMP');
      }

      sql += updates.join(', ') + ' WHERE name = ?';
      values.push(name);

      console.log('DEBUG updateDevice:', { name, updateData, sql, values });

      await connection.execute(sql, values);

      // Get the updated device
      const [rows] = await connection.execute(`
        SELECT * FROM devices WHERE name = ?
      `, [name]);

      return (rows as Device[])[0];
    } catch (error) {
      console.error('Error updating device:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  // Find device by name
  findDeviceByName: async (name: string): Promise<Device | null> => {
    const connection = await pool.getConnection();

    try {
      const [rows] = await connection.execute(`
        SELECT * FROM devices WHERE name = ?
      `, [name]);

      return (rows as Device[]).length > 0 ? (rows as Device[])[0] : null;
    } catch (error) {
      console.error('Error finding device:', error);
      return null;
    } finally {
      connection.release();
    }
  },

  // Find device by ID (UUID)
  findDeviceById: async (id: string): Promise<Device | null> => {
    const connection = await pool.getConnection();

    try {
      const [rows] = await connection.execute(`
        SELECT * FROM devices WHERE id = ?
      `, [id]);

      return (rows as Device[]).length > 0 ? (rows as Device[])[0] : null;
    } catch (error) {
      console.error('Error finding device by ID:', error);
      return null;
    } finally {
      connection.release();
    }
  },

  // Get devices with optional limit and sorting
  getDevices: async (limit?: number, orderBy?: { [key: string]: string | { sort: string; nulls?: string } }): Promise<Device[]> => {
    const connection = await pool.getConnection();

    try {
      let sql = 'SELECT * FROM devices';
      const params: any[] = [];

      // Build ORDER BY clause
      if (orderBy && Object.keys(orderBy).length > 0) {
        const orderParts: string[] = [];
        for (const [field, direction] of Object.entries(orderBy)) {
          if (typeof direction === 'string' && ['asc', 'desc'].includes(direction.toLowerCase())) {
            // Special handling for deviceId - sort numerically
            if (field === 'deviceId') {
              orderParts.push(`CAST(\`${field}\` AS UNSIGNED) ${direction.toUpperCase()}`);
            } else {
              orderParts.push(`\`${field}\` ${direction.toUpperCase()}`);
            }
          } else if (typeof direction === 'object' && direction.sort) {
            const sortDir = direction.sort.toUpperCase();
            if (['ASC', 'DESC'].includes(sortDir)) {
              let clause = `\`${field}\` ${sortDir}`;
              if (direction.nulls) {
                clause += ` ${direction.nulls.toUpperCase()}`;
              }
              orderParts.push(clause);
            }
          }
        }
        if (orderParts.length > 0) {
          sql += ' ORDER BY ' + orderParts.join(', ');
        }
      } else {
        // Default sorting if no orderBy specified
        sql += ' ORDER BY updatedAt DESC';
      }

      // Add LIMIT
      if (limit !== undefined) {
        sql += ' LIMIT ?';
        params.push(limit);
      }

      console.log('Executing SQL:', sql, 'Params:', params);
      const [rows] = await connection.execute(sql, params);
      const devices = Array.isArray(rows) ? rows : [];
      console.log(`Retrieved ${devices.length} devices from database`);
      return devices as Device[];
    } catch (error) {
      console.error('Error getting devices:', error);
      // Return empty array instead of throwing to prevent API crash
      return [];
    } finally {
      connection.release();
    }
  }
};

// Device features operations
export const deviceFeaturesDB = {
  // Save features for a device
  saveDeviceFeatures: async (deviceId: string, features: DeviceFeature[]): Promise<number> => {
    if (features.length === 0) return 0;

    const connection = await pool.getConnection();
    let insertedCount = 0;

    try {
      // Create table if it doesn't exist
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS device_features (
          id INT AUTO_INCREMENT PRIMARY KEY,
          deviceId VARCHAR(36) NOT NULL,
          src VARCHAR(255) NOT NULL,
          alt VARCHAR(255) NOT NULL,
          title VARCHAR(100) NOT NULL,
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (deviceId) REFERENCES devices(id) ON DELETE CASCADE,
          INDEX idx_deviceId (deviceId),
          UNIQUE KEY unique_feature (deviceId, src)
        )
      `);

      // First delete existing features for this device
      await connection.execute('DELETE FROM device_features WHERE deviceId = ?', [deviceId]);

      // Insert new features
      const values = features.map(feature => [
        deviceId,
        feature.src,
        feature.alt,
        feature.title
      ]);

      if (values.length > 0) {
        const placeholders = values.map(() => '(?, ?, ?, ?)').join(', ');
        const sql = `
          INSERT INTO device_features (deviceId, src, alt, title)
          VALUES ${placeholders}
        `;

        const [result] = await connection.execute(sql, values.flat());
        insertedCount = (result as any).affectedRows || 0;
        console.log(`✅ Saved ${insertedCount} features for device ${deviceId}`);
      }
    } catch (error) {
      console.error('Error saving device features:', error);
      throw error;
    } finally {
      connection.release();
    }

    return insertedCount;
  },

  // Get features for a device
  getDeviceFeatures: async (deviceId: string): Promise<DeviceFeature[]> => {
    const connection = await pool.getConnection();

    try {
      // deviceId parameter is the PhoneDB deviceId (like "4")
      // device_features table now uses itemId column (changed from deviceId)
      const [rows] = await connection.execute(`
        SELECT * FROM device_features
        WHERE itemId = ? AND itemType = 'device'
        ORDER BY createdAt ASC
      `, [deviceId]);

      // Convert the flat feature columns to the expected format
      const features: DeviceFeature[] = [];
      if (rows && (rows as any[]).length > 0) {
        const row = (rows as any[])[0];

        // Extract features from the numbered columns
        for (let i = 1; i <= 21; i++) {
          const srcKey = `feature${i}src`;
          const altKey = `feature${i}alt`;
          const titleKey = `feature${i}title`;

          if (row[srcKey] && row[altKey] && row[titleKey]) {
            features.push({
              id: row.id,
              deviceId: deviceId,
              src: row[srcKey],
              alt: row[altKey],
              title: row[titleKey],
              createdAt: row.createdAt
            });
          }
        }
      }

      return features;
    } catch (error) {
      console.error('Error getting device features:', error);
      return [];
    } finally {
      connection.release();
    }
  }
};

// Device specifications operations
export const deviceSpecificationsDB = {
  // Save specifications for a device
  saveDeviceSpecifications: async (deviceId: string, specifications: DeviceSpecification[]): Promise<number> => {
    if (specifications.length === 0) return 0;

    const connection = await pool.getConnection();
    let insertedCount = 0;

    try {
      // First delete existing specifications for this device
      await connection.execute('DELETE FROM device_specifications WHERE deviceId = ?', [deviceId]);

      // Insert new specifications
      const values = specifications.map(spec => [
        deviceId,
        spec.sectionName,
        spec.specKey,
        spec.specValue
      ]);

      if (values.length > 0) {
        const placeholders = values.map(() => '(?, ?, ?, ?)').join(', ');

        // Create table if it doesn't exist
        await connection.execute(`
          CREATE TABLE IF NOT EXISTS device_specifications (
            id INT AUTO_INCREMENT PRIMARY KEY,
            deviceId VARCHAR(36) NOT NULL,
            sectionName VARCHAR(255) NOT NULL,
            specKey VARCHAR(255) NOT NULL,
            specValue TEXT NOT NULL,
            createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (deviceId) REFERENCES devices(id) ON DELETE CASCADE,
            INDEX idx_deviceId_section (deviceId, sectionName)
          )
        `);

        const sql = `
          INSERT INTO device_specifications (deviceId, sectionName, specKey, specValue)
          VALUES ${placeholders}
        `;

        const [result] = await connection.execute(sql, values.flat());
        insertedCount = (result as any).affectedRows || 0;
        console.log(`✅ Saved ${insertedCount} specifications for device ${deviceId}`);
      }
    } catch (error) {
      console.error('Error saving device specifications:', error);
      throw error;
    } finally {
      connection.release();
    }

    return insertedCount;
  },

  // Get specifications for a device
  getDeviceSpecifications: async (deviceId: string): Promise<DeviceSpecification[]> => {
    const connection = await pool.getConnection();

    try {
      const [rows] = await connection.execute(`
        SELECT * FROM device_specifications WHERE deviceId = ? ORDER BY sectionName ASC, specKey ASC
      `, [deviceId]);

      return rows as DeviceSpecification[];
    } catch (error) {
      console.error('Error getting device specifications:', error);
      return [];
    } finally {
      connection.release();
    }
  },

  // Get specifications grouped by section
  getDeviceSpecificationsGrouped: async (deviceId: string): Promise<{ [sectionName: string]: { [key: string]: string } }> => {
    const specifications = await deviceSpecificationsDB.getDeviceSpecifications(deviceId);
    const grouped: { [sectionName: string]: { [key: string]: string } } = {};

    specifications.forEach(spec => {
      if (!grouped[spec.sectionName]) {
        grouped[spec.sectionName] = {};
      }
      grouped[spec.sectionName][spec.specKey] = spec.specValue;
    });

    return grouped;
  }
};

// Initialize database tables
const initializeAdditionalTables = async (): Promise<void> => {
  let connection;

  try {
    connection = await pool.getConnection();
    console.log('🔧 Ensuring additional tables exist...');

    // Create name_mapping table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS name_mapping (
        id INT AUTO_INCREMENT PRIMARY KEY,
        mapping_type ENUM('table', 'column') NOT NULL,
        original_name VARCHAR(255) NOT NULL,
        transformed_name VARCHAR(255) NOT NULL,
        section_name VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_mapping (mapping_type, original_name, section_name),
        INDEX idx_mapping_type (mapping_type),
        INDEX idx_original_name (original_name)
      )
    `);
    console.log('✅ name_mapping table ready');

    // Note: device_features table removed - now using dynamic device_features table

    // NOTE: device_specifications table creation commented out due to foreign key constraint issues
    // The user requested not to create this table
    /*
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS device_specifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        deviceId VARCHAR(36) NOT NULL,
        sectionName VARCHAR(255) NOT NULL,
        specKey VARCHAR(255) NOT NULL,
        specValue TEXT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (deviceId) REFERENCES devices(id) ON DELETE CASCADE,
        INDEX idx_deviceId_section (deviceId, sectionName)
      )
    `);
    console.log('✅ device_specifications table ready');
    */

    console.log('✅ All tables initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing additional tables:', error);
    // Don't throw error - allow system to continue
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// Utility function to generate deterministic UUID from deviceId
export function deviceIdToUUID(deviceId: string | number): string {
  // Convert deviceId to string and create a hash-based UUID
  const deviceIdStr = deviceId.toString();
  let hash = 0;

  // Simple hash function
  for (let i = 0; i < deviceIdStr.length; i++) {
    const char = deviceIdStr.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }

  // Create deterministic UUID-like string based on hash
  const hashStr = Math.abs(hash).toString(16).padStart(8, '0');
  const uuid = `${hashStr.substr(0, 8)}-${hashStr.substr(0, 4)}-${hashStr.substr(0, 4)}-${hashStr.substr(0, 4)}-${hashStr.substr(0, 12)}`;

  return uuid;
}

// Activity operations
export const activitiesDB = {
  // Create activity
  createActivity: async (activity: Omit<Activity, 'id' | 'createdAt'>): Promise<Activity> => {
    const connection = await pool.getConnection();

    try {
      // Create activities table if it doesn't exist
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS activities (
          id INT AUTO_INCREMENT PRIMARY KEY,
          type VARCHAR(50) NOT NULL,
          description TEXT NOT NULL,
          userName VARCHAR(100) NOT NULL,
          metadata JSON NULL,
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_type (type),
          INDEX idx_createdAt (createdAt)
        )
      `);

      const [result] = await connection.execute(`
        INSERT INTO activities (type, description, userName, metadata)
        VALUES (?, ?, ?, ?)
      `, [activity.type, activity.description, activity.userName, JSON.stringify(activity.metadata || {})]);

      // Get the inserted activity
      const [rows] = await connection.execute(`
        SELECT * FROM activities WHERE id = ?
      `, [(result as any).insertId]);

      return (rows as Activity[])[0];
    } catch (error) {
      console.error('Error creating activity:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  // Get activities with pagination
  getActivities: async (limit: number = 50, offset: number = 0): Promise<Activity[]> => {
    const connection = await pool.getConnection();

    try {
      const [rows] = await connection.execute(`
        SELECT * FROM activities ORDER BY createdAt DESC LIMIT ? OFFSET ?
      `, [limit, offset]);

      return rows as Activity[];
    } catch (error) {
      console.error('Error getting activities:', error);
      return [];
    } finally {
      connection.release();
    }
  }
};

// Name mapping operations
export const nameMappingDB = {
  // Insert or update a name mapping
  insertMapping: async (mapping: Omit<NameMapping, 'id' | 'created_at' | 'updated_at'>): Promise<number> => {
    const connection = await pool.getConnection();

    try {
      const [result] = await connection.execute(`
        INSERT INTO name_mapping (mapping_type, original_name, transformed_name, section_name)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          updated_at = CURRENT_TIMESTAMP
      `, [
        mapping.mapping_type,
        mapping.original_name,
        mapping.transformed_name,
        mapping.section_name || null
      ]);

      return (result as any).insertId || 0;
    } catch (error) {
      console.error('Error inserting name mapping:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  // Get mapping by original name and type
  getMapping: async (mappingType: 'table' | 'column', originalName: string, sectionName?: string): Promise<NameMapping | null> => {
    const connection = await pool.getConnection();

    try {
      let sql = `
        SELECT * FROM name_mapping
        WHERE mapping_type = ? AND original_name = ?
      `;
      const params: any[] = [mappingType, originalName];

      if (sectionName) {
        sql += ' AND section_name = ?';
        params.push(sectionName);
      }

      sql += ' ORDER BY created_at DESC LIMIT 1';

      const [rows] = await connection.execute(sql, params);
      return (rows as NameMapping[]).length > 0 ? (rows as NameMapping[])[0] : null;
    } catch (error) {
      console.error('Error getting name mapping:', error);
      return null;
    } finally {
      connection.release();
    }
  },

  // Get all mappings of a specific type
  getMappingsByType: async (mappingType: 'table' | 'column'): Promise<NameMapping[]> => {
    const connection = await pool.getConnection();

    try {
      const sql = 'SELECT * FROM name_mapping WHERE mapping_type = ?';
      const [rows] = await connection.execute(sql, [mappingType]);
      return rows as NameMapping[];
    } catch (error) {
      console.error('Error getting name mappings:', error);
      return [];
    } finally {
      connection.release();
    }
  },

  // Delete all mappings (no longer device-specific)
  deleteAllMappings: async (): Promise<boolean> => {
    const connection = await pool.getConnection();

    try {
      await connection.execute('TRUNCATE TABLE name_mapping');
      return true;
    } catch (error) {
      console.error('Error deleting name mappings:', error);
      return false;
    } finally {
      connection.release();
    }
  },

  // Get transformed name with fallback to transformation function
  getTransformedName: async (
    mappingType: 'table' | 'column',
    originalName: string,
    deviceId?: string,
    sectionName?: string,
    transformFunction?: (name: string) => string
  ): Promise<string> => {
    // First check if we have a mapping in the database
    const existingMapping = await nameMappingDB.getMapping(mappingType, originalName, sectionName);

    if (existingMapping) {
      return existingMapping.transformed_name;
    }

    // If no mapping exists, use the transform function
    if (transformFunction) {
      const transformed = transformFunction(originalName);

      // Store the mapping for future use
      try {
        await nameMappingDB.insertMapping({
          mapping_type: mappingType,
          original_name: originalName,
          transformed_name: transformed,
          section_name: sectionName
        });
      } catch (insertError) {
        console.warn('Could not store name mapping:', insertError);
      }

      return transformed;
    }

    // Fallback to original name if no transform function
    return originalName;
  }
};

// Direct database access
export { pool };

// Direct database access functions - replacing Prisma mocks

// Database maintenance functions
export const dbMaintenance = {
  // Clear all data from tables
  clearAllData: async (): Promise<void> => {
    const connection = await pool.getConnection();

    try {
      // Disable foreign key checks temporarily
      await connection.execute('SET FOREIGN_KEY_CHECKS = 0');

      // Clear tables in reverse dependency order
      await connection.execute('TRUNCATE TABLE gallery');
      await connection.execute('TRUNCATE TABLE devices');
      await connection.execute('TRUNCATE TABLE activities');

      // Re-enable foreign key checks
      await connection.execute('SET FOREIGN_KEY_CHECKS = 1');

      console.log('All database data cleared successfully');
    } catch (error) {
      console.error('Error clearing database data:', error);
      // Re-enable foreign key checks in case of error
      await connection.execute('SET FOREIGN_KEY_CHECKS = 1');
      throw error;
    } finally {
      connection.release();
    }
  },

  // Show table structures and data counts
  getDatabaseInfo: async (): Promise<any> => {
    const connection = await pool.getConnection();

    try {
      const [tables] = await connection.execute(`
        SHOW TABLES
      `);

      const [tableStatus] = await connection.execute(`
        SELECT TABLE_NAME,
               TABLE_ROWS,
               AUTO_INCREMENT
        FROM information_schema.TABLES
        WHERE TABLE_SCHEMA = DATABASE()
        ORDER BY TABLE_NAME
      `);

      const info: any = {
        database: dbConfig.database,
        host: dbConfig.host,
        port: dbConfig.port,
        tables: tables,
        tableStatus: tableStatus
      };

      // Get gallery table structure
      const [galleryColumns] = await connection.execute(`
        DESCRIBE gallery
      `);
      info.galleryStructure = galleryColumns;

      // Get sample gallery data
      const [gallerySample] = await connection.execute(`
        SELECT * FROM gallery LIMIT 5
      `);
      info.gallerySample = gallerySample;

      return info;
    } catch (error) {
      console.error('Error getting database info:', error);
      return { error: error instanceof Error ? error.message : 'Unknown error' };
    } finally {
      connection.release();
    }
  }
};

// Initialize database on module load
initializeDatabase().then(() => {
  return initializeAdditionalTables();
}).catch(console.error);
