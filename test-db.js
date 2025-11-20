const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'spec2',
  port: 3306,
};

async function testDatabase() {
  let connection;

  try {
    console.log('🔍 Testing database connection and checking tables...\n');

    // Create connection
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Database connection successful!\n');

    // Check all tables
    const [tablesResult] = await connection.execute('SHOW TABLES');
    console.log('📋 Tables in database:', tablesResult.map(row => Object.values(row)[0]).join(', '), '\n');

    // Check devices table structure
    console.log('🔧 Devices table structure:');
    const [devicesColumns] = await connection.execute('DESCRIBE devices');
    devicesColumns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} (${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}) ${col.Key ? '[' + col.Key + ']' : ''}`);
    });

    // Check devices table data count
    const [devicesCount] = await connection.execute('SELECT COUNT(*) as count FROM devices');
    console.log(`\n📊 Devices table: ${devicesCount[0].count} records\n`);

    // Check device_features table structure
    console.log('🔧 Device features table structure:');
    const [featuresColumns] = await connection.execute('DESCRIBE device_features');
    featuresColumns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} (${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}) ${col.Key ? '[' + col.Key + ']' : ''}`);
    });

    // Check device_features table data count
    const [featuresCount] = await connection.execute('SELECT COUNT(*) as count FROM device_features');
    console.log(`\n📊 Device features table: ${featuresCount[0].count} records\n`);

    // Check device_specifications table structure
    console.log('🔧 Device specifications table structure:');
    const [specsColumns] = await connection.execute('DESCRIBE device_specifications');
    specsColumns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} (${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}) ${col.Key ? '[' + col.Key + ']' : ''}`);
    });

    // Check device_specifications table data count
    const [specsCount] = await connection.execute('SELECT COUNT(*) as count FROM device_specifications');
    console.log(`\n📊 Device specifications table: ${specsCount[0].count} records\n`);

    // Check if recent data exists for device ID "25120"
    console.log('🔍 Checking data for device ID "25120":');

    // Check devices table
    const [deviceResult] = await connection.execute('SELECT * FROM devices WHERE deviceId = ? OR id = ?', ['25120', '25120']);
    if (deviceResult.length > 0) {
      console.log('  ✅ Found device in devices table:', deviceResult[0]);
    } else {
      console.log('  ❌ No device found with deviceId or id = "25120"');
    }

    // Check device_features table
    const [featuresResult] = await connection.execute('SELECT COUNT(*) as count FROM device_features WHERE deviceId = ?', ['25120']);
    console.log(`  📊 Device features for deviceId "25120": ${featuresResult[0].count} records`);

    // Check device_specifications table
    const [specsResult] = await connection.execute('SELECT COUNT(*) as count FROM device_specifications WHERE deviceId = ?', ['25120']);
    console.log(`  📊 Device specifications for deviceId "25120": ${specsResult[0].count} records`);

    // Show sample recent device if any exist
    const [sampleDevices] = await connection.execute('SELECT * FROM devices ORDER BY updatedAt DESC LIMIT 3');
    if (sampleDevices.length > 0) {
      console.log('\n📱 Recent devices in database:');
      sampleDevices.forEach((device, idx) => {
        console.log(`${idx + 1}. ${device.name} (ID: ${device.id}, deviceId: ${device.deviceId})`);
      });
    }

  } catch (error) {
    console.error('❌ Database error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

testDatabase();
