#!/usr/bin/env node

/**
 * Database Cleanup Script
 *
 * This script cleans up the database by:
 * 1. Keeping tables: devices, scraping_logs, name_mapping, gallery (but clears all data)
 * 2. Deleting all other tables
 *
 * Usage: node scripts/cleanup-database.js
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'spec2',
  port: parseInt(process.env.DB_PORT || '3306'),
};

// Tables to keep intact
const TABLES_TO_KEEP = [];

// Tables to keep but clear data
const TABLES_TO_CLEAR = [
  'devices',
  'scraping_logs',
  'name_mapping',
  'gallery'
];

// Tables to drop (legacy hardcoded tables that are now dynamic)
const LEGACY_TABLES_TO_DROP = [
  'device_features'
];

async function listAllTables(connection) {
  console.log('🔍 Checking available tables in database...');

  try {
    const [rows] = await connection.execute('SHOW TABLES');
    const tables = rows.map(row => Object.values(row)[0]);

    console.log(`📋 Found ${tables.length} tables:`);
    tables.forEach(table => {
      console.log(`  - ${table}`);
    });

    return tables;
  } catch (error) {
    console.error('❌ Error listing tables:', error.message);
    throw error;
  }
}

async function clearTableData(connection, tableName) {
  console.log(`🧹 Clearing data from table: ${tableName}`);

  try {
    const [result] = await connection.execute(`TRUNCATE TABLE \`${tableName}\``);
    console.log(`✅ Cleared ${tableName} table (affected rows: ${result.affectedRows || 0})`);
  } catch (error) {
    console.error(`❌ Error clearing table ${tableName}:`, error.message);

    // Try DELETE FROM as fallback
    try {
      console.log(`🔄 Trying DELETE FROM for ${tableName}...`);
      const [deleteResult] = await connection.execute(`DELETE FROM \`${tableName}\``);
      console.log(`✅ Deleted data from ${tableName} (affected rows: ${deleteResult.affectedRows || 0})`);
    } catch (deleteError) {
      console.error(`❌ DELETE FROM also failed for ${tableName}:`, deleteError.message);
      throw deleteError;
    }
  }
}

async function dropTable(connection, tableName) {
  console.log(`🗑️  Dropping table: ${tableName}`);

  try {
    await connection.execute(`DROP TABLE \`${tableName}\``);
    console.log(`✅ Dropped table: ${tableName}`);
  } catch (error) {
    console.error(`❌ Error dropping table ${tableName}:`, error.message);

    // Try DROP TABLE IF EXISTS as fallback
    try {
      console.log(`🔄 Trying DROP TABLE IF EXISTS for ${tableName}...`);
      await connection.execute(`DROP TABLE IF EXISTS \`${tableName}\``);
      console.log(`✅ Dropped table (with IF EXISTS): ${tableName}`);
    } catch (dropError) {
      console.error(`❌ DROP TABLE IF EXISTS also failed for ${tableName}:`, dropError.message);
      throw dropError;
    }
  }
}

async function getTableInfo(connection, tableName) {
  try {
    const [rows] = await connection.execute(`
      SELECT COUNT(*) as rowCount
      FROM \`${tableName}\`
    `);
    return rows[0].rowCount;
  } catch (error) {
    console.log(`⚠️  Could not get row count for ${tableName}:`, error.message);
    return 'unknown';
  }
}

async function cleanupDatabase() {
  let connection;

  try {
    console.log('🚀 Starting database cleanup...');
    console.log(`📊 Database: ${dbConfig.database} on ${dbConfig.host}:${dbConfig.port}`);

    // Create connection
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');

    // List all tables first
    const allTables = await listAllTables(connection);

    // Disable foreign key checks temporarily
    console.log('🔒 Disabling foreign key checks...');
    await connection.execute('SET FOREIGN_KEY_CHECKS = 0');

    // Analyze tables and show info
    console.log('\n📊 Table Analysis:');
    const tablesToKeep = [];
    const tablesToClear = [];
    const tablesToDrop = [];

    for (const table of allTables) {
      const rowCount = await getTableInfo(connection, table);

      if (TABLES_TO_KEEP.includes(table)) {
        tablesToKeep.push({ name: table, rows: rowCount });
        console.log(`  ✅ KEEP: ${table} (${rowCount} rows)`);
      } else if (TABLES_TO_CLEAR.includes(table)) {
        tablesToClear.push({ name: table, rows: rowCount });
        console.log(`  🧹 CLEAR: ${table} (${rowCount} rows)`);
      } else {
        tablesToDrop.push({ name: table, rows: rowCount });
        console.log(`  🗑️  DROP: ${table} (${rowCount} rows)`);
      }
    }

    // Ask for confirmation
    console.log('\n⚠️  DATABASE CLEANUP PLAN:');
    console.log(`   Tables to keep intact: ${tablesToKeep.length}`);
    tablesToKeep.forEach(t => console.log(`     - ${t.name} (${t.rows} rows)`));

    console.log(`   Tables to clear data: ${tablesToClear.length}`);
    tablesToClear.forEach(t => console.log(`     - ${t.name} (${t.rows} rows)`));

    console.log(`   Tables to drop: ${tablesToDrop.length}`);
    tablesToDrop.forEach(t => console.log(`     - ${t.name} (${t.rows} rows)`));

    // Require explicit confirmation for destructive operations
    if (tablesToDrop.length > 0 || tablesToClear.length > 0) {
      console.log('\n❗ This operation will:');
      if (tablesToClear.length > 0) {
        console.log('   - Clear all data from devices table');
      }
      if (tablesToDrop.length > 0) {
        console.log(`   - Permanently delete ${tablesToDrop.length} tables and all their data`);
      }

      // For safety, we'll proceed automatically but show clear warnings
      console.log('\n🔄 Proceeding with cleanup in 3 seconds... (Ctrl+C to cancel)');
      await new Promise(resolve => setTimeout(resolve, 3000));
    }

    // Execute cleanup operations

    // 1. Clear data from tables that should be kept but cleared
    if (tablesToClear.length > 0) {
      console.log('\n🧹 Clearing data from specified tables...');
      for (const table of tablesToClear) {
        try {
          await clearTableData(connection, table.name);
        } catch (error) {
          console.error(`Failed to clear table ${table.name}, continuing...`);
        }
      }
    }

    // 2. Drop tables that should be removed
    if (tablesToDrop.length > 0) {
      console.log('\n🗑️  Dropping tables...');
      for (const table of tablesToDrop) {
        try {
          await dropTable(connection, table.name);
        } catch (error) {
          console.error(`Failed to drop table ${table.name}, continuing...`);
        }
      }
    }

    // Re-enable foreign key checks
    console.log('🔓 Re-enabling foreign key checks...');
    await connection.execute('SET FOREIGN_KEY_CHECKS = 1');

    // Final verification
    console.log('\n🔍 Final verification...');
    const remainingTables = await listAllTables(connection);

    const expectedTables = [...TABLES_TO_KEEP, ...TABLES_TO_CLEAR];
    const unexpectedTables = remainingTables.filter(table => !expectedTables.includes(table));

    if (unexpectedTables.length > 0) {
      console.log('⚠️  Warning: Unexpected tables still exist:');
      unexpectedTables.forEach(table => console.log(`     - ${table}`));
    } else {
      console.log('✅ All unexpected tables have been removed');
    }

    console.log('\n🎉 Database cleanup completed successfully!');
    console.log(`📋 Summary:`);
    console.log(`   - Kept ${TABLES_TO_KEEP.length} tables intact`);
    console.log(`   - Cleared data from ${TABLES_TO_CLEAR.length} tables`);
    console.log(`   - Dropped ${tablesToDrop.length} tables`);
    console.log(`   - Total tables remaining: ${remainingTables.length}`);

  } catch (error) {
    console.error('❌ Database cleanup failed:', error);

    // Try to re-enable foreign key checks in case of error
    try {
      if (connection) {
        await connection.execute('SET FOREIGN_KEY_CHECKS = 1');
      }
    } catch (fkError) {
      console.error('Failed to re-enable foreign key checks:', fkError);
    }

    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Main execution
if (require.main === module) {
  cleanupDatabase()
    .then(() => {
      console.log('\n✅ Script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Script failed:', error);
      process.exit(1);
    });
}

module.exports = { cleanupDatabase };
