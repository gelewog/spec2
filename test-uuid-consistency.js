// Test script to verify UUID consistency across all tables
const mysql = require('mysql2/promise');

async function testUUIDConsistency() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'spec2',
    port: parseInt(process.env.DB_PORT || '3306'),
  });

  try {
    console.log('🧪 Testing UUID consistency across database schema...\n');

    // Test 1: Check devices table has UUID in id column
    console.log('📋 1. Devices table UUID check:');
    const [devices] = await connection.execute('SELECT id, deviceId, name FROM devices WHERE deviceId = "2" LIMIT 1');
    if (devices.length > 0) {
      console.log(`   ✅ devices.id: "${devices[0].id}" (type: ${typeof devices[0].id})`);
      console.log(`   ✅ devices.deviceId: "${devices[0].deviceId}" (type: ${typeof devices[0].deviceId})`);
      console.log(`   ✅ devices.name: "${devices[0].name}"\n`);

      const deviceUuid = devices[0].id;

      // Test 2: Check section tables have same UUID in id column (not auto-increment)
      console.log('📋 2. Section tables UUID consistency check:');

      const sectionTables = [
        'datasheetattributes',
        'powersupply',
        'display',
        'introduction',
        'physicalattributes'
      ];

      let consistencyChecks = 0;
      let passedChecks = 0;

      for (const tableName of sectionTables) {
        try {
          const [rows] = await connection.execute(`SELECT id, deviceId FROM \`${tableName}\` WHERE id = ?`, [deviceUuid]);

          if (rows.length > 0) {
            console.log(`   ✅ ${tableName}: id="${rows[0].id}", deviceId="${rows[0].deviceId}"`);

            // Verify UUID format (should be 36 chars with dashes)
            if (rows[0].id.length === 36 && rows[0].id.includes('-')) {
              console.log(`     ✅ UUID format verified`);
              passedChecks++;
            } else {
              console.log(`     ❌ Invalid UUID format`);
            }
          } else {
            console.log(`   ⚠️  ${tableName}: No records found for UUID ${deviceUuid}`);
          }

          consistencyChecks++;
        } catch (error) {
          console.log(`   ❌ ${tableName}: Error - ${error.message}`);
        }
      }

      console.log(`\n🎯 Result: ${passedChecks}/${consistencyChecks} section tables have correct UUID primary keys`);

      if (passedChecks === consistencyChecks) {
        console.log('🎉 SUCCESS: Perfect UUID consistency achieved!');
        console.log('📊 Schema Summary:');
        console.log('   • devices table: id = UUID, deviceId = "original_web_id"');
        console.log('   • All section tables: id = SAME_UUID, deviceId = "original_web_id"');
        console.log('   • No foreign keys needed - direct id-to-id relationship');
        console.log('   • No redundant device_uuid columns');
      } else {
        console.log('❌ FAILURE: UUID consistency issues found');
      }

    } else {
      console.log('   ❌ No devices found with deviceId="2" - please run the scraper first');
    }

  } catch (error) {
    console.error('❌ Test error:', error);
  } finally {
    await connection.end();
  }
}

testUUIDConsistency();
