/**
 * @swagger
 * /api/scraper/processor:
 *   get:
 *     tags:
 *       - Scraper
 *     summary: Scrape processor specifications from external source
 *     description: Scrape comprehensive processor specifications, features, and images from phonedb.net and optionally save to database or files
 *     parameters:
 *       - in: query
 *         name: processorId
 *         schema:
 *           type: string
 *           default: "1"
 *         description: Processor identifier from phonedb.net (numeric string)
 *       - in: query
 *         name: saveToDatabase
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Whether to save scraped data to database (true) or files (false)
 *     responses:
 *       200:
 *         description: Processor scraping completed successfully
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
 *                     processorId:
 *                       type: string
 *                       example: "1"
 *                     processorName:
 *                       type: string
 *                       example: "Snapdragon 8 Gen 2"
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
 *                             example: "Technical Specifications"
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
 *                                   example: "CPU Cores"
 *                                 value:
 *                                   type: string
 *                                 example: "8 cores"
 *       500:
 *         description: Scraping failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     tags:
 *       - Scraper
 *     summary: Scrape processor specifications (POST)
 *     description: Alternative POST endpoint for processor scraping with request body parameters
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               processorId:
 *                 type: string
 *                 default: "1"
 *               description: Processor identifier from phonedb.net
 *               saveToDatabase:
 *                 type: boolean
 *                 default: false
 *               description: Whether to save to database
 *             example:
 *               processorId: "1"
 *               saveToDatabase: true
 *     responses:
 *       200:
 *         description: Processor scraping completed successfully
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
 *                     processorId:
 *                       type: string
 *                     processorName:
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
import { ProcessorScraper } from '@/lib/processor-scraper';
import { logProcessorScraped, logProcessorScrapingFailed } from '@/lib/scraping-logs';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const processorId = searchParams.get('processorId') || '1';
    const saveToDatabase = searchParams.get('saveToDatabase') !== 'false'; // Default to true, only false if explicitly set to 'false'

    console.log(`Calling processor scraper for processor: ${processorId}, saveToDatabase: ${saveToDatabase}`);

    const scraper = new ProcessorScraper();

    // Track scraping time and log attempt
    const scrapeStartTime = Date.now();
    let processorData;

    try {
      processorData = await scraper.scrapeData(processorId);
      console.log(`Scraped processor: ${processorData.name}`);
    } catch (scrapingError) {
      // Log scraping failure
      await logProcessorScrapingFailed(
        'Processor API (Manual Test)',
        parseInt(processorId),
        `Processor ${processorId}`,
        scrapingError instanceof Error ? scrapingError.message : 'Unknown scraping error',
        saveToDatabase,
        {
          endpoint: 'GET /api/scraper/processor',
          saveToDatabase
        }
      );
      throw scrapingError;
    }

    // Always save to database
    console.log('Saving processor to database...');

    const processor = await scraper.saveToDatabase(processorData, processorId);

    // Calculate duration and log success
    const scrapeDuration = Date.now() - scrapeStartTime;
    await logProcessorScraped(
      'Processor API (Manual Test)',
      parseInt(processorId),
      processorData.name,
      scrapeDuration,
      true,
      {
        endpoint: 'GET /api/scraper/processor',
        saveToDatabase: true,
        featuresCount: processorData.features?.length || 0,
        sectionsCount: processorData.sections?.length || 0,
        databaseId: processor.id
      }
    );

    return NextResponse.json({
      success: true,
      message: `Processor ${processorData.name} scraped and saved to database`,
      data: {
        id: processor.id,
        processorId: parseInt(processorId),
        name: processor.name,
        processorName: processor.name,
        status: "database",
        type: processor.type,
        featuresCount: processorData.features?.length || 0,
        sectionsCount: processorData.sections?.length || 0,
        savedToDatabase: true,
        savedToFiles: false,
        sections: processorData.sections ? processorData.sections.map(section => {
          // Apply the transformation directly to section.name
          const transformedName = section.name
            .toLowerCase()
            .replace(/:/g, '') // Remove colons
            .replace(/[^a-z0-9]/g, '') // Remove special characters, keep only letters and numbers
            .trim();

          return {
            name: `processor_${transformedName}`,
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
    console.error('Processor scraper error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        details: 'Failed to scrape processor specifications'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let processorId: string | undefined;
  let saveToDatabase = false;

  try {
    const body = await request.json();
    const params = body;
    processorId = params.processorId;
    saveToDatabase = params.saveToDatabase || false;

    console.log(`Starting processor scraping for processor ID: ${processorId}, saveToDatabase: ${saveToDatabase}`);

    const scraper = new ProcessorScraper();

    // Scrape processor data
    const processorData = await scraper.scrapeData(processorId || '1');
    console.log(`Scraped processor: ${processorData.name}`);

    let savedToDatabase = false;

    // Save based on parameter
    if (saveToDatabase) {
      const savedProcessor = await scraper.saveToDatabase(processorData, processorId || '1');
      savedToDatabase = true;
      console.log(`Saved processor ${processorData.name} to database (ID: ${savedProcessor.id})`);
    }

    // Log success
    if (savedToDatabase) {
      await logProcessorScraped(
        'Processor API (POST)',
        parseInt(processorId || '1'),
        processorData.name,
        undefined, // duration not tracked for POST
        savedToDatabase,
        {
          endpoint: 'POST /api/scraper/processor',
          featuresCount: processorData.features?.length || 0,
          sectionsCount: processorData.sections?.length || 0,
          savedToDatabase,
          savedToFiles: false
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Processor specifications scraping completed successfully${savedToDatabase ? ' and saved to database' : ''}`,
      data: {
        processorId: processorId || '1',
        processorName: processorData.name,
        featuresCount: processorData.features?.length || 0,
        sectionsCount: processorData.sections?.length || 0,
        savedToDatabase,
        savedToFiles: false
      }
    });

  } catch (error: any) {
    console.error('Processor scraper POST error:', error);

    // Log scraping failure
    await logProcessorScrapingFailed(
      'Processor API (POST)',
      parseInt(processorId || '1'),
      `Processor ${processorId || '1'}`,
      error.message || 'Unknown error',
      saveToDatabase || false,
      {
        endpoint: 'POST /api/scraper/processor',
        error: error.message
      }
    );

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
