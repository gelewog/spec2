import React from 'react';

if (process.env.NODE_ENV === 'development') {
  import('@welldone-software/why-did-you-render').then((whyDidYouRender) => {
    whyDidYouRender.default(React, {
      trackAllPureComponents: true,
      trackHooks: false, // Disable hook tracking globally to prevent hook order violations
      logOnDifferentValues: true,
      include: [
        /^Dashboard/, // Track all components starting with Dashboard
        /^Scraping/, // Track all scraping-related components
        /^Device/, // Track device-related components
        /^Api/, // Track API-related components
        // Add more patterns as needed
      ],
      exclude: [
        /^Toast/, // Exclude toast components
        /^Modal/, // Exclude modal overlays
        /^Tooltip/, // Exclude tooltips
        /^Popover/, // Exclude popovers
        /^WebScraperManagementPage/, // Exclude this component that's causing hook tracking issues
        /^AppRouterAnnouncer/, // Exclude Next.js AppRouterAnnouncer to prevent hook order violations
      ],
    });
  });
}
