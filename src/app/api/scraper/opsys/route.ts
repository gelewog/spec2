/**
 * @swagger
 * /api/scraper/opsys:
 *   get:
 *     tags:
 *       - Scraper
 *     summary: Scrape operating system specifications from external source
 *     description: Scrape comprehensive operating system specifications, features, and images from phonedb.net and optionally save to database or files
 *     parameters:
 *       - in: query
 *         name: opsysId
 *         schema:
 *           type: string
 *           default: "1"
 *         description: Operating system identifier from phonedb.net (numeric string)
 *       - in: query
 *         name: saveToDatabase
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Whether to save scraped data to database (true) or files (false)
 *     responses:
 *       200:
 *         description: Operating system scraping completed successfully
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
 *                     opsysId:
 *                       type: string
 *                       example: "1"
 *                     opsysName:
 *                       type: string
 *                       example: "Android 13"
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
 *                             example: "System Requirements"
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
 *                                   example: "Minimum RAM"
 *                                 value:
 *                                   type: string
 *                                 example: "2GB"
 *       500:
 *         description: Scraping failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     tags:
 *       - Scraper
 *     summary: Scrape operating system specifications (POST)
 *     description: Alternative POST endpoint for operating system scraping with request body parameters
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               opsysId:
 *                 type: string
 *                 default: "1"
 *               description: Operating system identifier from phonedb.net
 *               saveToDatabase:
 *                 type: boolean
 *                 default: false
 *               description: Whether to save to database
 *             example:
 *               opsysId: "1"
 *               saveToDatabase: true
 *     responses:
 *       200:
 *         description: Operating system scraping completed successfully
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
 *                     opsysId:
 *                       type: string
 *                     opsysName:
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
import { OpsysScraper } from '@/lib/opsys-scraper';
import { logOpsysScraped, logOpsysScrapingFailed } from '@/lib/scraping-logs';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const opsysId = searchParams.get('opsysId') || '1';
    const saveToDatabase = searchParams.get('saveToDatabase') !== 'false'; // Default to true, only false if explicitly set to 'false'

    console.log(`Calling opsys scraper for opsys: ${opsysId}, saveToDatabase: ${saveToDatabase}`);

    const scraper = new OpsysScraper();

    // Track scraping time and log attempt
    const scrapeStartTime = Date.now();
    let opsysData;

    try {
      opsysData = await scraper.scrapeData(opsysId);
      console.log(`Scraped opsys: ${opsysData.name}`);
    } catch (scrapingError) {
      // Log scraping failure
      await logOpsysScrapingFailed(
        'Opsys API (Manual Test)',
        parseInt(opsysId),
        `Opsys ${opsysId}`,
        scrapingError instanceof Error ? scrapingError.message : 'Unknown scraping error',
        saveToDatabase,
        {
          endpoint: 'GET /api/scraper/opsys',
          saveToDatabase
        }
      );
      throw scrapingError;
    }

    // Always save to database
    console.log('Saving opsys to database...');

    const opsys = await scraper.saveToDatabase(opsysData, opsysId);

    // Calculate duration and log success
    const scrapeDuration = Date.now() - scrapeStartTime;
    await logOpsysScraped(
      'Opsys API (Manual Test)',
      parseInt(opsysId),
      opsysData.name,
      scrapeDuration,
      true,
      {
        endpoint: 'GET /api/scraper/opsys',
        saveToDatabase: true,
        featuresCount: opsysData.features?.length || 0,
        sectionsCount: opsysData.sections?.length || 0,
        databaseId: opsys.id
      }
    );

    return NextResponse.json({
      success: true,
      message: `Operating System ${opsysData.name} scraped and saved to database`,
      data: {
        id: opsys.id,
        opsysId: parseInt(opsysId),
        name: opsys.name,
        opsysName: opsys.name,
        status: "database",
        type: opsys.type,
        featuresCount: opsysData.features?.length || 0,
        sectionsCount: opsysData.sections?.length || 0,
        savedToDatabase: true,
        savedToFiles: false,
        sections: opsysData.sections ? opsysData.sections.map(section => {
          // Apply the transformation directly to section.name
          const transformedName = section.name
            .toLowerCase()
            .replace(/:/g, '') // Remove colons
            .replace(/[^a-z0-9]/g, '') // Remove special characters, keep only letters and numbers
            .trim();

          return {
            name: `opsys_${transformedName}`,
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
    console.error('Opsys scraper error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        details: 'Failed to scrape operating system specifications'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let opsysId: string | undefined;
  let saveToDatabase = false;

  try {
    const body = await request.json();
    const params = body;
    opsysId = params.opsysId;
    saveToDatabase = params.saveToDatabase || false;

    console.log(`Starting opsys scraping for opsys ID: ${opsysId}, saveToDatabase: ${saveToDatabase}`);

    const scraper = new OpsysScraper();

    // Scrape opsys data
    const opsysData = await scraper.scrapeData(opsysId || '1');
    console.log(`Scraped opsys: ${opsysData.name}`);

    let savedToDatabase = false;

    // Save based on parameter
    if (saveToDatabase) {
      const savedOpsys = await scraper.saveToDatabase(opsysData, opsysId || '1');
      savedToDatabase = true;
      console.log(`Saved opsys ${opsysData.name} to database (ID: ${savedOpsys.id})`);
    }

    // Log success
    if (savedToDatabase) {
      await logOpsysScraped(
        'Opsys API (POST)',
        parseInt(opsysId || '1'),
        opsysData.name,
        undefined, // duration not tracked for POST
        savedToDatabase,
        {
          endpoint: 'POST /api/scraper/opsys',
          featuresCount: opsysData.features?.length || 0,
          sectionsCount: opsysData.sections?.length || 0,
          savedToDatabase,
          savedToFiles: false
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Operating system specifications scraping completed successfully${savedToDatabase ? ' and saved to database' : ''}`,
      data: {
        opsysId: opsysId || '1',
        opsysName: opsysData.name,
        featuresCount: opsysData.features?.length || 0,
        sectionsCount: opsysData.sections?.length || 0,
        savedToDatabase,
        savedToFiles: false
      }
    });

  } catch (error: any) {
    console.error('Opsys scraper POST error:', error);

    // Log scraping failure
    await logOpsysScrapingFailed(
      'Opsys API (POST)',
      parseInt(opsysId || '1'),
      `Opsys ${opsysId || '1'}`,
      error.message || 'Unknown error',
      saveToDatabase || false,
      {
        endpoint: 'POST /api/scraper/opsys',
        error: error.message
      }
    );

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
