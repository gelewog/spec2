import React, { useState } from 'react';
import { Database, ExternalLink, Table as TableIcon, Eye, FileText, AlertTriangle, RefreshCw, XCircle, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

interface ScrapingLogWithDevice {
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
  deviceData?: any;
  isSkeleton?: boolean;
  rowClass?: string;
}

interface TableTabProps {
  isDark: boolean;
  selectedLog: ScrapingLogWithDevice | null;
  apiData: any;
  sectionsData: any;
  featuresData: any;
  isLoadingApiData: boolean;
  apiError: string | null;
}

export default function TableTab({
  isDark,
  selectedLog,
  apiData,
  sectionsData,
  featuresData,
  isLoadingApiData,
  apiError,
}: TableTabProps) {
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
                Live Data from <a
                            href={`/api/${selectedLog?.type}/${selectedLog?.item_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1 text-xl transition-colors hover:underline cursor-pointer ${isDark ? 'text-green-400 hover:text-green-300' : 'text-green-500 hover:text-green-600'}`}
                          >/api/{logData.type}/{logData.item_id}<ExternalLink className="h-4 w-4" /></a>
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
                            <TableHead className={`w-1/3 bg-linear-to-r  ${isDark ? 'from-purple-950/20 to-pink-950/20' : 'from-purple-50 to-pink-50'}`}>
                                Specification
                              </TableHead>
                              <TableHead className={`w-2/3 bg-gradient-to-r ${isDark ? 'from-pink-950/20 to-rose-950/20' : 'from-pink-50 to-rose-50'}`}>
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
                {apiData.gallery.length <= 4 ? (
                  // Grid layout for 4 or fewer images
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {apiData.gallery.map((image: any, index: number) => (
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
                  </div>
                ) : (
                  // Carousel layout for more than 4 images
                  <Carousel
                    opts={{
                      align: "start",
                      loop: false,
                    }}
                    className="w-full"
                  >
                    <CarouselContent className="-ml-2 md:-ml-4">
                      {apiData.gallery.slice(0, 12).map((image: any, index: number) => (
                        <CarouselItem key={index} className="pl-2 md:pl-4 basis-1/2 md:basis-1/3 lg:basis-1/4">
                          <div className={`bg-gradient-to-br ${isDark ? 'from-orange-950/20 to-orange-900' : 'from-orange-50 to-orange-100'} rounded-lg p-4 shadow-sm border ${isDark ? 'border-orange-700/50' : 'border-orange-200/50'}`}>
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
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <CarouselPrevious className="left-2" />
                    <CarouselNext className="right-2" />
                  </Carousel>
                )}

                {apiData.gallery.length > 12 && (
                  <div className="text-center mt-4">
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      Showing first 12 of {apiData.gallery.length} images
                    </p>
                  </div>
                )}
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

  return (
    <div className="space-y-6">
      {selectedLog && ( <TableSection logData={selectedLog} isDark={isDark} />)}
    </div>
  );
}
