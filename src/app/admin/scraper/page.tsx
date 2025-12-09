'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTheme } from '@/lib/theme-context';
import Prism from 'prismjs';
import 'prismjs/components/prism-json';
import 'prismjs/plugins/line-numbers/prism-line-numbers';
import 'prismjs/plugins/line-numbers/prism-line-numbers.css';
import 'prismjs/themes/prism-coy.css';
import { TypeAnimation } from 'react-type-animation';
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
  Table as TableIcon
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

  // Modal state for device details
  const [selectedDeviceForModal, setSelectedDeviceForModal] = useState<any>(null);
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState('preview');
  const [featuresExpanded, setFeaturesExpanded] = useState(false); // Track features accordion state

  // Name mappings state
  const [nameMappings, setNameMappings] = useState<{
    tableMappings: Map<string, string>;
    columnMappings: Map<string, string>;
  }>({
    tableMappings: new Map(),
    columnMappings: new Map()
  });

  // Fetch name mappings on component mount
  useEffect(() => {
    const fetchNameMappings = async () => {
      try {
        console.log('🔍 Fetching name mappings...');
        const response = await fetch('/api/admin/name-mappings');
        console.log('📡 API response status:', response.status);
        if (response.ok) {
          const data = await response.json();
          console.log('📦 API data received:', data);
          if (data.success) {
            // Create Maps from array data
            const tableMappings = new Map<string, string>();
            const columnMappings = new Map<string, string>();

            // Build table mappings from array
            data.data.tableMappings.forEach((mapping: { transformedName: string; originalName: string }) => {
              tableMappings.set(mapping.transformedName, mapping.originalName);
            });

            // Build column mappings from array
            data.data.columnMappings.forEach((mapping: { transformedName: string; originalName: string; sectionName?: string }) => {
              const key = mapping.sectionName
                ? `${mapping.transformedName}:${mapping.sectionName}`
                : mapping.transformedName;
              columnMappings.set(key, mapping.originalName);
            });

            console.log('🗺️  Setting name mappings:', {
              tableMappings: Array.from(tableMappings.entries()),
              columnMappings: Array.from(columnMappings.entries())
            });
            console.log('🔍 Testing "introduction" mapping:', {
              hasMapping: tableMappings.has('introduction'),
              mappingValue: tableMappings.get('introduction'),
              allMappings: Array.from(tableMappings.entries())
            });
            setNameMappings({
              tableMappings,
              columnMappings
            });
          }
        } else {
          console.error('❌ API response not ok:', response.status);
        }
      } catch (error) {
        console.error('❌ Error fetching name mappings:', error);
      }
    };

    fetchNameMappings();
  }, []);

  // Helper functions to get original names from mappings
  const getOriginalTableName = (transformedName: string): string => {
    return nameMappings.tableMappings.get(transformedName) || transformedName;
  };

  const getTransformedSectionName = (originalSectionName: string): string => {
    // Find the transformed name from the original name
    for (const [transformed, original] of nameMappings.tableMappings.entries()) {
      if (original === originalSectionName) {
        return transformed;
      }
    }
    return originalSectionName; // Fallback
  };

  const getOriginalColumnName = (transformedName: string, sectionName?: string): string => {
    const key = sectionName ? `${transformedName}:${sectionName}` : transformedName;
    return nameMappings.columnMappings.get(key) || transformedName;
  };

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
  const JsonCodePreview = ({ data }: { data: any }) => {
    const [codeRef, setCodeRef] = useState<HTMLPreElement | null>(null);
    const [copyStatus, setCopyStatus] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle');

    useEffect(() => {
      if (codeRef && Prism) {
        Prism.highlightAllUnder(codeRef);
      }
    }, [data, codeRef]);

    const jsonData = data ? JSON.stringify(data, null, 2) : 'No device data available';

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
        a.download = `device-data-${data?.id || 'unknown'}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Download failed:', error);
      }
    };

    return (
      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 bg-gray-200 dark:bg-gray-700 border-b border-gray-300 dark:border-gray-600">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">JSON Data</span>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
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
                      className="h-6 w-6 p-0 hover:bg-gray-300 dark:hover:bg-gray-600"
                      disabled={copyStatus === 'copying'}
                    >
                      {copyStatus === 'copying' ? (
                        <RefreshCw className="h-3 w-3 animate-spin" />
                      ) : copyStatus === 'copied' ? (
                        <CheckCircle className="h-3 w-3 text-green-600" />
                      ) : copyStatus === 'error' ? (
                        <XCircle className="h-3 w-3 text-red-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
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
                      className="h-6 w-6 p-0 hover:bg-gray-300 dark:hover:bg-gray-600"
                    >
                      <Download className="h-3 w-3" />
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
            <code className="language-json text-gray-800 dark:text-gray-200">
              {jsonData}
            </code>
          </pre>
        </div>
      </div>
    );
  };

  // Custom Type Animation Hook
  const useTypeAnimation = (text: string, speed: number = 50, delay: number = 0) => {
    const [displayText, setDisplayText] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
      if (!text) {
        setDisplayText('');
        setCurrentIndex(0);
        setIsComplete(false);
        return;
      }

      const timeout = setTimeout(() => {
        if (currentIndex < text.length) {
          setDisplayText(text.slice(0, currentIndex + 1));
          setCurrentIndex(currentIndex + 1);
        } else {
          setIsComplete(true);
        }
      }, currentIndex === 0 ? delay : speed);

      return () => clearTimeout(timeout);
    }, [text, currentIndex, speed, delay]);

    return { displayText, isComplete };
  };

  // Professional Table Section Component with Show/Hide and Type Animation
  const TableSection = ({ section, deviceData }: { section: any, deviceData?: any }) => {
    const [isVisible, setIsVisible] = useState(true); // Default to shown
    const [isLoaded, setIsLoaded] = useState(false); // Track when data is loaded
    const [featuresExpanded, setFeaturesExpanded] = useState(false); // Track features accordion state

    // Trigger type animation when component mounts
    useEffect(() => {
      const timer = setTimeout(() => {
        setIsLoaded(true);
      }, 100);
      return () => clearTimeout(timer);
    }, []);

    // Get original section name from mapping
    const originalSectionName = getOriginalTableName(section.name);
    console.log(`🔍 Section mapping for "${section.name}":`, {
      originalSectionName,
      hasMapping: nameMappings.tableMappings.has(section.name),
      mappingValue: nameMappings.tableMappings.get(section.name)
    });

    // Note: We don't show device info rows here as they're already shown in the "Database Device Information" table above
    // We only show the section specifications

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400 border-b pb-2">
            {originalSectionName}
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsVisible(!isVisible)}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            {isVisible ? (
              <>
                <ChevronUp className="h-3 w-3 mr-1" />
                Hide
              </>
            ) : (
              <>
                <ChevronDown className="h-3 w-3 mr-1" />
                Show
              </>
            )}
          </Button>
        </div>

        {isVisible && (
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 shadow-sm border border-gray-200/50 dark:border-gray-700/50">
            <div className="relative w-full overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
                      Specification
                    </TableHead>
                    <TableHead className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
                      Value
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {/* Section Preview Rows - Only show these, no device info or features duplication */}
                  {section.preview && section.preview.map((item: any, itemIndex: number) => {
                    // Get the transformed section name for column mapping lookup
                    // section.name is the original name from scraped data, we need to transform it
                    const transformedSectionName = getTransformedSectionName(section.name);

                    // Debug logging
                    console.log(`🔍 Column mapping for "${item.key}" in section "${section.name}" (transformed: "${transformedSectionName}")`, {
                      itemKey: item.key,
                      originalSectionName: section.name,
                      transformedSectionName,
                      hasMapping: nameMappings.columnMappings.has(`${item.key}:${transformedSectionName}`),
                      mappingKey: `${item.key}:${transformedSectionName}`,
                      mappingValue: nameMappings.columnMappings.get(`${item.key}:${transformedSectionName}`),
                      allColumnMappings: Array.from(nameMappings.columnMappings.entries()).filter(([key]) => key.includes(transformedSectionName))
                    });

                    // Replace item.key with originalName if it matches transformedName from name mappings
                    const mappedItemKey = getOriginalColumnName(item.key, transformedSectionName);

                    // Check if this is a key field that should have type animation
                    const isTypeAnimatedField = ['Device Name', 'Brand', 'Model', 'device name', 'brand', 'model'].includes(mappedItemKey);

                    // Get original column name from mapping (now using the mapped key)
                    const originalColumnName = mappedItemKey;

                    if (isTypeAnimatedField && isLoaded) {
                      return (
                        <TableRow key={`section-${itemIndex}`} className="hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 dark:hover:from-blue-950/10 dark:hover:to-purple-950/10 group">
                          <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                            {originalColumnName}
                          </TableCell>
                          <TableCell className="font-mono text-gray-700 dark:text-gray-300">
                            <TypeAnimation
                              sequence={[
                                '',
                                item.value,
                                () => {
                                  // Optional callback after typing completes
                                }
                              ]}
                              wrapper="span"
                              cursor={false}
                              repeat={0}
                              speed={40}
                              className="inline-block min-w-[200px] text-purple-700 dark:text-purple-300 font-medium"
                              style={{ display: 'inline-block', minWidth: '200px' }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    }

                    return (
                      <TableRow key={`section-${itemIndex}`} className="hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 dark:hover:from-blue-950/10 dark:hover:to-purple-950/10 group">
                        <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                          {originalColumnName}
                        </TableCell>
                        <TableCell className="text-gray-700 dark:text-gray-300 font-medium">
                          {item.value}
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
    );
  };

  // JSON Structure Viewer Component with Expandable Accordion
  const JsonStructureViewer = ({ data, level = 0, maxItems = 10 }: { data: any; level?: number; maxItems?: number }) => {
    const [isExpanded, setIsExpanded] = useState(level < 2); // Auto-expand first 2 levels
    const [showAll, setShowAll] = useState(false);

    const indent = '  '.repeat(level);

    if (data === null || data === undefined) {
      return <span className="text-gray-500">null</span>;
    }

    if (typeof data === 'string') {
      return <span className="text-green-600">"{data}"</span>;
    }

    if (typeof data === 'number' || typeof data === 'boolean') {
      return <span className="text-blue-600">{String(data)}</span>;
    }

    if (Array.isArray(data)) {
      if (data.length === 0) {
        return <span className="text-gray-500">[]</span>;
      }

      const displayItems = showAll ? data : data.slice(0, maxItems);

      return (
        <div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center justify-center whitespace-nowrap font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50 rounded-md gap-1.5 has-[&svg]:px-2.5 h-6 px-2 text-xs font-mono cursor-pointer"
          >
            {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            Array ({data.length} items)
          </button>
          {isExpanded && (
            <div className="ml-4 space-y-1 border-l-2 border-border/30 pl-3">
              {displayItems.map((item, index) => (
                <div key={index}>
                  <JsonStructureViewer data={item} level={level + 1} maxItems={maxItems} />
                  {index < displayItems.length - 1 && ','}
                </div>
              ))}
              {data.length > maxItems && !showAll && (
                <button
                  onClick={() => setShowAll(true)}
                  className="text-blue-500 hover:text-blue-600 text-sm underline cursor-pointer"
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
        return <span className="text-gray-500">{"{}"}</span>;
      }

      const displayEntries = showAll ? entries : entries.slice(0, maxItems);

      return (
        <div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center justify-center whitespace-nowrap font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50 rounded-md gap-1.5 has-[&svg]:px-2.5 h-6 px-2 text-xs font-mono cursor-pointer"
          >
            {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            Object ({entries.length} properties)
          </button>
          {isExpanded && (
            <div className="ml-4 space-y-1 border-l-2 border-border/30 pl-3">
              {displayEntries.map(([key, value], index) => (
                <div key={key} className="flex gap-2 text-sm">
                  <span className="text-purple-600 font-semibold min-w-max">{key}:</span>
                  <JsonStructureViewer data={value} level={level + 1} maxItems={maxItems} />
                  {index < displayEntries.length - 1 && ','}
                </div>
              ))}
              {entries.length > maxItems && !showAll && (
                <button
                  onClick={() => setShowAll(true)}
                  className="text-blue-500 hover:text-blue-600 text-sm underline cursor-pointer"
                >
                  ... and {entries.length - maxItems} more properties (click to show all)
                </button>
              )}
            </div>
          )}
        </div>
      );
    }

    return <span className="text-red-600">Unknown type</span>;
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
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${isDark ? 'hover:bg-gray-600/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300' : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'}`}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden lg:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger
              value="sources"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${isDark ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300' : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'}`}
            >
              <Globe className="h-4 w-4" />
              <span className="hidden lg:inline">Sources</span>
            </TabsTrigger>
            <TabsTrigger
              value="logs"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${isDark ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300' : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'}`}
            >
              <FileText className="h-4 w-4" />
              <span className="hidden lg:inline">Logs</span>
            </TabsTrigger>
            <TabsTrigger
              value="schedules"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${isDark ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300' : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'}`}
            >
              <Clock className="h-4 w-4" />
              <span className="hidden lg:inline">Schedules</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <DashboardTabContent
              isDark={isDark}
              scraperStats={scraperStats}
              setSelectedDeviceForModal={setSelectedDeviceForModal}
              setShowJsonModal={() => setShowDeviceModal(true)}
              setShowTableModal={() => setShowDeviceModal(true)}
            />
          </TabsContent>

          <TabsContent value="sources" className="space-y-6">
            <SourcesTabContent isDark={isDark} />
          </TabsContent>

          <TabsContent value="logs" className="space-y-6">
            <LogsTabContent isDark={isDark} />
          </TabsContent>

          <TabsContent value="schedules" className="space-y-6">
            <SchedulesTabContent isDark={isDark} />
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

        {/* Device Data Modal with Tabs */}
        <Dialog open={showDeviceModal} onOpenChange={setShowDeviceModal}>
          <DialogContent className={`max-w-4xl max-h-[90vh] overflow-hidden flex flex-col gap-0 p-0 ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}>
            <DialogHeader className="flex flex-col gap-2 text-center sm:text-left px-6 py-4 border-b border-border/50">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="h-10 w-10 rounded-lg flex items-center justify-center bg-yellow-500">
                    <Code className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <DialogTitle className="text-base font-semibold truncate">
                      {selectedDeviceForModal?.name || 'Unknown Device'}
                    </DialogTitle>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                      <span>{JSON.stringify(selectedDeviceForModal, null, 2).length.toLocaleString()} bytes</span>
                      <div className="bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px h-3"></div>
                      <span className="capitalize">structured data</span>
                      <div className="bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px h-3"></div>
                      <Badge variant="secondary" className="text-xs">Data Terstruktur</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </DialogHeader>

            <div className="relative flex-1 px-6 py-4">
              <Tabs value={activeModalTab} onValueChange={setActiveModalTab} className="w-full">
                <TabsList className="bg-muted text-muted-foreground h-9 rounded-lg p-[3px] grid w-full grid-cols-3">
                  <TabsTrigger value="preview" className="flex items-center justify-center gap-2">
                    <Eye className="h-4 w-4" />
                    Preview
                  </TabsTrigger>
                  <TabsTrigger value="table" className="flex items-center justify-center gap-2">
                    <TableIcon className="h-4 w-4" />
                    Table
                  </TabsTrigger>
                  <TabsTrigger value="structure" className="flex items-center justify-center gap-2">
                    <Code className="h-4 w-4" />
                    Structure
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="preview" className="flex-1 outline-none mt-4">
                  <JsonCodePreview data={selectedDeviceForModal} />
                </TabsContent>

                <TabsContent value="table" className="flex-1 outline-none mt-4">
                  <div className="h-[600px] overflow-y-auto space-y-6 pr-2">
                    {/* Database Device Information */}
                    {selectedDeviceForModal && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-semibold text-green-600 dark:text-green-400 border-b pb-2">
                            Database Device Information
                          </h3>
                        </div>

                        <div className=" dark:from-green-950/20 dark:to-emerald-950/20 rounded-xl p-6 shadow-sm border border-green-200/50 dark:border-green-700/50">
                          <div className="relative w-full overflow-auto">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
                                    Database Field
                                  </TableHead>
                                  <TableHead className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20">
                                    Value
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                <TableRow className="hover:bg-gradient-to-r hover:from-green-50/50 hover:to-emerald-50/50 dark:hover:from-green-950/10 dark:hover:to-emerald-950/10 group">
                                  <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors">
                                    ID (UUID)
                                  </TableCell>
                                  <TableCell className="text-gray-700 dark:text-gray-300 font-medium font-mono text-sm">
                                    {selectedDeviceForModal.id}
                                  </TableCell>
                                </TableRow>
                                <TableRow className="hover:bg-gradient-to-r hover:from-green-50/50 hover:to-emerald-50/50 dark:hover:from-green-950/10 dark:hover:to-emerald-950/10 group">
                                  <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors">
                                    Device ID
                                  </TableCell>
                                  <TableCell className="text-gray-700 dark:text-gray-300 font-medium font-mono">
                                    {selectedDeviceForModal.deviceId}
                                  </TableCell>
                                </TableRow>
                                <TableRow className="hover:bg-gradient-to-r hover:from-green-50/50 hover:to-emerald-50/50 dark:hover:from-green-950/10 dark:hover:to-emerald-950/10 group">
                                  <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors">
                                    Name
                                  </TableCell>
                                  <TableCell className="font-mono text-gray-700 dark:text-gray-300">
                                    <TypeAnimation
                                      sequence={[
                                        '',
                                        selectedDeviceForModal.name,
                                        () => {}
                                      ]}
                                      wrapper="span"
                                      cursor={false}
                                      repeat={0}
                                      speed={40}
                                      className="inline-block min-w-[200px] text-emerald-700 dark:text-emerald-300 font-medium"
                                      style={{ display: 'inline-block', minWidth: '200px' }}
                                    />
                                  </TableCell>
                                </TableRow>
                                <TableRow className="hover:bg-gradient-to-r hover:from-green-50/50 hover:to-emerald-50/50 dark:hover:from-green-950/10 dark:hover:to-emerald-950/10 group">
                                  <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors">
                                    Brand
                                  </TableCell>
                                  <TableCell className="font-mono text-gray-700 dark:text-gray-300">
                                    <TypeAnimation
                                      sequence={[
                                        '',
                                        selectedDeviceForModal.brand,
                                        () => {}
                                      ]}
                                      wrapper="span"
                                      cursor={false}
                                      repeat={0}
                                      speed={40}
                                      className="inline-block min-w-[200px] text-emerald-700 dark:text-emerald-300 font-medium"
                                      style={{ display: 'inline-block', minWidth: '200px' }}
                                    />
                                  </TableCell>
                                </TableRow>
                                <TableRow className="hover:bg-gradient-to-r hover:from-green-50/50 hover:to-emerald-50/50 dark:hover:from-green-950/10 dark:hover:to-emerald-950/10 group">
                                  <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors">
                                    Model
                                  </TableCell>
                                  <TableCell className="font-mono text-gray-700 dark:text-gray-300">
                                    <TypeAnimation
                                      sequence={[
                                        '',
                                        selectedDeviceForModal.model,
                                        () => {}
                                      ]}
                                      wrapper="span"
                                      cursor={false}
                                      repeat={0}
                                      speed={40}
                                      className="inline-block min-w-[200px] text-emerald-700 dark:text-emerald-300 font-medium"
                                      style={{ display: 'inline-block', minWidth: '200px' }}
                                    />
                                  </TableCell>
                                </TableRow>
                                <TableRow className="hover:bg-gradient-to-r hover:from-green-50/50 hover:to-emerald-50/50 dark:hover:from-green-950/10 dark:hover:to-emerald-950/10 group">
                                  <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors">
                                    Image URL
                                  </TableCell>
                                  <TableCell className="text-gray-700 dark:text-gray-300 font-medium">
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono text-xs truncate max-w-[200px]">
                                        {selectedDeviceForModal.mainImage.src || 'N/A'}
                                      </span>
                                      {selectedDeviceForModal.mainImage.src && (
                                        <a href={selectedDeviceForModal.mainImage.src} target="_blank" rel="noopener noreferrer">
                                          <ExternalLink className="h-3 w-3 text-blue-500 flex-shrink-0 hover:text-blue-600 transition-colors cursor-pointer" />
                                        </a>
                                      )}
                                    </div>
                                  </TableCell>
                                </TableRow>
                                <TableRow className="hover:bg-gradient-to-r hover:from-green-50/50 hover:to-emerald-50/50 dark:hover:from-green-950/10 dark:hover:to-emerald-950/10 group">
                                  <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors">
                                    Created At
                                  </TableCell>
                                  <TableCell className="text-gray-700 dark:text-gray-300 font-medium font-mono text-sm">
                                    {selectedDeviceForModal.createdAt ? new Date(selectedDeviceForModal.createdAt).toLocaleString() : 'N/A'}
                                  </TableCell>
                                </TableRow>
                                <TableRow className="hover:bg-gradient-to-r hover:from-green-50/50 hover:to-emerald-50/50 dark:hover:from-green-950/10 dark:hover:to-emerald-950/10 group">
                                  <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors">
                                    Features Count
                                  </TableCell>
                                  <TableCell className="text-gray-700 dark:text-gray-300 font-medium">
                                    {selectedDeviceForModal.featuresCount || (selectedDeviceForModal.scrapedData?.features ? selectedDeviceForModal.scrapedData.features.length : 0)}
                                  </TableCell>
                                </TableRow>
                              </TableBody>
                            </Table>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Scraped Device Features Table */}
                    {selectedDeviceForModal?.features && selectedDeviceForModal.features.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-semibold text-purple-600 dark:text-purple-400 border-b pb-2">
                            Scraped Device Features ({selectedDeviceForModal.features.length})
                          </h3>
                        </div>

                        <div className=" dark:from-purple-950/20 dark:to-pink-950/20 rounded-xl p-6 shadow-sm border border-purple-200/50 dark:border-purple-700/50">
                          <div className="relative w-full overflow-auto">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
                                    Title
                                  </TableHead>
                                  <TableHead className="bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-950/20 dark:to-rose-950/20">
                                    Description
                                  </TableHead>
                                  <TableHead className="bg-gradient-to-r from-rose-50 to-red-50 dark:from-rose-950/20 dark:to-red-950/20">
                                    Icon
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {(featuresExpanded ? selectedDeviceForModal.features : selectedDeviceForModal.features.slice(0, 10)).map((feature: any, featureIndex: number) => (
                                  <TableRow key={featureIndex} className="hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-pink-50/50 dark:hover:from-purple-950/10 dark:hover:to-pink-950/10 group">
                                    <TableCell className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
                                      {feature.title}
                                    </TableCell>
                                    <TableCell className="text-gray-700 dark:text-gray-300 font-medium">
                                      {feature.alt.split(': ').pop()}
                                    </TableCell>
                                    <TableCell className="text-gray-700 dark:text-gray-300">
                                      <span className="text-xs font-mono text-muted-foreground">
                                        {feature.src.split('/').pop()}
                                      </span>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                            {selectedDeviceForModal.features.length > 10 && (
                              <div className="mt-4 flex justify-center">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setFeaturesExpanded(!featuresExpanded)}
                                  className="h-8 px-3 text-sm text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300"
                                >
                                  {featuresExpanded ? (
                                    <>
                                      <ChevronUp className="h-4 w-4 mr-2" />
                                      Show less features
                                    </>
                                  ) : (
                                    <>
                                      <ChevronDown className="h-4 w-4 mr-2" />
                                      Show all {selectedDeviceForModal.features.length} features
                                    </>
                                  )}
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Scraped Sections */}
                    {selectedDeviceForModal?.sections && selectedDeviceForModal.sections.length > 0 ? (
                      selectedDeviceForModal.sections.map((section: any, sectionIndex: number) => (
                        <TableSection key={sectionIndex} section={section} deviceData={selectedDeviceForModal} />
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No specification data available for this device</p>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="structure" className="flex-1 outline-none mt-4">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Code className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Nested Data Structure</span>
                      <Badge variant="secondary" className="text-xs">Interactive View</Badge>
                    </div>
                    <div className="h-[400px] w-full border rounded-lg p-4 bg-muted/20 overflow-auto">
                      <div className="space-y-1">
                        <JsonStructureViewer data={selectedDeviceForModal} />
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-4 border rounded-lg bg-muted/20">
                      <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5" />
                      <div className="text-sm text-muted-foreground">
                        Use the "Table" tab for data in a more readable table format.
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            <div className="px-6 py-3 border-t border-border/50 bg-muted/20">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{selectedDeviceForModal ? Object.keys(selectedDeviceForModal).length : 0} top-level properties • {JSON.stringify(selectedDeviceForModal, null, 2).length.toLocaleString()} characters</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono">application/json</span>
                  <div className="bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px h-3"></div>
                  <span>{selectedDeviceForModal?.sections?.length || 0} sections</span>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
