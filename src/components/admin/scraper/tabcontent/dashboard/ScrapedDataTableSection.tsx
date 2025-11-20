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
import { Database, FileJson, FileSpreadsheet, RefreshCw } from 'lucide-react';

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

interface ScrapedDataTableSectionProps {
  isDark: boolean;
  showScrapedData: boolean;
  scrapedData: Device[];
  currentScrapingDeviceId: number | null;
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
  currentScrapingDeviceId,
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
          {currentScrapingDeviceId && (
            <Badge variant="outline" className="ml-2 animate__animated animate__pulse animate__infinite">
              Scraping Device ID: {currentScrapingDeviceId}
            </Badge>
          )}
        </CardTitle>
        <CardDescription className={isDark ? 'text-slate-400' : 'text-gray-600'}>
          View and analyze the scraped device data
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="max-h-96 overflow-auto border rounded-lg bg-gray-50 dark:bg-gray-900">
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
                    // Loading latest devices from database
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <div className="flex flex-col items-center space-y-2">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                          <p>Loading latest devices from database...</p>
                        </div>
                      </TableCell>
                    </TableRow>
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
                        // Skeleton row with fadeInDown animation and blinking opacity effect
                        <TableRow
                          key={`skeleton-${device.deviceId}-${Date.now()}`}
                          className="text-xs"
                          style={{
                            animation: 'fadeInDown 0.6s ease-out forwards, blink 1.5s ease-in-out infinite',
                            opacity: 0,
                            transform: 'translateY(-20px)'
                          }}
                        >
                          <TableCell className="font-mono text-blue-600 dark:text-blue-400 text-center">
                            {device.deviceId}
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <div className="h-4 w-48 bg-gray-200 dark:bg-gray-700 rounded"></div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
                              scraping...
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                              <div className="h-8 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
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
                          <TableCell className="font-mono text-center">{device.deviceId}</TableCell>
                          <TableCell className="max-w-xs truncate">
                            {device.rowClass === 'scraping-success' ? (
                              <span className="text-green-700 dark:text-green-300 font-medium">
                                {device.name || device.deviceName}
                              </span>
                            ) : (
                              device.name || device.deviceName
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
                          <TableCell>
                            {device.rowClass === 'scraping-success' ? (
                              <span className="text-blue-700 dark:text-blue-300 font-medium">
                                {device.brand}
                              </span>
                            ) : (
                              device.brand
                            )}
                          </TableCell>
                          <TableCell className="max-w-xs truncate">
                            {device.rowClass === 'scraping-success' ? (
                              <span className="text-purple-700 dark:text-purple-300 font-medium">
                                {device.model}
                              </span>
                            ) : (
                              device.model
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
                                // Show JSON and Details buttons for success devices
                                <>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedDeviceForModal(device);
                                      setShowJsonModal(true);
                                    }}
                                    disabled={device.status === 'scraping'}
                                  >
                                    <FileJson className="h-3 w-3 mr-1" />
                                    JSON
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedDeviceForModal(device);
                                      setShowTableModal(true);
                                    }}
                                    disabled={device.status === 'scraping'}
                                  >
                                    <FileSpreadsheet className="h-3 w-3 mr-1" />
                                    Details
                                  </Button>
                                </>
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
