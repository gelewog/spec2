const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'spec2',
  port: 3306,
};

// List of section table names from our mapping
const sectionTables = [
  'introduction',
  'physicalattributes',
  'softwareenvironment',
  'applicationprocessorchipset',
  'operativememory',
  'nonvolatilememory',
  'display',
  'graphicalsubsystem',
  'audiovideointerfaces',
  'audiosubsystem',
  'soundrecording',
  'soundplaying',
  'cellularphone',
  'secondarycellularphone',
  'controlperipherals',
  'communicationinterfaces',
  'multimediabroadcast',
  'satellitenavigation',
  'primarycamerasystem',
  'auxiliarycamera',
  'auxiliarycamerano2',
  'auxiliarycamerano3',
  'auxiliarycamerano4',
  'secondarycamerasystem',
  'secondaryauxiliarycamera',
  'secondaryauxiliarycamerano2',
  'builtinsensors',
  'ingressprotection',
  'powersupply',
  'geographicalattributes',
  'datasheetattributes'
];

// Known problematic column names from the error
const knownProblems = [
  'Data Integrity',
  'Nominal Cell Capacity (1st cell)',
  'Nominal Cell Voltage (1st cell)',
  'Nominal Battery Capacity',
  'Estimated Battery Life',
  'Estimated Average Current'
];

async function checkAllTableColumns() {
  let connection;

  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('🔍 Checking all section table column names...\n');

    const columnMapping = {};

    for (const tableName of sectionTables) {
      try {
        const [columns] = await connection.execute(`DESCRIBE \`${tableName}\``);

        console.log(`📋 Table: ${tableName}`);
        const actualColumns = columns.map(col => col.Field).filter(col => col !== 'id' && col !== 'created_at');

        // Store mapping for this table
        columnMapping[tableName] = actualColumns;
        console.log(`   Columns: ${actualColumns.join(', ')}`);
        console.log('');

      } catch (error) {
        if (error.message.includes('doesn\'t exist')) {
          console.log(`❌ Table ${tableName} doesn't exist`);
        } else {
          console.log(`❌ Error checking ${tableName}:`, error.message);
        }
      }
    }

    // Check what transformations we need
    console.log('🔄 Column Name Transformations Needed:\n');

    const transformations = {};
    knownProblems.forEach(problem => {
      sectionTables.forEach(table => {
        if (columnMapping[table] && columnMapping[table].includes(transformColumnName(problem))) {
          transformations[problem] = transformColumnName(problem);
        }
      });
    });

    console.log('Known problems and their DB equivalents:');
    Object.entries(transformations).forEach(([original, transformed]) => {
      console.log(`   "${original}" → "${transformed}"`);
    });

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Current column transformation function (from scraper)
function transformColumnName(key) {
  // This is what the scraper currently does - but it might not match the DB
  return key;
}

checkAllTableColumns();
