import { BaseScraper, ScrapedData, ScraperConfig } from './base-scraper';

export class RepositoryScraper extends BaseScraper {
  constructor() {
    const config: ScraperConfig = {
      type: 'repository',
      baseUrl: 'https://phonedb.net',
      urlTemplate: 'https://phonedb.net/index.php?m=repository&id={id}&d=detailed_specs',
      defaultId: '1'
    };
    super(config);
  }

  protected parseData(html: string): ScrapedData {
    return this.parseCommonData(html);
  }
}
