const mysql = require('mysql2/promise');
require('dotenv').config();

async function testDeviceFeaturesGrouping() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'spec2',
    port: parseInt(process.env.DB_PORT || '3306'),
  });

  try {
    const [groupedResults] = await connection.execute(`
      SELECT
        src,
        COUNT(*) as count
      FROM device_features
      GROUP BY src
      ORDER BY count DESC, src ASC
    `);

    const top10 = groupedResults.slice(0, 60);
    top10.forEach((row, index) => {
      console.log(`${index + 1}. "${row.src}" - ${row.count} occurrences`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

testDeviceFeaturesGrouping().catch(console.error);
