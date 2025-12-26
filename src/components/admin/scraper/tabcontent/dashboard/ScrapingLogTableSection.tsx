'use client';
import React, { useState } from 'react';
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
import { Database, Info, Eye, RefreshCw, FileText, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { TypeAnimation } from 'react-type-animation';
import { toast } from 'react-toastify';
import ScrapingLogDialog from '@/components/admin/scraping/scrapinglogtablesection/dialog';

// Modularization completed successfully!
// [x] Create modular dialog component at admin/scraping/scrapinglogtablesection/dialog.tsx
// [x] Update main ScrapingLogTableSection.tsx to import and use the dialog component
// [x] Remove dialog code from main component
// [x] Test the modularization works correctly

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

interface ScrapingLogTableSectionProps {
  isDark: boolean;
  showScrapingLogs: boolean;
  scrapingLogs: ScrapingLogWithDevice[];
  clientSideScraping: ClientSideScrapingState;
  isLoadingHistoricalLogs: boolean;
  handleRetryDevice: (deviceId: number) => Promise<void>;
  setSelectedDeviceForModal: (device: any) => void;
  setShowJsonModal: (value: boolean) => void;
  setShowTableModal: (value: boolean) => void;
  selectedScrapingType?: { type: string; label: string };
}

export default function ScrapingLogTableSection({
  isDark,
  showScrapingLogs,
  scrapingLogs,
  clientSideScraping,
  isLoadingHistoricalLogs,
  handleRetryDevice,
  setSelectedDeviceForModal,
  setShowJsonModal,
  setShowTableModal,
  selectedScrapingType,
}: ScrapingLogTableSectionProps) {
  const [selectedLog, setSelectedLog] = useState<ScrapingLogWithDevice | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  if (!showScrapingLogs) return null;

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
    <>
      <Card className={`
        backdrop-blur-sm bg-background/95 border-border/50 shadow-xl
        animate-fade-up animate-once animate-duration-300 animate-ease-out
        ${isDark
          ? 'bg-gradient-to-br from-gray-900/95 to-slate-900/95 border-slate-800/50'
          : 'bg-gradient-to-br from-white/95 to-gray-50/95 border-gray-200/50'
        }
      `}>
        <CardHeader className="px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <CardTitle className={`
                flex items-center gap-3 text-xl font-semibold tracking-tight
                ${isDark ? 'text-slate-100' : 'text-gray-900'}
              `}>
                <div className={`
                  p-2.5 rounded-xl
                  ${isDark
                    ? 'bg-gradient-to-br from-purple-600/20 to-indigo-600/20 border border-purple-500/20'
                    : 'bg-gradient-to-br from-purple-100 to-indigo-100 border border-purple-200/50'
                  }
                `}>
                  <FileText className="h-5 w-5 text-purple-600" />
                </div>
                <span>Scraping Logs</span>
                <span className={`
                  font-mono text-base px-3 py-1 rounded-full
                  ${isDark
                    ? 'bg-slate-800/80 text-slate-300 border border-slate-700/50'
                    : 'bg-gray-100 text-gray-700 border border-gray-200'
                  }
                `}>
                  {scrapingLogs.length}
                </span>
              </CardTitle>
              <CardDescription className={`
                text-sm tracking-wide flex items-center gap-2
                ${isDark ? 'text-slate-400' : 'text-gray-600'}
              `}>
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
                  Live scraping progress
                </span>
                <span className="text-muted-foreground">•</span>
                <span>Real-time log updates</span>
                <span className="text-muted-foreground">•</span>
                <span>Detailed device analytics</span>
              </CardDescription>
            </div>

            {/* Status Indicators */}
            <div className="flex items-center gap-3">
              {clientSideScraping.isActive && !clientSideScraping.isPaused && (
                <div className={`
                  flex items-center gap-2 px-4 py-2.5 rounded-xl border
                  animate-pulse-slow
                  ${isDark
                    ? 'bg-gradient-to-r from-emerald-900/30 to-green-900/20 border-emerald-800/30'
                    : 'bg-gradient-to-r from-emerald-50 to-green-50/80 border-emerald-200'
                  }
                `}>
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-ping" />
                  <span className={`
                    text-sm font-medium font-mono
                    ${isDark ? 'text-emerald-300' : 'text-emerald-700'}
                  `}>
                    Scraping Device #{clientSideScraping.currentDeviceId.toLocaleString()}
                  </span>
                </div>
              )}

              {clientSideScraping.isPaused && (
                <div className={`
                  flex items-center gap-2 px-4 py-2.5 rounded-xl border
                  ${isDark
                    ? 'bg-gradient-to-r from-amber-900/30 to-yellow-900/20 border-amber-800/30'
                    : 'bg-gradient-to-r from-amber-50 to-yellow-50/80 border-amber-200'
                  }
                `}>
                  <div className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className={`
                    text-sm font-medium font-mono
                    ${isDark ? 'text-amber-300' : 'text-amber-700'}
                  `}>
                    Paused at #{clientSideScraping.currentDeviceId.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-0">
          <div className="px-6">
            {/* Table Container */}
            <div className={`
              rounded-2xl border overflow-hidden
              ${isDark
                ? 'bg-slate-900/50 border-slate-800/50'
                : 'bg-white/50 border-gray-200/50'
              }
              backdrop-blur-sm
            `}>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className={`
                      border-b
                      ${isDark
                        ? 'border-slate-800/80 bg-slate-900/30'
                        : 'border-gray-200 bg-gray-50/50'
                      }
                    `}>
                      {['Time', 'Level', 'Type', 'Source', 'Device ID', 'Device Name', 'Status', 'Duration', ''].map((header, idx) => (
                        <TableHead key={idx} className={`
                          px-4 py-3.5 text-xs font-semibold tracking-wide uppercase
                          ${isDark ? 'text-slate-400' : 'text-gray-600'}
                          ${idx === 8 ? 'text-right' : ''}
                          ${header === 'Device Name' ? 'min-w-[200px]' : ''}
                        `}>
                          {header}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {isLoadingHistoricalLogs ? (
                      // Enhanced Skeletons
                      Array.from({ length: 5 }, (_, index) => (
                        <TableRow key={`loading-${index}`} className="border-b border-border/50">
                          {Array.from({ length: 9 }, (_, cellIdx) => (
                            <TableCell key={cellIdx} className="px-4 py-3">
                              <div className={`
                                h-4 rounded-lg animate-pulse
                                ${cellIdx === 5 ? 'w-48' : cellIdx === 8 ? 'w-20 ml-auto' : 'w-20'}
                                ${isDark ? 'bg-slate-800' : 'bg-gray-200'}
                              `} />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : scrapingLogs.length === 0 ? (
                      // Enhanced Empty State
                      <TableRow>
                        <TableCell colSpan={9} className="px-4 py-16 text-center">
                          <div className="flex flex-col items-center space-y-4">
                            <div className={`
                              p-4 rounded-2xl mb-2
                              ${isDark
                                ? 'bg-slate-800/50 border border-slate-700/50'
                                : 'bg-gray-100 border border-gray-200/50'
                              }
                            `}>
                              <FileText className={`
                                h-10 w-10
                                ${isDark ? 'text-slate-500' : 'text-gray-400'}
                              `} />
                            </div>
                            <div className="space-y-2">
                              <h3 className={`
                                text-lg font-semibold
                                ${isDark ? 'text-slate-200' : 'text-gray-900'}
                              `}>
                                No scraping logs yet
                              </h3>
                              <p className={`
                                text-sm max-w-sm
                                ${isDark ? 'text-slate-400' : 'text-gray-600'}
                              `}>
                                Start scraping to collect device data and generate real-time logs
                              </p>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      // Log Rows
                      scrapingLogs.map((log: ScrapingLogWithDevice, index: number) => {
                        const levelInfo = getLogLevelInfo(log.level, isDark);

                        return log.isSkeleton ? (
                          // Skeleton Loading Row
                          <TableRow key={`skeleton-${index}`} className="border-b border-border/50">
                            <TableCell className="px-4 py-3">
                              <div className={`
                                h-3 w-16 rounded animate-pulse
                                ${isDark ? 'bg-slate-800' : 'bg-gray-200'}
                              `} />
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className={`
                                  h-6 w-16 rounded-full animate-pulse
                                  ${isDark ? 'bg-blue-900/30' : 'bg-blue-100'}
                                `} />
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div className={`
                                h-6 w-12 rounded border animate-pulse
                                ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-100 border-gray-200'}
                              `} />
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div className={`
                                h-6 w-10 rounded animate-pulse
                                ${isDark ? 'bg-slate-800' : 'bg-gray-200'}
                              `} />
                            </TableCell>
                            <TableCell className="px-4 py-3 font-mono">
                              <div className={`
                                h-4 w-12 rounded animate-pulse
                                ${isDark ? 'bg-slate-800' : 'bg-gray-200'}
                              `} />
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div className="space-y-2">
                                <div className={`
                                  h-3 w-40 rounded animate-pulse
                                  ${isDark ? 'bg-slate-800' : 'bg-gray-200'}
                                `} />
                                <div className={`
                                  h-2 w-24 rounded animate-pulse
                                  ${isDark ? 'bg-slate-800' : 'bg-gray-200'}
                                `} />
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div className={`
                                h-6 w-16 rounded-full animate-pulse
                                ${isDark ? 'bg-blue-900/30' : 'bg-blue-100'}
                              `} />
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div className={`
                                h-3 w-8 rounded animate-pulse
                                ${isDark ? 'bg-slate-800' : 'bg-gray-200'}
                              `} />
                            </TableCell>
                            <TableCell className="px-4 py-3 text-right">
                              <div className={`
                                h-8 w-16 rounded border animate-pulse ml-auto
                                ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-100 border-gray-200'}
                              `} />
                            </TableCell>
                          </TableRow>
                        ) : (
                          // Actual Log Row
                          <TableRow
                            key={log.id}
                            className={`
                              border-b border-border/50 transition-all duration-200
                              animate-fade-down animate-once animate-duration-300
                              ${log.rowClass === 'scraping-success'
                                ? isDark
                                  ? 'bg-gradient-to-r from-emerald-950/10 to-emerald-900/5 border-l-4 border-l-emerald-500'
                                  : 'bg-gradient-to-r from-emerald-50/50 to-emerald-50/30 border-l-4 border-l-emerald-400'
                                : log.rowClass === 'scraping-error'
                                ? isDark
                                  ? 'bg-gradient-to-r from-rose-950/10 to-rose-900/5 border-l-4 border-l-rose-500'
                                  : 'bg-gradient-to-r from-rose-50/50 to-rose-50/30 border-l-4 border-l-rose-400'
                                : isDark
                                ? 'hover:bg-slate-800/30'
                                : 'hover:bg-gray-50/50'
                              }
                            `}
                          >
                            <TableCell className={`px-4 py-3 font-mono text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                              {new Date(log.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </TableCell>

                            <TableCell className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className={`
                                  p-1.5 rounded-lg
                                  ${levelInfo.color}
                                `}>
                                  {levelInfo.icon}
                                </div>
                                {getLogLevelInfo(log.level, isDark).badge}
                              </div>
                            </TableCell>

                            <TableCell className="px-4 py-3">
                              <Badge variant="outline" className="text-xs font-medium tracking-wide">
                                {log.type}
                              </Badge>
                            </TableCell>

                            <TableCell className="px-4 py-3">
                              <Badge variant="secondary" className={`
                                text-xs font-mono
                                ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-gray-100 text-gray-700'}
                              `}>
                                {log.source}
                              </Badge>
                            </TableCell>

                            <TableCell className={`
                              px-4 py-3 font-mono text-sm
                              ${isDark ? 'text-slate-300' : 'text-gray-900'}
                            `}>
                              {log.item_id || '—'}
                            </TableCell>

                            <TableCell className="px-4 py-3 max-w-xs">
                              <div className="space-y-1">
                                <span className={`
                                  text-sm font-medium truncate block
                                  ${isDark ? 'text-slate-200' : 'text-gray-900'}
                                `}>
                                  {log.item_name || 'Unknown Device'}
                                </span>
                                {log.message && (
                                  <span className={`
                                    text-xs truncate block
                                    ${isDark ? 'text-slate-400' : 'text-gray-600'}
                                  `}>
                                    {log.message}
                                  </span>
                                )}
                              </div>
                            </TableCell>

                            <TableCell className="px-4 py-3">
                              <Badge className={`
                                text-xs font-medium px-2.5 py-1
                                ${log.level === 'success'
                                  ? isDark ? 'bg-emerald-900/30 text-emerald-300' : 'bg-emerald-100 text-emerald-800'
                                  : log.level === 'error'
                                  ? isDark ? 'bg-rose-900/30 text-rose-300' : 'bg-rose-100 text-rose-800'
                                  : log.level === 'warning'
                                  ? isDark ? 'bg-amber-900/30 text-amber-300' : 'bg-amber-100 text-amber-800'
                                  : isDark ? 'bg-slate-800 text-slate-300' : 'bg-gray-100 text-gray-700'
                                }
                              `}>
                                {log.level}
                              </Badge>
                            </TableCell>

                            <TableCell className="px-4 py-3">
                              {log.duration && (
                                <span className={`
                                  text-sm font-mono
                                  ${log.duration > 5000
                                    ? 'text-rose-600'
                                    : log.duration > 2000
                                    ? 'text-amber-600'
                                    : 'text-emerald-600'
                                  }
                                `}>
                                  {log.duration}ms
                                </span>
                              )}
                            </TableCell>

                            <TableCell className="px-4 py-3 text-right">
                              {log.level === 'error' && log.item_id ? (
                                <div className="flex items-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => log.item_id && handleRetryDevice(log.item_id)}
                                    className={`
                                      h-8 px-3 text-xs font-medium
                                      ${isDark
                                        ? 'text-red-400 hover:text-red-300 hover:bg-red-900/30'
                                        : 'text-red-600 hover:text-red-700 hover:bg-red-50'
                                      }
                                    `}
                                    title="Coba ulang scraping device ini"
                                  >
                                    <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                                    Retry
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedLog(log);
                                      setShowDetailsModal(true);
                                    }}
                                    className={`
                                      h-8 px-3 text-xs font-medium
                                      ${isDark
                                        ? 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/50'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                                      }
                                    `}
                                    title="Lihat detail error"
                                  >
                                    <Eye className="h-3.5 w-3.5 mr-1.5" />
                                    Details
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedLog(log);
                                    setShowDetailsModal(true);
                                  }}
                                  className={`
                                    h-8 px-3 text-xs font-medium
                                    ${isDark
                                      ? 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/50'
                                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                                    }
                                  `}
                                  title="Lihat detail scraping"
                                >
                                  <Eye className="h-3.5 w-3.5 mr-1.5" />
                                  Details
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scraping Log Dialog */}
      <ScrapingLogDialog
        isDark={isDark}
        selectedLog={selectedLog}
        showDetailsModal={showDetailsModal}
        setShowDetailsModal={setShowDetailsModal}
        handleRetryDevice={handleRetryDevice}
        setSelectedDeviceForModal={setSelectedDeviceForModal}
        setShowJsonModal={setShowJsonModal}
        setShowTableModal={setShowTableModal}
      />
    </>
  );
}
