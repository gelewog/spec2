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
  Newspaper,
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

// Mock data for news articles
const mockNewsArticles = [
  {
    id: '1',
    title: 'iPhone 15 Pro Review: The Most Advanced Smartphone Yet',
    slug: 'iphone-15-pro-review-most-advanced-smartphone-yet',
    excerpt: 'A comprehensive review of Apple\'s latest flagship smartphone with titanium design and A17 Pro chip.',
    content: 'Full article content here...',
    featuredImage: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400&h=300&fit=crop',
    author: 'John Smith',
    authorId: '1',
    category: 'Reviews',
    categoryId: '1',
    tags: ['iPhone', 'Apple', 'Review', 'Flagship'],
    status: 'published',
    featured: true,
    allowComments: true,
    views: 15420,
    comments: 45,
    createdAt: '2024-10-25T10:00:00Z',
    updatedAt: '2024-10-25T10:00:00Z',
    publishedAt: '2024-10-25T10:00:00Z',
    seoTitle: 'iPhone 15 Pro Review: The Most Advanced Smartphone Yet',
    seoDescription: 'Comprehensive review of Apple\'s iPhone 15 Pro with titanium design, A17 Pro chip, and advanced camera system.',
    focusKeyword: 'iPhone 15 Pro review',
    relatedDevices: ['iphone-15-pro', 'iphone-15'],
    relatedArticles: ['2', '3']
  },
  {
    id: '2',
    title: 'Samsung Galaxy S24 Ultra vs iPhone 15 Pro Max: Camera Comparison',
    slug: 'samsung-galaxy-s24-ultra-vs-iphone-15-pro-max-camera-comparison',
    excerpt: 'Detailed camera comparison between Samsung\'s Galaxy S24 Ultra and Apple\'s iPhone 15 Pro Max.',
    content: 'Full article content here...',
    featuredImage: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=300&fit=crop',
    author: 'Sarah Johnson',
    authorId: '2',
    category: 'Comparisons',
    categoryId: '2',
    tags: ['Samsung', 'Galaxy S24', 'iPhone', 'Camera', 'Comparison'],
    status: 'published',
    featured: false,
    allowComments: true,
    views: 12850,
    comments: 32,
    createdAt: '2024-10-20T14:30:00Z',
    updatedAt: '2024-10-20T14:30:00Z',
    publishedAt: '2024-10-20T14:30:00Z',
    seoTitle: 'Galaxy S24 Ultra vs iPhone 15 Pro Max: Ultimate Camera Battle',
    seoDescription: 'In-depth camera comparison between Samsung Galaxy S24 Ultra and iPhone 15 Pro Max to find the best smartphone camera.',
    focusKeyword: 'Galaxy S24 Ultra vs iPhone 15 Pro Max',
    relatedDevices: ['galaxy-s24-ultra', 'iphone-15-pro-max'],
    relatedArticles: ['1', '4']
  },
  {
    id: '3',
    title: 'Google Pixel 8 Pro: Computational Photography Excellence',
    slug: 'google-pixel-8-pro-computational-photography-excellence',
    excerpt: 'Exploring Google\'s computational photography capabilities in the Pixel 8 Pro.',
    content: 'Full article content here...',
    featuredImage: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop',
    author: 'Mike Chen',
    authorId: '3',
    category: 'Reviews',
    categoryId: '1',
    tags: ['Google', 'Pixel 8 Pro', 'Photography', 'AI'],
    status: 'draft',
    featured: false,
    allowComments: false,
    views: 0,
    comments: 0,
    createdAt: '2024-10-28T09:15:00Z',
    updatedAt: '2024-10-28T09:15:00Z',
    publishedAt: null,
    seoTitle: '',
    seoDescription: '',
    focusKeyword: '',
    relatedDevices: ['pixel-8-pro'],
    relatedArticles: ['1']
  }
];

// Mock data for categories
const mockCategories = [
  { id: '1', name: 'Reviews', slug: 'reviews', description: 'Device reviews and in-depth analysis', parentId: null, postCount: 45 },
  { id: '2', name: 'Comparisons', slug: 'comparisons', description: 'Head-to-head device comparisons', parentId: null, postCount: 23 },
  { id: '3', name: 'News', slug: 'news', description: 'Latest smartphone and tech news', parentId: null, postCount: 67 },
  { id: '4', name: 'Guides', slug: 'guides', description: 'How-to guides and tutorials', parentId: null, postCount: 34 },
  { id: '5', name: 'Tips & Tricks', slug: 'tips-tricks', description: 'Useful tips and optimization tricks', parentId: '4', postCount: 12 }
];

// Mock data for tags
const mockTags = [
  { id: '1', name: 'iPhone', slug: 'iphone', postCount: 28 },
  { id: '2', name: 'Samsung', slug: 'samsung', postCount: 35 },
  { id: '3', name: 'Android', slug: 'android', postCount: 42 },
  { id: '4', name: 'Camera', slug: 'camera', postCount: 19 },
  { id: '5', name: 'Battery', slug: 'battery', postCount: 15 }
];

export default function NewsManagementPage() {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('articles');
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'compact'>('list');
  const [articles, setArticles] = useState(mockNewsArticles);
  const [categories, setCategories] = useState(mockCategories);
  const [tags, setTags] = useState(mockTags);
  const [selectedArticles, setSelectedArticles] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [authorFilter, setAuthorFilter] = useState<string>('all');
  const [featuredFilter, setFeaturedFilter] = useState<boolean | null>(null);
  const [isAddArticleOpen, setIsAddArticleOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreenEditor, setIsFullscreenEditor] = useState(false);
  const [isFeaturedActive, setIsFeaturedActive] = useState(editingArticle?.featured || false);
  const [isSeoExpanded, setIsSeoExpanded] = useState(true);

  const itemsPerPage = 12;

  // Filter and search articles
  const filteredArticles = useMemo(() => {
    return articles.filter(article => {
      const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = statusFilter === 'all' || article.status === statusFilter;
      const matchesCategory = categoryFilter === 'all' || article.categoryId === categoryFilter;
      const matchesAuthor = authorFilter === 'all' || article.authorId === authorFilter;
      const matchesFeatured = featuredFilter === null || article.featured === featuredFilter;

      return matchesSearch && matchesStatus && matchesCategory && matchesAuthor && matchesFeatured;
    });
  }, [articles, searchTerm, statusFilter, categoryFilter, authorFilter, featuredFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredArticles.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedArticles = filteredArticles.slice(startIndex, startIndex + itemsPerPage);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: articles.length,
      published: articles.filter(a => a.status === 'published').length,
      drafts: articles.filter(a => a.status === 'draft').length,
      scheduled: articles.filter(a => a.status === 'scheduled').length,
      featured: articles.filter(a => a.featured).length,
      totalViews: articles.reduce((sum, a) => sum + a.views, 0),
      totalComments: articles.reduce((sum, a) => sum + a.comments, 0)
    };
  }, [articles]);

  const handleSelectArticle = (articleId: string, selected: boolean) => {
    if (selected) {
      setSelectedArticles([...selectedArticles, articleId]);
    } else {
      setSelectedArticles(selectedArticles.filter(id => id !== articleId));
    }
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedArticles(paginatedArticles.map(article => article.id));
    } else {
      setSelectedArticles([]);
    }
  };

  const handleBulkAction = (action: string) => {
    // Handle bulk actions
    console.log(`Bulk action: ${action} for ${selectedArticles.length} articles`);
  };

  const handleToggleFeatured = (articleId: string) => {
    setArticles(articles.map(article =>
      article.id === articleId
        ? { ...article, featured: !article.featured }
        : article
    ));
  };

  const handleDeleteArticle = (articleId: string) => {
    if (confirm('Are you sure you want to delete this article?')) {
      setArticles(articles.filter(article => article.id !== articleId));
    }
  };

  const ArticleCard = ({ article, viewMode }: { article: any, viewMode: string }) => {
    if (viewMode === 'compact') {
      return (
        <Card className={`border-0 shadow-sm hover:shadow-md transition-shadow ${
          isDark ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'
        }`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Checkbox
                  checked={selectedArticles.includes(article.id)}
                  onCheckedChange={(checked) => handleSelectArticle(article.id, checked as boolean)}
                  className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2`}
                />
                <div>
                  <h3 className={`font-medium text-sm line-clamp-1 ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>{article.title}</h3>
                  <p className={`text-xs ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>{article.author} • {new Date(article.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant={article.status === 'published' ? 'default' : 'secondary'} className="text-xs">
                  {article.status}
                </Badge>
                <Button variant="ghost" size="sm" onClick={() => setEditingArticle(article)}>
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    }

    if (viewMode === 'grid') {
      return (
        <Card className={`border-0 shadow-sm hover:shadow-md transition-shadow overflow-hidden ${
          isDark ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'
        }`}>
          <div className="relative">
            <img
              src={article.featuredImage}
              alt={article.title}
              className="w-full h-32 object-cover"
            />
            {article.featured && (
              <Badge className="absolute top-2 right-2 bg-yellow-500 text-yellow-900">
                <Star className="h-3 w-3 mr-1 fill-current" />
                Featured
              </Badge>
            )}
          </div>
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-2">
              <Checkbox
                checked={selectedArticles.includes(article.id)}
                onCheckedChange={(checked) => handleSelectArticle(article.id, checked as boolean)}
                className={`mt-1 ${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2`}
              />
              <Badge variant={article.status === 'published' ? 'default' : 'secondary'} className="text-xs">
                {article.status}
              </Badge>
            </div>
            <h3 className={`font-semibold text-sm line-clamp-2 mb-2 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>{article.title}</h3>
            <p className={`text-xs line-clamp-2 mb-3 ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>{article.excerpt}</p>
            <div className={`flex items-center justify-between text-xs ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <span>{article.author}</span>
              <span>{article.views} views</span>
            </div>
            <div className="flex items-center justify-between mt-3">
              <div className="flex space-x-1">
                <Button variant="ghost" size="sm" onClick={() => window.open(`/news/${article.slug}`, '_blank')}>
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setEditingArticle(article)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleToggleFeatured(article.id)}>
                  <Star className={`h-4 w-4 ${article.featured ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                </Button>
              </div>
              <Button variant="ghost" size="sm" onClick={() => handleDeleteArticle(article.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    // List view (default)
    return (
      <Card className={`border-0 shadow-sm hover:shadow-md transition-shadow ${
        isDark ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'
      }`}>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <Checkbox
              checked={selectedArticles.includes(article.id)}
              onCheckedChange={(checked) => handleSelectArticle(article.id, checked as boolean)}
              className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2`}
            />
            <img
              src={article.featuredImage}
              alt={article.title}
              className="w-16 h-16 object-cover rounded"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h3 className={`font-semibold line-clamp-1 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>{article.title}</h3>
                {article.featured && (
                  <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                    <Star className="h-3 w-3 mr-1 fill-current" />
                    Featured
                  </Badge>
                )}
              </div>
              <p className={`text-sm line-clamp-1 mb-2 ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}>{article.excerpt}</p>
              <div className={`flex items-center space-x-4 text-xs ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
                <span>{article.author}</span>
                <span>{article.category}</span>
                <span>{new Date(article.createdAt).toLocaleDateString()}</span>
                <span>{article.views} views</span>
                <span>{article.comments} comments</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={article.status === 'published' ? 'default' : 'secondary'}>
                {article.status}
              </Badge>
              <div className="flex space-x-1">
                <Button variant="ghost" size="sm" onClick={() => window.open(`/news/${article.slug}`, '_blank')}>
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setEditingArticle(article)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleToggleFeatured(article.id)}>
                  <Star className={`h-4 w-4 ${article.featured ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDeleteArticle(article.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${isDark ? 'from-slate-950 via-slate-900 to-slate-950' : 'from-slate-50 via-blue-50 to-indigo-50'}`}>
      <div className="max-w-8xl mx-auto p-6 space-y-6">
        {/* Enhanced Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                <Newspaper className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  News Management
                </h1>
                <p className={`text-lg mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Comprehensive content management and publishing system
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              className="border-2 shadow-sm"
              onClick={() => {/* Export functionality */}}
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/50 hover:shadow-xl hover:shadow-blue-500/60 transition-all"
              onClick={() => setIsAddArticleOpen(true)}
            >
              <Plus className="h-5 w-5 mr-2" />
              Add New Article
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-100">Total Articles</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.total}</h3>
                </div>
                <FileText className="h-8 w-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white">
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

          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-100">Total Views</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.totalViews.toLocaleString()}</h3>
                </div>
                <Eye className="h-8 w-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-500 to-red-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-100">Comments</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.totalComments}</h3>
                </div>
                <MessageCircle className="h-8 w-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Tabs Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className={`grid w-full grid-cols-3 lg:w-auto lg:inline-flex backdrop-blur-sm p-1 rounded-2xl ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white/50 border-gray-200'}`}>
            <TabsTrigger
              value="articles"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-600/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span className="hidden lg:inline">Articles</span>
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
            <TabsTrigger
              value="tags"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Hash className="h-4 w-4" />
              <span className="hidden lg:inline">Tags</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="articles" className="space-y-6">
            {/* Filters and Search */}
            <Card className={`border-0 shadow-lg ${
              isDark ? 'bg-gray-800' : 'bg-white'
            }`}>
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className={`h-5 w-5 absolute left-3 top-3 ${
                        isDark ? 'text-gray-500' : 'text-gray-400'
                      }`} />
                      <Input
                        placeholder="Search articles..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`pl-10 h-12 ${
                          isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : ''
                        }`}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className={`w-32 ${
                        isDark ? 'bg-gray-700 border-gray-600 text-white' : ''
                      }`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={isDark ? 'bg-gray-800 border-gray-600' : 'bg-white'}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Status</SelectItem>
                        <SelectItem value="published" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Published</SelectItem>
                        <SelectItem value="draft" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Draft</SelectItem>
                        <SelectItem value="scheduled" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Scheduled</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                      <SelectTrigger className={`w-32 ${
                        isDark ? 'bg-gray-700 border-gray-600 text-white' : ''
                      }`}>
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent className={isDark ? 'bg-gray-800 border-gray-600' : 'bg-white'}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Categories</SelectItem>
                        {categories.map((category, index) => (
                          <SelectItem key={category.id} value={category.id} className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} ${index === categories.length - 1 ? 'last:border-b-0' : ''} transition-all duration-300 cursor-pointer py-1 px-7`}>{category.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <div className={`inline-flex border rounded-lg overflow-hidden m-1 ${
                      isDark ? 'bg-gray-700 border-gray-600' : 'bg-white'
                    }`}>
                      <Button
                        variant={viewMode === 'list' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('list')}
                        className={`m-auto rounded-none relative px-3 py-2 ${viewMode === 'list' ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md' : 'hover:bg-gray-600 dark:hover:bg-gray-600'}`}
                      >
                        <List className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={viewMode === 'grid' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('grid')}
                        className={`m-auto rounded-none relative px-3 py-2 ${viewMode === 'grid' ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md' : 'hover:bg-gray-600 dark:hover:bg-gray-600'}`}
                      >
                        <Grid3x3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={viewMode === 'compact' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('compact')}
                        className={` rounded-none relative px-3 m-auto ${viewMode === 'compact' ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md' : 'hover:bg-gray-600 dark:hover:bg-gray-600'}`}
                      >
                        <Square className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bulk Actions */}
            {selectedArticles.length > 0 && (
              <Card className={`border-0 shadow-lg border-l-4 border-l-blue-500 ${
                isDark ? 'bg-blue-950/50' : 'bg-gradient-to-r from-blue-50 to-indigo-50'
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-600 rounded-lg">
                        <CheckSquare className="h-5 w-5 text-white" />
                      </div>
                      <span className={`font-semibold ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>
                        {selectedArticles.length} article{selectedArticles.length > 1 ? 's' : ''} selected
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Select onValueChange={handleBulkAction}>
                        <SelectTrigger className={`w-40 ${
                          isDark ? 'bg-gray-700 border-gray-600 text-white' : ''
                        }`}>
                          <SelectValue placeholder="Bulk actions" />
                        </SelectTrigger>
                        <SelectContent className={isDark ? 'bg-gray-800 border-gray-600' : 'bg-white'}>
                          <SelectItem value="publish" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Publish</SelectItem>
                          <SelectItem value="draft" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Move to Draft</SelectItem>
                          <SelectItem value="delete" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Delete</SelectItem>
                          <SelectItem value="feature" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Mark as Featured</SelectItem>
                          <SelectItem value="unfeature" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Remove Featured</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="outline" onClick={() => setSelectedArticles([])}>
                        <X className="h-4 w-4 mr-2" />
                        Clear
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Articles List */}
            <div className={`space-y-4 ${
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                : ''
            }`}>
              {viewMode === 'list' && (
                <div className={`flex items-center justify-between p-4 rounded-lg ${
                  isDark ? 'bg-gray-800' : 'bg-gray-50'
                }`}>
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      checked={paginatedArticles.length > 0 && selectedArticles.length === paginatedArticles.length}
                      onCheckedChange={handleSelectAll}
                      className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2`}
                    />
                    <span className={`font-medium ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>Select All</span>
                  </div>
                  <div className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredArticles.length)} of {filteredArticles.length} articles
                  </div>
                </div>
              )}

              {paginatedArticles.map((article) => (
                <ArticleCard key={article.id} article={article} viewMode={viewMode} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Page {currentPage} of {totalPages}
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
            <Card className="border-0 shadow-lg">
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
                      <TableRow className={`bg-gradient-to-r ${isDark ? 'from-gray-800 to-gray-900' : 'from-gray-50 to-gray-100'} border-b-2 ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                        <TableHead className={`font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>Category</TableHead>
                        <TableHead className={`font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>Slug</TableHead>
                        <TableHead className={`font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>Description</TableHead>
                        <TableHead className={`font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>Posts</TableHead>
                        <TableHead className={`font-semibold text-right ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {categories.map((category) => (
                        <TableRow key={category.id} className={`transition-colors border-b ${isDark ? 'hover:bg-gray-800/50 border-gray-800' : 'hover:bg-gray-50 border-gray-100'}`}>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              {category.parentId && <ChevronRight className={`h-4 w-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />}
                              <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{category.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <code className={`text-sm px-2 py-1 rounded ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                              {category.slug}
                            </code>
                          </TableCell>
                          <TableCell>
                            <span className={`text-sm line-clamp-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              {category.description}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{category.postCount}</Badge>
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

          <TabsContent value="tags" className="space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hash className="h-5 w-5 text-blue-600" />
                  Tags Management
                </CardTitle>
                <CardDescription>
                  Manage tags for better content organization
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className={`bg-gradient-to-r ${isDark ? 'from-gray-800 to-gray-900' : 'from-gray-50 to-gray-100'} border-b-2 ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                        <TableHead className={`font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>Tag</TableHead>
                        <TableHead className={`font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>Slug</TableHead>
                        <TableHead className={`font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>Posts</TableHead>
                        <TableHead className={`font-semibold text-right ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tags.map((tag) => (
                        <TableRow key={tag.id} className={`transition-colors border-b ${isDark ? 'hover:bg-gray-800/50 border-gray-800' : 'hover:bg-gray-50 border-gray-100'}`}>
                          <TableCell>
                            <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{tag.name}</span>
                          </TableCell>
                          <TableCell>
                            <code className={`text-sm px-2 py-1 rounded ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                              {tag.slug}
                            </code>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{tag.postCount}</Badge>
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

        {/* Add/Edit Article Dialog */}
        <Dialog open={isAddArticleOpen || !!editingArticle} onOpenChange={(open) => {
          if (!open) {
            setIsAddArticleOpen(false);
            setEditingArticle(null);
          }
        }}>
          <DialogContent className={`${isFullscreenEditor ? 'max-w-full h-full' : 'max-w-4xl'} max-h-[90vh] overflow-y-auto ${
            isDark ? 'bg-gray-900 border-gray-700' : 'bg-white'
          }`}>
            <DialogHeader>
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    {editingArticle ? 'Edit Article' : 'Add New Article'}
                  </DialogTitle>
                  <DialogDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                    {editingArticle ? 'Update your article content and settings' : 'Create a new article for your blog'}
                  </DialogDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsFullscreenEditor(!isFullscreenEditor)}
                >
                  {isFullscreenEditor ? <Minimize2 className={`h-4 w-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} /> : <Maximize2 className={`h-4 w-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} />}
                </Button>
              </div>
            </DialogHeader>

            <div className="space-y-6">
              {/* Title and Slug */}
              <div className="space-y-4">
                <div>
                  <label className={`text-sm font-medium ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>Title *</label>
                  <Input
                    placeholder="Enter article title..."
                    className={`mt-1 text-lg ${
                      isDark ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' : ''
                    }`}
                    defaultValue={editingArticle?.title || ''}
                  />
                </div>
                <div>
                  <label className={`text-sm font-medium ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>URL Slug</label>
                  <Input
                    placeholder="article-url-slug"
                    className={`mt-1 ${
                      isDark ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' : ''
                    }`}
                    defaultValue={editingArticle?.slug || ''}
                  />
                </div>
              </div>

              {/* Content Editor */}
              <div>
                <label className={`text-sm font-medium ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>Content</label>
                <div className={`mt-1 border rounded-lg ${
                  isDark ? 'border-gray-600' : 'border-gray-300'
                }`}>
                  <div className={`border-b p-3 flex items-center gap-2 flex-wrap ${
                    isDark ? 'border-gray-600' : 'border-gray-300'
                  }`}>
                    <Button variant="ghost" size="sm"><Bold className={`h-4 w-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} /></Button>
                    <Button variant="ghost" size="sm"><Italic className={`h-4 w-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} /></Button>
                    <Button variant="ghost" size="sm"><Underline className={`h-4 w-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} /></Button>
                    <div className={`w-px h-6 mx-2 ${
                      isDark ? 'bg-gray-600' : 'bg-gray-300'
                    }`} />
                    <Button variant="ghost" size="sm"><List className={`h-4 w-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} /></Button>
                    <Button variant="ghost" size="sm"><Link className={`h-4 w-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} /></Button>
                    <Button variant="ghost" size="sm"><Image className={`h-4 w-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} /></Button>
                  </div>
                  <Textarea
                    placeholder="Write your article content here..."
                    rows={12}
                    className={`border-0 rounded-none resize-none ${
                      isDark ? 'bg-gray-800 text-white placeholder-gray-400' : ''
                    }`}
                    defaultValue={editingArticle?.content || ''}
                  />
                </div>
              </div>

              {/* Featured Image */}
              <div>
                <label className={`text-sm font-medium ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>Featured Image</label>
                <div className={`mt-1 border-2 border-dashed rounded-lg p-8 text-center ${
                  isDark ? 'border-gray-600 bg-gray-800' : 'border-gray-300 bg-gray-50'
                }`}>
                  <Image className={`h-12 w-12 mx-auto mb-4 ${
                    isDark ? 'text-gray-500' : 'text-gray-400'
                  }`} />
                  <p className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    Drag and drop an image here, or click to browse
                  </p>
                  <Button variant="outline" className={`mt-4 ${
                    isDark ? 'text-gray-400 bg-gray-700' : 'text-gray-600 bg-gray-100'
                  }`}>
                    Choose Image
                  </Button>
                </div>
              </div>

              {/* Excerpt */}
              <div>
                <label className={`text-sm font-medium ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>Excerpt</label>
                <Textarea
                  placeholder="Brief summary of the article..."
                  rows={3}
                  className={`mt-1 ${
                    isDark ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' : ''
                  }`}
                  defaultValue={editingArticle?.excerpt || ''}
                />
              </div>

              {/* Category and Tags */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`text-sm font-medium ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>Category</label>
                  <Select defaultValue={editingArticle?.categoryId || ''}>
                    <SelectTrigger className={`mt-1 ${
                      isDark ? 'bg-gray-800 border-gray-600 text-white' : ''
                    }`}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className={isDark ? 'bg-gray-800 border-gray-600' : 'bg-white'}>
                      {categories.map((category, index) => (
                        <SelectItem key={category.id} value={category.id} className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} ${index === categories.length - 1 ? 'last:border-b-0' : ''} transition-all duration-300 cursor-pointer py-1 px-7`}>{category.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className={`text-sm font-medium ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>Tags</label>
                  <Input
                    placeholder="Add tags separated by commas"
                    className={`mt-1 ${
                      isDark ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' : ''
                    }`}
                    defaultValue={editingArticle?.tags?.join(', ') || ''}
                  />
                </div>
              </div>

              {/* Publish Options */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className={`text-sm font-medium ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>Status</label>
                  <Select defaultValue={editingArticle?.status || 'draft'}>
                    <SelectTrigger className={`mt-1 ${
                      isDark ? 'bg-gray-800 border-gray-600 text-white' : ''
                    }`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className={isDark ? 'bg-gray-800 border-gray-600' : 'bg-white'}>
                      <SelectItem value="draft" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Draft</SelectItem>
                      <SelectItem value="published" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Published</SelectItem>
                      <SelectItem value="scheduled" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Scheduled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className={`text-sm font-medium ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}>Publish Date</label>
                  <div className="relative mt-1">
                    <Input
                      type="datetime-local"
                      className={`${
                        isDark ? 'bg-gray-800 border-gray-600 text-white' : ''
                      }`}
                      defaultValue={editingArticle?.publishedAt || ''}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center space-x-3">
                    
                    <Switch checked={isFeaturedActive}
                      onCheckedChange={setIsFeaturedActive}
                      className={`${isDark ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`} />
                                    
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Featured Article
                    </label>
                  </div>
                 
                </div>
              </div>

              {/* SEO Section */}
              <div className={`border rounded-lg p-4 ${
                isDark ? 'border-gray-600 bg-gray-700' : 'border-gray-300'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`font-semibold ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>SEO Settings</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsSeoExpanded(!isSeoExpanded)}
                    className="transition-transform duration-200"
                  >
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isSeoExpanded ? 'rotate-180' : ''} ${isDark ? 'text-gray-300' : 'text-gray-600'}`} />
                  </Button>
                </div>
                {isSeoExpanded && (
                  <div className="space-y-4 animate-in slide-in-from-top-2 duration-200">
                    <div>
                      <label className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>Meta Title</label>
                      <Input
                        placeholder="SEO title..."
                        className={`mt-1 ${
                          isDark ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' : ''
                        }`}
                        defaultValue={editingArticle?.seoTitle || ''}
                      />
                    </div>
                    <div>
                      <label className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>Meta Description</label>
                      <Textarea
                        placeholder="SEO description..."
                        rows={2}
                        className={`mt-1 ${
                          isDark ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' : ''
                        }`}
                        defaultValue={editingArticle?.seoDescription || ''}
                      />
                    </div>
                    <div>
                      <label className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>Focus Keyword</label>
                      <Input
                        placeholder="Primary keyword"
                        className={`mt-1 ${
                          isDark ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' : ''
                        }`}
                        defaultValue={editingArticle?.focusKeyword || ''}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className={`flex justify-end space-x-3 pt-6 border-t ${
              isDark ? 'border-gray-600' : 'border-gray-300'
            }`}>
              <Button variant="outline" onClick={() => {
                setIsAddArticleOpen(false);
                setEditingArticle(null);
              }}>
                Cancel
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
                {editingArticle ? 'Update Article' : 'Publish Article'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
