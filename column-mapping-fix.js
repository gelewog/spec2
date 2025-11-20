// Function to transform scraped keys to exact database column names
function transformKeyToDatabaseColumn(key) {
  // Special case mapping for known problematic keys
  const specialMappings = {
    'Data Integrity': 'DataIntegrity',
    'Nominal Cell Capacity (1st cell)': 'NominalCellCapacity1stCell',
    'Nominal Cell Voltage (1st cell)': 'NominalCellVoltage1stCell',
    'Estimated Battery Life': 'EstimatedBatteryLife',
    'Estimated Average Current': 'EstimatedAverageCurrent'
  };

  if (specialMappings[key]) {
    return specialMappings[key];
  }

  // Default transformation: remove all spaces and special characters
  return key
    .replace(/\s+/g, '') // Remove spaces
    .replace(/\([^)]*\)/g, '') // Remove parenthetical content
    .replace(/[^a-zA-Z0-9]/g, ''); // Keep only alphanumeric
}

console.log('🔧 Column Transformation Examples:');
console.log('"Data Integrity" →', transformKeyToDatabaseColumn('Data Integrity'));
console.log('"Nominal Cell Capacity (1st cell)" →', transformKeyToDatabaseColumn('Nominal Cell Capacity (1st cell)'));
console.log('"CPU Clock" →', transformKeyToDatabaseColumn('CPU Clock'));
console.log('"Hardware Designer" →', transformKeyToDatabaseColumn('Hardware Designer'));
