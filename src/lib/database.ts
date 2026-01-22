import mysql from 'mysql2/promise';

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

// Operating System interface
export interface OperatingSystem {
  opsysId: string; // Original opsysId from URL parameter
  id: string; // Deterministic UUID derived from opsysId
  name: string;
  type: string; // OS type (Windows, Linux, macOS, etc.)
  version: string;
  specs: string;
  createdAt?: string;
  updatedAt?: string;
}

// Vendor interface
export interface Vendor {
  vendorId: string; // Original vendorId from URL parameter
  id: string; // Deterministic UUID derived from vendorId
  name: string;
  type: string; // Vendor type/category
  specs: string;
  createdAt?: string;
  updatedAt?: string;
}

// Processor interface
export interface Processor {
  processorId: string; // Original processorId from URL parameter
  id: string; // Deterministic UUID derived from processorId
  name: string;
  manufacturer: string;
  type: string; // CPU type/family
  specs: string;
  createdAt?: string;
  updatedAt?: string;
}

// Repository interface
export interface Repository {
  repositoryId: string; // Original repositoryId from URL parameter
  id: string; // Deterministic UUID derived from repositoryId
  name: string;
  type: string; // Repository type (git, svn, etc.)
  specs: string;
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

// Scraping settings interface
export interface ScrapingSettings {
  id?: number;
  user_id?: string;
  setting_key: string;
  setting_value: any;
  created_at?: string;
  updated_at?: string;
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

// Create operating system with deterministic UUID from opsysId
export async function createOperatingSystemWithId(uuid: string, opsysData: Omit<OperatingSystem, 'id'>): Promise<OperatingSystem> {
  const connection = await pool.getConnection();

  try {


    // Create operating_systems table with correct structure
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS operating_systems (
        id VARCHAR(36) PRIMARY KEY,
        opsysId VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(100),
        version VARCHAR(100),
        specs TEXT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_opsysId (opsysId),
        INDEX idx_name (name),
        INDEX idx_type (type)
      )
    `);

    // Use original schema for compatibility - ensure type and version are not null
    const values = [
      opsysData.opsysId, // Original opsysId from URL
      uuid,              // Deterministic UUID derived from opsysId
      opsysData.name || 'Unknown OS',
      opsysData.type || 'Unknown',
      opsysData.version || 'Unknown Version',
      opsysData.specs || null
    ];



    // Insert with deterministic UUID - use REPLACE INTO to ensure it works
    try {
      const [result] = await connection.execute(`
        REPLACE INTO operating_systems (opsysId, id, name, type, version, specs)
        VALUES (?, ?, ?, ?, ?, ?)
      `, values);

      console.log(`✅ Operating System created/replaced with UUID: ${uuid} (affectedRows: ${(result as any).affectedRows})`);
    } catch (insertError: any) {
      console.error('❌ Failed to insert operating system:', insertError);
      throw insertError;
    }

    // Verify the operating system was inserted by checking the count first
    const [countResult] = await connection.execute(`SELECT COUNT(*) as count FROM operating_systems WHERE id = ?`, [uuid]);
    const count = (countResult as any[])[0].count;

    if (count === 0) {
      throw new Error(`Operating system with UUID ${uuid} was not inserted successfully`);
    }

    // Get the operating system
    const [rows] = await connection.execute(`SELECT * FROM operating_systems WHERE id = ?`, [uuid]);
    const operatingSystems = rows as OperatingSystem[];

    if (!operatingSystems || operatingSystems.length === 0) {
      console.error(`❌ Operating system retrieval failed for UUID: ${uuid}`);
      throw new Error(`Operating system with UUID ${uuid} not found after creation`);
    }

    console.log(`✅ Operating system retrieved successfully: ${operatingSystems[0].name} (UUID: ${operatingSystems[0].id})`);
    return operatingSystems[0];
  } catch (error) {
    console.error('❌ Error creating operating system with ID:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Create vendor with deterministic UUID from vendorId
export async function createVendorWithId(uuid: string, vendorData: Omit<Vendor, 'id'>): Promise<Vendor> {
  const connection = await pool.getConnection();

  try {


    // Create vendors table with correct structure
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS vendors (
        id VARCHAR(36) PRIMARY KEY,
        vendorId VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(100),
        specs TEXT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_vendorId (vendorId),
        INDEX idx_name (name),
        INDEX idx_type (type)
      )
    `);

    // Use original schema for compatibility
    const values = [
      vendorData.vendorId, // Original vendorId from URL
      uuid,                // Deterministic UUID derived from vendorId
      vendorData.name || 'Unknown Vendor',
      vendorData.type || 'Unknown',
      vendorData.specs || null
    ];



    // Insert with deterministic UUID - use REPLACE INTO to ensure it works
    try {
      const [result] = await connection.execute(`
        REPLACE INTO vendors (vendorId, id, name, type, specs)
        VALUES (?, ?, ?, ?, ?)
      `, values);

      console.log(`✅ Vendor created/replaced with UUID: ${uuid} (affectedRows: ${(result as any).affectedRows})`);
    } catch (insertError: any) {
      console.error('❌ Failed to insert vendor:', insertError);
      throw insertError;
    }

    // Verify the vendor was inserted by checking the count first
    const [countResult] = await connection.execute(`SELECT COUNT(*) as count FROM vendors WHERE id = ?`, [uuid]);
    const count = (countResult as any[])[0].count;

    if (count === 0) {
      throw new Error(`Vendor with UUID ${uuid} was not inserted successfully`);
    }

    // Get the vendor
    const [rows] = await connection.execute(`SELECT * FROM vendors WHERE id = ?`, [uuid]);
    const vendors = rows as Vendor[];

    if (!vendors || vendors.length === 0) {
      console.error(`❌ Vendor retrieval failed for UUID: ${uuid}`);
      throw new Error(`Vendor with UUID ${uuid} not found after creation`);
    }

    console.log(`✅ Vendor retrieved successfully: ${vendors[0].name} (UUID: ${vendors[0].id})`);
    return vendors[0];
  } catch (error) {
    console.error('❌ Error creating vendor with ID:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Create processor with deterministic UUID from processorId
export async function createProcessorWithId(uuid: string, processorData: Omit<Processor, 'id'>): Promise<Processor> {
  const connection = await pool.getConnection();

  try {


    // Create processors table with correct structure
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS processors (
        id VARCHAR(36) PRIMARY KEY,
        processorId VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        manufacturer VARCHAR(100),
        type VARCHAR(100),
        specs TEXT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_processorId (processorId),
        INDEX idx_name (name),
        INDEX idx_manufacturer (manufacturer),
        INDEX idx_type (type)
      )
    `);

    // Use original schema for compatibility
    const values = [
      processorData.processorId, // Original processorId from URL
      uuid,                      // Deterministic UUID derived from processorId
      processorData.name || 'Unknown Processor',
      processorData.manufacturer || 'Unknown',
      processorData.type || 'Unknown',
      processorData.specs || null
    ];



    // Insert with deterministic UUID - use REPLACE INTO to ensure it works
    try {
      const [result] = await connection.execute(`
        REPLACE INTO processors (processorId, id, name, manufacturer, type, specs)
        VALUES (?, ?, ?, ?, ?, ?)
      `, values);

      console.log(`✅ Processor created/replaced with UUID: ${uuid} (affectedRows: ${(result as any).affectedRows})`);
    } catch (insertError: any) {
      console.error('❌ Failed to insert processor:', insertError);
      throw insertError;
    }

    // Verify the processor was inserted by checking the count first
    const [countResult] = await connection.execute(`SELECT COUNT(*) as count FROM processors WHERE id = ?`, [uuid]);
    const count = (countResult as any[])[0].count;

    if (count === 0) {
      throw new Error(`Processor with UUID ${uuid} was not inserted successfully`);
    }

    // Get the processor
    const [rows] = await connection.execute(`SELECT * FROM processors WHERE id = ?`, [uuid]);
    const processors = rows as Processor[];

    if (!processors || processors.length === 0) {
      console.error(`❌ Processor retrieval failed for UUID: ${uuid}`);
      throw new Error(`Processor with UUID ${uuid} not found after creation`);
    }

    console.log(`✅ Processor retrieved successfully: ${processors[0].name} (UUID: ${processors[0].id})`);
    return processors[0];
  } catch (error) {
    console.error('❌ Error creating processor with ID:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Create repository with deterministic UUID from repositoryId
export async function createRepositoryWithId(uuid: string, repositoryData: Omit<Repository, 'id'>): Promise<Repository> {
  const connection = await pool.getConnection();

  try {


    // Create repositories table with correct structure
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS repositories (
        id VARCHAR(36) PRIMARY KEY,
        repositoryId VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(100),
        specs TEXT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_repositoryId (repositoryId),
        INDEX idx_name (name),
        INDEX idx_type (type)
      )
    `);

    // Use original schema for compatibility
    const values = [
      repositoryData.repositoryId, // Original repositoryId from URL
      uuid,                       // Deterministic UUID derived from repositoryId
      repositoryData.name || 'Unknown Repository',
      repositoryData.type || 'Unknown',
      repositoryData.specs || null
    ];



    // Insert with deterministic UUID - use REPLACE INTO to ensure it works
    try {
      const [result] = await connection.execute(`
        REPLACE INTO repositories (repositoryId, id, name, type, specs)
        VALUES (?, ?, ?, ?, ?)
      `, values);

      console.log(`✅ Repository created/replaced with UUID: ${uuid} (affectedRows: ${(result as any).affectedRows})`);
    } catch (insertError: any) {
      console.error('❌ Failed to insert repository:', insertError);
      throw insertError;
    }

    // Verify the repository was inserted by checking the count first
    const [countResult] = await connection.execute(`SELECT COUNT(*) as count FROM repositories WHERE id = ?`, [uuid]);
    const count = (countResult as any[])[0].count;

    if (count === 0) {
      throw new Error(`Repository with UUID ${uuid} was not inserted successfully`);
    }

    // Get the repository
    const [rows] = await connection.execute(`SELECT * FROM repositories WHERE id = ?`, [uuid]);
    const repositories = rows as Repository[];

    if (!repositories || repositories.length === 0) {
      console.error(`❌ Repository retrieval failed for UUID: ${uuid}`);
      throw new Error(`Repository with UUID ${uuid} not found after creation`);
    }

    console.log(`✅ Repository retrieved successfully: ${repositories[0].name} (UUID: ${repositories[0].id})`);
    return repositories[0];
  } catch (error) {
    console.error('❌ Error creating repository with ID:', error);
    throw error;
  } finally {
    connection.release();
  }
}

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
        brand VARCHAR(100),
        model VARCHAR(255),
        specs TEXT NULL,
        imageUrl VARCHAR(500) NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_deviceId (deviceId),
        INDEX idx_name (name)
      )
    `);

    // Use original schema for compatibility - ensure brand and model are not null
    const values = [
      deviceData.deviceId, // Original deviceId from URL (like "489")
      uuid,                // Deterministic UUID derived from deviceId
      deviceData.name || 'Unknown Device',
      deviceData.brand || 'Unknown',
      deviceData.model || deviceData.name || 'Unknown Model',
      deviceData.specs || null,
      deviceData.imageUrl || null
    ];



    // Insert with deterministic UUID - use REPLACE INTO to ensure it works
    try {
      const [result] = await connection.execute(`
        REPLACE INTO devices (deviceId, id, name, brand, model, specs, imageUrl)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, values);

      console.log(`✅ Device created/replaced with UUID: ${uuid} (affectedRows: ${(result as any).affectedRows})`);
    } catch (insertError: any) {
      console.error('❌ Failed to insert device:', insertError);
      throw insertError;
    }

    // Verify the device was inserted by checking the count first
    const [countResult] = await connection.execute(`SELECT COUNT(*) as count FROM devices WHERE id = ?`, [uuid]);
    const count = (countResult as any[])[0].count;

    if (count === 0) {
      throw new Error(`Device with UUID ${uuid} was not inserted successfully`);
    }

    // Get the device
    const [rows] = await connection.execute(`SELECT * FROM devices WHERE id = ?`, [uuid]);
    const devices = rows as Device[];

    if (!devices || devices.length === 0) {
      console.error(`❌ Device retrieval failed for UUID: ${uuid}`);
      throw new Error(`Device with UUID ${uuid} not found after creation`);
    }

    console.log(`✅ Device retrieved successfully: ${devices[0].name} (UUID: ${devices[0].id})`);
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

      const [rows] = await connection.execute(sql, params);
      const devices = Array.isArray(rows) ? rows : [];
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
      // Create table if it doesn't exist - check for old vs new schema
      const [existingTables] = await connection.execute(`SHOW TABLES LIKE 'device_features'`);
      const tableExists = (existingTables as any[]).length > 0;

      if (!tableExists) {
        // Create new table with proper schema
        await connection.execute(`
          CREATE TABLE IF NOT EXISTS device_features (
            id INT AUTO_INCREMENT PRIMARY KEY,
            itemId VARCHAR(50) NOT NULL,
            itemType VARCHAR(20) NOT NULL DEFAULT 'device',
            deviceId VARCHAR(36) NULL,
            src VARCHAR(255) NOT NULL,
            alt VARCHAR(255) NOT NULL,
            title VARCHAR(100) NOT NULL,
            createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (deviceId) REFERENCES devices(id) ON DELETE CASCADE,
            INDEX idx_itemId (itemId),
            INDEX idx_deviceId (deviceId),
            UNIQUE KEY unique_feature (itemId, itemType, src)
          )
        `);
        console.log('✅ Created device_features table with new schema');
      } else {
        // Check if table has old schema and needs migration
        const [columns] = await connection.execute(`DESCRIBE device_features`);
        const columnNames = (columns as any[]).map(col => col.Field.toLowerCase());

        if (!columnNames.includes('itemid')) {
          console.log('🔄 Migrating device_features table to new schema...');

          // Add missing columns
          await connection.execute(`ALTER TABLE device_features ADD COLUMN itemId VARCHAR(50) NULL`);
          await connection.execute(`ALTER TABLE device_features ADD COLUMN itemType VARCHAR(20) NOT NULL DEFAULT 'device'`);

          // Update existing records
          await connection.execute(`
            UPDATE device_features SET
              itemId = deviceId,
              itemType = 'device'
            WHERE itemId IS NULL
          `);

          console.log('✅ Migrated device_features table to new schema');
        }
      }

      // First delete existing features for this device
      await connection.execute('DELETE FROM device_features WHERE deviceId = ? OR itemId = ?', [deviceId, deviceId]);

      // Insert new features
      const values = features.map(feature => [
        deviceId,      // itemId (PhoneDB device ID)
        'device',      // itemType
        deviceId,      // deviceId (UUID, same as itemId for now)
        feature.src,
        feature.alt,
        feature.title
      ]);

      if (values.length > 0) {
        const placeholders = values.map(() => '(?, ?, ?, ?, ?, ?)').join(', ');
        const sql = `
          INSERT INTO device_features (itemId, itemType, deviceId, src, alt, title)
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
        SELECT id, itemId as deviceId, src, alt, title, createdAt
        FROM device_features
        WHERE itemId = ? AND itemType = 'device'
        ORDER BY createdAt ASC
      `, [deviceId]);

      return (rows as DeviceFeature[]).map(row => ({
        ...row,
        deviceId: deviceId // Ensure deviceId is set correctly
      }));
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

    // Create scraping_sessions table
    await scrapingSessionsDB.createTable();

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

// Scraping sessions interface
export interface ScrapingSession {
  sessionId: string;
  type: 'devices' | 'opsys' | 'vendor' | 'processor' | 'repository';
  status: 'idle' | 'running' | 'paused' | 'completed' | 'failed';
  startId: number;
  endId: number;
  currentId?: number;
  processedCount: number;
  successfulCount: number;
  failedCount: number;
  config: any; // JSON config for rate limiting, etc.
  createdAt?: string;
  updatedAt?: string;
  startTime?: string;
  endTime?: string;
}

// Scraping sessions database operations
export const scrapingSessionsDB = {
  // Create scraping_sessions table
  createTable: async (): Promise<void> => {
    const connection = await pool.getConnection();

    try {
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS scraping_sessions (
          session_id VARCHAR(255) PRIMARY KEY,
          type ENUM('devices', 'opsys', 'vendor', 'processor', 'repository') NOT NULL,
          status ENUM('idle', 'running', 'paused', 'completed', 'failed') DEFAULT 'idle',
          start_id INT NOT NULL,
          end_id INT NOT NULL,
          current_id INT NULL,
          processed_count INT DEFAULT 0,
          successful_count INT DEFAULT 0,
          failed_count INT DEFAULT 0,
          config JSON NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          start_time TIMESTAMP NULL,
          end_time TIMESTAMP NULL,
          INDEX idx_type (type),
          INDEX idx_status (status),
          INDEX idx_created_at (created_at),
          INDEX idx_start_end (start_id, end_id)
        )
      `);
      console.log('✅ scraping_sessions table created');
    } catch (error) {
      console.error('Error creating scraping_sessions table:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  // Save or update session
  saveSession: async (session: ScrapingSession): Promise<void> => {
    const connection = await pool.getConnection();

    try {
      const values = [
        session.sessionId,
        session.type,
        session.status,
        session.startId,
        session.endId,
        session.currentId || null,
        session.processedCount,
        session.successfulCount,
        session.failedCount,
        JSON.stringify(session.config || {}),
        session.startTime || null,
        session.endTime || null,
        session.updatedAt || new Date().toISOString()
      ];

      await connection.execute(`
        INSERT INTO scraping_sessions (
          session_id, type, status, start_id, end_id, current_id,
          processed_count, successful_count, failed_count, config,
          start_time, end_time, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          status = VALUES(status),
          current_id = VALUES(current_id),
          processed_count = VALUES(processed_count),
          successful_count = VALUES(successful_count),
          failed_count = VALUES(failed_count),
          config = VALUES(config),
          start_time = VALUES(start_time),
          end_time = VALUES(end_time),
          updated_at = VALUES(updated_at)
      `, values);

      console.log(`✅ Session ${session.sessionId} saved with status: ${session.status}`);
    } catch (error) {
      console.error('Error saving session:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  // Get session by ID
  getSession: async (sessionId: string): Promise<ScrapingSession | null> => {
    const connection = await pool.getConnection();

    try {
      const [rows] = await connection.execute(`
        SELECT * FROM scraping_sessions WHERE session_id = ?
      `, [sessionId]);

      if ((rows as any[]).length === 0) return null;

      const row = (rows as any[])[0];
      return {
        sessionId: row.session_id,
        type: row.type,
        status: row.status,
        startId: row.start_id,
        endId: row.end_id,
        currentId: row.current_id,
        processedCount: row.processed_count,
        successfulCount: row.successful_count,
        failedCount: row.failed_count,
        config: JSON.parse(row.config || '{}'),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        startTime: row.start_time,
        endTime: row.end_time
      };
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    } finally {
      connection.release();
    }
  },

  // Get all sessions with optional status filter
  getSessions: async (status?: string): Promise<ScrapingSession[]> => {
    const connection = await pool.getConnection();

    try {
      let sql = 'SELECT * FROM scraping_sessions';
      const params: any[] = [];

      if (status) {
        sql += ' WHERE status = ?';
        params.push(status);
      }

      sql += ' ORDER BY updated_at DESC';

      const [rows] = await connection.execute(sql, params);

      return (rows as any[]).map(row => ({
        sessionId: row.session_id,
        type: row.type,
        status: row.status,
        startId: row.start_id,
        endId: row.end_id,
        currentId: row.current_id,
        processedCount: row.processed_count,
        successfulCount: row.successful_count,
        failedCount: row.failed_count,
        config: JSON.parse(row.config || '{}'),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        startTime: row.start_time,
        endTime: row.end_time
      }));
    } catch (error) {
      console.error('Error getting sessions:', error);
      return [];
    } finally {
      connection.release();
    }
  },

  // Delete session
  deleteSession: async (sessionId: string): Promise<boolean> => {
    const connection = await pool.getConnection();

    try {
      const [result] = await connection.execute(
        'DELETE FROM scraping_sessions WHERE session_id = ?',
        [sessionId]
      );

      return (result as any).affectedRows > 0;
    } catch (error) {
      console.error('Error deleting session:', error);
      return false;
    } finally {
      connection.release();
    }
  },

  // Update session status
  updateSessionStatus: async (sessionId: string, status: string, additionalData?: Partial<ScrapingSession>): Promise<boolean> => {
    const connection = await pool.getConnection();

    try {
      let sql = 'UPDATE scraping_sessions SET status = ?, updated_at = NOW()';
      const params: any[] = [status];

      if (additionalData) {
        if (additionalData.currentId !== undefined) {
          sql += ', current_id = ?';
          params.push(additionalData.currentId);
        }
        if (additionalData.processedCount !== undefined) {
          sql += ', processed_count = ?';
          params.push(additionalData.processedCount);
        }
        if (additionalData.successfulCount !== undefined) {
          sql += ', successful_count = ?';
          params.push(additionalData.successfulCount);
        }
        if (additionalData.failedCount !== undefined) {
          sql += ', failed_count = ?';
          params.push(additionalData.failedCount);
        }
        if (additionalData.endTime) {
          sql += ', end_time = ?';
          params.push(additionalData.endTime);
        }
      }

      sql += ' WHERE session_id = ?';
      params.push(sessionId);

      const [result] = await connection.execute(sql, params);

      return (result as any).affectedRows > 0;
    } catch (error) {
      console.error('Error updating session status:', error);
      return false;
    } finally {
      connection.release();
    }
  }
};

// Scraping settings operations
export const scrapingSettingsDB = {
  // Get all settings for a user (or global settings if no user specified)
  getAllSettings: async (userId?: string): Promise<ScrapingSettings[]> => {
    const connection = await pool.getConnection();

    try {
      // Create scraping_settings table if it doesn't exist
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS scraping_settings (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id VARCHAR(36) NULL,
          setting_key VARCHAR(255) NOT NULL,
          setting_value JSON NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY unique_user_setting (user_id, setting_key),
          INDEX idx_user_id (user_id),
          INDEX idx_setting_key (setting_key)
        )
      `);

      let sql = 'SELECT * FROM scraping_settings';
      const params: any[] = [];

      if (userId) {
        sql += ' WHERE user_id = ? OR user_id IS NULL';
        params.push(userId);
      } else {
        sql += ' WHERE user_id IS NULL';
      }

      sql += ' ORDER BY setting_key ASC';

      const [rows] = await connection.execute(sql, params);
      return rows as ScrapingSettings[];
    } catch (error) {
      console.error('Error getting scraping settings:', error);
      return [];
    } finally {
      connection.release();
    }
  },

  // Get a specific setting
  getSettings: async (settingKey: string, userId?: string): Promise<ScrapingSettings | null> => {
    const connection = await pool.getConnection();

    try {
      // Create scraping_settings table if it doesn't exist
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS scraping_settings (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id VARCHAR(36) NULL,
          setting_key VARCHAR(255) NOT NULL,
          setting_value JSON NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY unique_user_setting (user_id, setting_key),
          INDEX idx_user_id (user_id),
          INDEX idx_setting_key (setting_key)
        )
      `);

      let sql = 'SELECT * FROM scraping_settings WHERE setting_key = ?';
      const params: any[] = [settingKey];

      if (userId) {
        sql += ' AND (user_id = ? OR user_id IS NULL)';
        params.push(userId);
      } else {
        sql += ' AND user_id IS NULL';
      }

      sql += ' ORDER BY user_id DESC LIMIT 1'; // Prefer user-specific setting over global

      const [rows] = await connection.execute(sql, params);
      return (rows as ScrapingSettings[]).length > 0 ? (rows as ScrapingSettings[])[0] : null;
    } catch (error) {
      console.error('Error getting scraping setting:', error);
      return null;
    } finally {
      connection.release();
    }
  },

  // Save or update a setting
  saveSettings: async (settings: { user_id?: string; setting_key: string; setting_value: any }): Promise<number> => {
    const connection = await pool.getConnection();

    try {
      // Create scraping_settings table if it doesn't exist
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS scraping_settings (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id VARCHAR(36) NULL,
          setting_key VARCHAR(255) NOT NULL,
          setting_value JSON NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY unique_user_setting (user_id, setting_key),
          INDEX idx_user_id (user_id),
          INDEX idx_setting_key (setting_key)
        )
      `);

      // Always ensure setting_value is properly JSON serialized
      let jsonValue: string;
      if (typeof settings.setting_value === 'string') {
        // If it's already a string, try to parse and re-stringify to validate
        try {
          const parsed = JSON.parse(settings.setting_value);
          jsonValue = JSON.stringify(parsed);
        } catch {
          // If parsing fails, wrap it in an object
          jsonValue = JSON.stringify({ value: settings.setting_value });
        }
      } else {
        // If it's an object/array, stringify it
        jsonValue = JSON.stringify(settings.setting_value);
      }

      console.log('🔄 ScrapingSettingsDB: Saving setting:', {
        key: settings.setting_key,
        value: settings.setting_value,
        jsonValue: jsonValue
      });

      const [result] = await connection.execute(`
        INSERT INTO scraping_settings (user_id, setting_key, setting_value)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE
          setting_value = VALUES(setting_value),
          updated_at = NOW()
      `, [
        settings.user_id || null,
        settings.setting_key,
        jsonValue
      ]);

      return (result as any).affectedRows || 0;
    } catch (error) {
      console.error('Error saving scraping settings:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  // Delete a setting
  deleteSettings: async (settingKey: string, userId?: string): Promise<boolean> => {
    const connection = await pool.getConnection();

    try {
      let sql = 'DELETE FROM scraping_settings WHERE setting_key = ?';
      const params: any[] = [settingKey];

      if (userId) {
        sql += ' AND user_id = ?';
        params.push(userId);
      } else {
        sql += ' AND user_id IS NULL';
      }

      const [result] = await connection.execute(sql, params);
      return (result as any).affectedRows > 0;
    } catch (error) {
      console.error('Error deleting scraping settings:', error);
      return false;
    } finally {
      connection.release();
    }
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

// Initialize scraping_logs table
const initializeScrapingLogsTable = async (): Promise<void> => {
  let connection;

  try {
    connection = await pool.getConnection();

    // Create scraping_logs table with proper indexing
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS scraping_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        level ENUM('info', 'warning', 'error', 'success') NOT NULL,
        source VARCHAR(100) NOT NULL,
        message TEXT NOT NULL,
        type VARCHAR(50) NOT NULL DEFAULT 'devices',
        duration INT NULL,
        action JSON NULL,
        item_id INT NULL,
        item_name VARCHAR(255) NULL,
        INDEX idx_time (time),
        INDEX idx_level (level),
        INDEX idx_type (type),
        INDEX idx_source (source),
        INDEX idx_item_id (item_id),
        INDEX idx_type_item (type, item_id),
        INDEX idx_time_type (time, type),
        INDEX idx_level_time (level, time)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log('✅ scraping_logs table initialized with proper indexing');
  } catch (error) {
    console.error('❌ Error initializing scraping_logs table:', error);
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// Initialize database on module load
initializeDatabase().then(async () => {
  await initializeAdditionalTables();
  await initializeScrapingTables();
  await initializeScrapingLogsTable();
  console.log('✅ All database tables initialized');
}).catch(console.error);

// Initialize scraping-related tables (repositories, processors, operating_systems, vendors)
const initializeScrapingTables = async (): Promise<void> => {
  let connection;

  try {
    connection = await pool.getConnection();

    // Create repositories table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS repositories (
        id VARCHAR(36) PRIMARY KEY,
        repositoryId VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(100),
        specs TEXT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_repositoryId (repositoryId),
        INDEX idx_name (name),
        INDEX idx_type (type)
      )
    `);

    // Create processors table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS processors (
        id VARCHAR(36) PRIMARY KEY,
        processorId VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        manufacturer VARCHAR(100),
        type VARCHAR(100),
        specs TEXT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_processorId (processorId),
        INDEX idx_name (name),
        INDEX idx_manufacturer (manufacturer),
        INDEX idx_type (type)
      )
    `);

    // Create operating_systems table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS operating_systems (
        id VARCHAR(36) PRIMARY KEY,
        opsysId VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(100),
        version VARCHAR(100),
        specs TEXT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_opsysId (opsysId),
        INDEX idx_name (name),
        INDEX idx_type (type)
      )
    `);

    // Create vendors table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS vendors (
        id VARCHAR(36) PRIMARY KEY,
        vendorId VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(100),
        specs TEXT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_vendorId (vendorId),
        INDEX idx_name (name),
        INDEX idx_type (type)
      )
    `);

    console.log('✅ Scraping tables initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing scraping tables:', error);
    // Don't throw error - allow system to continue
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
