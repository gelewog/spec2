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
    const connection = await pool.getConnection();

    // Add deviceId_source column to devices table if it doesn't exist
    try {
      await connection.execute(`
        ALTER TABLE devices
        ADD COLUMN IF NOT EXISTS deviceId_source VARCHAR(50) NULL UNIQUE,
        ADD COLUMN IF NOT EXISTS device_reference_id VARCHAR(36) NULL
      `);
      console.log('✅ Added deviceId_source and device_reference_id columns to devices table');
    } catch (altError) {
      console.log('Note: Columns may already exist or ALTER failed (this is ok)');
    }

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
    // Create devices table if it doesn't exist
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
        deviceId_source VARCHAR(50) NULL UNIQUE,
        device_reference_id VARCHAR(36) NULL,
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
        INSERT INTO devices (deviceId, id, name, brand, model, specs, imageUrl, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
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
    return (rows as Device[])[0];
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

  // Get devices with optional limit
  getDevices: async (limit?: number): Promise<Device[]> => {
    const connection = await pool.getConnection();

    try {
      const sql = limit ? 'SELECT * FROM devices ORDER BY updatedAt DESC LIMIT ?' : 'SELECT * FROM devices ORDER BY updatedAt DESC';
      const params = limit ? [limit] : [];

      const [rows] = await connection.execute(sql, params);
      return rows as Device[];
    } catch (error) {
      console.error('Error getting devices:', error);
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
      const [rows] = await connection.execute(`
        SELECT * FROM device_features WHERE deviceId = ? ORDER BY createdAt ASC
      `, [deviceId]);

      return rows as DeviceFeature[];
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

    // Create device_features table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS device_features (
        id INT AUTO_INCREMENT PRIMARY KEY,
        deviceId VARCHAR(36) NOT NULL,
        src VARCHAR(255) NOT NULL,
        alt VARCHAR(255) NOT NULL,
        title VARCHAR(100) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (deviceId) REFERENCES devices(id) ON DELETE CASCADE,
        INDEX idx_deviceId (deviceId)
      )
    `);
    console.log('✅ device_features table ready');

    // Create device_specifications table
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

// Utility function to generate UUID v4
export function deviceIdToUUID(deviceId: string | number): string {
  // Generate proper UUID v4 format like "50250250-5025-4502-8250-502502502502"
  return uuidv4();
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

// Backward compatibility - mock Prisma client interface for existing code
class MockPrismaClient {
  $disconnect = async () => {};

  device = {
    create: async (data: any) => {
      try {
        return await devicesDB.createDevice(data.data);
      } catch (error) {
        return { id: Date.now(), ...data.data };
      }
    },
    findMany: async (options: any) => {
      try {
        return await devicesDB.getDevices(options.take);
      } catch (error) {
        return [];
      }
    },
    findUnique: async (options: any) => {
      try {
        if (options.where?.name) {
          return await devicesDB.findDeviceByName(options.where.name);
        }
        return null;
      } catch (error) {
        return null;
      }
    },
    count: async (options: any) => {
      try {
        const devices = await devicesDB.getDevices();
        return devices.length;
      } catch (error) {
        return 0;
      }
    },
    aggregate: async (options: any) => ({ _count: { id: 0 } }),
    update: async (options: any) => {
      try {
        // For updates, we need the name from where clause and update data
        const deviceName = options.where?.name || options.where?.id;
        return await devicesDB.updateDevice(deviceName, options.data);
      } catch (error) {
        console.error('Mock Prisma update error:', error);
        throw error;
      }
    },
    delete: async (options: any) => ({})
  };

  brand = {
    create: async (data: any) => ({ id: Date.now(), ...data.data }),
    findUnique: async (options: any) => null,
    update: async (options: any) => ({}),
    aggregate: async (options: any) => ({ _count: { id: 0 } })
  };

  deviceKeyFeature = {
    create: async (data: any) => ({ id: Date.now(), ...data.data })
  };

  activity = {
    create: async (data: any) => {
      try {
        return await activitiesDB.createActivity(data.data);
      } catch (error) {
        return {
          id: Date.now(),
          ...data.data,
          createdAt: new Date()
        };
      }
    },
    findMany: async (options: any) => {
      try {
        return await activitiesDB.getActivities(options.take, options.skip);
      } catch (error) {
        return [];
      }
    }
  };
}

export const devicesPrisma = new MockPrismaClient();
export const websitePrisma = new MockPrismaClient();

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
