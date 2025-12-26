// Simple test script for DeviceScraper timeout improvements
const { DeviceScraper } = require('./src/lib/device-scraper.ts');

async function testScraper() {
  console.log('🧪 Testing DeviceScraper with timeout improvements...');

  const scraper = new DeviceScraper();

  try {
    // Test scraping a single device
    console.log('📱 Testing device scraping...');
    const deviceData = await scraper.scrapeDevice('7750'); // Test with a known device ID

    console.log('✅ Scraping successful!');
    console.log('📊 Device name:', deviceData.device_name);
    console.log('📊 Sections found:', deviceData.sections.length);

    return true;
  } catch (error) {
    console.error('❌ Scraping failed:', error.message);
    return false;
  }
}

// Run the test
testScraper()
  .then(success => {
    console.log(success ? '🎉 Test passed!' : '💥 Test failed!');
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('💥 Test error:', error);
    process.exit(1);
  });
