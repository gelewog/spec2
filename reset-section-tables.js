// Script to reset ALL tables for complete database recovery with UUID consistency
const mysql = require('mysql2/promise');

async function resetAllTables() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'spec2',
    port: parseInt(process.env.DB_PORT || '3306'),
  });

  try {
    console.log('🔄 Complete database reset for UUID consistency...\n');

    // ===========================================
    // 1. GET ALL TABLES TO RESET
    // ===========================================
    const [allTables] = await connection.execute('SHOW TABLES');
    const tableNames = allTables.map(row => Object.values(row)[0]);

    // Define which tables to keep (do not reset)
    const tablesToKeep = ['users', 'comments', 'news', 'brands'];

    // Tables to completely recreate
    const tablesToReset = tableNames.filter(table =>
      !tablesToKeep.includes(table) &&
      !table.endsWith('_legacy')
    );

    console.log('📋 Tables to reset:', tablesToReset);
    console.log('🛡️  Tables preserved:', tablesToKeep);
    console.log('');

    // ===========================================
    // 2. DROP ALL TABLES TO BE RESET (INCLUDE LEGACY ONES)
    // ===========================================
    console.log('🗑️  Dropping tables to reset...');

    // First, drop all legacy tables
    const legacyTables = tableNames.filter(table => table.endsWith('_legacy'));
    if (legacyTables.length > 0) {
      console.log('  🗂️  Dropping legacy tables first...');
      for (const tableName of legacyTables) {
        console.log(`    📫 Dropping ${tableName}`);
        await connection.execute(`DROP TABLE IF EXISTS \`${tableName}\``);
      }
    }

    // Then drop regular tables
    for (const tableName of tablesToReset) {
      console.log(`  📫 Dropping ${tableName}`);
      await connection.execute(`DROP TABLE IF EXISTS \`${tableName}\``);
    }
    console.log('✅ All tables dropped\n');

    // ===========================================
    // 3. RECREATE CORE TABLES
    // ===========================================
    console.log('🏗️  Recreating core tables...');

    // Create devices table with UUID schema
    await connection.execute(`
      CREATE TABLE devices (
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
        device_reference_id VARCHAR(36) NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('  ✅ devices table created with UUID primary key');

    // Create device_features table
    await connection.execute(`
      CREATE TABLE device_features (
        id INT AUTO_INCREMENT PRIMARY KEY,
        deviceId VARCHAR(36) NOT NULL,
        src VARCHAR(255) NOT NULL,
        alt VARCHAR(255) NOT NULL,
        title VARCHAR(100) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (deviceId) REFERENCES devices(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('  ✅ device_features table created');

    // ===========================================
    // 4. GET SECTION TABLES LIST
    // ===========================================
    const [sectionTablesResult] = await connection.execute(`
      SHOW TABLES WHERE Tables_in_spec2 NOT IN (
        'devices', 'device_features', 'device_specifications',
        'activities', 'gallery', 'users', 'comments', 'news',
        'brands', 'device_key_features'
      )
    `);

    const sectionTables = sectionTablesResult.map(row => Object.values(row)[0]);

    // ===========================================
    // 5. RECREATE ALL SECTION TABLES WITH UUID SCHEMA
    // ===========================================
    console.log('🏗️  Recreating section tables with UUID consistency...');

    for (const tableName of sectionTables) {
      await connection.execute(`
        CREATE TABLE \`${tableName}\` (
          id VARCHAR(36) PRIMARY KEY,
          deviceId VARCHAR(50) NOT NULL COMMENT 'Original web device ID',
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      console.log(`  ✅ ${tableName} created with UUID primary key`);
    }

    // ===========================================
    // 6. RECREATE OTHER REQUIRED TABLES
    // ===========================================

    // Create activities table
    await connection.execute(`
      CREATE TABLE activities (
        id INT AUTO_INCREMENT PRIMARY KEY,
        type VARCHAR(50) NOT NULL,
        description TEXT NOT NULL,
        userName VARCHAR(100) NOT NULL,
        metadata JSON NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('  ✅ activities table created');

    // Create gallery table
    await connection.execute(`
      CREATE TABLE gallery (
        id INT AUTO_INCREMENT PRIMARY KEY,
        device_id INT NOT NULL,
        src VARCHAR(500) NOT NULL,
        alt VARCHAR(255) NOT NULL,
        href VARCHAR(500) NULL,
        title VARCHAR(255) NULL,
        big_src VARCHAR(500) NULL,
        image_path VARCHAR(500) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('  ✅ gallery table created');

    // ===========================================
    // 7. FINAL VERIFICATION
    // ===========================================
    console.log('\n🎯 Core database reset complete!\n');

    // Show final table count
    const [finalTables] = await connection.execute('SHOW TABLES');
    console.log(`📊 Tables created: ${finalTables.length}`);

    // Show structure of key tables
    const [devicesStructure] = await connection.execute('DESCRIBE devices');

    console.log('\n📋 Key table structures:');
    console.log('  devices:', devicesStructure.slice(0, 3).map(col => `${col.Field} (${col.Type})`));

    console.log('\n🎉 Core tables reset successfully!');
    console.log('   ✅ devices table - UUID primary key');
    console.log('   ✅ device_features table - with foreign key to devices');
    console.log('\n📝 Ready for fresh scraping!');
    console.log('   When you run the scraper, section tables will be auto-created with UUID consistency.');

  } catch (error) {
    console.error('❌ Error resetting database:', error);
  } finally {
    await connection.end();
  }
}

resetAllTables();
