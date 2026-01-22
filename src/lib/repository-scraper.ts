import { BaseScraper, ScrapedData, ScraperConfig } from './base-scraper';
import * as cheerio from 'cheerio';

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
    const $ = cheerio.load(html);

    const data: ScrapedData = {
      name: '',
      sections: []
    };

    // Check for "not found" indicators in the page content
    const pageText = $('body').text().toLowerCase();
    const hasNotFoundIndicators = pageText.includes('not found') ||
                                  pageText.includes('no data') ||
                                  pageText.includes('repository not found') ||
                                  pageText.includes('no specifications') ||
                                  $('table[style*="width : 98%"]').length === 0;

    // Early detection for obvious "not found" cases
    if (hasNotFoundIndicators) {
      console.warn('WARNING: Repository not found indicators detected on page');
      data.notFound = true;
      data.reason = 'Repository specifications not available on phonedb.net';
      data.name = 'Repository Not Found';
      return data;
    }

    // Try multiple sources for repository name
    // First try h1
    const h1 = $('h1').first();
    if (h1.length > 0) {
      data.name = h1.text().trim();
    }

    // If no h1, try other common selectors for repository pages
    if (!data.name) {
      // Try title tag
      const title = $('title').text().trim();
      if (title) {
        // Extract name from title (remove site name suffix)
        data.name = title.replace(/\s*-\s*PhoneDB\s*$/i, '').trim();
      }
    }

    if (!data.name) {
      // Try finding repository name in specific divs or spans
      const nameSelectors = [
        '.repository-name',
        '.item-name',
        '[class*="name"]',
        'h2',
        'h3',
        '.title'
      ];

      for (const selector of nameSelectors) {
        const element = $(selector).first();
        if (element.length > 0) {
          const text = element.text().trim();
          if (text && text.length > 3) { // Must be reasonably long
            data.name = text;
            break;
          }
        }
      }
    }

    // If still no name, try extracting from URL or use fallback
    if (!data.name) {
      // Fallback: construct name from repository ID
      const urlMatch = html.match(/repository\/(\d+)/);
      if (urlMatch) {
        data.name = `Repository ${urlMatch[1]}`;
      } else {
        data.name = 'Unnamed Repository';
      }
    }

    // Remove common suffixes if present
    data.name = data.name.replace(/\s*Detailed Tech Specs\s*$/i, '');

     // console.log(`📋 Repository name extracted: "${data.name}"`); //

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

    // Extract sections using table-based approach with repository-specific section keywords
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
          // Check if this looks like a section header
          const sectionKeywords = [
            'General Attributes', 'Additional Information', 'Geographical Attributes', 'Datasheet Attributes',
            'Generel Characteristics', 'Architecture', 'Buses', 'Technology and Packaging',
            'Graphical Subsystem', 'Cellular Communication', 'Communication Interfaces',
            'Satellite Navigation', 'Software Environment', 'Firmware', 'Repository',
            'General characteristics', 'Physical attributes', 'Software environment'
          ];
          const foundSection = sectionKeywords.find(keyword => cellText.includes(keyword) || cellText.includes(keyword.toLowerCase()));

          if (foundSection) {

            if (currentSection !== null && currentSection.items.length > 0) {
              data.sections.push(currentSection);
            }
            currentSection = {
              name: foundSection,
              items: []
            };
          } else if (currentSection && cellText.length > 10) {
            // Check if this is description content (long text that contains "Description:")
            if (cellText.includes('Description:') && !cellText.includes('adsbygoogle')) {
              // Extract description content
              const descriptionText = cellText.replace(/^.*Description:\s*/, '').trim();
              if (descriptionText.length > 10) {
                currentSection.items.push({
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
            const $link = $(linkElem);
            const linkText = $link.text().trim();
            if (linkText.includes('Download File')) {
              meaningfulLink = $link;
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
              if ($link.attr('href')) {
                meaningfulLink = $link;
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

    // If no sections found with the table approach, try a more flexible approach
    if (data.sections.length === 0) {

      // Try to find any tables and extract data from them
      const allTables = $('table');

      allTables.each((tableIndex, table) => {
        const rows = $(table).find('tr');
        if (rows.length >= 2) { // At least header + 1 data row

          const sectionItems: Array<{ key: string; value: string }> = [];

          rows.each((rowIndex, row) => {
            const cells = $(row).find('td, th');
            if (cells.length === 2) {
              const key = cells.eq(0).text().trim().replace(/:$/, '');
              const value = cells.eq(1).text().trim();

              if (key && value && value.length > 0) {
                sectionItems.push({ key, value });
              }
            }
          });

          if (sectionItems.length > 0) {
            data.sections.push({
              name: `Repository Data ${tableIndex + 1}`,
              items: sectionItems
            });
          }
        }
      });

      // Final check: If no sections were found, this is likely a "not found" repository
      if (data.sections.length === 0) {
        console.warn('WARNING: No specification sections found for repository - treating as not found');
        data.notFound = true;
        data.reason = 'No specification data available for this repository';
        data.name = data.name || 'Repository Not Found';
      }
    }

    return data;
  }
}