'use client';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, CheckCircle, Globe, Plus, Settings, Trash2, Edit, ExternalLink, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';

interface ScrapingSource {
  id: number;
  name: string;
  url: string;
  status: 'active' | 'inactive' | 'error';
  type: 'api' | 'website';
  lastChecked: string;
  responseTime?: number;
  deviceCount?: number;
  errorMessage?: string;
  priority: 'high' | 'medium' | 'low';
  isEnabled: boolean;
}

interface SourcesTabContentProps {
  isDark: boolean;
}

export default function SourcesTabContent({ isDark }: SourcesTabContentProps) {
  // State management
  const [sources, setSources] = useState<ScrapingSource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingSource, setEditingSource] = useState<ScrapingSource | null>(null);
  const [isTestingSources, setIsTestingSources] = useState(false);

  // Mock data for demonstration
  const mockSources: ScrapingSource[] = [
    {
      id: 1,
      name: 'PhoneDB.net',
      url: 'https://phonedb.net',
      status: 'active',
      type: 'website',
      lastChecked: '2025-11-19T15:00:00Z',
      responseTime: 1450,
      deviceCount: 18472,
      priority: 'high',
      isEnabled: true
    },
    {
      id: 2,
      name: 'GSMArena API',
      url: 'https://api.gsmarena.com',
      status: 'active',
      type: 'api',
      lastChecked: '2025-11-19T14:45:00Z',
      responseTime: 890,
      deviceCount: 15643,
      priority: 'high',
      isEnabled: true
    },
    {
      id: 3,
      name: 'Sony Mobile Devices',
      url: 'https://www.sonymobile.com/devices',
      status: 'inactive',
      type: 'website',
      lastChecked: '2025-11-18T12:30:00Z',
      responseTime: 2300,
      deviceCount: 145,
      errorMessage: 'Access denied - rate limited',
      priority: 'medium',
      isEnabled: false
    },
    {
      id: 4,
      name: 'Samsung Devices',
      url: 'https://www.samsung.com/devices',
      status: 'error',
      type: 'website',
      lastChecked: '2025-11-19T13:15:00Z',
      errorMessage: 'SSL certificate error',
      priority: 'medium',
      isEnabled: true
    },
    {
      id: 5,
      name: 'Apple Devices',
      url: 'https://www.apple.com/devices',
      status: 'active',
      type: 'website',
      lastChecked: '2025-11-19T14:00:00Z',
      responseTime: 780,
      deviceCount: 89,
      priority: 'low',
      isEnabled: true
    }
  ];

  // Form state for add/edit dialogs
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    type: 'website' as 'api' | 'website',
    priority: 'medium' as 'high' | 'medium' | 'low',
    isEnabled: true
  });

  // Load sources data
  useEffect(() => {
    const loadSources = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        setSources(mockSources);
      } catch (error) {
        console.error('Error loading sources:', error);
        toast.error('Failed to load scraping sources');
      } finally {
        setIsLoading(false);
      }
    };

    loadSources();
  }, []);

  // Handle form submission (add or edit)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.url.trim()) {
      toast.error('Name and URL are required');
      return;
    }

    try {
      if (editingSource) {
        // Update existing source
        setSources(prev => prev.map(source =>
          source.id === editingSource.id
            ? { ...source, ...formData, lastChecked: new Date().toISOString() }
            : source
        ));
        toast.success('Source updated successfully');
      } else {
        // Add new source
        const newSource: ScrapingSource = {
          id: sources.length + 1,
          ...formData,
          status: 'active',
          lastChecked: new Date().toISOString(),
          responseTime: undefined,
          deviceCount: undefined
        };
        setSources(prev => [...prev, newSource]);
        toast.success('Source added successfully');
      }

      // Reset form and close dialog
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving source:', error);
      toast.error('Failed to save source');
    }
  };

  // Handle dialog close
  const handleCloseDialog = () => {
    setShowAddDialog(false);
    setShowEditDialog(false);
    setEditingSource(null);
    setFormData({
      name: '',
      url: '',
      type: 'website',
      priority: 'medium',
      isEnabled: true
    });
  };

  // Handle edit button click
  const handleEdit = (source: ScrapingSource) => {
    setEditingSource(source);
    setFormData({
      name: source.name,
      url: source.url,
      type: source.type,
      priority: source.priority,
      isEnabled: source.isEnabled
    });
    setShowEditDialog(true);
  };

  // Handle delete source
  const handleDelete = async (sourceId: number) => {
    if (confirm('Are you sure you want to delete this source?')) {
      try {
        setSources(prev => prev.filter(source => source.id !== sourceId));
        toast.success('Source deleted successfully');
      } catch (error) {
        console.error('Error deleting source:', error);
        toast.error('Failed to delete source');
      }
    }
  };

  // Handle toggle enable/disable
  const handleToggleEnabled = async (sourceId: number, enabled: boolean) => {
    try {
      setSources(prev => prev.map(source =>
        source.id === sourceId
          ? { ...source, isEnabled: enabled }
          : source
      ));
      toast.success(enabled ? 'Source enabled' : 'Source disabled');
    } catch (error) {
      console.error('Error toggling source:', error);
      toast.error('Failed to update source status');
    }
  };

  // Test all sources
  const handleTestAllSources = async () => {
    setIsTestingSources(true);
    try {
      // Simulate testing all sources
      for (const source of sources) {
        if (source.isEnabled) {
          await new Promise(resolve => setTimeout(resolve, 500));
          // Simulate some sources failing
          const isSuccessful = Math.random() > 0.2; // 80% success rate
          setSources(prev => prev.map(s =>
            s.id === source.id
              ? {
                  ...s,
                  status: isSuccessful ? 'active' as const : 'error' as const,
                  lastChecked: new Date().toISOString(),
                  responseTime: isSuccessful ? Math.floor(Math.random() * 2000) + 500 : undefined,
                  errorMessage: isSuccessful ? undefined : 'Connection timeout'
                }
              : s
          ));
        }
      }
      toast.success('All sources tested successfully');
    } catch (error) {
      console.error('Error testing sources:', error);
      toast.error('Failed to test sources');
    } finally {
      setIsTestingSources(false);
    }
  };

  // Format time ago
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (isLoading) {
    return (
      <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <Globe className="h-5 w-5 text-blue-600" />
            Scraping Sources
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading sources...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          <Globe className="h-5 w-5 text-blue-600" />
          Scraping Sources
        </CardTitle>
        <div className="flex gap-3">
          <Button
            onClick={() => setShowAddDialog(true)}
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Source
          </Button>
          <Button
            onClick={handleTestAllSources}
            disabled={isTestingSources}
            variant="outline"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isTestingSources ? 'animate-spin' : ''}`} />
            {isTestingSources ? 'Testing...' : 'Test All'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="max-h-96 overflow-auto border rounded-lg bg-gray-50 dark:bg-gray-900">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-100 dark:bg-gray-800">
                  <TableHead className="text-xs">Source</TableHead>
                  <TableHead className="text-xs">Type</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-xs">Priority</TableHead>
                  <TableHead className="text-xs">Response Time</TableHead>
                  <TableHead className="text-xs">Devices</TableHead>
                  <TableHead className="text-xs">Last Checked</TableHead>
                  <TableHead className="text-xs">Enabled</TableHead>
                  <TableHead className="text-xs text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sources.map((source) => (
                  <TableRow key={source.id} className="text-xs hover:bg-muted/50">
                    <TableCell>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 font-medium">
                          {source.name}
                          <ExternalLink className="h-3 w-3 text-gray-400" />
                        </div>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 text-xs truncate max-w-xs"
                        >
                          {source.url}
                        </a>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          source.type === 'api'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                            : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        }`}
                      >
                        {source.type.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {source.status === 'active' ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : source.status === 'error' ? (
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                        ) : (
                          <div className="h-3 w-3 rounded-full bg-gray-400"></div>
                        )}
                        <Badge
                          variant={source.status === 'active' ? 'default' : source.status === 'error' ? 'destructive' : 'secondary'}
                          className="text-xs"
                        >
                          {source.status.toUpperCase()}
                        </Badge>
                      </div>
                      {source.errorMessage && (
                        <div className="text-red-600 dark:text-red-400 text-xs mt-1 truncate max-w-32" title={source.errorMessage}>
                          {source.errorMessage}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          source.priority === 'high'
                            ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            : source.priority === 'low'
                            ? 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                        }`}
                      >
                        {source.priority.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {source.responseTime ? (
                        <span className={`text-xs ${source.responseTime > 2000 ? 'text-orange-600' : source.responseTime > 1000 ? 'text-yellow-600' : 'text-green-600'}`}>
                          {source.responseTime}ms
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {source.deviceCount ? (
                        source.deviceCount.toLocaleString()
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-gray-500 text-xs">
                      {formatTimeAgo(source.lastChecked)}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={source.isEnabled}
                        onCheckedChange={(checked) => handleToggleEnabled(source.id, checked)}
                        className={`${
                          isDark
                            ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-600 [&>span]:bg-white [&>span]:border-white'
                            : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'
                        }`}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(source)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(source.id)}
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {sources.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Globe className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">No scraping sources configured</p>
              <p className="text-sm">Add a source to start scraping device data</p>
            </div>
          )}
        </div>
      </CardContent>

      {/* Add Source Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className={`sm:max-w-[500px] ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
          <DialogHeader>
            <DialogTitle>Add Scraping Source</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Source Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., PhoneDB.net"
                required
              />
            </div>
            <div>
              <Label htmlFor="url">Source URL</Label>
              <Input
                id="url"
                type="url"
                value={formData.url}
                onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                placeholder="https://example.com"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type">Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: 'api' | 'website') => setFormData(prev => ({ ...prev, type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="website">Website</SelectItem>
                    <SelectItem value="api">API</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value: 'high' | 'medium' | 'low') => setFormData(prev => ({ ...prev, priority: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="isEnabled"
                checked={formData.isEnabled}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isEnabled: checked }))}
              />
              <Label htmlFor="isEnabled">Enable source immediately</Label>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Add Source
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Source Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className={`sm:max-w-[500px] ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
          <DialogHeader>
            <DialogTitle>Edit Scraping Source</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Source Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., PhoneDB.net"
                required
              />
            </div>
            <div>
              <Label htmlFor="edit-url">Source URL</Label>
              <Input
                id="edit-url"
                type="url"
                value={formData.url}
                onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                placeholder="https://example.com"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-type">Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: 'api' | 'website') => setFormData(prev => ({ ...prev, type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="website">Website</SelectItem>
                    <SelectItem value="api">API</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value: 'high' | 'medium' | 'low') => setFormData(prev => ({ ...prev, priority: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="edit-isEnabled"
                checked={formData.isEnabled}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isEnabled: checked }))}
              />
              <Label htmlFor="edit-isEnabled">Source enabled</Label>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Update Source
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
