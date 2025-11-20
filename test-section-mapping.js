// Test the section name to table name mapping
function sectionNameToTableName(sectionName) {
  return sectionName
    .toLowerCase()
    .replace(/:/g, '') // Remove colons
    .replace(/[^a-z0-9]/g, '') // Remove special characters, keep only letters and numbers
    .trim();
}

// Test with known sections from device 25120
const testSections = [
  "Introduction:",
  "Physical Attributes:",
  "Software Environment:",
  "Application processor, Chipset:",
  "Operative Memory:",
  "Non-volatile Memory:",
  "Display",
  "Graphical Subsystem:",
  "Audio/Video Interfaces:",
  "Audio Subsystem:",
  "Sound Recording:",
  "Sound Playing:",
  "Cellular Phone:",
  "Secondary Cellular Phone:",
  "Control Peripherals:",
  "Communication Interfaces:",
  "Multimedia Broadcast:",
  "Satellite Navigation:",
  "Primary Camera System",
  "Auxiliary Camera:",
  "Auxiliary Camera No. 2:",
  "Auxiliary Camera No. 3:",
  "Auxiliary Camera No. 4:",
  "Secondary Camera System",
  "Secondary Auxiliary Camera:",
  "Secondary Auxiliary Camera No. 2:",
  "Built-in Sensors:",
  "Ingress Protection:",
  "Power Supply:",
  "Geographical Attributes:",
  "Datasheet Attributes:"
];

console.log('Section Name → Table Name Mapping:');
console.log('===================================');
testSections.forEach(section => {
  const table = sectionNameToTableName(section);
  console.log(`"${section}" → "${table}"`);
});

// Check if tables exist in our known table list
const expectedTables = testSections.map(sectionNameToTableName);
console.log('\nExpected Tables:');
console.log(expectedTables);

const knownTables = [
  'activities', 'applicationprocessorchipset', 'audiosubsystem', 'audiovideointerfaces', 'auxiliarycamera', 'auxiliarycamerano2', 'auxiliarycamerano3', 'auxiliarycamerano4', 'builtinsensors', 'cellularphone', 'communicationinterfaces', 'controlperipherals', 'datasheetattributes', 'device', 'device_features', 'device_specifications', 'devices', 'display', 'features', 'gallery', 'geographicalattributes', 'graphicalsubsystem', 'ingressprotection', 'introduction', 'multimediabroadcast', 'nonvolatilememory', 'operativememory', 'physicalattributes', 'powersupply', 'primarycamerasystem', 'satellitenavigation', 'scrapingjob', 'secondaryauxiliarycamera', 'secondaryauxiliarycamerano2', 'secondarycamerasystem', 'secondarycellularphone', 'softwareenvironment', 'soundplaying', 'soundrecording'
];

console.log('\nTable Availability Check:');
expectedTables.forEach(table => {
  const exists = knownTables.includes(table);
  console.log(`${table}: ${exists ? '✅ EXISTS' : '❌ MISSING'}`);
});

const missingTables = expectedTables.filter(table => !knownTables.includes(table));
const extraTables = knownTables.filter(table => !expectedTables.includes(table) && !['activities', 'device', 'device_features', 'device_specifications', 'devices', 'features', 'gallery', 'scrapingjob'].includes(table));

console.log('\nSummary:');
console.log(`Total expected tables: ${expectedTables.length}`);
console.log(`Missing tables: ${missingTables.length}`, missingTables);
console.log(`Tables not in expected list: ${extraTables.length}`, extraTables);
