import { NextResponse } from 'next/server';
import { DeviceScraper } from '@/lib/device-scraper';
import { OpsysScraper } from '@/lib/opsys-scraper';
import { VendorScraper } from '@/lib/vendor-scraper';
import { ProcessorScraper } from '@/lib/processor-scraper';
import { RepositoryScraper } from '@/lib/repository-scraper';
import { DeviceImageService } from '@/lib/services/device-image-service';
import { DeviceDataService } from '@/lib/services/device-data-service'; // Used internally by DeviceScraper
import { OpsysDataService } from '@/lib/services/opsys-data-service';
import { VendorDataService } from '@/lib/services/vendor-data-service';
import { ProcessorDataService } from '@/lib/services/processor-data-service';
import { RepositoryDataService } from '@/lib/services/repository-data-service';
import { logDeviceScraped, logDeviceScrapingFailed, logOpsysScraped, logOpsysScrapingFailed, logVendorScraped, logVendorScrapingFailed, logProcessorScraped, logProcessorScrapingFailed, logRepositoryScraped, logRepositoryScrapingFailed } from '@/lib/scraping-logs';

// WebSocket server removed - using console logging for now

// Helper function to convert sections to specs string (same as DeviceDataService)
function sectionsToSpecsString(sections: any[]): string {
  return sections
    .map(section =>
      `${section.name}:\n${section.items?.map((item: any) => `  ${item.key}: ${item.value}`).join('\n') || ''}`
    )
    .join('\n\n');
}

// Type configurations for each scraper
const TYPE_CONFIGS = {
  devices: {
    paramName: 'deviceId',
    scraperClass: DeviceScraper,
    hasImageFeatures: true,
    logScraped: logDeviceScraped,
    logScrapingFailed: logDeviceScrapingFailed,
    sectionNamePrefix: '' // No prefix - unified tables
  },
  opsys: {
    paramName: 'opsysId',
    scraperClass: OpsysScraper,
    hasImageFeatures: false,
    logScraped: logOpsysScraped,
    logScrapingFailed: logOpsysScrapingFailed,
    sectionNamePrefix: '' // No prefix - unified tables
  },
  vendor: {
    paramName: 'vendorId',
    scraperClass: VendorScraper,
    hasImageFeatures: false,
    logScraped: logVendorScraped,
    logScrapingFailed: logVendorScrapingFailed,
    sectionNamePrefix: '' // No prefix - unified tables
  },
  processor: {
    paramName: 'processorId',
    scraperClass: ProcessorScraper,
    hasImageFeatures: false,
    logScraped: logProcessorScraped,
    logScrapingFailed: logProcessorScrapingFailed,
    sectionNamePrefix: '' // No prefix - unified tables
  },
  repository: {
    paramName: 'repositoryId',
    scraperClass: RepositoryScraper,
    hasImageFeatures: false,
    logScraped: logRepositoryScraped,
    logScrapingFailed: logRepositoryScrapingFailed,
    sectionNamePrefix: '' // Repository keeps prefix for uniqueness
  }
};

export async function GET(request: Request, { params }: { params: Promise<{ type: string }> }) {
  try {
    const resolvedParams = await params;
    const type = resolvedParams.type as keyof typeof TYPE_CONFIGS;

    if (!TYPE_CONFIGS[type]) {
      return NextResponse.json(
        { success: false, error: `Unknown scraper type: ${type}` },
        { status: 400 }
      );
    }

    const config = TYPE_CONFIGS[type];
    const { searchParams } = new URL(request.url);

    // Extract parameters based on type
    const itemId = searchParams.get(config.paramName) || (config.paramName === 'deviceId' ? '7750' : '1');
    const saveToDatabase = searchParams.get('saveToDatabase') !== 'false';
    const isSessionRequest = searchParams.get('session') === 'true'; // Flag for session-based requests

    // Device-specific parameters
    const downloadGallery = searchParams.get('gallery') === 'true';
    const downloadMainImage = searchParams.get('mainImage') === 'true';

    const scraper = new config.scraperClass();

    // Track scraping time and log attempt
    const scrapeStartTime = Date.now();
    let scrapedData;

    try {
      scrapedData = await scraper.scrapeData(itemId);
    } catch (scrapingError) {
      // Log scraping failure - ONLY for manual requests (not session)
      if (!isSessionRequest) {
        await config.logScrapingFailed(
          `${type.charAt(0).toUpperCase() + type.slice(1)} API (Manual Test)`,
          parseInt(itemId),
          `${type.charAt(0).toUpperCase() + type.slice(1)} ${itemId}`,
          scrapingError instanceof Error ? scrapingError.message : 'Unknown scraping error',
          saveToDatabase,
          {
            endpoint: `GET /api/scraper/${type}`,
            saveToDatabase
          }
        );
      }
      throw scrapingError;
    }

    // Save to database based on parameter (skip if not found)
    const scrapedDataAny = scrapedData as any;
    const shouldSaveToDatabase = saveToDatabase && !scrapedDataAny.notFound;

    // Save to main entity table and section tables
    let savedItem;

    if (shouldSaveToDatabase) {
      if (type === 'devices') {
        // For devices, use the scraper which calls DeviceDataService
        savedItem = await scraper.saveToDatabase(scrapedData, itemId);
      } else {
        // For other types, save to main entity table first, then sections
        try {
          // Convert sections to specs string (same as devices)
          const specsString = sectionsToSpecsString(scrapedData.sections || []);

          // Save to main entity table
          if (type === 'opsys') {
            const opsysService = new OpsysDataService();
            const opsysData = opsysService.validateOpsysData({
              opsysId: itemId,
              name: scrapedData.name,
              type: 'Unknown', // Will be extracted in service
              version: '',
              specs: specsString // Include full specs data
            });
            savedItem = await opsysService.saveOpsysRecord(itemId, opsysData);
          } else if (type === 'vendor') {
            const vendorService = new VendorDataService();
            const vendorData = vendorService.validateVendorData({
              vendorId: itemId,
              name: scrapedData.name,
              type: '', // Will be extracted in service
              specs: specsString // Include full specs data
            });
            savedItem = await vendorService.saveVendorRecord(itemId, vendorData);
          } else if (type === 'processor') {
            const processorService = new ProcessorDataService();
            const processorData = processorService.validateProcessorData({
              processorId: itemId,
              name: scrapedData.name,
              manufacturer: '', // Will be extracted in service
              type: '', // Will be extracted in service
              specs: specsString // Include full specs data
            });
            savedItem = await processorService.saveProcessorRecord(itemId, processorData);
          } else if (type === 'repository') {
            const repositoryService = new RepositoryDataService();
            const repositoryData = repositoryService.validateRepositoryData({
              repositoryId: itemId,
              name: scrapedData.name,
              type: '', // Will be extracted in service
              specs: specsString // Include full specs data
            });
            savedItem = await repositoryService.saveRepositoryRecord(itemId, repositoryData);
          }

          // Then save sections using scraper (BaseScraper.saveToDatabase)
          await scraper.saveToDatabase(scrapedData, itemId);

        } catch (entitySaveError) {
          // Fallback to just saving sections
          savedItem = await scraper.saveToDatabase(scrapedData, itemId);
        }
      }
    }

    // Device-specific: Background processing for image downloads
    const mainImageDownloadResult: any = null;
    const galleryDownloadResult: any = null;

    if (config.hasImageFeatures && downloadMainImage && scrapedData.main_image?.src) {
      const imageService = new DeviceImageService();
      // Fire-and-forget: don't await, let it run in background
      setImmediate(async () => {
        try {
          const mainImage = scrapedData.main_image!;
          await imageService.downloadMainImage(itemId, mainImage.src);
        } catch (mainImageError) {
          // Background download failed, but don't log to console
        }
      });
    }

    if (config.hasImageFeatures && downloadGallery && scrapedData.gallery && scrapedData.gallery.length > 0) {
      const imageService = new DeviceImageService();
      // Fire-and-forget: don't await, let it run in background
      setImmediate(async () => {
        try {
          await imageService.downloadGalleryImages(itemId, scrapedData.gallery as Array<{src: string, alt: string}>);
        } catch (galleryError) {
          // Background download failed, but don't log to console
        }
      });
    }

    // Calculate duration and log success (only for manual tests, not session requests)
    const scrapeDuration = Date.now() - scrapeStartTime;
    if (!isSessionRequest) {
      // Handle not found status specially
      if ((scrapedData as any).notFound) {
        await config.logScrapingFailed(
          `${type.charAt(0).toUpperCase() + type.slice(1)} API (Not Found)`,
          parseInt(itemId),
          scrapedData.name,
          (scrapedData as any).reason || 'Device specifications not available',
          false, // Don't save to database for not found
          {
            endpoint: `GET /api/scraper/${type}`,
            status: 'not_found',
            reason: (scrapedData as any).reason
          }
        );
      } else {
        // ONLY log to database for manual requests - session requests are handled by ScrapingManager
        await config.logScraped(
          `${type.charAt(0).toUpperCase() + type.slice(1)} API (Manual Test)`,
          parseInt(itemId),
          scrapedData.name,
          scrapeDuration,
          saveToDatabase,
          {
            endpoint: `GET /api/scraper/${type}`,
            saveToDatabase,
            ...(config.hasImageFeatures && {
              downloadGallery,
              galleryImagesDownloaded: galleryDownloadResult?.downloaded || 0,
              featuresCount: scrapedData.features?.length || 0,
              mainImageDownloading: downloadMainImage,
              galleryDownloading: downloadGallery
            }),
            sectionsCount: scrapedData.sections?.length || 0,
            ...(saveToDatabase && savedItem ? { databaseId: savedItem.id } : {})
          }
        );
      }
    }

    // Apply delay from advanced settings before processing next item
    try {
      const { getScrapingSettingsAsObject } = await import('@/lib/database/advanced_settings');
      const advancedSettings = await getScrapingSettingsAsObject();

      const delaySeconds = advancedSettings?.delay || 6; // Default 6 seconds
      const delayMs = delaySeconds * 1000;

      await new Promise(resolve => setTimeout(resolve, delayMs));

    } catch (delayError) {
      // Fallback delay of 3 seconds
      await new Promise(resolve => setTimeout(resolve, 3000));
    }

    // WebSocket notifications removed for now - focus on core scraping functionality
    console.log(` Scraping completed for ${type} ${itemId} in ${scrapeDuration}ms`);

    // Broadcast real-time log update to UI via Server-Sent Events or WebSocket
    // ONLY for manual requests - session requests are handled by ScrapingManager
    if (!isSessionRequest && typeof globalThis !== 'undefined' && (globalThis as any).scrapingEventEmitter) {
      try {
        const eventData = {
          id: `log-api-${type}-${itemId}-${Date.now()}`,
          time: Date.now(),
          level: 'success' as const,
          source: 'scraper',
          type: type,
          message: `Successfully scraped ${scrapedData.name}`,
          item_id: parseInt(itemId),
          item_name: scrapedData.name,
          duration: scrapeDuration,
          isSkeleton: false
        };

        const event = new CustomEvent('scraping-log-update', { detail: eventData });
        (globalThis as any).scrapingEventEmitter.dispatchEvent(event);
      } catch (broadcastError) {
        // Failed to broadcast event, but don't log to console
      }
    }

    // Build response based on type
    const response = buildResponse(type, config, scrapedData, savedItem, itemId, downloadMainImage, downloadGallery, shouldSaveToDatabase);

    return NextResponse.json(response);

  } catch (error: any) {
    const resolvedParams = await params;
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        details: `Failed to scrape ${resolvedParams.type} specifications`
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ type: string }> }) {
  let itemId: string | undefined;
  let saveToDatabase = false;

  try {
    const resolvedParams = await params;
    const type = resolvedParams.type as keyof typeof TYPE_CONFIGS;

    if (!TYPE_CONFIGS[type]) {
      return NextResponse.json(
        { success: false, error: `Unknown scraper type: ${type}` },
        { status: 400 }
      );
    }

    const config = TYPE_CONFIGS[type];
    const body = await request.json();
    const params_data = body;

    itemId = params_data[config.paramName];
    saveToDatabase = params_data.saveToDatabase || false;

    const scraper = new config.scraperClass();

    // Scrape data
    const scrapedData = await scraper.scrapeData(itemId || (config.paramName === 'deviceId' ? '7750' : '1'));

    let savedToDatabase = false;

    // Save based on parameter
    if (saveToDatabase) {
      const savedItem = await scraper.saveToDatabase(scrapedData, itemId || (config.paramName === 'deviceId' ? '7750' : '1'));
      savedToDatabase = true;
    }

    // REMOVED: Log success for POST requests to prevent double logging
    // POST requests are manual API calls, but we remove this to avoid conflicts

    return NextResponse.json({
      success: true,
      message: `${type.charAt(0).toUpperCase() + type.slice(1)} specifications scraping completed successfully${savedToDatabase ? ' and saved to database' : ''}`,
      data: {
        [config.paramName]: itemId || (config.paramName === 'deviceId' ? '7750' : '1'),
        [`${type}Name`]: scrapedData.name,
        featuresCount: scrapedData.features?.length || 0,
        sectionsCount: scrapedData.sections?.length || 0,
        savedToDatabase,
        savedToFiles: false
      }
    });

  } catch (error: any) {
    const resolvedParams = await params;
    const type = resolvedParams.type as keyof typeof TYPE_CONFIGS;
    const config = TYPE_CONFIGS[type];

    // Log scraping failure
    await config.logScrapingFailed(
      `${type.charAt(0).toUpperCase() + type.slice(1)} API (POST)`,
      parseInt(itemId || (config.paramName === 'deviceId' ? '7750' : '1')),
      `${type.charAt(0).toUpperCase() + type.slice(1)} ${itemId || (config.paramName === 'deviceId' ? '7750' : '1')}`,
      error.message || 'Unknown error',
      saveToDatabase || false,
      {
        endpoint: `POST /api/scraper/${type}`,
        error: error.message
      }
    );

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

function buildResponse(type: string, config: any, scrapedData: any, savedItem: any, itemId: string, downloadMainImage: boolean, downloadGallery: boolean, saveToDatabase: boolean) {
  // Transform gallery URLs to big image paths for response (device-specific)
  const transformedGallery = scrapedData.gallery?.map((img: any) => ({
    src: img.src.replace('/gallery/', '/gallery/big/'),
    alt: img.alt
  })) || [];

  // Check if data was not found
  const scrapedDataAny = scrapedData as any;
  const dataFound = !scrapedDataAny.notFound;

  // Common response structure
  const baseResponse: any = {
    success: true,
    dataFound,
    message: scrapedDataAny.notFound
      ? `${type.charAt(0).toUpperCase() + type.slice(1)} data not found on source website`
      : `${type.charAt(0).toUpperCase() + type.slice(1)} ${scrapedData.name} scraped${saveToDatabase ? ' and saved to database' : ' (data not saved to database)'}${config.hasImageFeatures && downloadMainImage ? ', main image downloading in background' : ''}${config.hasImageFeatures && downloadGallery ? ', gallery images downloading in background' : ''}`,
    data: {
      ...(saveToDatabase && savedItem ? { id: savedItem.id } : {}),
      [config.paramName.replace('Id', 'Id')]: parseInt(itemId),
      name: scrapedDataAny.notFound ? scrapedData.name : (saveToDatabase && savedItem ? savedItem.name : scrapedData.name),
      [type + 'Name']: scrapedDataAny.notFound ? scrapedData.name : (saveToDatabase && savedItem ? savedItem.name : scrapedData.name),
      status: scrapedDataAny.notFound ? "not_found" : (saveToDatabase ? "database" : "scraped"),
      reason: scrapedDataAny.notFound ? scrapedDataAny.reason : undefined,
      featuresCount: scrapedData.features?.length || 0,
      sectionsCount: scrapedData.sections?.length || 0,
      savedToDatabase: saveToDatabase && !scrapedDataAny.notFound, // Don't save not found data
      savedToFiles: false,
      sections: scrapedData.sections ? scrapedData.sections.map((section: any) => {
        // Apply section name transformation
        const transformedName = section.name
          .toLowerCase()
          .replace(/:/g, '')
          .replace(/[^a-z0-9]/g, ' ')
          .trim();

        return {
          name: type === 'repository' ? `repository_${transformedName}` : `${config.sectionNamePrefix}${transformedName}`,
          itemsCount: section.items ? section.items.length : 0,
          preview: section.items ? section.items.slice(0, 3).map((item: any) => ({
            key: item.key,
            value: item.value
          })) : []
        };
      }) : [],
      ...(saveToDatabase && savedItem ? { createdAt: savedItem.createdAt } : {})
    }
  };

  // Add type-specific fields
  if (type === 'devices') {
    baseResponse.data.galleryCount = scrapedData.gallery?.length || 0;
    baseResponse.data.mainImageDownloading = downloadMainImage;
    baseResponse.data.galleryDownloading = downloadGallery;
    baseResponse.data.mainImage = scrapedData.main_image || (saveToDatabase && savedItem ? { src: savedItem.imageUrl, alt: savedItem.name } : null);
    baseResponse.data.features = scrapedData.features || [];
    baseResponse.data.gallery = transformedGallery;
    if (saveToDatabase && savedItem) {
      baseResponse.data.brand = savedItem.brand;
      baseResponse.data.model = savedItem.model;
    }
  } else if (type === 'opsys' || type === 'vendor' || type === 'processor') {
    if (saveToDatabase && savedItem) {
      baseResponse.data.type = savedItem.type;
    }
  }

  return baseResponse;
}