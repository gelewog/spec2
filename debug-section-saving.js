const mysql = require('mysql2/promise');
require('dotenv').config();

// Simulate the section saving process
async function testSectionSaving() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'spec2',
    port: parseInt(process.env.DB_PORT || '3306'),
  });

  try {
    // Test data similar to what we scraped
    const sections = [
      {
        name: "Introduction:",
        items: [
          { key: "Brand", value: "Alcatel" },
          { key: "Model", value: "One Touch Pixi 3 3.5 EMEA OT-4009M" },
          { key: "Released", value: "2015 Mar" }
        ]
      }
    ];

    const deviceId = '13161';
    const deterministicUuid = '02ca6d4a-02ca-02ca-02ca-02ca6d4a'; // From our test

    console.log('Testing section saving for device:', deviceId, 'UUID:', deterministicUuid);

    for (const section of sections) {
      console.log(`\nProcessing section: "${section.name}"`);

      // Test sectionNameToTableName transformation
      const transformedName = section.name
        .toLowerCase()
        .replace(/:/g, '')
        .replace(/[^a-z0-9]/g, '')
        .trim();

      console.log(`Section name "${section.name}" -> "${transformedName}"`);

      // Test saveToSectionTable logic
      const tableName = transformedName;
      const sectionData = {
        deviceId: deviceId,
        device_uuid: deterministicUuid
      };

      // Add all specification items as columns
      for (const item of section.items) {
        // Test transformKeyToDatabaseColumn logic
        const transformedKey = item.key
          .replace(/\s+/g, '')
          .replace(/\([^)]*\)/g, '')
          .replace(/[^a-zA-Z0-9]/g, '');

        sectionData[transformedKey] = item.value;
        console.log(`  "${item.key}" -> "${transformedKey}" = "${item.value}"`);
      }

      console.log(`Final sectionData for table ${tableName}:`, sectionData);

      // Try to save
      try {
        await saveToSectionTable(connection, tableName, sectionData);
        console.log(`✅ Successfully saved to ${tableName}`);
      } catch (error) {
        console.error(`❌ Failed to save to ${tableName}:`, error);
      }
    }

  } finally {
    await connection.end();
  }
}

// Simplified version of saveToSectionTable for testing
async function saveToSectionTable(connection, tableName, data) {
  try {
    console.log(`  Checking if table '${tableName}' exists...`);

    // Check if table exists
    const [tables] = await connection.execute(`SHOW TABLES LIKE '${tableName}'`);

    if (tables.length === 0) {
      console.log(`  📋 Table '${tableName}' does not exist, creating it...`);

      // Create table
      await connection.execute(`
        CREATE TABLE \`${tableName}\` (
          id VARCHAR(36) PRIMARY KEY,
          deviceId VARCHAR(50) NOT NULL COMMENT 'Original web device ID',
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      console.log(`  ✅ Created table '${tableName}'`);
    } else {
      console.log(`  ✅ Table '${tableName}' already exists`);
    }

    // Check existing columns
    const [existingColumns] = await connection.execute(`DESCRIBE \`${tableName}\``);
    const existingColumnNames = existingColumns.map(col => col.Field.toLowerCase());

    console.log(`  Existing columns:`, existingColumnNames);

    // Add missing columns
    for (const columnName in data) {
      if (!existingColumnNames.includes(columnName.toLowerCase())) {
        console.log(`  📝 Column '${columnName}' does not exist, adding it...`);

        const sampleValue = data[columnName];
        let columnType = 'TEXT';

        if (sampleValue && sampleValue.length <= 255) {
          columnType = 'VARCHAR(255)';
        }

        try {
          await connection.execute(`
            ALTER TABLE \`${tableName}\`
            ADD COLUMN \`${columnName}\` ${columnType} NULL
          `);
          console.log(`  ✅ Added column '${columnName}' (${columnType})`);
        } catch (alterError) {
          console.warn(`  ⚠️ Could not add column '${columnName}':`, alterError.message);
        }
      }
    }

    // Insert the data
    const columns = Object.keys(data);
    if (columns.length <= 1) {
      console.log(`  ⚠️ No specification data to save`);
      return false;
    }

    const placeholders = columns.map(() => '?').join(', ');
    const values = columns.map(col => data[col]);

    const sql = `INSERT INTO \`${tableName}\` (${columns.map(c => `\`${c}\``).join(', ')})
                 VALUES (${placeholders})
                 ON DUPLICATE KEY UPDATE updatedAt = CURRENT_TIMESTAMP`;

    console.log(`  SQL: ${sql}`);
    console.log(`  Values:`, values);

    const [result] = await connection.execute(sql, values);
    console.log(`  ✅ Inserted with result:`, result);

    return true;
  } catch (error) {
    console.error(`  ❌ Error in saveToSectionTable:`, error);
    throw error;
  }
}

testSectionSaving().catch(console.error);
