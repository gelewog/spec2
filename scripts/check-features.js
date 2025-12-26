const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config({ path: '../.env' });

async function checkDatabase() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'spec2',
      port: parseInt(process.env.DB_PORT || '3306'),
    });

    console.log('🔍 Checking device_features table...\n');

    // Check if device_features table exists
    const [tables] = await connection.execute("SHOW TABLES LIKE 'device_features'");
    if (tables.length === 0) {
      console.log('❌ device_features table does not exist');
      return;
    }

    console.log('✅ device_features table exists');

    // Count features
    const [countResult] = await connection.execute('SELECT COUNT(*) as count FROM device_features');
    const featureCount = countResult[0].count;
    console.log(`📊 device_features table has ${featureCount} records\n`);

    // Check devices table
    const [deviceCountResult] = await connection.execute('SELECT COUNT(*) as count FROM devices');
    const deviceCount = deviceCountResult[0].count;
    console.log(`📊 devices table has ${deviceCount} records\n`);

    if (featureCount > 0) {
      console.log('Sample features:');
      const [sampleFeatures] = await connection.execute('SELECT * FROM device_features LIMIT 5');
      console.log(JSON.stringify(sampleFeatures, null, 2));
      console.log();
    }

    if (deviceCount > 0) {
      console.log('Sample devices:');
      const [sampleDevices] = await connection.execute('SELECT id, deviceId, name FROM devices LIMIT 5');
      console.log(JSON.stringify(sampleDevices, null, 2));
      console.log();
    }

    // Test the join query used in getDeviceFeatures
    if (deviceCount > 0 && featureCount > 0) {
      console.log('Testing getDeviceFeatures query:');
      const sampleDeviceId = '7750'; // Try a common device ID
      const [featuresResult] = await connection.execute(`
        SELECT df.* FROM device_features df
        JOIN devices d ON df.deviceId = d.id
        WHERE d.deviceId = ? ORDER BY df.createdAt ASC
      `, [sampleDeviceId]);

      console.log(`Features for device ID ${sampleDeviceId}: ${featuresResult.length} found`);
      if (featuresResult.length > 0) {
        console.log(JSON.stringify(featuresResult.slice(0, 3), null, 2));
      }
      console.log();
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkDatabase();
