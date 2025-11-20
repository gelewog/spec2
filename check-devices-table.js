const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'spec2',
  port: 3306,
};

async function checkDevicesTable() {
  let connection;

  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('🔍 Checking devices table structure...\n');

    // Check devices table structure
    const [devicesColumns] = await connection.execute('DESCRIBE devices');
    console.log('Devices table structure:');
    devicesColumns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} (${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}) ${col.Key ? '[' + col.Key + ']' : ''}`);
    });

    // Check sample data
    const [sampleData] = await connection.execute('SELECT * FROM devices LIMIT 1');
    if (sampleData.length > 0) {
      console.log('\nSample device data:', sampleData[0]);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkDevicesTable();
