'use client';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Calendar, Clock, Plus, Settings, Trash2, Edit, Play, Pause, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';

interface ScrapingSchedule {
  id: number;
  name: string;
  description: string;
  cronExpression: string;
  frequency: 'hourly' | 'daily' | 'weekly' | 'monthly' | 'custom';
  sources: string[];
  lastRun: string;
  nextRun: string;
  status: 'active' | 'paused' | 'error';
  enabled: boolean;
  totalRuns: number;
  successCount: number;
  failureCount: number;
  devicesScraped: number;
  executionTime: number; // average execution time in minutes
}

interface SchedulesTabContentProps {
  isDark: boolean;
}

export default function SchedulesTabContent({ isDark }: SchedulesTabContentProps) {
  // State management
  const [schedules, setSchedules] = useState<ScrapingSchedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ScrapingSchedule | null>(null);
  const [activeRuns, setActiveRuns] = useState<ScrapingSchedule[]>([]);

  // Mock data for demonstration
  const mockSchedules: ScrapingSchedule[] = [
    {
      id: 1,
      name: 'Daily Full Scrape',
      description: 'Complete scraping of all configured sources once per day',
      cronExpression: '0 2 * * *',
      frequency: 'daily',
      sources: ['PhoneDB.net', 'GSMArena API'],
      lastRun: '2025-11-19T02:00:00Z',
      nextRun: '2025-11-20T02:00:00Z',
      status: 'active',
      enabled: true,
      totalRuns: 156,
      successCount: 147,
      failureCount: 9,
      devicesScraped: 23450,
      executionTime: 45
    },
    {
      id: 2,
      name: 'Weekly Updates',
      description: 'Targeted update of new and updated devices weekly',
      cronExpression: '0 3 * * 1',
      frequency: 'weekly',
      sources: ['Apple Devices', 'Samsung Devices'],
      lastRun: '2025-11-11T03:00:00Z',
      nextRun: '2025-11-18T03:00:00Z',
      status: 'paused',
      enabled: false,
      totalRuns: 42,
      successCount: 40,
      failureCount: 2,
      devicesScraped: 1230,
      executionTime: 120
    },
    {
      id: 3,
      name: 'Hourly Monitoring',
      description: 'Light monitoring scrape every hour',
      cronExpression: '0 * * * *',
      frequency: 'hourly',
      sources: ['PhoneDB.net'],
      lastRun: '2025-11-19T14:00:00Z',
      nextRun: '2025-11-19T15:00:00Z',
      status: 'active',
      enabled: true,
      totalRuns: 168,
      successCount: 165,
      failureCount: 3,
      devicesScraped: 890,
      executionTime: 3
    },
    {
      id: 4,
      name: 'Monthly Archive',
      description: 'Full archive of all devices at month end',
      cronExpression: '0 1 1 * *',
      frequency: 'monthly',
      sources: ['PhoneDB.net', 'GSMArena API', 'Apple Devices', 'Samsung Devices'],
      lastRun: '2025-10-01T01:00:00Z',
      nextRun: '2025-12-01T01:00:00Z',
      status: 'error',
      enabled: true,
      totalRuns: 24,
      successCount: 22,
      failureCount: 2,
      devicesScraped: 123450,
      executionTime: 180
    }
  ];

  // Form state for add/edit dialogs
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    cronExpression: '0 2 * * *',
    frequency: 'daily' as 'hourly' | 'daily' | 'weekly' | 'monthly' | 'custom',
    sources: [] as string[],
    enabled: true
  });

  // Load schedules data
  useEffect(() => {
    const loadSchedules = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        setSchedules(mockSchedules);
      } catch (error) {
        console.error('Error loading schedules:', error);
        toast.error('Failed to load scraping schedules');
      } finally {
        setIsLoading(false);
      }
    };

    loadSchedules();
  }, []);

  // Predefined frequency options
  const frequencyOptions = [
    { value: 'hourly', label: 'Hourly', cron: '0 * * * *' },
    { value: 'daily', label: 'Daily', cron: '0 2 * * *' },
    { value: 'weekly', label: 'Weekly', cron: '0 3 * * 1' },
    { value: 'monthly', label: 'Monthly', cron: '0 1 1 * *' },
    { value: 'custom', label: 'Custom Cron', cron: '' }
  ];

  // Available sources for selection
  const availableSources = [
    'PhoneDB.net',
    'GSMArena API',
    'Apple Devices',
    'Samsung Devices',
    'Sony Mobile Devices',
    'OnePlus Devices'
  ];

  // Handle form submission (add or edit)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Schedule name is required');
      return;
    }

    if (formData.sources.length === 0) {
      toast.error('At least one source must be selected');
      return;
    }

    try {
      if (editingSchedule) {
        // Update existing schedule
        setSchedules(prev => prev.map(schedule =>
          schedule.id === editingSchedule.id
            ? {
                ...schedule,
                ...formData,
                lastRun: editingSchedule.lastRun,
                nextRun: editingSchedule.nextRun,
                status: 'active',
                totalRuns: editingSchedule.totalRuns,
                successCount: editingSchedule.successCount,
                failureCount: editingSchedule.failureCount,
                devicesScraped: editingSchedule.devicesScraped,
                executionTime: editingSchedule.executionTime
              }
            : schedule
        ));
        toast.success('Schedule updated successfully');
      } else {
        // Add new schedule
        const newSchedule: ScrapingSchedule = {
          id: schedules.length + 1,
          ...formData,
          lastRun: '',
          nextRun: calculateNextRun(formData.cronExpression),
          status: 'active',
          totalRuns: 0,
          successCount: 0,
          failureCount: 0,
          devicesScraped: 0,
          executionTime: 0
        };
        setSchedules(prev => [...prev, newSchedule]);
        toast.success('Schedule created successfully');
      }

      // Reset form and close dialog
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving schedule:', error);
      toast.error('Failed to save schedule');
    }
  };

  // Handle dialog close
  const handleCloseDialog = () => {
    setShowAddDialog(false);
    setShowEditDialog(false);
    setEditingSchedule(null);
    setFormData({
      name: '',
      description: '',
      cronExpression: '0 2 * * *',
      frequency: 'daily',
      sources: [],
      enabled: true
    });
  };

  // Handle edit button click
  const handleEdit = (schedule: ScrapingSchedule) => {
    setEditingSchedule(schedule);
    setFormData({
      name: schedule.name,
      description: schedule.description,
      cronExpression: schedule.cronExpression,
      frequency: schedule.frequency,
      sources: schedule.sources,
      enabled: schedule.enabled
    });
    setShowEditDialog(true);
  };

  // Handle delete schedule
  const handleDelete = async (scheduleId: number) => {
    if (confirm('Are you sure you want to delete this schedule?')) {
      try {
        setSchedules(prev => prev.filter(schedule => schedule.id !== scheduleId));
        toast.success('Schedule deleted successfully');
      } catch (error) {
        console.error('Error deleting schedule:', error);
        toast.error('Failed to delete schedule');
      }
    }
  };

  // Handle enable/disable toggle
  const handleToggleEnabled = async (scheduleId: number, enabled: boolean) => {
    try {
      setSchedules(prev => prev.map(schedule =>
        schedule.id === scheduleId
          ? { ...schedule, enabled }
          : schedule
      ));
      toast.success(enabled ? 'Schedule enabled' : 'Schedule disabled');
    } catch (error) {
      console.error('Error toggling schedule:', error);
      toast.error('Failed to update schedule status');
    }
  };

  // Handle run now (manual execution)
  const handleRunNow = async (schedule: ScrapingSchedule) => {
    try {
      setActiveRuns(prev => [...prev, schedule]);
      toast.info(`Starting manual execution of "${schedule.name}"`);

      // Simulate execution
      await new Promise(resolve => setTimeout(resolve, 3000 + Math.random() * 2000));

      // Simulate success/failure
      const success = Math.random() > 0.1; // 90% success rate

      if (success) {
        setSchedules(prev => prev.map(s =>
          s.id === schedule.id
            ? {
                ...s,
                lastRun: new Date().toISOString(),
                nextRun: calculateNextRun(s.cronExpression),
                status: 'active' as const,
                totalRuns: s.totalRuns + 1,
                successCount: s.successCount + 1,
                devicesScraped: s.devicesScraped + 15 + Math.floor(Math.random() * 85),
                executionTime: Math.max(2, s.executionTime + (Math.random() * 2 - 1)) // Slight variance
              }
            : s
        ));
        toast.success(`Schedule "${schedule.name}" completed successfully`);
      } else {
        setSchedules(prev => prev.map(s =>
          s.id === schedule.id
            ? {
                ...s,
                lastRun: new Date().toISOString(),
                status: 'error' as const,
                totalRuns: s.totalRuns + 1,
                failureCount: s.failureCount + 1
              }
            : s
        ));
        toast.error(`Schedule "${schedule.name}" failed`);
      }
    } catch (error) {
      console.error('Error running schedule:', error);
      toast.error('Failed to run schedule');
    } finally {
      setActiveRuns(prev => prev.filter(s => s.id !== schedule.id));
    }
  };

  // Calculate next run from cron expression (simplified)
  const calculateNextRun = (cronExpression: string) => {
    // Simple calculation for demo - in real app, use a cron parser library
    const now = new Date();
    const tomorrow = new Date(now);

    // Add 24 hours for demo
    tomorrow.setHours(now.getHours() + 24);
    return tomorrow.toISOString();
  };

  // Handle frequency change
  const handleFrequencyChange = (frequency: string) => {
    const selectedOption = frequencyOptions.find(opt => opt.value === frequency);
    if (selectedOption) {
      setFormData(prev => ({
        ...prev,
        frequency: frequency as any,
        cronExpression: frequency === 'custom' ? prev.cronExpression : selectedOption.cron
      }));
    }
  };

  // Handle source selection
  const handleSourceToggle = (sourceName: string) => {
    setFormData(prev => ({
      ...prev,
      sources: prev.sources.includes(sourceName)
        ? prev.sources.filter(s => s !== sourceName)
        : [...prev.sources, sourceName]
    }));
  };

  // Get status badge
  const getStatusBadge = (schedule: ScrapingSchedule) => {
    const isActive = activeRuns.some(s => s.id === schedule.id);

    if (isActive) {
      return (
        <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
          Running
        </Badge>
      );
    }

    switch (schedule.status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>;
      case 'paused':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Paused</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  // Calculate success rate
  const getSuccessRate = (schedule: ScrapingSchedule) => {
    if (schedule.totalRuns === 0) return '0%';
    return `${((schedule.successCount / schedule.totalRuns) * 100).toFixed(1)}%`;
  };

  if (isLoading) {
    return (
      <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <Calendar className="h-5 w-5 text-indigo-600" />
            Scraping Schedules
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <span className="ml-2">Loading schedules...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          <Calendar className="h-5 w-5 text-indigo-600" />
          Scraping Schedules ({schedules.length})
        </CardTitle>
        <Button
          onClick={() => setShowAddDialog(true)}
          className="bg-green-600 hover:bg-green-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Schedule
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="max-h-96 overflow-auto border rounded-lg bg-gray-50 dark:bg-gray-900">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-100 dark:bg-gray-800">
                  <TableHead className="text-xs">Schedule</TableHead>
                  <TableHead className="text-xs">Frequency</TableHead>
                  <TableHead className="text-xs">Sources</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-xs">Last Run</TableHead>
                  <TableHead className="text-xs">Next Run</TableHead>
                  <TableHead className="text-xs">Stats</TableHead>
                  <TableHead className="text-xs">Enabled</TableHead>
                  <TableHead className="text-xs text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedules.map((schedule) => (
                  <TableRow key={schedule.id} className="text-xs hover:bg-muted/50">
                    <TableCell>
                      <div className="flex flex-col">
                        <div className="font-medium">{schedule.name}</div>
                        <div className="text-xs text-gray-500 truncate max-w-xs" title={schedule.description}>
                          {schedule.description}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs capitalize">
                        {schedule.frequency}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {schedule.sources.slice(0, 2).map((source, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {source}
                          </Badge>
                        ))}
                        {schedule.sources.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{schedule.sources.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(schedule)}
                    </TableCell>
                    <TableCell className="text-gray-500">
                      {schedule.lastRun ? new Date(schedule.lastRun).toLocaleDateString() : 'Never'}
                    </TableCell>
                    <TableCell className="text-gray-500">
                      {schedule.nextRun ? new Date(schedule.nextRun).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <div className="text-xs">
                        <div>Success: {getSuccessRate(schedule)}</div>
                        <div>Runs: {schedule.totalRuns}</div>
                        <div>Devices: {schedule.devicesScraped}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={schedule.enabled}
                        onCheckedChange={(checked) => handleToggleEnabled(schedule.id, checked)}
                        className={`${
                          isDark
                            ? 'data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-slate-600 [&>span]:bg-white [&>span]:border-white'
                            : 'data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'
                        }`}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRunNow(schedule)}
                          disabled={!schedule.enabled || activeRuns.some(s => s.id === schedule.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Play className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(schedule)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(schedule.id)}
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

          {schedules.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">No schedules configured</p>
              <p className="text-sm">Create automated scraping schedules to keep your data up-to-date</p>
            </div>
          )}
        </div>
      </CardContent>

      {/* Add Schedule Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className={`sm:max-w-[600px] max-h-[80vh] overflow-y-auto ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
          <DialogHeader>
            <DialogTitle>Create Scraping Schedule</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="schedule-name">Schedule Name</Label>
              <Input
                id="schedule-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Daily Full Scrape"
                required
              />
            </div>
            <div>
              <Label htmlFor="schedule-description">Description</Label>
              <Textarea
                id="schedule-description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Schedule description..."
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="schedule-frequency">Frequency</Label>
                <Select value={formData.frequency} onValueChange={handleFrequencyChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {frequencyOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="schedule-cron">Cron Expression</Label>
                <Input
                  id="schedule-cron"
                  value={formData.cronExpression}
                  onChange={(e) => setFormData(prev => ({ ...prev, cronExpression: e.target.value }))}
                  placeholder="0 2 * * *"
                  disabled={formData.frequency !== 'custom'}
                />
              </div>
            </div>
            <div>
              <Label>Sources to Include</Label>
              <div className="mt-2 grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                {availableSources.map(source => (
                  <div key={source} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`source-${source}`}
                      checked={formData.sources.includes(source)}
                      onChange={() => handleSourceToggle(source)}
                      className="rounded border-gray-300"
                    />
                    <Label htmlFor={`source-${source}`} className="text-sm">
                      {source}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="schedule-enabled"
                checked={formData.enabled}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, enabled: checked }))}
              />
              <Label htmlFor="schedule-enabled">Enable schedule immediately</Label>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Create Schedule
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Schedule Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className={`sm:max-w-[600px] max-h-[80vh] overflow-y-auto ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
          <DialogHeader>
            <DialogTitle>Edit Scraping Schedule</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="edit-schedule-name">Schedule Name</Label>
              <Input
                id="edit-schedule-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Daily Full Scrape"
                required
              />
            </div>
            <div>
              <Label htmlFor="edit-schedule-description">Description</Label>
              <Textarea
                id="edit-schedule-description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Schedule description..."
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-schedule-frequency">Frequency</Label>
                <Select value={formData.frequency} onValueChange={handleFrequencyChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {frequencyOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-schedule-cron">Cron Expression</Label>
                <Input
                  id="edit-schedule-cron"
                  value={formData.cronExpression}
                  onChange={(e) => setFormData(prev => ({ ...prev, cronExpression: e.target.value }))}
                  placeholder="0 2 * * *"
                  disabled={formData.frequency !== 'custom'}
                />
              </div>
            </div>
            <div>
              <Label>Sources to Include</Label>
              <div className="mt-2 grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                {availableSources.map(source => (
                  <div key={source} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`edit-source-${source}`}
                      checked={formData.sources.includes(source)}
                      onChange={() => handleSourceToggle(source)}
                      className="rounded border-gray-300"
                    />
                    <Label htmlFor={`edit-source-${source}`} className="text-sm">
                      {source}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="edit-schedule-enabled"
                checked={formData.enabled}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, enabled: checked }))}
              />
              <Label htmlFor="edit-schedule-enabled">Schedule enabled</Label>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Update Schedule
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
