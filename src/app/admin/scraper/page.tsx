'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
// Import modular tab components
import DashboardTabContent from '@/components/admin/scraper/tabcontent/Dashboard';
import SourcesTabContent from '@/components/admin/scraper/tabcontent/sources';
import LogsTabContent from '@/components/admin/scraper/tabcontent/logs';
import SchedulesTabContent from '@/components/admin/scraper/tabcontent/schedules';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Download,
  Upload,
  X,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Smartphone,
  TrendingUp,
  BarChart3,
  Grid3x3,
  List,
  Star,
  ExternalLink,
  Copy,
  RefreshCw,
  Settings,
  Archive,
  Target,
  Zap,
  Crown,
  BarChart4,
  PieChart,
  Activity,
  Shield,
  Clock,
  MapPin,
  Building,
  Link,
  Image,
  Tag,
  TrendingDown,
  AlertCircle,
  Info,
  Sparkles,
  Rocket,
  Lightbulb,
  Database,
  Cpu,
  HardDrive,
  Filter,
  Calendar,
  DollarSign,
  Package,
  CheckCircle,
  XCircle,
  Save,
  FileText,
  Camera,
  Wifi,
  Battery,
  Volume2,
  Bluetooth,
  Navigation,
  Nfc,
  Usb,
  Eye as EyeIcon,
  Heart,
  Share,
  Globe,
  Hash,
  Layers,
  Monitor,
  MemoryStick,
  Aperture,
  Video,
  Mic,
  Headphones,
  Radio,
  Fingerprint,
  Palette,
  Weight,
  Ruler,
  Droplets,
  Signal,
  Cpu as CpuIcon,
  Gpu,
  IdCard,
  Zap as FastCharge,
  BatteryCharging,
  RotateCcw,
  Clock as ClockIcon,
  Award,
  ThumbsUp,
  ThumbsDown,
  Star as StarIcon,
  Calendar as CalendarIcon,
  DollarSign as PriceIcon,
  Package as PackageIcon,
  Eye as ViewsIcon,
  Star as FeaturedIcon,
  MoreVertical,
  ChevronDown,
  ChevronUp,
  Upload as UploadIcon,
  Download as DownloadIcon,
  FileSpreadsheet,
  FileText as FileIcon,
  CheckSquare,
  Square,
  SlidersHorizontal,
  Search as SearchIcon,
  SortAsc,
  SortDesc,
  ArrowUpDown,
  Maximize2,
  Minimize2,
  RotateCw,
  Crop,
  Move,
  PlusCircle,
  MinusCircle,
  Hash as HashIcon,
  Link as LinkIcon,
  Globe as GlobeIcon,
  Target as TargetIcon,
  Award as AwardIcon,
  ThumbsUp as ThumbsUpIcon,
  ThumbsDown as ThumbsDownIcon,
  Star as StarRating,
  Calendar as DateIcon,
  DollarSign as CurrencyIcon,
  Package as StockIcon,
  Eye as ViewIcon,
  Star as FeatureIcon,
  MoreHorizontal as ActionsIcon,
  Filter as FilterIcon,
  Settings as SettingsIcon,
  RefreshCw as RefreshIcon,
  Download as ExportIcon,
  Upload as ImportIcon,
  Plus as AddIcon,
  Edit as EditIcon,
  Trash2 as DeleteIcon,
  Copy as DuplicateIcon,
  Eye as PreviewIcon,
  Save as SaveIcon,
  X as CancelIcon,
  CheckCircle as PublishIcon,
  Clock as ScheduleIcon,
  FileText as DraftIcon,
  Maximize2 as ExpandIcon,
  Minimize2 as CollapseIcon,
  ChevronRight as ExpandArrow,
  ChevronDown as CollapseArrow,
  Hash as TagIcon,
  Link as RelatedIcon,
  Award as RatingIcon,
  ThumbsUp as ProsIcon,
  ThumbsDown as ConsIcon,
  FileText as ReviewIcon,
  Star as ExpertIcon,
  Calendar as ReleaseIcon,
  DollarSign as PriceRangeIcon,
  Package as AvailabilityIcon,
  Eye as ViewsCountIcon,
  Star as FeaturedStatusIcon,
  MoreVertical as MenuIcon,
  SlidersHorizontal as AdvancedIcon,
  Search as SearchBarIcon,
  SortAsc as SortUpIcon,
  SortDesc as SortDownIcon,
  ArrowUpDown as SortIcon,
  Upload as UploadFileIcon,
  Download as DownloadFileIcon,
  FileSpreadsheet as ExcelIcon,
  FileText as CsvIcon,
  CheckSquare as SelectAllIcon,
  Square as SelectNoneIcon,
  Maximize2 as FullScreenIcon,
  Minimize2 as ExitFullScreenIcon,
  RotateCw as RotateIcon,
  Crop as CropIcon,
  Move as DragIcon,
  PlusCircle as AddFieldIcon,
  MinusCircle as RemoveFieldIcon,
  Hash as IdIcon,
  Link as UrlIcon,
  Globe as WebsiteIcon,
  Target as KeywordIcon,
  Award as SchemaIcon,
  ThumbsUp as ProsFieldIcon,
  ThumbsDown as ConsFieldIcon,
  FileText as EditorIcon,
  Star as RatingFieldIcon,
  Play,
  Pause,
  Square as StopIcon,
  RotateCcw as RestartIcon,
  AlertTriangle,
  CheckCircle2,
  XCircle as ErrorIcon,
  Clock4,
  CalendarDays,
  Timer,
  Webhook,
  Mail,
  Code,
  Database as DbIcon,
  Server,
  Cloud,
  ShieldCheck,
  Lock,
  Unlock,
  TestTube,
  Bug,
  Zap as LightningIcon,
  Cog,
  Wrench,
  Hammer,
  Scissors,
  FileCode,
  FileJson,
  MonitorSpeaker,
  Radio as RadioIcon,
  Wifi as WifiIcon,
  Bluetooth as BtIcon,
  Battery as BatteryIcon,
  Cpu as ProcessorIcon,
  HardDrive as StorageIcon,
} from 'lucide-react';

// Mock data for scraper sources
const mockScraperSources = [
  {
    id: '1',
    name: 'PhoneDB.net',
    baseUrl: 'https://phonedb.net',
    method: 'cURL',
    rateLimit: 5,
    status: 'active',
    lastScraped: '2024-10-31T10:30:00Z',
    totalDevices: 2450,
    successRate: 94.2,
    createdAt: '2024-01-15T08:00:00Z'
  },
  {
    id: '2',
    name: 'GSMArena',
    baseUrl: 'https://www.gsmarena.com',
    method: 'file_get_contents',
    rateLimit: 3,
    status: 'active',
    lastScraped: '2024-10-31T09:15:00Z',
    totalDevices: 1890,
    successRate: 91.8,
    createdAt: '2024-01-20T08:00:00Z'
  },
  {
    id: '3',
    name: 'Samsung Official',
    baseUrl: 'https://www.samsung.com',
    method: 'API',
    rateLimit: 10,
    status: 'inactive',
    lastScraped: '2024-10-30T14:20:00Z',
    totalDevices: 567,
    successRate: 87.3,
    createdAt: '2024-02-01T08:00:00Z'
  }
];

// Mock data for scraping logs
const mockScrapingLogs = [
  {
    id: '1',
    timestamp: '2024-10-31T11:45:00Z',
    source: 'PhoneDB.net',
    device: 'iPhone 15 Pro',
    url: 'https://phonedb.net/device.php?id=12345',
    status: 'success',
    duration: 2.3,
    details: 'Successfully scraped device specifications'
  },
  {
    id: '2',
    timestamp: '2024-10-31T11:42:00Z',
    source: 'GSMArena',
    device: 'Samsung Galaxy S24 Ultra',
    url: 'https://www.gsmarena.com/samsung_galaxy_s24_ultra-12541.php',
    status: 'failed',
    duration: 1.8,
    details: 'Timeout error - page took too long to load'
  },
  {
    id: '3',
    timestamp: '2024-10-31T11:40:00Z',
    source: 'PhoneDB.net',
    device: 'Google Pixel 8',
    url: 'https://phonedb.net/device.php?id=12346',
    status: 'success',
    duration: 1.9,
    details: 'Successfully scraped device specifications'
  }
];

// Mock data for scheduled scrapers
const mockScheduledScrapers = [
  {
    id: '1',
    name: 'Daily PhoneDB Update',
    source: 'PhoneDB.net',
    frequency: 'daily',
    lastRun: '2024-10-31T06:00:00Z',
    nextRun: '2024-11-01T06:00:00Z',
    status: 'active'
  },
  {
    id: '2',
    name: 'Weekly GSMArena Sync',
    source: 'GSMArena',
    frequency: 'weekly',
    lastRun: '2024-10-28T08:00:00Z',
    nextRun: '2024-11-04T08:00:00Z',
    status: 'active'
  },
  {
    id: '3',
    name: 'Monthly Samsung Update',
    source: 'Samsung Official',
    frequency: 'monthly',
    lastRun: '2024-10-01T10:00:00Z',
    nextRun: '2024-11-01T10:00:00Z',
    status: 'paused'
  }
];

export default function WebScraperManagementPage() {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sources, setSources] = useState(mockScraperSources);
  const [logs, setLogs] = useState(mockScrapingLogs);
  const [schedules, setSchedules] = useState(mockScheduledScrapers);
  const [isAddSourceOpen, setIsAddSourceOpen] = useState(false);
  const [isBulkScrapingOpen, setIsBulkScrapingOpen] = useState(false);
  const [scrapingProgress, setScrapingProgress] = useState(0);
  const [isScraping, setIsScraping] = useState(false);

  // Scraper Status Analytics
  const scraperStats = useMemo(() => {
    const activeSources = sources.filter(s => s.status === 'active').length;
    const totalDevices = sources.reduce((sum, s) => sum + s.totalDevices, 0);
    const avgSuccessRate = sources.reduce((sum, s) => sum + s.successRate, 0) / sources.length;
    const recentLogs = logs.filter(log => {
      const logDate = new Date(log.timestamp);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - logDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 1;
    });

    return {
      activeSources,
      totalDevices,
      avgSuccessRate: avgSuccessRate.toFixed(1),
      recentLogs: recentLogs.length,
      successLogs: recentLogs.filter(log => log.status === 'success').length,
      failedLogs: recentLogs.filter(log => log.status === 'failed').length
    };
  }, [sources, logs]);

  const handleStartScraping = () => {
    setIsScraping(true);
    setScrapingProgress(0);

    // Simulate scraping progress
    const interval = setInterval(() => {
      setScrapingProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScraping(false);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 500);
  };

  const handleStopScraping = () => {
    setIsScraping(false);
    setScrapingProgress(0);
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-900 text-white border-slate-800' : 'bg-gradient-to-br from-white via-gray-50 to-gray-100 text-gray-900 border-gray-200'}`}>
      <div className="max-w-8xl mx-auto p-6 space-y-6">
        {/* Enhanced Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className={`text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent`}>
                  Web Scraper Management
                </h1>
                <p className={`text-lg mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Comprehensive web scraping control and monitoring system
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              className="border-2 shadow-sm"
              onClick={() => setIsBulkScrapingOpen(true)}
            >
              <Upload className="h-4 w-4 mr-2" />
              Bulk Scrape
            </Button>
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/50 hover:shadow-xl hover:shadow-blue-500/60 transition-all"
              onClick={() => setIsAddSourceOpen(true)}
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Scraper Source
            </Button>
          </div>
        </div>

        {/* Enhanced Tabs Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className={`grid w-full grid-cols-4 lg:w-auto lg:inline-flex backdrop-blur-sm border p-1 rounded-2xl ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white/50 border-gray-200'}`}>
            <TabsTrigger
              value="dashboard"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-600/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden lg:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger
              value="sources"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Globe className="h-4 w-4" />
              <span className="hidden lg:inline">Sources</span>
            </TabsTrigger>
            <TabsTrigger
              value="logs"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span className="hidden lg:inline">Logs</span>
            </TabsTrigger>
            <TabsTrigger
              value="schedules"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span className="hidden lg:inline">Schedules</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <DashboardTabContent
              isDark={isDark}
              scraperStats={scraperStats}
              setSelectedDeviceForModal={() => {}}
              setShowJsonModal={() => {}}
              setShowTableModal={() => {}}
            />
          </TabsContent>

          <TabsContent value="sources" className="space-y-6">
            <SourcesTabContent isDark={isDark} sources={sources} />
          </TabsContent>

          <TabsContent value="logs" className="space-y-6">
            <LogsTabContent isDark={isDark} logs={logs} />
          </TabsContent>

          <TabsContent value="schedules" className="space-y-6">
            <SchedulesTabContent isDark={isDark} schedules={schedules} />
          </TabsContent>
        </Tabs>

        {/* Add Source Dialog */}
        <Dialog open={isAddSourceOpen} onOpenChange={setIsAddSourceOpen}>
          <DialogContent className={`max-w-2xl ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Add New Scraper Source
              </DialogTitle>
              <DialogDescription>
                Configure a new web scraping source with custom settings
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Source Name</label>
                  <Input
                    placeholder="e.g., PhoneDB.net"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Base URL</label>
                  <Input
                    placeholder="https://example.com"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Method</label>
                  <Select>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent className={isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}>
                      <SelectItem value="curl" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>cURL</SelectItem>
                      <SelectItem value="file_get_contents" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>file_get_contents</SelectItem>
                      <SelectItem value="api" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>API</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Rate Limit (req/min)</label>
                  <Input
                    type="number"
                    placeholder="5"
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>User Agent</label>
                <Input
                  placeholder="Mozilla/5.0..."
                  className="mt-1"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch className={`${isDark ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`} />
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Active Source</label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button variant="outline" onClick={() => setIsAddSourceOpen(false)}>
                Cancel
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
                Add Source
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Bulk Scraping Dialog */}
        <Dialog open={isBulkScrapingOpen} onOpenChange={setIsBulkScrapingOpen}>
          <DialogContent className={`max-w-2xl ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Bulk Scraping
              </DialogTitle>
              <DialogDescription className={isDark ? 'text-slate-400' : 'text-gray-600'}>
                Scrape multiple devices at once from URLs or file upload
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Source</label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent className={isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}>
                    {sources.filter(s => s.status === 'active').map((source, index) => (
                      <SelectItem key={source.id} value={source.id} className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} ${index === sources.filter(s => s.status === 'active').length - 1 ? 'last:border-b-0' : ''} transition-all duration-300 cursor-pointer py-1 px-7`}>{source.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>URLs (one per line)</label>
                <Textarea
                  placeholder="https://example.com/device1&#10;https://example.com/device2&#10;https://example.com/device3"
                  rows={6}
                  className="mt-1"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch className={`${isDark ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`} />
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Skip duplicates</label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button variant="outline" onClick={() => setIsBulkScrapingOpen(false)}>
                Cancel
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
                Start Bulk Scraping
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
