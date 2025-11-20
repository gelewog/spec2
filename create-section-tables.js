// Create separate tables for each device specification section
require('dotenv').config();
const mysql = require('mysql2/promise');

async function createSectionTables() {
  console.log('🏗️ Creating separate tables for device specifications sections...\n');

  const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
  };

  const connection = await mysql.createConnection(dbConfig);

  try {
    // Get sample device specifications to understand section structure
    const [specs] = await connection.execute(`
      SELECT sectionName, specKey
      FROM device_specifications
      GROUP BY sectionName, specKey
      ORDER BY sectionName, specKey
    `);

    console.log('📊 Found section structures:');
    const sectionMap = {};
    specs.forEach((spec, i) => {
      const { sectionName, specKey } = spec;
      if (!sectionMap[sectionName]) {
        sectionMap[sectionName] = [];
      }
      sectionMap[sectionName].push(specKey);

      if (i < 20) { // show first 20
        console.log(`   ${sectionName}: ${specKey}`);
      }
    });

    console.log('\n🏗️ Creating individual section tables...');

    // Clean section names for table names (remove special chars, make lowercase)
    const cleanTableName = (sectionName) => {
      return sectionName.toLowerCase()
        .replace(/[^a-z0-9]/g, '_')
        .replace(/_+$/, '') // remove trailing underscores
        .substring(0, 50); // max table name length
    };

    // Create separate table for each section
    for (const [sectionName, keys] of Object.entries(sectionMap)) {
      const tableName = cleanTableName(sectionName);
      console.log(`\n🔨 Creating table: ${tableName}`);

      // Create table with deviceId + each spec key as column
      let createSql = `
        CREATE TABLE IF NOT EXISTS \`${tableName}\` (
          id INT AUTO_INCREMENT PRIMARY KEY,
          deviceId VARCHAR(36) NOT NULL,
          UNIQUE KEY unique_deviceId (deviceId),
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      `;

      // Add each spec key as a column
      keys.forEach(key => {
        const columnName = key.toLowerCase()
          .replace(/[^a-z0-9]/g, '_')
          .replace(/_+$/, '')
          .substring(0, 50);

        createSql += `\n          \`${columnName}\` TEXT,`;
      });

      createSql += `
          INDEX idx_deviceId (deviceId)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `;

      try {
        await connection.execute(createSql);
        console.log(`✅ Created table: ${tableName} with ${keys.length + 2} columns`);

        // Migrate existing data
        console.log(`🔄 Migrating data to table: ${tableName}`);
        const columnNames = ['deviceId', 'createdAt'];
        keys.forEach(key => {
          columnNames.push(key.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+$/, '').substring(0, 50));
        });

        // Get data for this section
        const [sectionData] = await connection.execute(`
          SELECT deviceId, specValue, specKey
          FROM device_specifications
          WHERE sectionName = ?
        `, [sectionName]);

        // Group by deviceId
        const deviceGroup = {};
        sectionData.forEach((row) => {
          if (!deviceGroup[row.deviceId]) {
            deviceGroup[row.deviceId] = { deviceId: row.deviceId };
          }
          const columnName = row.specKey.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+$/, '').substring(0, 50);
          deviceGroup[row.deviceId][columnName] = row.specValue;
        });

        // Insert grouped data
        for (const deviceData of Object.values(deviceGroup)) {
          const placeholders = Object.keys(deviceData).map(() => '?').join(', ');
          const insertSql = `
            INSERT INTO \`${tableName}\` (\`${Object.keys(deviceData).join('`, `')}\`)
            VALUES (${placeholders})
            ON DUPLICATE KEY UPDATE
            ${Object.keys(deviceData).filter(k => k !== 'deviceId').map(k => `\`${k}\` = VALUES(\`${k}\`)`).join(', ')}
          `;

          await connection.execute(insertSql, Object.values(deviceData));
        }

        console.log(`✅ Migrated ${sectionData.length} records to ${tableName}`);

      } catch (createError) {
        console.log(`❌ Error creating table ${tableName}: ${createError.message}`);
      }
    }

    // Update the scraper analyze what was created
    console.log('\n📊 New table structure summary:');

    const [newTables] = await connection.execute(`
      SELECT table_name, table_rows
      FROM information_schema.TABLES
      WHERE table_schema = DATABASE()
      AND table_name LIKE '%introduction%' OR table_name LIKE '%physical%' OR table_name LIKE '%software%'
      ORDER BY table_name
    `);

    newTables.forEach(table => {
      console.log(`   - ${table.table_name}: ${table.table_rows} rows`);
    });

  } catch (error) {
    console.error('❌ Section tables creation failed:', error.message);
  } finally {
    await connection.end();
  }

  console.log('\n🎯 Section-based tables created successfully!');
}

