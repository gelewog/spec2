const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'spec2',
  port: 3306,
};

async function renameColumn() {
  let connection;

  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('🔄 Renaming "name" column to "deviceName" in devices table...\n');

    // Rename the column
    await connection.execute(`
      ALTER TABLE devices
      CHANGE COLUMN name deviceName VARCHAR(255) NOT NULL
    `);

    console.log('✅ Column renamed successfully');

    // Verify the change
    const [columns] = await connection.execute('DESCRIBE devices');
    console.log('\nUpdated devices table structure:');
    columns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} (${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}) ${col.Key ? '[' + col.Key + ']' : ''}`);
    });

  } catch (error) {
    console.error('❌ Error renaming column:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

renameColumn();
