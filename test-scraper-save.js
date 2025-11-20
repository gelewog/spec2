const mysql = require('mysql2/promise');
const { deviceIdToUUID, createDeviceWithId, deviceFeaturesDB, deviceSpecificationsDB } = require('./src/lib/database.ts');

// Database configuration
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'spec2',
  port: 3306,
};

async function testScraperSave() {
  let connection;

  try {
    console.log('🔍 Testing scraper save functions directly...\n');

    // Create connection
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Database connection successful!\n');

    // Test deviceIdToUUID function
    const testDeviceId = '25120';
    const uuid1 = deviceIdToUUID(testDeviceId);
    const uuid2 = deviceIdToUUID(testDeviceId);
    console.log(`🔗 Device ID "${testDeviceId}" -> UUID: ${uuid1}`);
    console.log(`🔗 Same device ID again -> UUID: ${uuid2}`);
    console.log(`📊 UUIDs match: ${uuid1 === uuid2 ? '✅ YES' : '❌ NO'}\n`);

    // Mock device data (simplified version of what scraper returns)
    const mockDeviceData = {
      device_name: 'Apple iPhone 17 Pro Test',
      main_image: { src: 'img/apple_iphone17_pro_test.jpg', alt: 'Test image' },
      features: [
        { src: 'icons/32x32/apple.gif', alt: 'Platform: apple', title: 'Platform' },
        { src: 'icons/32x32/displayport.gif', alt: 'A/V Out: displayport', title: 'A/V Out' },
        { src: 'icons/32x32/gsm.gif', alt: 'Supported Cellular Bands: gsm', title: 'Supported Cellular Bands' }
      ],
      sections: [
        {
          name: 'Introduction:',
          items: [
            { key: 'Brand', value: 'Apple' },
            { key: 'Model', value: 'iPhone 17 Pro Test' }
          ]
        },
        {
          name: 'Physical Attributes:',
          items: [
            { key: 'Width', value: '71.9 mm' },
            { key: 'Height', value: '150 mm' }
          ]
        }
      ]
    };

    const deviceId = '25120';

    // Test createDeviceWithId
    console.log('🛠️ Testing createDeviceWithId...');
    const specsString = mockDeviceData.sections
      .map(section =>
        `${section.name}:\n${section.items.map(item => `  ${item.key}: ${item.value}`).join('\n')}`
      )
      .join('\n\n');

    const device = await createDeviceWithId(uuid1, {
      deviceId: deviceId,
      name: mockDeviceData.device_name,
      brand: 'Apple',
      model: 'iPhone 17 Pro Test',
      specs: specsString,
      imageUrl: mockDeviceData.main_image.src || ''
    });

    console.log(`✅ Device created: ${device.name} (ID: ${device.id})\n`);

    // Test saveDeviceFeatures
    console.log('🛠️ Testing saveDeviceFeatures...');
    if (mockDeviceData.features && mockDeviceData.features.length > 0) {
      const featuresCount = await deviceFeaturesDB.saveDeviceFeatures(uuid1, mockDeviceData.features.map(f => ({
        deviceId: uuid1,
        src: f.src,
        alt: f.alt,
        title: f.title
      })));
      console.log(`✅ Saved ${featuresCount} features\n`);
    }

    // Test saveDeviceSpecifications
    console.log('🛠️ Testing saveDeviceSpecifications...');
    if (mockDeviceData.sections && mockDeviceData.sections.length > 0) {
      const specifications = [];
      for (const section of mockDeviceData.sections) {
        for (const item of section.items) {
          specifications.push({
            deviceId: uuid1,
            sectionName: section.name,
            specKey: item.key,
            specValue: item.value
          });
        }
      }
      const specsCount = await deviceSpecificationsDB.saveDeviceSpecifications(uuid1, specifications);
      console.log(`✅ Saved ${specsCount} specifications\n`);
    }

    // Verify data was saved
    console.log('🔍 Verifying data was saved...');

    // Check devices table
    const [deviceResult] = await connection.execute('SELECT * FROM devices WHERE id = ?', [uuid1]);
    console.log(`📱 Device in devices table: ${deviceResult.length} record(s)`);

    // Check device_features table
    const [featuresResult] = await connection.execute('SELECT COUNT(*) as count FROM device_features WHERE deviceId = ?', [uuid1]);
    console.log(`🎯 Features in device_features table: ${featuresResult[0].count} record(s)`);

    // Check device_specifications table
    const [specsResult] = await connection.execute('SELECT COUNT(*) as count FROM device_specifications WHERE deviceId = ?', [uuid1]);
    console.log(`📋 Specifications in device_specifications table: ${specsResult[0].count} record(s)`);

  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('Stack:', error.stack);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

testScraperSave();
