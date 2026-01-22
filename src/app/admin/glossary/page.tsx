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
  BookOpen,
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
  MessageCircle,
  Bold,
  Italic,
  Underline,
} from 'lucide-react';

// Mock data for glossary terms
const mockGlossaryTerms = [
  {
    id: '1',
    term: 'OLED',
    category: 'Display',
    shortDefinition: 'Organic Light-Emitting Diode - A display technology that uses organic compounds to emit light.',
    fullDefinition: 'OLED (Organic Light-Emitting Diode) is a display technology that uses organic compounds to emit light when an electric current is applied. Unlike LCD displays that require a backlight, OLED pixels are self-emissive, allowing for perfect blacks, infinite contrast ratios, and vibrant colors.',
    aliases: ['Organic LED', 'AMOLED'],
    relatedImages: ['https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400&h=300&fit=crop'],
    relatedTerms: ['2', '3'],
    exampleUsage: 'The new smartphone features a stunning 6.7-inch OLED display with HDR10+ support.',
    externalReferences: [
      { title: 'OLED Technology Explained', url: 'https://example.com/oled-tech' },
      { title: 'Display Technologies Comparison', url: 'https://example.com/display-comparison' }
    ],
    status: 'published',
    slug: 'oled',
    metaDescription: 'Learn about OLED display technology, how it works, and its advantages over traditional LCD displays.',
    views: 1250,
    createdAt: '2024-10-15T10:00:00Z',
    updatedAt: '2024-10-15T10:00:00Z'
  },
  {
    id: '2',
    term: 'Refresh Rate',
    category: 'Display',
    shortDefinition: 'The number of times per second a display updates its image.',
    fullDefinition: 'Refresh rate refers to how many times per second a display updates its image. Measured in Hertz (Hz), higher refresh rates result in smoother motion and reduced motion blur, especially beneficial for gaming and fast-moving content.',
    aliases: ['Display Refresh Rate', 'Hz'],
    relatedImages: [],
    relatedTerms: ['1', '4'],
    exampleUsage: 'This gaming monitor boasts a 144Hz refresh rate for ultra-smooth gameplay.',
    externalReferences: [
      { title: 'Understanding Refresh Rates', url: 'https://example.com/refresh-rates' }
    ],
    status: 'published',
    slug: 'refresh-rate',
    metaDescription: 'Understanding display refresh rates and their impact on visual experience.',
    views: 890,
    createdAt: '2024-10-16T14:30:00Z',
    updatedAt: '2024-10-16T14:30:00Z'
  },
  {
    id: '3',
    term: 'IPS',
    category: 'Display',
    shortDefinition: 'In-Plane Switching - A type of LCD display technology known for accurate colors.',
    fullDefinition: 'IPS (In-Plane Switching) is an LCD technology that improves color accuracy and viewing angles compared to traditional TN panels. IPS displays offer better color reproduction and are commonly used in professional monitors and high-end smartphones.',
    aliases: ['In-Plane Switching', 'IPS LCD'],
    relatedImages: ['https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&h=300&fit=crop'],
    relatedTerms: ['1', '2'],
    exampleUsage: 'Professional photographers prefer IPS displays for their accurate color representation.',
    externalReferences: [
      { title: 'IPS vs TN vs VA Displays', url: 'https://example.com/ips-vs-tn-va' }
    ],
    status: 'published',
    slug: 'ips',
    metaDescription: 'Learn about IPS display technology and its advantages for color accuracy.',
    views: 675,
    createdAt: '2024-10-17T09:15:00Z',
    updatedAt: '2024-10-17T09:15:00Z'
  },
  {
    id: '4',
    term: '4G LTE',
    category: 'Network',
    shortDefinition: 'Fourth-generation Long-Term Evolution - A standard for wireless broadband communication.',
    fullDefinition: '4G LTE (Long-Term Evolution) is a standard for wireless broadband communication for mobile devices. It provides faster data speeds, lower latency, and improved network capacity compared to 3G networks.',
    aliases: ['LTE', '4G'],
    relatedImages: [],
    relatedTerms: ['5'],
    exampleUsage: 'Most modern smartphones support 4G LTE connectivity for fast internet access.',
    externalReferences: [
      { title: 'LTE Technology Overview', url: 'https://example.com/lte-overview' }
    ],
    status: 'draft',
    slug: '4g-lte',
    metaDescription: 'Understanding 4G LTE technology and its role in mobile communications.',
    views: 320,
    createdAt: '2024-10-18T11:45:00Z',
    updatedAt: '2024-10-18T11:45:00Z'
  }
];

// Mock data for categories
const mockGlossaryCategories = [
  { id: '1', name: 'Display', slug: 'display', description: 'Display technologies and specifications', icon: 'Monitor', color: '#3B82F6', termCount: 3 },
  { id: '2', name: 'Network', slug: 'network', description: 'Connectivity and network technologies', icon: 'Wifi', color: '#10B981', termCount: 2 },
  { id: '3', name: 'Camera', slug: 'camera', description: 'Camera sensors and photography features', icon: 'Camera', color: '#F59E0B', termCount: 0 },
  { id: '4', name: 'Battery', slug: 'battery', description: 'Battery technologies and specifications', icon: 'Battery', color: '#EF4444', termCount: 0 },
  { id: '5', name: 'Processor', slug: 'processor', description: 'CPU and chipset specifications', icon: 'Cpu', color: '#8B5CF6', termCount: 0 },
  { id: '6', name: 'Storage', slug: 'storage', description: 'Memory and storage technologies', icon: 'HardDrive', color: '#06B6D4', termCount: 0 }
];

export default function GlossaryManagementPage() {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('terms');
  const [terms, setTerms] = useState(mockGlossaryTerms);
  const [categories, setCategories] = useState(mockGlossaryCategories);
  const [selectedTerms, setSelectedTerms] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'term' | 'date'>('term');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isAddTermOpen, setIsAddTermOpen] = useState(false);
  const [editingTerm, setEditingTerm] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreenEditor, setIsFullscreenEditor] = useState(false);

  const itemsPerPage = 15;

  // Filter and search terms
  const filteredTerms = useMemo(() => {
    const filtered = terms.filter(term => {
      const matchesSearch = term.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
        term.shortDefinition.toLowerCase().includes(searchTerm.toLowerCase()) ||
        term.category.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = categoryFilter === 'all' || term.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || term.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });

    // Sort terms
    filtered.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'term') {
        comparison = a.term.localeCompare(b.term);
      } else if (sortBy === 'date') {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [terms, searchTerm, categoryFilter, statusFilter, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(filteredTerms.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTerms = filteredTerms.slice(startIndex, startIndex + itemsPerPage);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: terms.length,
      published: terms.filter(t => t.status === 'published').length,
      drafts: terms.filter(t => t.status === 'draft').length,
      categories: categories.length,
      totalViews: terms.reduce((sum, t) => sum + (t.views || 0), 0)
    };
  }, [terms, categories]);

  const handleSelectTerm = (termId: string, selected: boolean) => {
    if (selected) {
      setSelectedTerms([...selectedTerms, termId]);
    } else {
      setSelectedTerms(selectedTerms.filter(id => id !== termId));
    }
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedTerms(paginatedTerms.map(term => term.id));
    } else {
      setSelectedTerms([]);
    }
  };

  const handleBulkAction = (action: string) => {
    // Handle bulk actions
    console.log(`Bulk action: ${action} for ${selectedTerms.length} terms`);
  };

  const handleDeleteTerm = (termId: string) => {
    if (confirm('Are you sure you want to delete this glossary term?')) {
      setTerms(terms.filter(term => term.id !== termId));
    }
  };

  const handleSort = (field: 'term' | 'date') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-white'} p-6`}>
      <div className="max-w-8xl mx-auto space-y-6">
        {/* Enhanced Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Glossary Management
                </h1>
                <p className={`text-lg mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Comprehensive technical terminology and definitions management
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              className={`border-2 shadow-sm ${isDark ? 'border-gray-700 bg-gray-800 hover:bg-gray-700' : 'border-gray-300 bg-white hover:bg-gray-100'}`}
              onClick={() => {/* Export functionality */}}
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/50 hover:shadow-xl hover:shadow-blue-500/60 transition-all"
              onClick={() => setIsAddTermOpen(true)}
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Term
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-blue-600 to-blue-700' : 'bg-gradient-to-br from-blue-500 to-blue-600'} text-white`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-100">Total Terms</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.total}</h3>
                </div>
                <FileText className="h-8 w-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-green-600 to-emerald-700' : 'bg-gradient-to-br from-green-500 to-emerald-600'} text-white`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-100">Published</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.published}</h3>
                </div>
                <CheckCircle className="h-8 w-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-purple-600 to-indigo-700' : 'bg-gradient-to-br from-purple-500 to-indigo-600'} text-white`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-100">Categories</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.categories}</h3>
                </div>
                <Tag className="h-8 w-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-orange-600 to-red-700' : 'bg-gradient-to-br from-orange-500 to-red-600'} text-white`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-100">Drafts</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.drafts}</h3>
                </div>
                <FileText className="h-8 w-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Tabs Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className={`grid w-full grid-cols-2 lg:w-auto lg:inline-flex backdrop-blur-sm border p-1 rounded-2xl ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white/50 border-gray-200'}`}>
            <TabsTrigger
              value="terms"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-600/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span className="hidden lg:inline">Terms</span>
            </TabsTrigger>
            <TabsTrigger
              value="categories"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Tag className="h-4 w-4" />
              <span className="hidden lg:inline">Categories</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="terms" className="space-y-6">
            {/* Filters and Search */}
            <Card className={`border-0 shadow-lg backdrop-blur-sm ${
              isDark
                ? 'bg-gray-900 border-gray-800'
                : 'bg-white border-gray-200'
            }`}>
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
                      <Input
                        placeholder="Search terms..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`pl-10 h-12 ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                      <SelectTrigger className={`w-40 ${isDark ? 'bg-gray-800 border-gray-700 text-white hover:bg-gray-700' : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'}`}>
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Categories</SelectItem>
                        {categories.map((category, index) => (
                          <SelectItem key={category.id} value={category.name} className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} ${index === categories.length - 1 ? 'last:border-b-0' : ''} transition-all duration-300 cursor-pointer py-1 px-7`}>{category.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className={`w-32 ${isDark ? 'bg-gray-800 border-gray-700 text-white hover:bg-gray-700' : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Status</SelectItem>
                        <SelectItem value="published" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Published</SelectItem>
                        <SelectItem value="draft" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Draft</SelectItem>
                      </SelectContent>
                    </Select>

                    <div className={`flex border rounded-lg overflow-hidden m-1 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
                      <Button
                        variant={sortBy === 'term' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => handleSort('term')}
                        className={`rounded-none ${sortBy === 'term' ? 'bg-blue-600 text-white hover:bg-blue-700 border-blue-600' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                      >
                        <ArrowUpDown className="h-4 w-4" />
                        {sortBy === 'term' && (
                          <span className="ml-1 text-xs">
                            {sortOrder === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </Button>
                      <Button
                        variant={sortBy === 'date' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => handleSort('date')}
                        className={`rounded-none ${sortBy === 'date' ? 'bg-blue-600 text-white hover:bg-blue-700 border-blue-600' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                      >
                        <Calendar className="h-4 w-4" />
                        {sortBy === 'date' && (
                          <span className="ml-1 text-xs">
                            {sortOrder === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bulk Actions */}
            {selectedTerms.length > 0 && (
              <Card className={`border-0 shadow-lg border-l-4 border-l-blue-500 ${isDark ? 'bg-gradient-to-r from-blue-950/50 to-indigo-950/50' : 'bg-gradient-to-r from-blue-50 to-indigo-50'}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-600 rounded-lg">
                        <CheckSquare className="h-5 w-5 text-white" />
                      </div>
                      <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {selectedTerms.length} term{selectedTerms.length > 1 ? 's' : ''} selected
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Select onValueChange={handleBulkAction}>
                        <SelectTrigger className={`w-40 ${isDark ? 'bg-gray-800 border-gray-700 text-white hover:bg-gray-700' : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'}`}>
                          <SelectValue placeholder="Bulk actions" />
                        </SelectTrigger>
                        <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                          <SelectItem value="publish" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Publish</SelectItem>
                          <SelectItem value="draft" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Move to Draft</SelectItem>
                          <SelectItem value="delete" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Delete</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="outline" className={`${isDark ? 'border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-300' : 'border-gray-300 bg-white hover:bg-gray-100 text-gray-700'}`} onClick={() => setSelectedTerms([])}>
                        <X className="h-4 w-4 mr-2" />
                        Clear
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Terms Table */}
            <Card className={`border-0 shadow-lg backdrop-blur-sm ${
              isDark
                ? 'bg-gray-900 border-gray-800'
                : 'bg-white border-gray-200'
            }`}>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className={`border-b-2 ${isDark ? 'bg-gradient-to-r from-gray-800 to-gray-900 border-gray-700' : 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200'}`}>
                        <TableHead className="w-12">
                          <Checkbox
                            checked={paginatedTerms.length > 0 && selectedTerms.length === paginatedTerms.length}
                            onCheckedChange={handleSelectAll}
                            className={`${isDark ? 'border-gray-300 bg-gray-600  data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300 '}`}
                          />
                        </TableHead>
                        <TableHead className="font-semibold">Term</TableHead>
                        <TableHead className="font-semibold">Category</TableHead>
                        <TableHead className="font-semibold">Definitions</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedTerms.map((term) => (
                        <TableRow key={term.id} className={`transition-colors border-b ${isDark ? 'hover:bg-gray-800/50 border-gray-800' : 'hover:bg-gray-50 border-gray-100'}`}>
                          <TableCell>
                            <Checkbox
                              checked={selectedTerms.includes(term.id)}
                              onCheckedChange={(checked) => handleSelectTerm(term.id, checked as boolean)}
                              className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300 '}`}
                            />
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{term.term}</div>
                              <div className={`text-xs line-clamp-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                {term.shortDefinition}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`${isDark ? 'border-gray-600 bg-gray-700 text-gray-300 hover:bg-gray-800' : 'border-gray-300 text-gray-700 hover:bg-gray-100'}`}>{term.category}</Badge>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm">{term.fullDefinition ? 'Full' : 'Short only'}</span>
                          </TableCell>
                          <TableCell>
                            <Badge className={`border-0 ${
                              term.status === 'published'
                                ? (isDark ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-700')
                                : (isDark ? 'bg-yellow-900 text-yellow-300' : 'bg-yellow-100 text-yellow-700')
                            }`}>
                              {term.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="sm" onClick={() => window.open(`/glossary/${term.slug}`, '_blank')}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => setEditingTerm(term)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDeleteTerm(term.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Pagination */}
            {totalPages > 1 && (
              <Card className={`border-0 shadow-lg backdrop-blur-sm ${
                isDark
                  ? 'bg-gray-900 border-gray-800'
                  : 'bg-white border-gray-200'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Page {currentPage} of {totalPages} ({filteredTerms.length} terms)
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </Button>
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNumber;
                        if (totalPages <= 5) {
                          pageNumber = i + 1;
                        } else if (currentPage <= 3) {
                          pageNumber = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNumber = totalPages - 4 + i;
                        } else {
                          pageNumber = currentPage - 2 + i;
                        }
                        return (
                          <Button
                            key={i}
                            variant={currentPage === pageNumber ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setCurrentPage(pageNumber)}
                          >
                            {pageNumber}
                          </Button>
                        );
                      })}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="categories" className="space-y-6">
            <Card className={`border-0 shadow-lg backdrop-blur-sm ${
              isDark
                ? 'bg-gray-900 border-gray-800'
                : 'bg-white border-gray-200'
            }`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5 text-blue-600" />
                  Categories Management
                </CardTitle>
                <CardDescription>
                  Organize your content with categories and subcategories
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className={`border-b-2 ${isDark ? 'bg-gradient-to-r from-gray-800 to-gray-900 border-gray-700' : 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200'}`}>
                        <TableHead className="font-semibold">Category</TableHead>
                        <TableHead className="font-semibold">Slug</TableHead>
                        <TableHead className="font-semibold">Description</TableHead>
                        <TableHead className="font-semibold">Terms</TableHead>
                        <TableHead className="font-semibold text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {categories.map((category) => (
                        <TableRow key={category.id} className={`transition-colors border-b ${isDark ? 'hover:bg-gray-800/50 border-gray-800' : 'hover:bg-gray-50 border-gray-100'}`}>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <div
                                className="w-4 h-4 rounded"
                                style={{ backgroundColor: category.color }}
                              />
                              <span className="font-semibold">{category.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <code className={`text-sm px-2 py-1 rounded ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                              {category.slug}
                            </code>
                          </TableCell>
                          <TableCell>
                            <span className={`text-sm line-clamp-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              {category.description}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={`${isDark ? 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600' : 'bg-gray-100 text-gray-900 border-gray-300 hover:bg-gray-200'}`}>{category.termCount}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Add/Edit Term Dialog */}
        <Dialog open={isAddTermOpen || !!editingTerm} onOpenChange={(open) => {
          if (!open) {
            setIsAddTermOpen(false);
            setEditingTerm(null);
          }
        }}>
          <DialogContent className={`${isFullscreenEditor ? 'max-w-full h-full' : 'max-w-4xl'} max-h-[90vh] overflow-y-auto ${
            isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
          }`}>
            <DialogHeader>
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    {editingTerm ? 'Edit Term' : 'Add New Term'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingTerm ? 'Update your glossary term content and settings' : 'Create a new glossary term'}
                  </DialogDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsFullscreenEditor(!isFullscreenEditor)}
                >
                  {isFullscreenEditor ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>
              </div>
            </DialogHeader>

            <div className="space-y-6">
              {/* Term Name and Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Term Name *</label>
                  <Input
                    placeholder="Enter term name..."
                    className={`mt-1 text-lg ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                    defaultValue={editingTerm?.term || ''}
                  />
                </div>
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Category</label>
                  <Select defaultValue={editingTerm?.category || 'Display'}>
                    <SelectTrigger className={`mt-1 ${isDark ? 'bg-gray-800 border-gray-700 text-white hover:bg-gray-700' : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'}`}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                      {categories.map((category, index) => (
                        <SelectItem key={category.id} value={category.name} className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} ${index === categories.length - 1 ? 'last:border-b-0' : ''} transition-all duration-300 cursor-pointer py-1 px-7`}>{category.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Short Definition */}
              <div>
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Short Definition</label>
                <Textarea
                  placeholder="Brief definition for previews (100 chars recommended)..."
                  rows={2}
                  className={`mt-1 ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                  defaultValue={editingTerm?.shortDefinition || ''}
                />
              </div>

              {/* Full Definition */}
              <div>
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Full Definition</label>
                <Textarea
                  placeholder="Complete definition with detailed explanation..."
                  rows={6}
                  className={`mt-1 ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                  defaultValue={editingTerm?.fullDefinition || ''}
                />
              </div>

              {/* Aliases */}
              <div>
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Aliases/Alternative Names</label>
                <Input
                  placeholder="Alternative names separated by commas..."
                  className={`mt-1 ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                  defaultValue={editingTerm?.aliases?.join(', ') || ''}
                />
              </div>

              {/* Example Usage */}
              <div>
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Example Usage</label>
                <Textarea
                  placeholder="Example sentence using the term..."
                  rows={2}
                  className={`mt-1 ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                  defaultValue={editingTerm?.exampleUsage || ''}
                />
              </div>

              {/* Status */}
              <div>
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Status</label>
                <Select defaultValue={editingTerm?.status || 'draft'}>
                  <SelectTrigger className={`mt-1 w-32 ${isDark ? 'bg-gray-800 border-gray-700 text-white hover:bg-gray-700' : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <SelectItem value="draft" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Draft</SelectItem>
                    <SelectItem value="published" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* SEO Section */}
              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">SEO Settings</h3>
                  <Button variant="ghost" size="sm">
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Meta Description</label>
                    <Textarea
                      placeholder="SEO description..."
                      rows={2}
                      className={`mt-1 ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                      defaultValue={editingTerm?.metaDescription || ''}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button
                variant="outline"
                className={`${isDark ? 'border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-300' : 'border-gray-300 bg-white hover:bg-gray-100 text-gray-700'}`}
                onClick={() => {
                  setIsAddTermOpen(false);
                  setEditingTerm(null);
                }}
              >
                Cancel
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
                {editingTerm ? 'Update Term' : 'Create Term'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
