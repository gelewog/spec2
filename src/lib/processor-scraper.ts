import { BaseScraper, ScrapedData, ScraperConfig } from './base-scraper';

export class ProcessorScraper extends BaseScraper {
  constructor() {
    const config: ScraperConfig = {
      type: 'processor',
      baseUrl: 'https://phonedb.net',
      urlTemplate: 'https://phonedb.net/index.php?m=processor&id={id}&d=detailed_specs',
      defaultId: '1'
    };
    super(config);
  }

  protected parseData(html: string): ScrapedData {
    return this.parseCommonData(html);
  }
}
