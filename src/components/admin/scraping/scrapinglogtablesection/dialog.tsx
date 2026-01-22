'use client';
import React, { useState, useEffect } from 'react';
import { Database, Info, Eye, RefreshCw, FileText, Clock, CheckCircle, XCircle, AlertTriangle, Code, Copy, Download, AlertTriangle as AlertIcon, ExternalLink, ChevronDown, ChevronRight, Table as TableIcon, X } from 'lucide-react';
import { TypeAnimation } from 'react-type-animation';
import { toast } from 'react-toastify';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import Prism from 'prismjs';
import 'prismjs/components/prism-json';
import 'prismjs/plugins/line-numbers/prism-line-numbers';
import 'prismjs/plugins/line-numbers/prism-line-numbers.css';
import 'prismjs/themes/prism-coy.css';

// Import modular tab components
import PreviewTab from './dialog/tabcontent/preview';
import TableTab from './dialog/tabcontent/table';
import StructureTab from './dialog/tabcontent/structure';

// Import scraping logs API types
interface ScrapingLogRecord {
  id: number;
  time: string;
  level: 'info' | 'warning' | 'error' | 'success';
  source: string;
  message: string;
  type: 'devices' | 'news' | 'images' | 'glossary';
  duration?: number | null;
  action?: any;
  item_id?: number | null;
  item_name?: string | null;
}

interface ScrapingLogWithDevice extends ScrapingLogRecord {
  isSkeleton?: boolean;
  rowClass?: string;
  deviceData?: any; // Store the actual scraped device data
}

interface ScrapingLogDialogProps {
  isDark: boolean;
  selectedLog: ScrapingLogWithDevice | null;
  showDetailsModal: boolean;
  setShowDetailsModal: (value: boolean) => void;
  handleRetryDevice: (deviceId: number) => Promise<void>;
  setSelectedDeviceForModal: (device: any) => void;
  setShowJsonModal: (value: boolean) => void;
  setShowTableModal: (value: boolean) => void;
}

export default function ScrapingLogDialog({
  isDark,
  selectedLog,
  showDetailsModal,
  setShowDetailsModal,
  handleRetryDevice,
  setSelectedDeviceForModal,
  setShowJsonModal,
  setShowTableModal,
}: ScrapingLogDialogProps) {
  const [apiData, setApiData] = useState<any>(null);
  const [sectionsData, setSectionsData] = useState<any>(null);
  const [featuresData, setFeaturesData] = useState<any>(null);
  const [isLoadingApiData, setIsLoadingApiData] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Accordion states for Preview tab
  const [isLiveApiDataPreviewExpanded, setIsLiveApiDataPreviewExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('accordion-live-api-preview-expanded');
      return saved !== null ? JSON.parse(saved) : true;
    }
    return true;
  });

  const [isScrapedDataPreviewExpanded, setIsScrapedDataPreviewExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('accordion-scraped-data-preview-expanded');
      return saved !== null ? JSON.parse(saved) : true;
    }
    return true;
  });

  const [isFallbackDataPreviewExpanded, setIsFallbackDataPreviewExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('accordion-fallback-data-preview-expanded');
      return saved !== null ? JSON.parse(saved) : true;
    }
    return true;
  });

  const [isFeaturesDataPreviewExpanded, setIsFeaturesDataPreviewExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('accordion-features-data-preview-expanded');
      return saved !== null ? JSON.parse(saved) : true;
    }
    return true;
  });

  // Accordion states for Structure tab
  const [isLiveDataStructureExpanded, setIsLiveDataStructureExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('accordion-live-data-structure-expanded');
      return saved !== null ? JSON.parse(saved) : true;
    }
    return true;
  });

  const [isScrapedDataStructureExpanded, setIsScrapedDataStructureExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('accordion-scraped-data-structure-expanded');
      return saved !== null ? JSON.parse(saved) : true;
    }
    return true;
  });

  const [isCompleteLogStructureExpanded, setIsCompleteLogStructureExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('accordion-complete-log-structure-expanded');
      return saved !== null ? JSON.parse(saved) : true;
    }
    return true;
  });

  const [isFeaturesStructureExpanded, setIsFeaturesStructureExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('accordion-features-structure-expanded');
      return saved !== null ? JSON.parse(saved) : true;
    }
    return true;
  });

  // Fetch API data based on log type and item_id
  const fetchApiData = async (log: ScrapingLogWithDevice) => {
    if (!log.item_id || !log.type) return null;

    try {
      // Determine API endpoints based on type
      const apiEndpoints: Record<string, { main: string; sections?: string; features?: string }> = {
        devices: {
          main: `/api/devices/${log.item_id}`,
          sections: `/api/devices/${log.item_id}/sections`,
          features: `/api/devices/${log.item_id}/features`
        },
        opsys: {
          main: `/api/opsys/${log.item_id}`,
          sections: `/api/opsys/${log.item_id}/sections`
        },
        vendor: {
          main: `/api/vendor/${log.item_id}`,
          sections: `/api/vendor/${log.item_id}/sections`
        },
        processor: {
          main: `/api/processor/${log.item_id}`,
          sections: `/api/processor/${log.item_id}/sections`
        },
        repository: {
          main: `/api/repository/${log.item_id}`,
          sections: `/api/repository/${log.item_id}/sections`
        }
      };

      const typeEndpoints = apiEndpoints[log.type];
      if (!typeEndpoints) return null;

      // Fetch main data with better error handling
      let mainData = null;
      try {
        const mainResponse = await fetch(typeEndpoints.main, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (mainResponse.ok) {
          mainData = await mainResponse.json();
          console.log(`API ${typeEndpoints.main} response:`, mainData);
        } else {
          console.warn(`API ${typeEndpoints.main} returned status ${mainResponse.status}: ${mainResponse.statusText}`);
          // Don't throw error for non-200 responses, just log and continue
        }
      } catch (networkError) {
        console.warn(`Network error fetching from ${typeEndpoints.main}:`, networkError);
        // Network errors (CORS, server down, etc.) - don't throw, just continue
      }

      // Fetch sections data
      let sectionsData = null;
      if (typeEndpoints.sections && mainData?.success) {
        try {
          const sectionsResponse = await fetch(typeEndpoints.sections, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });
          if (sectionsResponse.ok) {
            sectionsData = await sectionsResponse.json();
          }
        } catch (error) {
          console.warn(`Could not fetch sections for ${log.type}:`, error);
        }
      }

      // Fetch features data for devices
      let featuresData = null;
      if (log.type === 'devices' && typeEndpoints.features && mainData?.success) {
        try {
          const featuresResponse = await fetch(typeEndpoints.features, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });
          if (featuresResponse.ok) {
            featuresData = await featuresResponse.json();
          }
        } catch (error) {
          console.warn(`Could not fetch features for devices:`, error);
        }
      }

      return {
        main: mainData?.success ? (mainData[log.type] || mainData.data || mainData) : null,
        sections: sectionsData?.success ? sectionsData.sections : null,
        features: featuresData?.success ? featuresData.features : null
      };

    } catch (error) {
      console.error(`Error fetching API data for ${log.type}/${log.item_id}:`, error);
      return null;
    }
  };

  // Handle view details for logs with device data
  const handleViewLogDetails = async (log: ScrapingLogWithDevice) => {
    console.log('handleViewLogDetails called with log:', log);
    console.log('Log has item_id:', log.item_id, 'type:', log.type, 'action:', !!log.action);

    setApiData(null);
    setSectionsData(null);
    setFeaturesData(null);
    setApiError(null);
    setIsLoadingApiData(true);
    setShowDetailsModal(true);

    // Fetch API data if log has item_id and valid type
    if (log.item_id && ['devices', 'opsys', 'vendor', 'processor', 'repository'].includes(log.type)) {
      console.log(`Fetching API data for ${log.type}/${log.item_id}`);
      try {
        const apiResult = await fetchApiData(log);
        console.log('API fetch result:', apiResult);
        if (apiResult) {
          setApiData(apiResult.main);
          setSectionsData(apiResult.sections);
          setFeaturesData(apiResult.features);
          console.log('API data set successfully');
        } else {
          setApiError('Failed to load API data');
          console.warn('API fetch returned no result');
        }
      } catch (error) {
        setApiError('Error fetching API data');
        console.error('API fetch error:', error);
      }
    } else {
      console.warn('Skipping API fetch - missing item_id or invalid type:', { item_id: log.item_id, type: log.type });
    }

    setIsLoadingApiData(false);
  };

  // Effect to fetch data when selectedLog changes
  useEffect(() => {
    if (selectedLog && showDetailsModal) {
      handleViewLogDetails(selectedLog);
    }
  }, [selectedLog, showDetailsModal]);

  // Toggle handlers for Preview tab accordions
  const handleLiveApiDataPreviewToggle = (expanded: boolean) => {
    setIsLiveApiDataPreviewExpanded(expanded);
    if (typeof window !== 'undefined') {
      localStorage.setItem('accordion-live-api-preview-expanded', JSON.stringify(expanded));
    }
  };

  const handleScrapedDataPreviewToggle = (expanded: boolean) => {
    setIsScrapedDataPreviewExpanded(expanded);
    if (typeof window !== 'undefined') {
      localStorage.setItem('accordion-scraped-data-preview-expanded', JSON.stringify(expanded));
    }
  };

  const handleFallbackDataPreviewToggle = (expanded: boolean) => {
    setIsFallbackDataPreviewExpanded(expanded);
    if (typeof window !== 'undefined') {
      localStorage.setItem('accordion-fallback-data-preview-expanded', JSON.stringify(expanded));
    }
  };

  const handleFeaturesDataPreviewToggle = (expanded: boolean) => {
    setIsFeaturesDataPreviewExpanded(expanded);
    if (typeof window !== 'undefined') {
      localStorage.setItem('accordion-features-data-preview-expanded', JSON.stringify(expanded));
    }
  };

  // Toggle handlers for Structure tab accordions
  const handleLiveDataStructureToggle = (expanded: boolean) => {
    setIsLiveDataStructureExpanded(expanded);
    if (typeof window !== 'undefined') {
      localStorage.setItem('accordion-live-data-structure-expanded', JSON.stringify(expanded));
    }
  };

  const handleScrapedDataStructureToggle = (expanded: boolean) => {
    setIsScrapedDataStructureExpanded(expanded);
    if (typeof window !== 'undefined') {
      localStorage.setItem('accordion-scraped-data-structure-expanded', JSON.stringify(expanded));
    }
  };

  const handleCompleteLogStructureToggle = (expanded: boolean) => {
    setIsCompleteLogStructureExpanded(expanded);
    if (typeof window !== 'undefined') {
      localStorage.setItem('accordion-complete-log-structure-expanded', JSON.stringify(expanded));
    }
  };

  const handleFeaturesStructureToggle = (expanded: boolean) => {
    setIsFeaturesStructureExpanded(expanded);
    if (typeof window !== 'undefined') {
      localStorage.setItem('accordion-features-structure-expanded', JSON.stringify(expanded));
    }
  };

  // Custom hook for PrismJS highlighting
  const usePrismHighlight = (code: string, language: string) => {
    const [highlightedCode, setHighlightedCode] = useState<string>('');

    useEffect(() => {
      if (code && Prism) {
        const highlighted = Prism.highlight(code, Prism.languages[language] || Prism.languages.plaintext, language);
        setHighlightedCode(highlighted);
      }
    }, [code, language]);

    return highlightedCode;
  };

  // JSON Code Preview Component with PrismJS
  const JsonCodePreview = ({ data, isDark }: { data: any; isDark: boolean }) => {
    const [codeRef, setCodeRef] = useState<HTMLPreElement | null>(null);
    const [copyStatus, setCopyStatus] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle');

    useEffect(() => {
      if (codeRef && Prism) {
        Prism.highlightAllUnder(codeRef);
      }
    }, [data, codeRef]);

    const jsonData = data ? JSON.stringify(data, null, 2) : 'No log data available';

    const handleCopy = async () => {
      try {
        setCopyStatus('copying');
        await navigator.clipboard.writeText(jsonData);
        setCopyStatus('copied');
        setTimeout(() => setCopyStatus('idle'), 2000);
      } catch (error) {
        setCopyStatus('error');
        setTimeout(() => setCopyStatus('idle'), 2000);
      }
    };

    const handleDownload = () => {
      try {
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `scraping-log-data-${data?.id || 'unknown'}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Download failed:', error);
      }
    };

    return (
      <div className={`rounded-xl overflow-hidden border backdrop-blur-sm ${isDark ? 'bg-slate-900/50 border-slate-700/50' : 'bg-white/95 border-gray-200/50'}`}>
        <div className={`flex items-center justify-between px-4 py-3 border-b ${isDark ? 'bg-slate-800/30 border-slate-700/50' : 'bg-gray-50/50 border-gray-200/50'}`}>
          <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
            JSON Data
          </span>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
              <span className="font-mono">application/json</span>
              <span>{jsonData.length.toLocaleString()} bytes</span>
              <span>• {jsonData.split('\n').length} lines</span>
            </div>
            <div className="flex items-center gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCopy}
                      className={`h-7 w-7 p-0 transition-all duration-200 ${isDark ? 'hover:bg-slate-700/50 text-slate-400 hover:text-slate-300' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'}`}
                      disabled={copyStatus === 'copying'}
                    >
                      {copyStatus === 'copying' ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : copyStatus === 'copied' ? (
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                      ) : copyStatus === 'error' ? (
                        <XCircle className="h-3.5 w-3.5 text-red-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {copyStatus === 'copied' ? 'Copied!' : copyStatus === 'error' ? 'Copy failed' : 'Copy to clipboard'}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleDownload}
                      className={`h-7 w-7 p-0 transition-all duration-200 ${isDark ? 'hover:bg-slate-700/50 text-slate-400 hover:text-slate-300' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'}`}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Download JSON file
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>
        <div className="overflow-auto max-h-96">
          <pre ref={setCodeRef} className="line-numbers p-4 text-xs leading-relaxed">
            <code className={`language-json ${isDark ? 'text-slate-300' : 'text-gray-800'}`}>
              {jsonData}
            </code>
          </pre>
        </div>
      </div>
    );
  };

  // Table Section Component for Scraping Data Only
  const TableSection = ({ logData, isDark }: { logData: ScrapingLogWithDevice; isDark: boolean }) => {
    // Use localStorage to persist accordion state across re-renders
    const [isLiveDataExpanded, setIsLiveDataExpanded] = useState(() => {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('accordion-live-data-expanded');
        return saved !== null ? JSON.parse(saved) : true;
      }
      return true;
    });

    const [isFeaturesDataExpanded, setIsFeaturesDataExpanded] = useState(() => {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('accordion-features-data-expanded');
        return saved !== null ? JSON.parse(saved) : true;
      }
      return true;
    });

    const [isSectionsDataExpanded, setIsSectionsDataExpanded] = useState(() => {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('accordion-sections-data-expanded');
        return saved !== null ? JSON.parse(saved) : true;
      }
      return true;
    });

    const [isGalleryDataExpanded, setIsGalleryDataExpanded] = useState(() => {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('accordion-gallery-data-expanded');
        return saved !== null ? JSON.parse(saved) : true;
      }
      return true;
    });

    const [isActionDataExpanded, setIsActionDataExpanded] = useState(() => {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('accordion-action-data-expanded');
        return saved !== null ? JSON.parse(saved) : true;
      }
      return true;
    });

    // Save to localStorage when state changes
    const handleLiveDataToggle = (expanded: boolean) => {
      setIsLiveDataExpanded(expanded);
      if (typeof window !== 'undefined') {
        localStorage.setItem('accordion-live-data-expanded', JSON.stringify(expanded));
      }
    };

    const handleFeaturesDataToggle = (expanded: boolean) => {
      setIsFeaturesDataExpanded(expanded);
      if (typeof window !== 'undefined') {
        localStorage.setItem('accordion-features-data-expanded', JSON.stringify(expanded));
      }
    };

    const handleSectionsDataToggle = (expanded: boolean) => {
      setIsSectionsDataExpanded(expanded);
      if (typeof window !== 'undefined') {
        localStorage.setItem('accordion-sections-data-expanded', JSON.stringify(expanded));
      }
    };

    const handleGalleryDataToggle = (expanded: boolean) => {
      setIsGalleryDataExpanded(expanded);
      if (typeof window !== 'undefined') {
        localStorage.setItem('accordion-gallery-data-expanded', JSON.stringify(expanded));
      }
    };

    const handleActionDataToggle = (expanded: boolean) => {
      setIsActionDataExpanded(expanded);
      if (typeof window !== 'undefined') {
        localStorage.setItem('accordion-action-data-expanded', JSON.stringify(expanded));
      }
    };

    return (
      <div className="space-y-6">
        {/* Live API Data from /api/devices/[id] - Primary Source */}
        {apiData && !isLoadingApiData && !apiError && (
          <div className="space-y-3">
            <button
              onClick={() => handleLiveDataToggle(!isLiveDataExpanded)}
              className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
                isDark
                  ? 'text-green-400 hover:from-green-950/20 hover:to-emerald-950/10 border-green-800/50 hover:border-green-700/70'
                  : 'text-green-600 hover:from-green-50/50 hover:to-emerald-50/30 border-green-200/50 hover:border-green-300/70'
              }`}
            >
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Live Data from /api/{logData.type}/{logData.item_id}
                <Badge variant="default" className={`text-xs ${isDark ? 'bg-green-900/20 text-green-300' : 'bg-green-100 text-green-800'}`}>
                  Current State
                </Badge>
              </div>
              <div className={`transition-transform duration-200 ${isLiveDataExpanded ? 'rotate-0' : '-rotate-90'}`}>
                <ChevronDown className="h-5 w-5" />
              </div>
            </button>

            {/* Collapsible Table Content */}
            {isLiveDataExpanded && (
              <div className={`bg-gradient-to-br ${isDark ? 'from-green-950/20 to-green-900' : 'from-green-50 to-green-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-green-700/50' : 'border-green-200/50'} animate-fade-down animate-once animate-duration-300`}>
                <div className="relative w-full overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className={`bg-gradient-to-r ${isDark ? 'from-green-950/20 to-emerald-950/20' : 'from-green-50 to-emerald-50'}`}>
                          Property
                        </TableHead>
                        <TableHead className={`bg-gradient-to-r ${isDark ? 'from-emerald-950/20 to-teal-950/20' : 'from-emerald-50 to-teal-50'}`}>
                          Value
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(apiData).map(([key, value], index) => (
                        <TableRow key={index} className={`hover:bg-gradient-to-r hover:from-green-50/50 hover:to-emerald-50/50 ${isDark ? 'hover:from-green-950/10 hover:to-emerald-950/10' : ''} group`}>
                          <TableCell className={`font-semibold ${isDark ? 'text-gray-100 group-hover:text-green-300' : 'text-gray-900 group-hover:text-green-700'} transition-colors`}>
                            {key}
                          </TableCell>
                          <TableCell className={`font-mono text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Features Data for Devices */}
        {featuresData && logData.type === 'devices' && !isLoadingApiData && !apiError && (
          <div className="space-y-3">
            <button
              onClick={() => handleFeaturesDataToggle(!isFeaturesDataExpanded)}
              className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
                isDark
                  ? 'text-blue-400 hover:from-blue-950/20 hover:to-cyan-950/10 border-blue-800/50 hover:border-blue-700/70'
                  : 'text-blue-600 hover:from-blue-50/50 hover:to-cyan-50/30 border-blue-200/50 hover:border-blue-300/70'
              }`}
            >
              <div className="flex items-center gap-2">
                <ExternalLink className="h-5 w-5" />
                Device Features
                <Badge variant="secondary" className="text-xs">
                  {featuresData.length} items
                </Badge>
              </div>
              <div className={`transition-transform duration-200 ${isFeaturesDataExpanded ? 'rotate-0' : '-rotate-90'}`}>
                <ChevronDown className="h-5 w-5" />
              </div>
            </button>

            {/* Collapsible Features Table Content */}
            {isFeaturesDataExpanded && (
              <div className={`bg-gradient-to-br ${isDark ? 'from-blue-950/20 to-blue-900' : 'from-blue-50 to-blue-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-blue-700/50' : 'border-blue-200/50'} animate-fade-down animate-once animate-duration-300`}>
                <div className="relative w-full overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className={`bg-gradient-to-r ${isDark ? 'from-blue-950/20 to-cyan-950/20' : 'from-blue-50 to-cyan-50'}`}>
                          Feature
                        </TableHead>
                        <TableHead className={`bg-gradient-to-r ${isDark ? 'from-cyan-950/20 to-indigo-950/20' : 'from-cyan-50 to-indigo-50'}`}>
                          Title
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {featuresData.map((feature: any, index: number) => {
                        console.log('Processing feature:', index, feature);

                        // Function to convert old icon URLs to new local SVG paths
                        const convertIconUrl = (oldUrl: string): string => {
                          try {
                            console.log('Converting icon URL:', oldUrl);
                            // Extract filename from old URL like icons/32x32/android.gif or /icons/32x32/android.gif
                            const filenameMatch = oldUrl.match(/(?:\/)?icons\/[^\/]+\/([^\/]+\.gif)$/);
                            console.log('Regex match result:', filenameMatch);
                            if (filenameMatch) {
                              const filename = filenameMatch[1];
                              console.log('Extracted filename:', filename);
                              // Convert android.gif to android.svg
                              const svgFilename = filename.replace('.gif', '.svg');
                              const newUrl = `/img/icon_features/${svgFilename}`;
                              console.log('Converted to:', newUrl);
                              return newUrl;
                            }
                            console.log('Pattern not matched, returning original URL');
                            return oldUrl; // fallback to original URL if pattern doesn't match
                          } catch (error) {
                            console.warn('Failed to convert icon URL:', error);
                            return oldUrl;
                          }
                        };

                        const iconUrl = convertIconUrl(feature.src);
                        console.log('Final iconUrl:', iconUrl);

                        return (
                          <TableRow key={feature.id || index} className={`hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-cyan-50/50 ${isDark ? 'hover:from-blue-950/10 hover:to-cyan-950/10' : ''} group`}>
                            <TableCell className={`font-semibold ${isDark ? 'text-gray-100 group-hover:text-blue-300' : 'text-gray-900 group-hover:text-blue-700'} transition-colors`}>
                              <img
                                src={iconUrl}
                                alt={feature.alt}
                                className={`w-6 h-6 inline mr-2 ${isDark ? 'filter invert' : ''}`}
                                onError={(e) => {
                                  // Fallback to original URL if SVG doesn't exist
                                  if (iconUrl !== feature.src) {
                                    e.currentTarget.src = feature.src;
                                  }
                                }}
                              />
                              {feature.alt}
                            </TableCell>
                            <TableCell className={`${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                              {feature.title}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Sections Data for Devices */}
        {sectionsData && sectionsData.length > 0 && !isLoadingApiData && !apiError && (
          <div className="space-y-3">
            <button
              onClick={() => handleSectionsDataToggle(!isSectionsDataExpanded)}
              className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
                isDark
                  ? 'text-purple-400 hover:from-purple-950/20 hover:to-violet-950/10 border-purple-800/50 hover:border-purple-700/70'
                  : 'text-purple-600 hover:from-purple-50/50 hover:to-violet-50/30 border-purple-200/50 hover:border-purple-300/70'
              }`}
            >
              <div className="flex items-center gap-2">
                <TableIcon className="h-5 w-5" />
                Device Specifications
                <Badge variant="secondary" className="text-xs">
                  {sectionsData.length} sections
                </Badge>
              </div>
              <div className={`transition-transform duration-200 ${isSectionsDataExpanded ? 'rotate-0' : '-rotate-90'}`}>
                <ChevronDown className="h-5 w-5" />
              </div>
            </button>

            {/* Collapsible Table Content */}
            {isSectionsDataExpanded && (
              <div className={`bg-gradient-to-br ${isDark ? 'from-purple-950/20 to-purple-900' : 'from-purple-50 to-purple-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-purple-700/50' : 'border-purple-200/50'} animate-fade-down animate-once animate-duration-300`}>
                <div className="space-y-4">
                  {sectionsData.map((section: any, sectionIndex: number) => (
                    <div key={sectionIndex} className="border-b border-border/30 pb-4 last:border-b-0 last:pb-0">
                      <div className="flex items-center gap-2 mb-4">
                        <h4 className={`font-semibold ${isDark ? 'text-purple-300' : 'text-purple-700'}`}>
                          {section.name}
                        </h4>
                        <Badge variant="outline" className="text-xs">
                          {section.itemsCount} items
                        </Badge>
                      </div>
                      <div className="relative w-full overflow-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className={`bg-gradient-to-r ${isDark ? 'from-purple-950/20 to-pink-950/20' : 'from-purple-50 to-pink-50'}`}>
                                Specification
                              </TableHead>
                              <TableHead className={`bg-gradient-to-r ${isDark ? 'from-pink-950/20 to-rose-950/20' : 'from-pink-50 to-rose-50'}`}>
                                Value
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {section.preview && section.preview.map((item: any, itemIndex: number) => (
                              <TableRow key={itemIndex} className={`hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-pink-50/50 ${isDark ? 'hover:from-purple-950/10 hover:to-pink-950/10' : ''} group`}>
                                <TableCell className={`font-semibold ${isDark ? 'text-gray-100 group-hover:text-purple-300' : 'text-gray-900 group-hover:text-purple-700'} transition-colors`}>
                                  {item.key}
                                </TableCell>
                                <TableCell className={`font-mono text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                  {item.value}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Gallery Data for Devices */}
        {apiData?.gallery && apiData.gallery.length > 0 && !isLoadingApiData && !apiError && (
          <div className="space-y-3">
            <button
              onClick={() => handleGalleryDataToggle(!isGalleryDataExpanded)}
              className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
                isDark
                  ? 'text-orange-400 hover:from-orange-950/20 hover:to-amber-950/10 border-orange-800/50 hover:border-orange-700/70'
                  : 'text-orange-600 hover:from-orange-50/50 hover:to-amber-50/30 border-orange-200/50 hover:border-orange-300/70'
              }`}
            >
              <div className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Gallery Images
                <Badge variant="secondary" className="text-xs">
                  {apiData.gallery.length} images
                </Badge>
              </div>
              <div className={`transition-transform duration-200 ${isGalleryDataExpanded ? 'rotate-0' : '-rotate-90'}`}>
                <ChevronDown className="h-5 w-5" />
              </div>
            </button>

            {/* Collapsible Gallery Content */}
            {isGalleryDataExpanded && (
              <div className={`bg-gradient-to-br ${isDark ? 'from-orange-950/20 to-orange-900' : 'from-orange-50 to-orange-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-orange-700/50' : 'border-orange-200/50'} animate-fade-down animate-once animate-duration-300`}>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {apiData.gallery.slice(0, 12).map((image: any, index: number) => (
                    <div key={index} className={`bg-gradient-to-br ${isDark ? 'from-orange-950/20 to-orange-900' : 'from-orange-50 to-orange-100'} rounded-lg p-4 shadow-sm border ${isDark ? 'border-orange-700/50' : 'border-orange-200/50'}`}>
                      <img
                        src={image.src}
                        alt={image.alt}
                        className="w-full h-20 object-cover rounded mb-2"
                        onError={(e) => {
                          e.currentTarget.src = '/img/placeholder.png';
                        }}
                      />
                      <p className={`text-xs truncate ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {image.alt}
                      </p>
                    </div>
                  ))}
                  {apiData.gallery.length > 12 && (
                    <div className={`bg-gradient-to-br ${isDark ? 'from-gray-800 to-gray-900' : 'from-gray-50 to-gray-100'} rounded-lg p-4 shadow-sm border ${isDark ? 'border-gray-700/50' : 'border-gray-200/50'} flex items-center justify-center`}>
                      <div className="text-center">
                        <Eye className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          +{apiData.gallery.length - 12} more
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Data from Log - Secondary Source */}
        {logData.action && (
          <div className="space-y-3">
            <button
              onClick={() => handleActionDataToggle(!isActionDataExpanded)}
              className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
                isDark
                  ? 'text-indigo-400 hover:from-indigo-950/20 hover:to-blue-950/10 border-indigo-800/50 hover:border-indigo-700/70'
                  : 'text-indigo-600 hover:from-indigo-50/50 hover:to-blue-50/30 border-indigo-200/50 hover:border-indigo-300/70'
              }`}
            >
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Scraped Data (Captured during scraping)
                <Badge variant="secondary" className="text-xs">
                  Historical
                </Badge>
              </div>
              <div className={`transition-transform duration-200 ${isActionDataExpanded ? 'rotate-0' : '-rotate-90'}`}>
                <ChevronDown className="h-5 w-5" />
              </div>
            </button>

            {/* Collapsible Action Table Content */}
            {isActionDataExpanded && (
              <div className={`bg-gradient-to-br ${isDark ? 'from-indigo-950/20 to-indigo-900' : 'from-indigo-50 to-indigo-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-indigo-700/50' : 'border-indigo-200/50'} animate-fade-down animate-once animate-duration-300`}>
                <div className="relative w-full overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className={`bg-gradient-to-r ${isDark ? 'from-indigo-950/20 to-blue-950/20' : 'from-indigo-50 to-blue-50'}`}>
                          Key
                        </TableHead>
                        <TableHead className={`bg-gradient-to-r ${isDark ? 'from-blue-950/20 to-cyan-950/20' : 'from-blue-50 to-cyan-50'}`}>
                          Value
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(logData.action).map(([key, value], index) => (
                        <TableRow key={index} className={`hover:bg-gradient-to-r hover:from-indigo-50/50 hover:to-blue-50/50 ${isDark ? 'hover:from-indigo-950/10 hover:to-blue-950/10' : ''} group`}>
                          <TableCell className={`font-semibold ${isDark ? 'text-gray-100 group-hover:text-indigo-300' : 'text-gray-900 group-hover:text-indigo-700'} transition-colors`}>
                            {key}
                          </TableCell>
                          <TableCell className={`font-mono text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Device Data if available */}
        {logData.deviceData && (
          <div className="space-y-3">
            <button
              onClick={() => setIsActionDataExpanded(!isActionDataExpanded)}
              className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
                isDark
                  ? 'text-red-400 hover:from-red-950/20 hover:to-rose-950/10 border-red-800/50 hover:border-red-700/70'
                  : 'text-red-600 hover:from-red-50/50 hover:to-rose-50/30 border-red-200/50 hover:border-red-300/70'
              }`}
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Legacy Device Data
                <Badge variant="destructive" className="text-xs">
                  Deprecated
                </Badge>
              </div>
              <div className={`transition-transform duration-200 ${isActionDataExpanded ? 'rotate-0' : '-rotate-90'}`}>
                <ChevronDown className="h-5 w-5" />
              </div>
            </button>

            {/* Collapsible Legacy Device Table Content */}
            {isActionDataExpanded && (
              <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/20 dark:to-red-900 rounded-xl p-6 shadow-sm border border-red-200/50 dark:border-red-700/50">
                <div className="relative w-full overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className={`bg-gradient-to-r ${isDark ? 'from-red-950/20 to-pink-950/20' : 'from-red-50 to-pink-50'}`}>
                          Property
                        </TableHead>
                        <TableHead className={`bg-gradient-to-r ${isDark ? 'from-pink-950/20 to-rose-950/20' : 'from-pink-50 to-rose-50'}`}>
                          Value
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(logData.deviceData).map(([key, value], index) => (
                        <TableRow key={index} className="hover:bg-gradient-to-r hover:from-red-50/50 hover:to-pink-50/50 dark:hover:from-red-950/10 dark:hover:to-pink-950/10 group">
                          <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-red-700 dark:group-hover:text-red-300 transition-colors">
                            {key}
                          </TableCell>
                          <TableCell className="text-gray-700 dark:text-gray-300 font-mono text-sm">
                            {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Show message if no data available */}
        {!apiData && !logData.action && !logData.deviceData && !isLoadingApiData && !apiError && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No scraping data available for this log entry</p>
            <p className="text-sm">This log entry contains only metadata information.</p>
          </div>
        )}

        {/* Loading State */}
        {isLoadingApiData && (
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
            <p className="text-gray-600 dark:text-gray-400">Loading live data...</p>
          </div>
        )}

        {/* Error State */}
        {apiError && !isLoadingApiData && (
          <div className="text-center py-8 text-red-500 dark:text-red-400">
            <XCircle className="h-8 w-8 mx-auto mb-4" />
            <p className="font-medium">Failed to load live data</p>
            <p className="text-sm">{apiError}</p>
          </div>
        )}
      </div>
    );
  };

  // Log Information Section Component
  const LogInformationSection = ({ logData, isDark }: { logData: ScrapingLogWithDevice; isDark: boolean }) => {
    return (
      <div className="space-y-4">
        <h3 className={`text-lg font-semibold border-b pb-3 flex items-center gap-2 ${isDark ? 'text-blue-400 border-blue-800/50' : 'text-blue-600 border-blue-200/50'}`}>
          <Info className="h-5 w-5" />
          Log Information
        </h3>
        <div className={`bg-gradient-to-br rounded-xl p-6 shadow-sm border backdrop-blur-sm ${isDark ? 'from-slate-900/50 to-gray-900/50 border-slate-700/50' : 'from-white/95 to-gray-50/95 border-gray-200/50'}`}>
          <div className="relative w-full overflow-auto">
            <Table>
              <TableHeader>
                <TableRow className={`border-b ${isDark ? 'border-slate-700/50' : 'border-gray-200/50'}`}>
                  <TableHead className={`font-semibold px-4 py-3 ${isDark ? 'text-slate-300 bg-slate-800/30' : 'text-gray-700 bg-gray-50/50'}`}>
                    Property
                  </TableHead>
                  <TableHead className={`font-semibold px-4 py-3 ${isDark ? 'text-slate-300 bg-slate-800/30' : 'text-gray-700 bg-gray-50/50'}`}>
                    Value
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className={`border-b transition-all duration-200 hover:shadow-sm ${isDark ? 'border-slate-700/30 hover:bg-slate-800/20' : 'border-gray-200/30 hover:bg-blue-50/30'}`}>
                  <TableCell className={`px-4 py-3 font-semibold transition-colors ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                    ID
                  </TableCell>
                  <TableCell className={`px-4 py-3 font-mono text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                    {logData.id}
                  </TableCell>
                </TableRow>
                <TableRow className={`border-b transition-all duration-200 hover:shadow-sm ${isDark ? 'border-slate-700/30 hover:bg-slate-800/20' : 'border-gray-200/30 hover:bg-blue-50/30'}`}>
                  <TableCell className={`px-4 py-3 font-semibold transition-colors ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                    Timestamp
                  </TableCell>
                  <TableCell className={`px-4 py-3 font-mono text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                    {new Date(logData.time).toLocaleString()}
                  </TableCell>
                </TableRow>
                <TableRow className={`border-b transition-all duration-200 hover:shadow-sm ${isDark ? 'border-slate-700/30 hover:bg-slate-800/20' : 'border-gray-200/30 hover:bg-blue-50/30'}`}>
                  <TableCell className={`px-4 py-3 font-semibold transition-colors ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                    Level
                  </TableCell>
                  <TableCell className={`px-4 py-3 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                    {getLogLevelInfo(logData.level, isDark).badge}
                  </TableCell>
                </TableRow>
                <TableRow className={`border-b transition-all duration-200 hover:shadow-sm ${isDark ? 'border-slate-700/30 hover:bg-slate-800/20' : 'border-gray-200/30 hover:bg-blue-50/30'}`}>
                  <TableCell className={`px-4 py-3 font-semibold transition-colors ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                    Type
                  </TableCell>
                  <TableCell className={`px-4 py-3 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                    <Badge variant="outline" className={`text-xs ${isDark ? 'border-slate-600 text-slate-300' : 'border-gray-300 text-gray-700'}`}>
                      {logData.type}
                    </Badge>
                  </TableCell>
                </TableRow>
                <TableRow className={`border-b transition-all duration-200 hover:shadow-sm ${isDark ? 'border-slate-700/30 hover:bg-slate-800/20' : 'border-gray-200/30 hover:bg-blue-50/30'}`}>
                  <TableCell className={`px-4 py-3 font-semibold transition-colors ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                    Source
                  </TableCell>
                  <TableCell className={`px-4 py-3 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                    <Badge variant="secondary" className={`text-xs font-mono ${isDark ? 'bg-slate-700/50 text-slate-300 border-slate-600' : 'bg-gray-100 text-gray-700 border-gray-300'}`}>
                      {logData.source}
                    </Badge>
                  </TableCell>
                </TableRow>
                <TableRow className={`border-b transition-all duration-200 hover:shadow-sm ${isDark ? 'border-slate-700/30 hover:bg-slate-800/20' : 'border-gray-200/30 hover:bg-blue-50/30'}`}>
                  <TableCell className={`px-4 py-3 font-semibold transition-colors ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                    Message
                  </TableCell>
                  <TableCell className={`px-4 py-3 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                    {logData.message}
                  </TableCell>
                </TableRow>
                {logData.item_id && (
                  <TableRow className={`border-b transition-all duration-200 hover:shadow-sm ${isDark ? 'border-slate-700/30 hover:bg-slate-800/20' : 'border-gray-200/30 hover:bg-blue-50/30'}`}>
                    <TableCell className={`px-4 py-3 font-semibold transition-colors ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                      Item ID
                    </TableCell>
                    <TableCell className={`px-4 py-3 font-mono text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      {logData.item_id}
                    </TableCell>
                  </TableRow>
                )}
                {logData.item_name && (
                  <TableRow className={`border-b transition-all duration-200 hover:shadow-sm ${isDark ? 'border-slate-700/30 hover:bg-slate-800/20' : 'border-gray-200/30 hover:bg-blue-50/30'}`}>
                    <TableCell className={`px-4 py-3 font-semibold transition-colors ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                      Item Name
                    </TableCell>
                    <TableCell className={`px-4 py-3 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      {logData.item_name}
                    </TableCell>
                  </TableRow>
                )}
                {logData.duration && (
                  <TableRow className={`border-b transition-all duration-200 hover:shadow-sm ${isDark ? 'border-slate-700/30 hover:bg-slate-800/20' : 'border-gray-200/30 hover:bg-blue-50/30'}`}>
                    <TableCell className={`px-4 py-3 font-semibold transition-colors ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                      Duration
                    </TableCell>
                    <TableCell className={`px-4 py-3 font-mono text-sm ${logData.duration > 5000 ? 'text-red-500' : logData.duration > 2000 ? 'text-amber-500' : 'text-emerald-500'}`}>
                      {logData.duration}ms
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    );
  };

  // JSON Structure Viewer Component with Expandable Accordion
  const JsonStructureViewer = ({ data, level = 0, maxItems = 10, isDark }: { data: any; level?: number; maxItems?: number; isDark: boolean }) => {
    const [isExpanded, setIsExpanded] = useState(level < 2); // Auto-expand first 2 levels
    const [showAll, setShowAll] = useState(false);

    const indent = '  '.repeat(level);

    if (data === null || data === undefined) {
      return <span className={isDark ? 'text-slate-500' : 'text-gray-500'}>null</span>;
    }

    if (typeof data === 'string') {
      return <span className={isDark ? 'text-emerald-400' : 'text-green-600'}>"{data}"</span>;
    }

    if (typeof data === 'number' || typeof data === 'boolean') {
      return <span className={isDark ? 'text-cyan-400' : 'text-blue-600'}>{String(data)}</span>;
    }

    if (Array.isArray(data)) {
      if (data.length === 0) {
        return <span className={isDark ? 'text-slate-500' : 'text-gray-500'}>[]</span>;
      }

      const displayItems = showAll ? data : data.slice(0, maxItems);

      return (
        <div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`inline-flex items-center justify-center whitespace-nowrap font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive rounded-md gap-1.5 has-[&svg]:px-2.5 h-6 px-2 text-xs font-mono cursor-pointer ${
              isDark
                ? 'hover:bg-slate-700/50 text-slate-300 hover:text-slate-200'
                : 'hover:bg-gray-100 text-gray-700 hover:text-gray-900'
            }`}
          >
            {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            Array ({data.length} items)
          </button>
          {isExpanded && (
            <div className={`ml-4 space-y-1 border-l-2 pl-3 ${isDark ? 'border-slate-600/50' : 'border-border/30'}`}>
              {displayItems.map((item, index) => (
                <div key={index}>
                  <JsonStructureViewer data={item} level={level + 1} maxItems={maxItems} isDark={isDark} />
                  {index < displayItems.length - 1 && ','}
                </div>
              ))}
              {data.length > maxItems && !showAll && (
                <button
                  onClick={() => setShowAll(true)}
                  className={`text-sm underline cursor-pointer transition-colors ${
                    isDark
                      ? 'text-blue-400 hover:text-blue-300'
                      : 'text-blue-500 hover:text-blue-600'
                  }`}
                >
                  ... and {data.length - maxItems} more items (click to show all)
                </button>
              )}
            </div>
          )}
        </div>
      );
    }

    if (typeof data === 'object') {
      const entries = Object.entries(data);
      if (entries.length === 0) {
        return <span className={isDark ? 'text-slate-500' : 'text-gray-500'}>{"{}"}</span>;
      }

      const displayEntries = showAll ? entries : entries.slice(0, maxItems);

      return (
        <div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`inline-flex items-center justify-center whitespace-nowrap font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive rounded-md gap-1.5 has-[&svg]:px-2.5 h-6 px-2 text-xs font-mono cursor-pointer ${
              isDark
                ? 'hover:bg-slate-700/50 text-slate-300 hover:text-slate-200'
                : 'hover:bg-gray-100 text-gray-700 hover:text-gray-900'
            }`}
          >
            {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            Object ({entries.length} properties)
          </button>
          {isExpanded && (
            <div className={`ml-4 space-y-1 border-l-2 pl-3 ${isDark ? 'border-slate-600/50' : 'border-border/30'}`}>
              {displayEntries.map(([key, value], index) => (
                <div key={key} className="flex gap-2 text-sm">
                  <span className={`font-semibold min-w-max ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{key}:</span>
                  <JsonStructureViewer data={value} level={level + 1} maxItems={maxItems} isDark={isDark} />
                  {index < displayEntries.length - 1 && ','}
                </div>
              ))}
              {entries.length > maxItems && !showAll && (
                <button
                  onClick={() => setShowAll(true)}
                  className={`text-sm underline cursor-pointer transition-colors ${
                    isDark
                      ? 'text-blue-400 hover:text-blue-300'
                      : 'text-blue-500 hover:text-blue-600'
                  }`}
                >
                  ... and {entries.length - maxItems} more properties (click to show all)
                </button>
              )}
            </div>
          )}
        </div>
      );
    }

    return <span className={isDark ? 'text-rose-400' : 'text-red-600'}>Unknown type</span>;
  };

  // Get log level icon and color
  const getLogLevelInfo = (level: string, isDark: boolean) => {
    switch (level) {
      case 'error':
        return {
          icon: <XCircle className="h-4 w-4" />,
          badge: <Badge variant="destructive" className={`text-xs ${isDark ? 'bg-red-900/30 text-red-300 border-red-800/50' : 'bg-red-100 text-red-800 border-red-200'}`}>ERROR</Badge>,
          color: isDark ? 'bg-red-900/30' : 'bg-red-100'
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="h-4 w-4" />,
          badge: <Badge variant="secondary" className={`text-xs ${isDark ? 'bg-amber-900/30 text-amber-300 border-amber-800/50' : 'bg-yellow-100 text-yellow-800 border-yellow-200'}`}>WARNING</Badge>,
          color: isDark ? 'bg-amber-900/30' : 'bg-yellow-100'
        };
      case 'success':
        return {
          icon: <CheckCircle className="h-4 w-4" />,
          badge: <Badge variant="default" className={`text-xs ${isDark ? 'bg-emerald-900/30 text-emerald-300 border-emerald-800/50' : 'bg-green-100 text-green-800 border-green-200'}`}>SUCCESS</Badge>,
          color: isDark ? 'bg-emerald-900/30' : 'bg-green-100'
        };
      case 'info':
      default:
        return {
          icon: <FileText className="h-4 w-4" />,
          badge: <Badge variant="secondary" className={`text-xs ${isDark ? 'bg-blue-900/30 text-blue-300 border-blue-800/50' : 'bg-blue-100 text-blue-800 border-blue-200'}`}>INFO</Badge>,
          color: isDark ? 'bg-blue-900/30' : 'bg-blue-100'
        };
    }
  };

  return (
    <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
      <DialogContent className={`
        max-w-5xl h-[85vh] flex flex-col p-0 overflow-hidden
        ${isDark
          ? 'bg-gradient-to-br from-gray-900 to-slate-900 border-slate-800/50'
          : 'bg-gradient-to-br from-white to-gray-50 border-gray-200/50'
        }
        backdrop-blur-lg
      `}>
        <DialogHeader className="flex-shrink-0 px-8 py-6 border-b border-border/50">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 flex-1">
              <div className={`
                p-3 rounded-xl
                ${isDark
                  ? 'bg-gradient-to-br from-blue-600/20 to-indigo-600/20 border border-blue-500/20'
                  : 'bg-gradient-to-br from-blue-100 to-indigo-100 border border-blue-200'
                }
              `}>
                <FileText className="h-6 w-6 text-blue-600" />
              </div>

              <div className="space-y-2 flex-1">
                <DialogTitle className={`
                  text-xl font-semibold tracking-tight
                  ${isDark ? 'text-slate-100' : 'text-gray-900'}
                `}>
                  {selectedLog?.item_name || `Log ${selectedLog?.id}`}
                </DialogTitle>

                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className={isDark ? 'text-slate-400' : 'text-gray-600'}>
                      {selectedLog ? new Date(selectedLog.time).toLocaleString() : ''}
                    </span>
                  </div>

                  <div className="w-px h-3 bg-border" />

                  <Badge variant="secondary" className={`
                    font-mono text-xs
                    ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-gray-100 text-gray-700'}
                  `}>
                    ID: {selectedLog?.item_id || '—'}
                  </Badge>

                  <div className="w-px h-3 bg-border" />

                  <span className={isDark ? 'text-slate-400' : 'text-gray-600'}>
                    {selectedLog ? Object.keys(selectedLog).length : 0} properties
                  </span>
                </div>
              </div>
            </div>


          </div>
        </DialogHeader>

        <div className="flex-1 overflow-auto px-8 py-6">
          {/* Log Information Section - Outside of tabs */}
          <div className="mb-6">
            {selectedLog && <LogInformationSection logData={selectedLog} isDark={isDark} />}
          </div>

          <Tabs defaultValue="preview" className="h-full flex flex-col">
            <TabsList className={`grid w-full grid-cols-3 lg:w-auto lg:inline-flex backdrop-blur-sm border p-1 rounded-2xl ${
              isDark
                ? 'bg-gray-800/50 border-gray-700'
                : 'bg-white/50 border-gray-200'
            }`}>
              <TabsTrigger value="preview" className={`gap-2 py-1 w-full rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-600/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}>
                <Eye className="h-4 w-4" />
                <span>Preview</span>
              </TabsTrigger>
              <TabsTrigger value="table" className={`gap-2 py-1 w-full rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}>
                <TableIcon className="h-4 w-4" />
                <span>Table</span>
              </TabsTrigger>
              <TabsTrigger value="structure" className={`gap-2 py-1 w-full rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}>
                <Code className="h-4 w-4" />
                <span>Structure</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="preview" className="flex-1">
              <PreviewTab
                isDark={isDark}
                selectedLog={selectedLog}
                apiData={apiData}
                sectionsData={sectionsData}
                featuresData={featuresData}
                isLoadingApiData={isLoadingApiData}
                apiError={apiError}
                isLiveApiDataPreviewExpanded={isLiveApiDataPreviewExpanded}
                isScrapedDataPreviewExpanded={isScrapedDataPreviewExpanded}
                isFallbackDataPreviewExpanded={isFallbackDataPreviewExpanded}
                isFeaturesDataPreviewExpanded={isFeaturesDataPreviewExpanded}
                handleLiveApiDataPreviewToggle={handleLiveApiDataPreviewToggle}
                handleScrapedDataPreviewToggle={handleScrapedDataPreviewToggle}
                handleFallbackDataPreviewToggle={handleFallbackDataPreviewToggle}
                handleFeaturesDataPreviewToggle={handleFeaturesDataPreviewToggle}
              />
            </TabsContent>

            <TabsContent value="table" className="flex-1">
              <TableTab
                isDark={isDark}
                selectedLog={selectedLog}
                apiData={apiData}
                sectionsData={sectionsData}
                featuresData={featuresData}
                isLoadingApiData={isLoadingApiData}
                apiError={apiError}
              />
            </TabsContent>

            <TabsContent value="structure" className="flex-1">
              <StructureTab
                isDark={isDark}
                selectedLog={selectedLog}
                apiData={apiData}
                sectionsData={sectionsData}
                featuresData={featuresData}
                isLoadingApiData={isLoadingApiData}
                apiError={apiError}
                isLiveDataStructureExpanded={isLiveDataStructureExpanded}
                isScrapedDataStructureExpanded={isScrapedDataStructureExpanded}
                isCompleteLogStructureExpanded={isCompleteLogStructureExpanded}
                isFeaturesStructureExpanded={isFeaturesStructureExpanded}
                handleLiveDataStructureToggle={handleLiveDataStructureToggle}
                handleScrapedDataStructureToggle={handleScrapedDataStructureToggle}
                handleCompleteLogStructureToggle={handleCompleteLogStructureToggle}
                handleFeaturesStructureToggle={handleFeaturesStructureToggle}
              />
            </TabsContent>
          </Tabs>
        </div>

        <div className={`
          flex-shrink-0 px-8 py-4 border-t border-border/50
          ${isDark ? 'bg-slate-900/30' : 'bg-gray-50/50'}
        `}>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className={`
                  h-2 w-2 rounded-full
                  ${apiData ? 'bg-emerald-500' : isLoadingApiData ? 'bg-amber-500 animate-pulse' : 'bg-slate-500'}
                `} />
                <span className={isDark ? 'text-slate-400' : 'text-gray-600'}>
                  {isLoadingApiData ? 'Loading live data...' : apiData ? 'Live data available' : 'Using stored data'}
                </span>
              </div>

              <span className={isDark ? 'text-slate-400' : 'text-gray-600'}>
                {selectedLog ? JSON.stringify(selectedLog, null, 2).length.toLocaleString() : 0} characters
              </span>

              <span className={isDark ? 'text-slate-400' : 'text-gray-600'}>
                {selectedLog ? Object.keys(selectedLog).length : 0} properties
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Badge variant="outline" className={`
                font-mono text-xs px-2.5 py-1
                ${isDark ? 'border-slate-700 text-slate-400' : 'border-gray-300 text-gray-600'}
              `}>
                application/json
              </Badge>

              <Button
                variant="outline"
                size="sm"
                onClick={() => navigator.clipboard.writeText(JSON.stringify(selectedLog, null, 2))}
                className={`
                  h-8 px-3 text-xs font-medium gap-2
                  ${isDark
                    ? 'border-slate-700 text-slate-400 hover:text-slate-300 hover:bg-slate-800/50'
                    : 'border-gray-300 text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }
                `}
              >
                <Copy className="h-3.5 w-3.5" />
                Copy JSON
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
