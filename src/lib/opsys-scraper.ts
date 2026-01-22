import { BaseScraper, ScrapedData, ScraperConfig } from './base-scraper';
import * as cheerio from 'cheerio';

export class OpsysScraper extends BaseScraper {
  constructor() {
    const config: ScraperConfig = {
      type: 'opsys',
      baseUrl: 'https://phonedb.net',
      urlTemplate: 'https://phonedb.net/index.php?m=opsys&id={id}&d=detailed_specs',
      defaultId: '1'
    };
    super(config);
  }

  protected parseData(html: string): ScrapedData {
    const $ = cheerio.load(html);

    const data: ScrapedData = {
      name: '',
      sections: []
    };

    // Check for "not found" indicators in the page content
    const pageText = $('body').text().toLowerCase();
    const hasNotFoundIndicators = pageText.includes('not found') ||
                                  pageText.includes('no data') ||
                                  pageText.includes('opsys not found') ||
                                  pageText.includes('no specifications') ||
                                  $('table[style*="width : 98%"]').length === 0;

    // Early detection for obvious "not found" cases
    if (hasNotFoundIndicators) {
      console.warn('WARNING: Opsys not found indicators detected on page');
      data.notFound = true;
      data.reason = 'Opsys specifications not available on phonedb.net';
      data.name = 'Opsys Not Found';
      return data;
    }

    // Get name from h1
    const h1 = $('h1').first();
    if (h1.length > 0) {
      data.name = h1.text().trim();
      // Remove common suffixes if present
      data.name = data.name.replace(/\s*Detailed Tech Specs\s*$/i, '');
    }

    // Get main image if available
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

    // Get features if available
    data.features = [];
    $('a[href^=#] img').each((_, element) => {
      const img = $(element);
      data.features!.push({
        src: img.attr('src') || '',
        alt: img.attr('alt') || '',
        title: img.attr('title') || ''
      });
    });

    // Extract sections using table-based approach with opsys-specific section keywords
    const tables = $('table[style*="width : 98%"]');

    let currentSection: { name: string; items: Array<{ key: string; value: string }> } | null = null;

    tables.each((tableIndex, table) => {
    const rows = $(table).find('tr');

    rows.each((rowIndex, row) => {
      const cells = $(row).find('td');

        // Check for section headers in colspan cells
        const colspanTd = cells.filter('[colspan]');
        if (colspanTd.length > 0) {
          const cellText = colspanTd.text().trim();

          // Check if this looks like a section header (opsys-specific keywords)
          const sectionKeywords = [
            'General Attributes', 'Platform', 'Hardware Environment', 'Additional Information',
            'Geographical Attributes', 'Datasheet Attributes', 'Generel Characteristics',
            'Architecture', 'Buses', 'Technology and Packaging', 'Graphical Subsystem',
            'Cellular Communication', 'Communication Interfaces', 'Satellite Navigation'
          ];
          const foundSection = sectionKeywords.find(keyword => cellText.includes(keyword + ':'));

          if (foundSection) {

            if (currentSection !== null && currentSection.items.length > 0) {
              data.sections.push(currentSection);
            }
            currentSection = {
              name: foundSection,
              items: []
            };
          } else if (currentSection !== null && cellText.length > 10) {
            // Check if this is description content (long text that contains "Description:")
            if (cellText.includes('Description:') && !cellText.includes('adsbygoogle')) {
              // Extract description content
              const descriptionText = cellText.replace(/^.*Description:\s*/, '').trim();
              if (descriptionText.length > 10) {
                (currentSection as any).items.push({
                  key: 'Description',
                  value: descriptionText
                });
              }
            }
          }
        } else if (cells.length === 2 && currentSection !== null) {
          // Regular data rows
          let key = cells.eq(0).text().trim();
          key = key.replace(/:$/, ''); // Remove trailing colon

          let value = '';
          const cellContent = cells.eq(1);

          // Get the full cell text first (handles cases where text is outside links)
          value = cellContent.text().trim();

          // Handle special link cases - find links with meaningful content
          const links = cellContent.find('a');
          let meaningfulLink: cheerio.Cheerio | null = null;

          // First try to find a link with "Download File" text
          links.each((_, linkElem) => {
            const linkText = $(linkElem).text().trim();
            if (linkText.includes('Download File')) {
              meaningfulLink = $(linkElem);
              return false; // break out of each loop
            }
          });

          // If no download link, find a link with "URL" text
          if (!meaningfulLink) {
            links.each((_, linkElem) => {
              const $link = $(linkElem);
              const linkText = $link.text().trim();
              if (linkText === 'URL') {
                meaningfulLink = $link;
                return false; // break out of each loop
              }
            });
          }

          // If no specific link found, use the first link with href
          if (!meaningfulLink) {
            links.each((_, linkElem) => {
              const $link = $(linkElem);
              if ($(linkElem).attr('href')) {
                meaningfulLink = $(linkElem);
                return false; // break out of each loop
              }
            });
          }

          if (meaningfulLink && (meaningfulLink as any).length > 0) {
            const linkText = (meaningfulLink as any).text().trim();
            const href = (meaningfulLink as any).attr('href');

            if (linkText.includes('Download File')) {
              value = href || linkText;
            } else if (linkText === 'URL' && href) {
              value = href;
            }
            // For other cases, keep the full cell text (which includes link text if present)
          }

          // Remove info icon text if present
          const infoIcon = cellContent.find('img[src*="info_gray.gif"]');
          if (infoIcon.length > 0 && value.endsWith(infoIcon.attr('alt') || '')) {
            value = value.slice(0, -((infoIcon.attr('alt') || '').length)).trim();
          }

          // Clean up value
          value = value.replace(/\s+/g, ' ').trim();

          if (key && value && value !== '') {
            currentSection.items.push({ key, value });
          }
        }
      });
    });

    // Add the last section if it exists
    if (currentSection !== null) {
      const section = currentSection as {
        name: string;
        items: Array<{ key: string; value: string }>;
      };
      if (section.items.length > 0) {
        data.sections.push(section);
      }
    }

    // Final check: If no sections were found, this is likely a "not found" opsys
    if (data.sections.length === 0) {
      console.warn('WARNING: No specification sections found for opsys - treating as not found');
      data.notFound = true;
      data.reason = 'No specification data available for this opsys';
      data.name = data.name || 'Opsys Not Found';
    }

    return data;
  }
}