const mysql = require('mysql2/promise');
require('dotenv').config();

async function test() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'spec2',
    port: parseInt(process.env.DB_PORT || '3306'),
  });

  try {
    const [tables] = await connection.execute('SHOW TABLES LIKE "name_mapping"');
    console.log('name_mapping table exists:', tables.length > 0);

    const [tables2] = await connection.execute('SHOW TABLES');
    console.log('All tables:', tables2.map(t => Object.values(t)[0]));

    // Test if we can access name_mapping
    try {
      const [mappings] = await connection.execute('SELECT * FROM name_mapping LIMIT 5');
      console.log('name_mapping sample data:', mappings);
    } catch (e) {
      console.log('Error accessing name_mapping:', e.message);
    }

    // Check a sample section table
    try {
      const [sectionTables] = await connection.execute('SHOW TABLES LIKE "softwareenvironment"');
      console.log('softwareenvironment table exists:', sectionTables.length > 0);

      if (sectionTables.length > 0) {
        // Check table structure
        const [columns] = await connection.execute('DESCRIBE softwareenvironment');
        console.log('softwareenvironment columns:', columns.map(col => col.Field));

        // Check data
        const [data] = await connection.execute('SELECT * FROM softwareenvironment LIMIT 5');
        console.log('softwareenvironment sample data:', data);
      }
    } catch (e) {
      console.log('Error checking section table:', e.message);
    }

    // Check another table
    try {
      const [introTables] = await connection.execute('SHOW TABLES LIKE "introduction"');
      console.log('introduction table exists:', introTables.length > 0);

      if (introTables.length > 0) {
        const [columns] = await connection.execute('DESCRIBE introduction');
        console.log('introduction columns:', columns.map(col => col.Field));

        // Check specifically for deviceId 13161
        const [data13161] = await connection.execute('SELECT * FROM introduction WHERE deviceId = "13161"');
        console.log('introduction data for deviceId 13161:', data13161);

        const [dataRecent] = await connection.execute('SELECT * FROM introduction ORDER BY createdAt DESC LIMIT 5');
        console.log('introduction recent data:', dataRecent);
      }
    } catch (e) {
      console.log('Error checking introduction table:', e.message);
    }

    // Check devices table for deviceId 13161
    try {
      const [devices13161] = await connection.execute('SELECT * FROM devices WHERE deviceId = "13161"');
      console.log('devices table data for deviceId 13161:', devices13161);

      if (devices13161.length > 0) {
        const device = devices13161[0];
        console.log('Device UUID:', device.id);

        // Check if there are introduction records with this UUID
        const [introByUuid] = await connection.execute('SELECT * FROM introduction WHERE id = ?', [device.id]);
        console.log('introduction data by UUID:', introByUuid);
      }
    } catch (e) {
      console.log('Error checking devices table:', e.message);
    }

  } finally {
    await connection.end();
  }
}

test().catch(console.error);
