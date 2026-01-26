import { NextResponse } from 'next/server';
import { ScraperAPIService } from '@/lib/services/scraper-api-service';
import { createApiHandlerWithParams } from '@/lib/middleware/error-handler';
import { ipRateLimiter } from '@/lib/middleware/rate-limiter';
import { ScrapingType, ScrapingParams } from '@/lib/types/scraper';
import { ValidationError } from '@/lib/errors/scraper-errors';

// Initialize service (singleton pattern untuk performa)
const scraperService = new ScraperAPIService();

// OPTIMIZED: Pre-computed parameter mapping untuk performa
const PARAM_CONFIGS: Record<ScrapingType, string> = {
  devices: 'deviceId',
  opsys: 'opsysId',
  vendor: 'vendorId',
  processor: 'processorId',
  repository: 'repositoryId',
  system: 'systemId',
  database: 'databaseId',
  cache: 'cacheId',
  images: 'imageId'
} as const;

/**
 * OPTIMIZED: Helper function untuk extract parameters dari request
 */
function extractScrapingParams(type: ScrapingType, source: URLSearchParams | any): ScrapingParams {
  const paramName = PARAM_CONFIGS[type];
  const itemId = source instanceof URLSearchParams
    ? source.get(paramName) || source.get('id') || source.get('itemId')
    : source[paramName] || source.id || source.itemId;

  if (!itemId) {
    throw new ValidationError('itemId', `missing - expected parameter: ${paramName}, 'id', or 'itemId'`);
  }

  const getBooleanValue = (key: string): boolean => {
    const value = source instanceof URLSearchParams ? source.get(key) : source[key];
    return value === true || value === 'true';
  };

  const getBooleanValueNegated = (key: string): boolean => {
    const value = source instanceof URLSearchParams ? source.get(key) : source[key];
    return value !== false && value !== 'false';
  };

  return {
    itemId: String(itemId),
    saveToDatabase: getBooleanValueNegated('saveToDatabase'),
    downloadGallery: getBooleanValue('gallery'),
    downloadMainImage: getBooleanValue('mainImage'),
    isSessionRequest: getBooleanValue('session')
  };
}

/**
 * OPTIMIZED: Helper function untuk build response berdasarkan type
 */
function buildResponse(type: ScrapingType, result: any, paramName: string, isSimplified: boolean = false) {
  const baseResponse: any = {
    success: result.success,
    dataFound: !result.data?.notFound,
    message: result.data?.notFound
      ? `${type.charAt(0).toUpperCase() + type.slice(1)} data not found on source website`
      : `${type.charAt(0).toUpperCase() + type.slice(1)} ${result.data?.name} scraped${result.metadata.databaseSaved ? ' and saved to database' : ' (data not saved to database)'}${result.metadata.mainImageDownloaded ? ', main image downloading in background' : ''}${(result.metadata.galleryImagesDownloaded || 0) > 0 ? ', gallery images downloading in background' : ''}`,
    data: {
      ...(result.metadata.databaseSaved && result.data ? { id: (result.data as any).id } : {}),
      [paramName]: parseInt(result.data?.itemId || '0'),
      name: result.data?.notFound ? result.data.name : result.data?.name,
      [`${type.slice(0, -1)}Name`]: result.data?.notFound ? result.data.name : result.data?.name,
      status: result.data?.notFound ? "not_found" : (result.metadata.databaseSaved ? "database" : "scraped"),
      reason: result.data?.notFound ? (result.data as any).reason : undefined,
      featuresCount: result.data?.features?.length || 0,
      sectionsCount: result.data?.sections?.length || 0,
      savedToDatabase: result.metadata.databaseSaved,
      savedToFiles: false,
      sections: result.data?.sections ? result.data.sections.map((section: any) => ({
        name: type === 'repository' ? `repository_${section.name.toLowerCase().replace(/:/g, '').replace(/[^a-z0-9]/g, ' ').trim()}` : `${section.name.toLowerCase().replace(/:/g, '').replace(/[^a-z0-9]/g, ' ').trim()}`,
        itemsCount: section.items ? section.items.length : 0,
        preview: section.items ? section.items.slice(0, 3).map((item: any) => ({
          key: item.key,
          value: item.value
        })) : []
      })) : [],
      ...(result.metadata.databaseSaved ? { createdAt: new Date().toISOString() } : {})
    }
  };

  // Add type-specific fields
  if (type === 'devices' && !isSimplified) {
    baseResponse.data.galleryCount = result.data?.gallery?.length || 0;
    baseResponse.data.mainImageDownloading = result.metadata.mainImageDownloaded;
    baseResponse.data.galleryDownloading = (result.metadata.galleryImagesDownloaded || 0) > 0;
    baseResponse.data.mainImage = result.data?.main_image || null;
    baseResponse.data.features = result.data?.features || [];
    baseResponse.data.gallery = result.data?.gallery?.map((img: any) => ({
      src: img.src.replace('/gallery/', '/gallery/big/'),
      alt: img.alt
    })) || [];
  }

  return baseResponse;
}

/**
 * OPTIMIZED: GET handler - Main scraping endpoint dengan helper functions
 */
export const GET = createApiHandlerWithParams(async (request: Request, params: Promise<{ type: string }>) => {
  // Rate limiting
  await ipRateLimiter.enforceLimit(request.url);

  const resolvedParams = await params;
  const type = resolvedParams.type as ScrapingType;
  const { searchParams } = new URL(request.url);

  // OPTIMIZED: Extract parameters menggunakan helper function
  const scrapingParams = extractScrapingParams(type, searchParams);

  // Execute scraping
  const result = await scraperService.handleScrapingRequest(type, scrapingParams);

  // OPTIMIZED: Build response menggunakan helper function
  const response = buildResponse(type, result, PARAM_CONFIGS[type]);

  return NextResponse.json(response);
});

/**
 * OPTIMIZED: POST handler - Alternative scraping endpoint dengan helper functions
 */
export const POST = createApiHandlerWithParams(async (request: Request, params: Promise<{ type: string }>) => {
  // Rate limiting
  await ipRateLimiter.enforceLimit(request.url);

  const resolvedParams = await params;
  const type = resolvedParams.type as ScrapingType;
  const body = await request.json();

  // OPTIMIZED: Extract parameters menggunakan helper function
  const scrapingParams = extractScrapingParams(type, body);

  // Execute scraping
  const result = await scraperService.handleScrapingRequest(type, scrapingParams);

  // OPTIMIZED: Build simplified response untuk POST
  const response = buildResponse(type, result, PARAM_CONFIGS[type], true);

  return NextResponse.json(response);
});
