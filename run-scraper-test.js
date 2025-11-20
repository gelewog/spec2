// Direct test of the scraper API with built-in HTTP server
const http = require('http');

// Function to call the scraper API
async function callScraperAPI(deviceId, saveToDatabase = true) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: `/api/scraper/devices?deviceId=${deviceId}&saveToDatabase=${saveToDatabase}`,
      method: 'GET'
    };

    const req = http.request(options, (res) => {
      let data = '';

      console.log(`Status: ${res.statusCode}`);
      console.log(`Headers:`, res.headers);

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          resolve(response);
        } catch (e) {
          resolve({ rawResponse: data, parseError: e.message });
        }
      });
    });

    req.on('error', (e) => {
      console.error('Request error:', e.message);
      resolve({ error: e.message, errorType: 'network' });
    });

    req.setTimeout(60000, () => {
      console.log('Request timed out (60 seconds)');
      req.abort();
      resolve({ error: 'timeout', errorType: 'timeout' });
    });

    req.end();
  });
}

// Main test function
async function testScraper() {
  console.log('🔄 Testing scraper API directly...\n');

  try {
    console.log('📡 Calling /api/scraper/devices?deviceId=2&saveToDatabase=true');
    console.log('⚠️  This may take some time as it scrapes the website...\n');

    const result = await callScraperAPI('2', true);

    console.log('\n📋 API Response Summary:');
    if (result.success) {
      console.log('✅ API call successful!');
      console.log(`📱 Device: "${result.data?.deviceName || 'unknown'}"`);
      console.log(`📊 Sections found: ${result.data?.sectionsCount || 0}`);
      console.log(`🔄 Tables saved: ${result.data?.savedToDatabase ? 'Yes' : 'No'}`);
      console.log(`💾 Files saved: ${result.data?.savedToFiles ? 'Yes' : 'No'}`);
    } else {
      console.log('❌ API call failed!');
      console.log(`Error: ${result.error}`);
      console.log(`Details: ${result.details}`);
    }

    if (result.data && result.data.sections) {
      console.log('\n📋 Section breakdown:');
      result.data.sections.forEach(section => {
        console.log(`  • ${section.name}: ${section.itemsCount} specs`);
      });
    }

  } catch (error) {
    console.error('❌ Test error:', error);
  }
}

// Check if Next.js server is running first
const serverCheck = () => {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/',
      method: 'GET'
    };

    const req = http.request(options, (res) => {
      console.log('✅ Next.js server appears to be running');
      resolve(true);
    });

    req.on('error', () => {
      console.log('❌ Next.js server is not running on port 3000');
      console.log('📝 To run the server:');
      console.log('   cd your-project-dir');
      console.log('   npm run dev');
      console.log('');
      resolve(false);
    });

    req.setTimeout(3000, () => {
      req.abort();
      console.log('❌ Next.js server is not responding on port 3000');
      resolve(false);
    });

    req.end();
  });
};

// Run tests
async function main() {
  const serverRunning = await serverCheck();

  if (!serverRunning) {
    console.log('❌ Aborting test - Next.js server not available');
    process.exit(1);
  }

  console.log('');
  await testScraper();
}

main();
