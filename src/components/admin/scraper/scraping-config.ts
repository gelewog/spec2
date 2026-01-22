import { ScrapingTypeConfig } from './types';

export const SCRAPING_TYPES: ScrapingTypeConfig[] = [
  {
    type: 'devices',
    label: 'Devices',
    apiEndpoint: '/api/scraper/devices',
    idParam: 'deviceId',
    defaultId: '7750',
    icon: '📱',
    description: 'Scrape device specifications, features, and images'
  },
  {
    type: 'repository',
    label: 'Repository',
    apiEndpoint: '/api/scraper/repository',
    idParam: 'repositoryId',
    defaultId: '1',
    icon: '📚',
    description: 'Scrape repository information and details'
  },
  {
    type: 'opsys',
    label: 'Operating Systems',
    apiEndpoint: '/api/scraper/opsys',
    idParam: 'opsysId',
    defaultId: '1',
    icon: '💻',
    description: 'Scrape operating system specifications'
  },
  {
    type: 'processor',
    label: 'Processors',
    apiEndpoint: '/api/scraper/processor',
    idParam: 'processorId',
    defaultId: '1',
    icon: '⚙️',
    description: 'Scrape processor specifications and features'
  },
  {
    type: 'vendor',
    label: 'Vendors',
    apiEndpoint: '/api/scraper/vendor',
    idParam: 'vendorId',
    defaultId: '1',
    icon: '🏢',
    description: 'Scrape vendor information and details'
  }
];

export const getScrapingTypeConfig = (type: string): ScrapingTypeConfig | undefined => {
  return SCRAPING_TYPES.find(config => config.type === type);
};

export const getDefaultScrapingType = (): ScrapingTypeConfig => {
  return SCRAPING_TYPES[0]; // Default to devices
};