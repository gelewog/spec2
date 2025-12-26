/**
 * @swagger
 * /api/scraper/vendor:
 *   get:
 *     tags:
 *       - Scraper
 *     summary: Scrape mobile operator/vendor specifications from external source
 *     description: Scrape comprehensive mobile operator/vendor specifications, features, and images from phonedb.net and optionally save to database or files
 *     parameters:
 *       - in: query
 *         name: vendorId
 *         schema:
 *           type: string
 *           default: "1"
 *         description: Mobile operator/vendor identifier from phonedb.net (numeric string)
 *       - in: query
 *         name: saveToDatabase
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Whether to save scraped data to database (true) or files (false)
 *     responses:
 *       200:
 *         description: Mobile operator/vendor scraping completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   description: Human-readable success message
 *                 data:
 *                   type: object
 *                   properties:
 *                     vendorId:
 *                       type: string
 *                       example: "1"
 *                     vendorName:
 *                       type: string
 *                       example: "Verizon"
 *                     featuresCount:
 *                       type: integer
 *                       description: Number of feature icons found
 *                     sectionsCount:
 *                       type: integer
 *                       description: Number of specification sections
 *                     savedToDatabase:
 *                       type: boolean
 *                       description: Whether data was saved to database
 *                     sections:
 *                       type: array
 *                       description: Preview of specification sections
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                             example: "Network Information"
 *                           itemsCount:
 *                             type: integer
 *                             description: Number of items in this section
 *                           preview:
 *                             type: array
 *                             description: First 3 specification items
 *                             items:
 *                               type: object
 *                               properties:
 *                                 key:
 *                                   type: string
 *                                   example: "Network Type"
 *                                 value:
 *                                   type: string
 *                                 example: "4G LTE"
 *       500:
 *         description: Scraping failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     tags:
 *       - Scraper
 *     summary: Scrape mobile operator/vendor specifications (POST)
 *     description: Alternative POST endpoint for mobile operator/vendor scraping with request body parameters
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               vendorId:
 *                 type: string
 *                 default: "1"
 *               description: Mobile operator/vendor identifier from phonedb.net
 *               saveToDatabase:
 *                 type: boolean
 *                 default: false
 *               description: Whether to save to database
 *             example:
 *               vendorId: "1"
 *               saveToDatabase: true
 *     responses:
 *       200:
 *         description: Mobile operator/vendor scraping completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     vendorId:
 *                       type: string
 *                     vendorName:
 *                       type: string
 *                     featuresCount:
 *                       type: integer
 *                     sectionsCount:
 *                       type: integer
 *                     savedToDatabase:
 *                       type: boolean
 *       400:
 *         description: Invalid request body
 *       500:
 *         description: Scraping failed
 */
import { NextResponse } from 'next/server';
import { VendorScraper } from '@/lib/vendor-scraper';
import { logVendorScraped, logVendorScrapingFailed } from '@/lib/scraping-logs';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get('vendorId') || '1';
    const saveToDatabase = searchParams.get('saveToDatabase') !== 'false'; // Default to true, only false if explicitly set to 'false'

    console.log(`Calling vendor scraper for vendor: ${vendorId}, saveToDatabase: ${saveToDatabase}`);

    const scraper = new VendorScraper();

    // Track scraping time and log attempt
    const scrapeStartTime = Date.now();
    let vendorData;

    try {
      vendorData = await scraper.scrapeData(vendorId);
      console.log(`Scraped vendor: ${vendorData.name}`);
    } catch (scrapingError) {
      // Log scraping failure
      await logVendorScrapingFailed(
        'Vendor API (Manual Test)',
        parseInt(vendorId),
        `Vendor ${vendorId}`,
        scrapingError instanceof Error ? scrapingError.message : 'Unknown scraping error',
        saveToDatabase,
        {
          endpoint: 'GET /api/scraper/vendor',
          saveToDatabase
        }
      );
      throw scrapingError;
    }

    // Always save to database
    console.log('Saving vendor to database...');

    const vendor = await scraper.saveToDatabase(vendorData, vendorId);

    // Calculate duration and log success
    const scrapeDuration = Date.now() - scrapeStartTime;
    await logVendorScraped(
      'Vendor API (Manual Test)',
      parseInt(vendorId),
      vendorData.name,
      scrapeDuration,
      true,
      {
        endpoint: 'GET /api/scraper/vendor',
        saveToDatabase: true,
        featuresCount: vendorData.features?.length || 0,
        sectionsCount: vendorData.sections?.length || 0,
        databaseId: vendor.id
      }
    );

    return NextResponse.json({
      success: true,
      message: `Mobile Operator/Vendor ${vendorData.name} scraped and saved to database`,
      data: {
        id: vendor.id,
        vendorId: parseInt(vendorId),
        name: vendor.name,
        vendorName: vendor.name,
        status: "database",
        type: vendor.type,
        featuresCount: vendorData.features?.length || 0,
        sectionsCount: vendorData.sections?.length || 0,
        savedToDatabase: true,
        savedToFiles: false,
        sections: vendorData.sections ? vendorData.sections.map(section => {
          // Apply the transformation directly to section.name
          const transformedName = section.name
            .toLowerCase()
            .replace(/:/g, '') // Remove colons
            .replace(/[^a-z0-9]/g, '') // Remove special characters, keep only letters and numbers
            .trim();

          return {
            name: `vendor_${transformedName}`,
            itemsCount: section.items ? section.items.length : 0,
            preview: section.items ? section.items.map(item => ({
              key: item.key,
              value: item.value
            })) : []
          };
        }) : [],
        createdAt: new Date().toISOString()
      }
    });

  } catch (error: any) {
    console.error('Vendor scraper error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        details: 'Failed to scrape mobile operator/vendor specifications'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let vendorId: string | undefined;
  let saveToDatabase = false;

  try {
    const body = await request.json();
    const params = body;
    vendorId = params.vendorId;
    saveToDatabase = params.saveToDatabase || false;

    console.log(`Starting vendor scraping for vendor ID: ${vendorId}, saveToDatabase: ${saveToDatabase}`);

    const scraper = new VendorScraper();

    // Scrape vendor data
    const vendorData = await scraper.scrapeData(vendorId || '1');
    console.log(`Scraped vendor: ${vendorData.name}`);

    let savedToDatabase = false;

    // Save based on parameter
    if (saveToDatabase) {
      const savedVendor = await scraper.saveToDatabase(vendorData, vendorId || '1');
      savedToDatabase = true;
      console.log(`Saved vendor ${vendorData.name} to database (ID: ${savedVendor.id})`);
    }

    // Log success
    if (savedToDatabase) {
      await logVendorScraped(
        'Vendor API (POST)',
        parseInt(vendorId || '1'),
        vendorData.name,
        undefined, // duration not tracked for POST
        savedToDatabase,
        {
          endpoint: 'POST /api/scraper/vendor',
          featuresCount: vendorData.features?.length || 0,
          sectionsCount: vendorData.sections?.length || 0,
          savedToDatabase,
          savedToFiles: false
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Mobile operator/vendor specifications scraping completed successfully${savedToDatabase ? ' and saved to database' : ''}`,
      data: {
        vendorId: vendorId || '1',
        vendorName: vendorData.name,
        featuresCount: vendorData.features?.length || 0,
        sectionsCount: vendorData.sections?.length || 0,
        savedToDatabase,
        savedToFiles: false
      }
    });

  } catch (error: any) {
    console.error('Vendor scraper POST error:', error);

    // Log scraping failure
    await logVendorScrapingFailed(
      'Vendor API (POST)',
      parseInt(vendorId || '1'),
      `Vendor ${vendorId || '1'}`,
      error.message || 'Unknown error',
      saveToDatabase || false,
      {
        endpoint: 'POST /api/scraper/vendor',
        error: error.message
      }
    );

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
