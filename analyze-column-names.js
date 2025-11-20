// Analyze how scraped keys should be transformed to match database column names

// Known examples from database:
const databaseColumns = {
  'datasheetattributes': ['RelatedPage', 'DataIntegrity', 'Added'],
  'powersupply': ['NominalCellCapacity', 'NominalCellVoltage', 'EstimatedBatteryLife', 'EstimatedAverageCurrent', 'NominalCellCapacity1stCell', 'NominalCellVoltage1stCell']
};

// Known problematic transformations:
const transformations = {
  'Data Integrity': 'DataIntegrity',
  'Nominal Cell Capacity (1st cell)': 'NominalCellCapacity1stCell',
  'Nominal Cell Voltage (1st cell)': 'NominalCellVoltage1stCell',
  'Estimated Battery Life': 'EstimatedBatteryLife',
  'Estimated Average Current': 'EstimatedAverageCurrent'
};

function transformKeyToDatabaseColumn(key) {
  return key
    // Remove spaces
    .replace(/\s+/g, '')
    // Remove parentheses and everything inside them
    .replace(/\([^)]*\)/g, '')
    // Keep letters, numbers, and some characters
    .replace(/[^a-zA-Z0-9]/g, '');
}

console.log('🔄 Column Name Transformation Analysis:\n');

// Test transformations
Object.entries(transformations).forEach(([original, expected]) => {
  const transformed = transformKeyToDatabaseColumn(original);
  const correct = transformed === expected;
  console.log(`${correct ? '✅' : '❌'} "${original}" → "${transformed}" (expected: "${expected}")`);
});

console.log('\n🔧 Current Transformation Function:');
console.log(transformKeyToDatabaseColumn.toString());

// Test some other examples from the database
const testCases = [
  'Hard Disk Capacity',
  'Secondary Non-Volatile Memory Capacity',
  'Secondary Non-Volatile Memory Type',
  'Number Of Display Scales',
  'Display Dynamic Range Depth',
  'Touchscreen Simultaneous Touch Points',
  'Supporting Cellular Data Links'
];

console.log('\n🧪 Additional Test Cases:');
testCases.forEach(testCase => {
  const transformed = transformKeyToDatabaseColumn(testCase);
  console.log(`"${testCase}" → "${transformed}"`);
});
