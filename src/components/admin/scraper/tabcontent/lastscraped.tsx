'use client';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'react-toastify';
import { Database, RefreshCw, Save, Edit3, Clock, Smartphone, Newspaper, Image, BookOpen } from 'lucide-react';

interface LastscrapedRecord {
  id: number;
  type: 'devices' | 'news' | 'images' | 'glossary';
  last_scraped_id: number;
  last_scraped_name: string | null;
  updated_at: string;
  created_at: string;
}

interface LastscrapedTabContentProps {
  isDark: boolean;
}

export default function LastscrapedTabContent({ isDark }: LastscrapedTabContentProps) {
  const [lastscrapedData, setLastscrapedData] = useState<LastscrapedRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  // Form states
  const [selectedType, setSelectedType] = useState<string>('devices');
  const [scrapedId, setScrapedId] = useState<string>('');
  const [scrapedName, setScrapedName] = useState<string>('');

  // Load lastscraped data
  const loadLastscrapedData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/lastscraped');
      const result = await response.json();

      if (result.success) {
        setLastscrapedData(result.data);
      } else {
        throw new Error(result.error || 'Failed to load lastscraped data');
      }
    } catch (error: any) {
      console.error('Error loading lastscraped data:', error);
      toast.error('Failed to load lastscraped data: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Load data on mount
  useEffect(() => {
    loadLastscrapedData();
  }, []);

  // Update lastscraped
  const handleUpdateLastscraped = async () => {
    if (!scrapedId.trim()) {
      toast.error('Scraped ID is required');
      return;
    }

    const id = parseInt(scrapedId);
    if (isNaN(id) || id < 0) {
      toast.error('Scraped ID must be a valid positive number');
      return;
    }

    try {
      setIsUpdating(true);
      const response = await fetch('/api/admin/lastscraped', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: selectedType,
          last_scraped_id: id,
          last_scraped_name: scrapedName.trim() || undefined,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(`Lastscraped updated for ${selectedType}`);
        await loadLastscrapedData(); // Reload data

        // Reset form
        setScrapedId('');
        setScrapedName('');
      } else {
        throw new Error(result.error || 'Failed to update lastscraped');
      }
    } catch (error: any) {
      console.error('Error updating lastscraped:', error);
      toast.error('Failed to update lastscraped: ' + error.message);
    } finally {
      setIsUpdating(false);
    }
  };

  // Get icon for type
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'devices':
        return <Smartphone className="h-4 w-4" />;
      case 'news':
        return <Newspaper className="h-4 w-4" />;
      case 'images':
        return <Image className="h-4 w-4" />;
      case 'glossary':
        return <BookOpen className="h-4 w-4" />;
      default:
        return <Database className="h-4 w-4" />;
    }
  };

  // Get type display name
  const getTypeDisplayName = (type: string) => {
    switch (type) {
      case 'devices':
        return 'Devices';
      case 'news':
        return 'News';
      case 'images':
        return 'Images';
      case 'glossary':
        return 'Glossary';
      default:
        return type;
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  // Handle type selection change
  const handleTypeChange = (type: string) => {
    setSelectedType(type);

    // Auto-fill current values when type changes
    const existingRecord = lastscrapedData.find(record => record.type === type);
    if (existingRecord) {
      setScrapedId(existingRecord.last_scraped_id.toString());
      setScrapedName(existingRecord.last_scraped_name || '');
    } else {
      setScrapedId('');
      setScrapedName('');
    }
  };

  if (isLoading) {
    return (
      <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <Database className="h-5 w-5 text-blue-600" />
            Last Scraped Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading lastscraped data...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          <Database className="h-5 w-5 text-blue-600" />
          Last Scraped Tracking
        </CardTitle>
        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Manage the last scraped IDs for different content types
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Manual Update Form */}
        <div className={`p-4 rounded-lg border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-gray-50 border-gray-200'}`}>
          <h3 className={`text-lg font-semibold mb-4 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <Edit3 className="h-5 w-5" />
            Manual Update
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Type Selection */}
            <div className="space-y-2">
              <Label htmlFor="type-select">Type</Label>
              <Select value={selectedType} onValueChange={handleTypeChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="devices">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4" />
                      Devices
                    </div>
                  </SelectItem>
                  <SelectItem value="news">
                    <div className="flex items-center gap-2">
                      <Newspaper className="h-4 w-4" />
                      News
                    </div>
                  </SelectItem>
                  <SelectItem value="images">
                    <div className="flex items-center gap-2">
                      <Image className="h-4 w-4" />
                      Images
                    </div>
                  </SelectItem>
                  <SelectItem value="glossary">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      Glossary
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Scraped ID */}
            <div className="space-y-2">
              <Label htmlFor="scraped-id">Last Scraped ID</Label>
              <Input
                id="scraped-id"
                type="number"
                placeholder="e.g., 12345"
                value={scrapedId}
                onChange={(e) => setScrapedId(e.target.value)}
              />
            </div>

            {/* Scraped Name */}
            <div className="space-y-2">
              <Label htmlFor="scraped-name">Last Scraped Name (Optional)</Label>
              <Input
                id="scraped-name"
                placeholder="e.g., Samsung Galaxy S24"
                value={scrapedName}
                onChange={(e) => setScrapedName(e.target.value)}
              />
            </div>

            {/* Update Button */}
            <div className="space-y-2 flex items-end">
              <Button
                onClick={handleUpdateLastscraped}
                disabled={isUpdating}
                className="w-full"
              >
                {isUpdating ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Update
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Current Values Table */}
        <div>
          <h3 className={`text-lg font-semibold mb-4 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <Clock className="h-5 w-5" />
            Current Values
          </h3>

          <div className="max-h-96 overflow-auto border rounded-lg bg-gray-50 dark:bg-gray-900">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-100 dark:bg-gray-800">
                  <TableHead className="text-xs">Type</TableHead>
                  <TableHead className="text-xs">Last ID</TableHead>
                  <TableHead className="text-xs">Name</TableHead>
                  <TableHead className="text-xs">Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lastscrapedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <div className="flex flex-col items-center space-y-2">
                        <Database className="h-8 w-8 text-gray-300" />
                        <p>No lastscraped data found</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  lastscrapedData.map((record) => (
                    <TableRow key={record.id} className="text-xs hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getTypeIcon(record.type)}
                          <Badge variant="outline" className="text-xs">
                            {getTypeDisplayName(record.type)}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono font-medium">
                        {record.last_scraped_id || '0'}
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={record.last_scraped_name || 'No name'}>
                          {record.last_scraped_name || '-'}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-gray-500">
                        {formatTimestamp(record.updated_at)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Refresh Button */}
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={loadLastscrapedData}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
