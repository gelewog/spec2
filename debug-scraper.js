const mysql = require('mysql2/promise');
const axios = require('axios');
const cheerio = require('cheerio');
require('dotenv').config();

class DebugScraper {
  constructor() {
    this.baseUrl = 'https://phonedb.net';
  }

  async scrapeDevice(deviceId = '13161') {
    const deviceUrl = `${this.baseUrl}/index.php?m=device&id=${deviceId}&d=detailed_specs`;

    try {
      console.log(`Scraping device data from: ${deviceUrl}`);
      const response = await axios.get(deviceUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9',
          'Accept-Language': 'en-US,en;q=0.9',
          'Connection': 'keep-alive'
        },
        timeout: 30000,
        httpsAgent: new (require('https').Agent)({
          rejectUnauthorized: false
        })
      });

      return this.parseDeviceData(response.data);
    } catch (error) {
      console.error('Error scraping device data:', error);
      throw new Error(`Failed to scrape device data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  parseDeviceData(html) {
    const $ = cheerio.load(html);

    const data = {
      device_name: '',
      main_image: { src: '', alt: '' },
      features: [],
      gallery: [],
      sections: []
    };

    // Get device name from h1
    const h1 = $('h1').first();
    if (h1.length > 0) {
      data.device_name = h1.text().trim().replace(/\s*Detailed Tech Specs\s*$/i, '');
    }

    // Get main image
    const mainImgDiv = $('div[style*="text-align : center"]').eq(2);
    if (mainImgDiv.length > 0) {
      const mainImg = mainImgDiv.find('img').first();
      if (mainImg.length > 0) {
        data.main_image = {
          src: mainImg.attr('src') || '',
          alt: mainImg.attr('alt') || ''
        };
      }
    }

    // Get features
    $('a[href^=#] img').each((_, element) => {
      const img = $(element);
      data.features.push({
        src: img.attr('src') || '',
        alt: img.attr('alt') || '',
        title: img.attr('title') || ''
      });
    });

    // Get gallery images
    const galleryDiv = $('div[style*="display : table"][style*="margin : 0"][style*="padding : 1px"]');
    if (galleryDiv.length > 0) {
      galleryDiv.find('img').each((_, element) => {
        const img = $(element);
        const src = img.attr('src') || '';
        if (src.includes('gallery')) {
          data.gallery.push({
            src,
            alt: img.attr('alt') || ''
          });
        }
      });
    }

    // Extract sections
    let currentSection = null;
    const tables = $('table[style*="width : 98%"]');

    console.log(`Found ${tables.length} tables to process`);

    tables.each((tableIndex, table) => {
      const rows = $(table).find('tr');
      console.log(`Processing table ${tableIndex + 1} with ${rows.length} rows`);

      rows.each((rowIndex, row) => {
        const cells = $(row).find('td');

        // Check for section headers
        const colspanTd = cells.filter('[colspan="2"]');
        if (colspanTd.length > 0) {
          const sectionTitle = colspanTd.find('h4, h5').first();
          if (sectionTitle.length > 0) {
            if (currentSection && currentSection.items.length > 0) {
              data.sections.push(currentSection);
            }
            currentSection = {
              name: sectionTitle.text().trim(),
              items: []
            };
            console.log(`Found section header: "${currentSection.name}"`);
          }
        } else {
          // Regular data rows
          if (cells.length === 2 && currentSection) {
            let key = cells.eq(0).text().trim();
            key = key.replace(/:$/, ''); // Remove trailing colon
            let value = cells.eq(1).text().trim();

            // Remove info icon text if present
            const infoIcon = cells.eq(1).find('img[src*="info_gray.gif"]');
            if (infoIcon.length > 0 && value.endsWith(infoIcon.attr('alt') || '')) {
              value = value.slice(0, -((infoIcon.attr('alt') || '').length)).trim();
            }

            if (key && value) {
              currentSection.items.push({ key, value });
              console.log(`  Added item: "${key}" = "${value}"`);
            }
          }
        }
      });
    });

    // Add the last section if it exists
    if (currentSection && currentSection.items.length > 0) {
      data.sections.push(currentSection);
    }

    console.log(`Final result: ${data.sections.length} sections found`);
    data.sections.forEach((section, index) => {
      console.log(`Section ${index + 1}: "${section.name}" with ${section.items.length} items`);
    });

    return data;
  }
}

async function test() {
  const scraper = new DebugScraper();
  try {
    const result = await scraper.scrapeDevice('13161');
    console.log('Scraping result:');
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Scraping failed:', error);
  }
}

test();
