'use client';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { AlertTriangle, CheckCircle, Download, FileText, Search, Trash2, Eye, Filter, XCircle, Clock, Database } from 'lucide-react';
import { toast } from 'react-toastify';

interface ScrapingLog {
  id: number;
  time: string; // Changed from timestamp to time
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  source: string;
  type: 'devices' | 'news' | 'images' | 'glossary'; // Added type field
  duration?: number;
  action?: any; // Changed from details to action
  item_id?: number; // Changed from deviceId to item_id
  item_name?: string; // Changed from deviceName to item_name
}

interface LogsTabContentProps {
  isDark: boolean;
}

export default function LogsTabContent({ isDark }: LogsTabContentProps) {
  // State management
  const [logs, setLogs] = useState<ScrapingLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<ScrapingLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('7d');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isClearingLogs, setIsClearingLogs] = useState(false);
  const [selectedLog, setSelectedLog] = useState<ScrapingLog | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const logsPerPage = 50;

  // Load logs data from API
  const loadLogs = async () => {
    try {
      setIsLoading(true);
      console.log('Loading scraping logs...');

      // Add timeout to prevent infinite loading
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch('/api/admin/scraping-logs', {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      clearTimeout(timeoutId);

      console.log('API Response status:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('API Response data:', result);

      if (result.success && result.data) {
        setLogs(result.data);
        setFilteredLogs(result.data);
        console.log(`Loaded ${result.data.length} logs successfully`);
      } else {
        throw new Error(result.error || 'Invalid response format');
      }
    } catch (error: any) {
      console.error('Error loading logs:', error);

      // Handle different error types
      if (error.name === 'AbortError') {
        toast.error('API request timeout - please try again');
      } else if (error.message.includes('fetch')) {
        toast.error('Network error - cannot connect to server');
      } else {
        toast.error('Failed to load scraping logs: ' + error.message);
      }

      // Set empty data on error to show "no data" state
      setLogs([]);
      setFilteredLogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Load logs data
  useEffect(() => {
    loadLogs();
  }, []);

  // Filter logs based on search term, level, type, and date
  useEffect(() => {
    let filtered = logs;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.source?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.item_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Level filter
    if (levelFilter !== 'all') {
      filtered = filtered.filter(log => log.level === levelFilter);
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(log => log.type === typeFilter);
    }

    // Date filter
    const now = new Date();
    const filterDate = new Date(now);
    switch (dateFilter) {
      case '1h':
        filterDate.setHours(filterDate.getHours() - 1);
        break;
      case '24h':
        filterDate.setDate(filterDate.getDate() - 1);
        break;
      case '7d':
        filterDate.setDate(filterDate.getDate() - 7);
        break;
      case '30d':
        filterDate.setDate(filterDate.getDate() - 30);
        break;
      default:
        // No date filter
        break;
    }

    if (dateFilter !== 'all') {
      filtered = filtered.filter(log => new Date(log.time) >= filterDate);
    }

    setFilteredLogs(filtered);
    setCurrentPage(1); // Reset to first page when filtering
  }, [logs, searchTerm, levelFilter, typeFilter, dateFilter]);

  // Pagination logic
  const indexOfLastLog = currentPage * logsPerPage;
  const indexOfFirstLog = indexOfLastLog - logsPerPage;
  const currentLogs = filteredLogs.slice(indexOfFirstLog, indexOfLastLog);
  const totalPages = Math.ceil(filteredLogs.length / logsPerPage);

  // Handle clear all logs
  const handleClearLogs = async () => {
    if (!confirm('Are you sure you want to clear all logs? This action cannot be undone.')) {
      return;
    }

    setIsClearingLogs(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      setLogs([]);
      setFilteredLogs([]);
      toast.success('All logs cleared successfully');
    } catch (error) {
      console.error('Error clearing logs:', error);
      toast.error('Failed to clear logs');
    } finally {
      setIsClearingLogs(false);
    }
  };

  // Handle export logs
  const handleExportLogs = () => {
    const csvContent = [
      ['Time', 'Level', 'Type', 'Source', 'Item ID', 'Item Name', 'Message', 'Duration (ms)'].join(','),
      ...filteredLogs.map(log => [
        new Date(log.time).toLocaleString(),
        log.level.toUpperCase(),
        log.type,
        log.source || '',
        log.item_id || '',
        `"${log.item_name || ''}"`,
        `"${log.message}"`,
        log.duration || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `scraping_logs_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Logs exported successfully');
  };

  // Format timestamp
  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  // Get log level icon and color
  const getLogLevelInfo = (level: string) => {
    switch (level) {
      case 'error':
        return {
          icon: <XCircle className="h-4 w-4" />,
          badge: <Badge variant="destructive" className="text-xs">ERROR</Badge>
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="h-4 w-4" />,
          badge: <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">WARNING</Badge>
        };
      case 'success':
        return {
          icon: <CheckCircle className="h-4 w-4" />,
          badge: <Badge variant="default" className="text-xs">SUCCESS</Badge>
        };
      case 'info':
      default:
        return {
          icon: <FileText className="h-4 w-4" />,
          badge: <Badge variant="secondary" className="text-xs">INFO</Badge>
        };
    }
  };

  // Handle view details
  const handleViewDetails = (log: ScrapingLog) => {
    setSelectedLog(log);
    setShowDetailsModal(true);
  };

  if (isLoading) {
    return (
      <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <FileText className="h-5 w-5 text-purple-600" />
            Scraping Logs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            <span className="ml-2">Loading logs...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          <FileText className="h-5 w-5 text-purple-600" />
          Scraping Logs ({filteredLogs.length})
        </CardTitle>
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-64">
            <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
            <Input
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Level Filter */}
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="error">Error</SelectItem>
            </SelectContent>
          </Select>

          {/* Type Filter */}
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="devices">Devices</SelectItem>
              <SelectItem value="news">News</SelectItem>
              <SelectItem value="images">Images</SelectItem>
              <SelectItem value="glossary">Glossary</SelectItem>
            </SelectContent>
          </Select>

          {/* Date Filter */}
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="1h">Last Hour</SelectItem>
              <SelectItem value="24h">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={handleExportLogs}
            variant="outline"
            disabled={filteredLogs.length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>

          <Button
            onClick={handleClearLogs}
            variant="outline"
            className="text-red-600 border-red-300 hover:bg-red-50"
            disabled={isClearingLogs}
          >
            {isClearingLogs ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2" />
                Clearing...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="max-h-96 overflow-auto border rounded-lg bg-gray-50 dark:bg-gray-900">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-100 dark:bg-gray-800">
                  <TableHead className="text-xs">Time</TableHead>
                  <TableHead className="text-xs">Level</TableHead>
                  <TableHead className="text-xs">Type</TableHead>
                  <TableHead className="text-xs">Source</TableHead>
                  <TableHead className="text-xs">Message</TableHead>
                  <TableHead className="text-xs">Item</TableHead>
                  <TableHead className="text-xs">Duration</TableHead>
                  <TableHead className="text-xs text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <div className="flex flex-col items-center space-y-2">
                        <FileText className="h-8 w-8 text-gray-300" />
                        <p>No logs found matching your filters</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  currentLogs.map((log) => {
                    const levelInfo = getLogLevelInfo(log.level);
                    return (
                      <TableRow key={log.id} className="text-xs hover:bg-muted/50">
                        <TableCell className="font-mono text-gray-500">
                          {new Date(log.time).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {levelInfo.icon}
                            {levelInfo.badge}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs font-medium">
                            {log.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">
                            {log.source}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <div className="truncate" title={log.message}>
                            {log.message}
                          </div>
                        </TableCell>
                        <TableCell>
                          {log.item_name && (
                            <div className="flex flex-col">
                              <span className="text-xs font-medium">{log.item_name}</span>
                              {log.item_id && (
                                <span className="text-xs text-gray-500">ID: {log.item_id}</span>
                              )}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          {log.duration && (
                            <span className={`text-xs ${log.duration > 5000 ? 'text-red-600' : log.duration > 2000 ? 'text-yellow-600' : 'text-green-600'}`}>
                              {log.duration}ms
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {log.action && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewDetails(log)}
                              className="h-8 w-8 p-0"
                            >
                              <Eye className="h-3 w-3" />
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Showing {indexOfFirstLog + 1} to {Math.min(indexOfLastLog, filteredLogs.length)} of {filteredLogs.length} logs
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm px-3 py-2">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>

      {/* Details Modal */}
      {showDetailsModal && selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`bg-white dark:bg-slate-800 rounded-lg max-w-2xl w-full max-h-96 overflow-auto ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Log Details</h3>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <span className="font-medium">Time:</span> {formatTimestamp(selectedLog.time)}
                </div>
                <div>
                  <span className="font-medium">Level:</span> {getLogLevelInfo(selectedLog.level).badge}
                </div>
                <div>
                  <span className="font-medium">Type:</span> <Badge variant="outline" className="ml-2">{selectedLog.type}</Badge>
                </div>
                <div>
                  <span className="font-medium">Message:</span> {selectedLog.message}
                </div>
                <div>
                  <span className="font-medium">Source:</span> <Badge variant="secondary" className="ml-2">{selectedLog.source}</Badge>
                </div>
                {selectedLog.item_name && (
                  <div>
                    <span className="font-medium">Item:</span> {selectedLog.item_name} {selectedLog.item_id ? `(ID: ${selectedLog.item_id})` : ''}
                  </div>
                )}
                {selectedLog.duration && (
                  <div>
                    <span className="font-medium">Duration:</span> {selectedLog.duration}ms
                  </div>
                )}
                {selectedLog.action && (
                  <div>
                    <span className="font-medium">Action Result:</span>
                    <pre className="mt-2 p-3 bg-gray-100 dark:bg-gray-700 rounded text-sm overflow-x-auto max-h-32 overflow-y-auto">
                      {JSON.stringify(selectedLog.action, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
