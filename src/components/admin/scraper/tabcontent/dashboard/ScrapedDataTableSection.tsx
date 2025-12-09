'use client';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Database, Eye, RefreshCw } from 'lucide-react';
import { TypeAnimation } from 'react-type-animation';

interface Device {
  id: number;
  deviceId: number;
  name: string;
  deviceName: string;
  status: string;
  brand: string;
  model: string;
  rowClass?: string;
  isSkeleton?: boolean;
  isRetry?: boolean;
}

interface ClientSideScrapingState {
  isActive: boolean;
  isPaused: boolean;
  currentDeviceId: number;
  totalDevices: number;
  processedCount: number;
  successfulCount: number;
  failedCount: number;
  sessionId: string;
  shouldPause: boolean;
}

interface ScrapedDataTableSectionProps {
  isDark: boolean;
  showScrapedData: boolean;
  scrapedData: Device[];
  clientSideScraping: ClientSideScrapingState;
  isLoadingHistoricalData: boolean;
  handleRetryDevice: (deviceId: number) => Promise<void>;
  setSelectedDeviceForModal: (device: Device) => void;
  setShowJsonModal: (value: boolean) => void;
  setShowTableModal: (value: boolean) => void;
}

export default function ScrapedDataTableSection({
  isDark,
  showScrapedData,
  scrapedData,
  clientSideScraping,
  isLoadingHistoricalData,
  handleRetryDevice,
  setSelectedDeviceForModal,
  setShowJsonModal,
  setShowTableModal,
}: ScrapedDataTableSectionProps) {
  if (!showScrapedData) return null;

  return (
    <Card className={`border-0 shadow-lg animate__animated animate__fadeInUp animate__faster ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          <Database className="h-5 w-5 text-purple-600" />
          Scraped Data ({scrapedData.length} devices)
          {clientSideScraping.isActive && !clientSideScraping.isPaused && (
            <Badge variant="outline" className="ml-2 animate__animated animate__pulse animate__infinite bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
              📊 Scraping Device ID: {clientSideScraping.currentDeviceId.toLocaleString()}
            </Badge>
          )}
          {clientSideScraping.isPaused && (
            <Badge variant="outline" className="ml-2 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
              ⏸️ Paused at Device ID: {clientSideScraping.currentDeviceId.toLocaleString()}
            </Badge>
          )}
        </CardTitle>
        <CardDescription className={isDark ? 'text-slate-400' : 'text-gray-600'}>
          View and analyze the scraped device data • Client-side scraping with auto-save to database
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="max-h-96 overflow-auto border rounded-lg bg-white dark:bg-gray-800">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-100 dark:bg-gray-800">
                    <TableHead className="text-xs">Device ID</TableHead>
                    <TableHead className="text-xs">Device Name</TableHead>
                    <TableHead className="text-xs">Status</TableHead>
                    <TableHead className="text-xs">Brand</TableHead>
                    <TableHead className="text-xs">Model</TableHead>
                    <TableHead className="text-xs text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingHistoricalData ? (
                    // Show skeleton rows for loading latest devices from database
                    Array.from({ length: 10 }, (_, index) => (
                      <TableRow
                        key={`loading-skeleton-${index}`}
                        className="text-xs"
                      >
                        <TableCell className="font-mono text-blue-600 dark:text-blue-400 text-center">
                          <div className="h-4 w-16 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <div className="h-4 w-48 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell>
                          <div className="h-6 w-16 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell>
                          <div className="h-4 w-20 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <div className="h-4 w-32 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <div className="h-8 w-16 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                            <div className="h-8 w-20 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : scrapedData.length === 0 ? (
                    // Empty state
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <div className="flex flex-col items-center space-y-2">
                          <Database className="h-8 w-8 text-gray-400" />
                          <p>No scraped data available</p>
                          <p className="text-sm">Click "Start Scraping" to begin collecting device data</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    // Actual data rows
                    scrapedData.map((device: any, index: number) => (
                      device.isSkeleton ? (
                        // Skeleton row with glass-like shimmer effect
                        <TableRow
                          key={`skeleton-${device.deviceId}-${Date.now()}`}
                          className="text-xs"
                          style={{
                            animation: 'fadeInDown 0.6s ease-out forwards',
                            opacity: 1,
                            transform: 'translateY(0px)'
                          }}
                        >
                          <TableCell className="font-mono text-blue-600 dark:text-blue-400 text-center">
                            {device.deviceId}
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <div className="h-4 w-48 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 animate-pulse">
                              scraping...
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="h-4 w-20 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <div className="h-4 w-32 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <div className="h-8 w-16 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                              <div className="h-8 w-20 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-pulse"></div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        // Actual data row with staggered animation for smooth transitions
                        <TableRow
                          key={device.deviceId}
                          className={`text-xs ${
                            device.rowClass === 'scraping-success'
                              ? 'border-green-200 dark:border-green-800 bg-green-50/30 dark:bg-green-900/10 animate__animated animate__fadeInUp animate__delay-1s'
                              : device.rowClass === 'scraping-error'
                              ? 'border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/20 animate__animated animate__fadeInUp animate__delay-1s'
                              : device.status === 'error'
                              ? 'border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/10'
                              : 'hover:bg-muted/50 animate__animated animate__fadeIn animate__delay-1s'
                          }`}
                          style={{
                            animation: device.rowClass === 'scraping-success' || device.rowClass === 'scraping-error'
                              ? 'fadeInDown 0.6s ease-out 0.3s both'
                              : 'fadeInDown 0.5s ease-out 0.3s both',
                            opacity: 0,
                            transform: 'translateY(-15px)'
                          }}
                        >
                          <TableCell className={`font-mono text-center ${isDark ? 'text-white' : 'text-gray-900'}`}>{device.deviceId}</TableCell>
                          <TableCell className={`max-w-xs truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            {device.rowClass === 'scraping-success' ? (
                              <TypeAnimation
                                sequence={[device.name || device.deviceName]}
                                wrapper="span"
                                speed={50}
                                className="text-green-700 dark:text-green-300 font-medium"
                                repeat={0}
                                cursor={false}
                              />
                            ) : device.rowClass === 'database-data' ? (
                              <TypeAnimation
                                sequence={[device.name || device.deviceName]}
                                wrapper="span"
                                speed={50}
                                className={`${isDark ? 'text-blue-300' : 'text-blue-700'} font-medium`}
                                repeat={0}
                                cursor={false}
                              />
                            ) : (
                              <TypeAnimation
                                sequence={[device.name || device.deviceName]}
                                wrapper="span"
                                speed={50}
                                repeat={0}
                                cursor={false}
                              />
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={device.status === 'success' ? 'default' : device.status === 'error' ? 'destructive' : 'secondary'}
                              className="text-xs"
                            >
                              {device.status}
                            </Badge>
                          </TableCell>
                          <TableCell className={`${isDark ? 'text-white' : 'text-gray-900'}`}>
                            {device.rowClass === 'scraping-success' ? (
                              <TypeAnimation
                                sequence={[device.brand]}
                                wrapper="span"
                                speed={50}
                                className="text-blue-700 dark:text-blue-300 font-medium"
                                repeat={0}
                                cursor={false}
                              />
                            ) : device.rowClass === 'database-data' ? (
                              <TypeAnimation
                                sequence={[device.brand]}
                                wrapper="span"
                                speed={50}
                                className={`${isDark ? 'text-green-300' : 'text-green-700'} font-medium`}
                                repeat={0}
                                cursor={false}
                              />
                            ) : (
                              <TypeAnimation
                                sequence={[device.brand]}
                                wrapper="span"
                                speed={50}
                                repeat={0}
                                cursor={false}
                              />
                            )}
                          </TableCell>
                          <TableCell className={`max-w-xs truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            {device.rowClass === 'scraping-success' ? (
                              <TypeAnimation
                                sequence={[device.model]}
                                wrapper="span"
                                speed={50}
                                className="text-purple-700 dark:text-purple-300 font-medium"
                                repeat={0}
                                cursor={false}
                              />
                            ) : device.rowClass === 'database-data' ? (
                              <TypeAnimation
                                sequence={[device.model]}
                                wrapper="span"
                                speed={50}
                                className={`${isDark ? 'text-purple-300' : 'text-purple-700'} font-medium`}
                                repeat={0}
                                cursor={false}
                              />
                            ) : (
                              <TypeAnimation
                                sequence={[device.model]}
                                wrapper="span"
                                speed={50}
                                repeat={0}
                                cursor={false}
                              />
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              {device.status === 'error' ? (
                                // Show retry button for error devices
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleRetryDevice(device.deviceId)}
                                  className="text-orange-600 border-orange-300 hover:bg-orange-50"
                                  disabled={device.status === 'scraping'}
                                >
                                  <RefreshCw className="h-3 w-3 mr-1" />
                                  Retry
                                </Button>
                              ) : (
                                // Show View button for success devices - use stored API response or fetch if needed
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={async () => {
                                    // Use stored API response data if available, otherwise fetch
                                    if (device.apiResponseData) {
                                      setSelectedDeviceForModal(device.apiResponseData);
                                    } else {
                                      // Fallback for older data without stored response
                                      setSelectedDeviceForModal(device);
                                    }
                                    setShowJsonModal(true);
                                  }}
                                  disabled={device.status === 'scraping'}
                                >
                                  <Eye className="h-3 w-3 mr-1" />
                                  View
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
