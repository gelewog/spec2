/**
 * @swagger
 * /api/scraper/repository:
 *   get:
 *     tags:
 *       - Scraper
 *     summary: Scrape repository/firmware specifications from external source
 *     description: Scrape comprehensive repository/firmware specifications, features, and images from phonedb.net and optionally save to database or files
 *     parameters:
 *       - in: query
 *         name: repositoryId
 *         schema:
 *           type: string
 *           default: "1"
 *         description: Repository identifier from phonedb.net (numeric string)
 *       - in: query
 *         name: saveToDatabase
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Whether to save scraped data to database (true) or files (false)
 *     responses:
 *       200:
 *         description: Repository scraping completed successfully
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
 *                     repositoryId:
 *                       type: string
 *                       example: "1"
 *                     repositoryName:
 *                       type: string
 *                       example: "Android 13 Firmware"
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
 *                             example: "Software Environment"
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
 *                                   example: "Operating System"
 *                                 value:
 *                                   type: string
 *                                 example: "Android 13"
 *       500:
 *         description: Scraping failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     tags:
 *       - Scraper
 *     summary: Scrape repository specifications (POST)
 *     description: Alternative POST endpoint for repository scraping with request body parameters
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               repositoryId:
 *                 type: string
 *                 default: "1"
 *               description: Repository identifier from phonedb.net
 *               saveToDatabase:
 *                 type: boolean
 *                 default: false
 *               description: Whether to save to database
 *             example:
 *               repositoryId: "1"
 *               saveToDatabase: true
 *     responses:
 *       200:
 *         description: Repository scraping completed successfully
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
 *                     repositoryId:
 *                       type: string
 *                     repositoryName:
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
import { RepositoryScraper } from '@/lib/repository-scraper';
import { logRepositoryScraped, logRepositoryScrapingFailed } from '@/lib/scraping-logs';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const repositoryId = searchParams.get('repositoryId') || '1';
    const saveToDatabase = searchParams.get('saveToDatabase') !== 'false'; // Default to true, only false if explicitly set to 'false'

    console.log(`Calling repository scraper for repository: ${repositoryId}, saveToDatabase: ${saveToDatabase}`);

    const scraper = new RepositoryScraper();

    // Track scraping time and log attempt
    const scrapeStartTime = Date.now();
    let repositoryData;

    try {
      repositoryData = await scraper.scrapeData(repositoryId);
      console.log(`Scraped repository: ${repositoryData.name}`);
    } catch (scrapingError) {
      // Log scraping failure
      await logRepositoryScrapingFailed(
        'Repository API (Manual Test)',
        parseInt(repositoryId),
        `Repository ${repositoryId}`,
        scrapingError instanceof Error ? scrapingError.message : 'Unknown scraping error',
        saveToDatabase,
        {
          endpoint: 'GET /api/scraper/repository',
          saveToDatabase
        }
      );
      throw scrapingError;
    }

    // Always save to database
    console.log('Saving repository to database...');

    const repository = await scraper.saveToDatabase(repositoryData, repositoryId);

    // Calculate duration and log success
    const scrapeDuration = Date.now() - scrapeStartTime;
    await logRepositoryScraped(
      'Repository API (Manual Test)',
      parseInt(repositoryId),
      repositoryData.name,
      scrapeDuration,
      true,
      {
        endpoint: 'GET /api/scraper/repository',
        saveToDatabase: true,
        featuresCount: repositoryData.features?.length || 0,
        sectionsCount: repositoryData.sections?.length || 0,
        databaseId: repository.id
      }
    );

    return NextResponse.json({
      success: true,
      message: `Repository ${repositoryData.name} scraped and saved to database`,
      data: {
        id: repository.id,
        repositoryId: parseInt(repositoryId),
        name: repository.name,
        repositoryName: repository.name,
        status: "database",
        type: repository.type,
        featuresCount: repositoryData.features?.length || 0,
        sectionsCount: repositoryData.sections?.length || 0,
        savedToDatabase: true,
        savedToFiles: false,
        sections: repositoryData.sections ? repositoryData.sections.map(section => {
          // Apply the transformation directly to section.name
          const transformedName = section.name
            .toLowerCase()
            .replace(/:/g, '') // Remove colons
            .replace(/[^a-z0-9]/g, '') // Remove special characters, keep only letters and numbers
            .trim();

          // Transform keys for API response (same logic as database columns)
          const transformKeyForApi = (key: string): string => {
            // Special case mappings
            const specialMappings: Record<string, string> = {
              'Data Integrity': 'DataIntegrity',
              'Nominal Cell Capacity (1st cell)': 'NominalCellCapacity1stCell',
              'Nominal Cell Voltage (1st cell)': 'NominalCellVoltage1stCell',
              'Estimated Battery Life': 'EstimatedBatteryLife',
              'Estimated Average Current': 'EstimatedAverageCurrent'
            };

            if (specialMappings[key]) {
              return specialMappings[key];
            }

            // Default transformation: remove spaces and special characters, keep original case
            return key
              .replace(/\s+/g, '') // Remove spaces
              .replace(/\([^)]*\)/g, '') // Remove parenthetical content
              .replace(/[^a-zA-Z0-9]/g, ''); // Keep only alphanumeric (preserve case)
          };

          return {
            name: `repository_${transformedName}`,
            itemsCount: section.items ? section.items.length : 0,
            preview: section.items ? section.items.map(item => ({
              key: transformKeyForApi(item.key),
              value: item.value
            })) : []
          };
        }) : [],
        createdAt: new Date().toISOString()
      }
    });

  } catch (error: any) {
    console.error('Repository scraper error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        details: 'Failed to scrape repository specifications'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let repositoryId: string | undefined;
  let saveToDatabase = false;

  try {
    const body = await request.json();
    const params = body;
    repositoryId = params.repositoryId;
    saveToDatabase = params.saveToDatabase || false;

    console.log(`Starting repository scraping for repository ID: ${repositoryId}, saveToDatabase: ${saveToDatabase}`);

    const scraper = new RepositoryScraper();

    // Scrape repository data
    const repositoryData = await scraper.scrapeData(repositoryId || '1');
    console.log(`Scraped repository: ${repositoryData.name}`);

    let savedToDatabase = false;

    // Save based on parameter
    if (saveToDatabase) {
      const savedRepository = await scraper.saveToDatabase(repositoryData, repositoryId || '1');
      savedToDatabase = true;
      console.log(`Saved repository ${repositoryData.name} to database (ID: ${savedRepository.id})`);
    }

    // Log success
    if (savedToDatabase) {
      await logRepositoryScraped(
        'Repository API (POST)',
        parseInt(repositoryId || '1'),
        repositoryData.name,
        undefined, // duration not tracked for POST
        savedToDatabase,
        {
          endpoint: 'POST /api/scraper/repository',
          featuresCount: repositoryData.features?.length || 0,
          sectionsCount: repositoryData.sections?.length || 0,
          savedToDatabase,
          savedToFiles: false
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Repository specifications scraping completed successfully${savedToDatabase ? ' and saved to database' : ''}`,
      data: {
        repositoryId: repositoryId || '1',
        repositoryName: repositoryData.name,
        featuresCount: repositoryData.features?.length || 0,
        sectionsCount: repositoryData.sections?.length || 0,
        savedToDatabase,
        savedToFiles: false
      }
    });

  } catch (error: any) {
    console.error('Repository scraper POST error:', error);

    // Log scraping failure
    await logRepositoryScrapingFailed(
      'Repository API (POST)',
      parseInt(repositoryId || '1'),
      `Repository ${repositoryId || '1'}`,
      error.message || 'Unknown error',
      saveToDatabase || false,
      {
        endpoint: 'POST /api/scraper/repository',
        error: error.message
      }
    );

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
