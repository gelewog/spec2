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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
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
  Star as RatingFieldIcon
} from 'lucide-react';

// Enhanced mock data with comprehensive device information
const mockDevices = [
  {
    id: 'iphone-15-pro',
    name: 'iPhone 15 Pro',
    brand: 'Apple',
    brandId: 'apple',
    modelNumber: 'A2849',
    status: 'latest',
    releaseDate: '2023-09-15',
    price: '$999',
    marketPriceMin: '$950',
    marketPriceMax: '$1200',
    currency: 'USD',
    availability: 'available',
    featured: true,
    shortDescription: 'The most advanced iPhone yet with titanium design and A17 Pro chip.',
    thumbnail: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=100&h=100&fit=crop&crop=center',
    images: [
      { url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400&h=400&fit=crop', alt: 'iPhone 15 Pro front view' },
      { url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop', alt: 'iPhone 15 Pro back view' }
    ],
    views: 15420,
    createdAt: '2023-09-01',
    updatedAt: '2024-10-31',
    metaTitle: 'iPhone 15 Pro - Apple\'s Most Advanced Smartphone',
    metaDescription: 'Experience the iPhone 15 Pro with titanium design, A17 Pro chip, and advanced camera system.',
    slug: 'iphone-15-pro',
    focusKeyword: 'iPhone 15 Pro',
    tags: ['flagship', 'premium', '5G', 'wireless charging'],
    relatedDevices: ['iphone-15', 'iphone-14-pro'],
    pros: 'Excellent camera, Premium build, Fast performance',
    cons: 'Expensive, No charger included',
    editorReview: 'The iPhone 15 Pro sets a new standard for premium smartphones...',
    expertRating: 9.5,
    specifications: {
      network: {
        technology: ['GSM', 'HSPA', 'LTE', '5G'],
        bands2g: 'GSM 850 / 900 / 1800 / 1900',
        bands3g: 'HSDPA 850 / 900 / 1700(AWS) / 1900 / 2100',
        bands4g: 'LTE band 1(2100), 2(1900), 3(1800), 4(1700/2100), 5(850), 6(900), 7(2600), 8(900), 12(700), 13(700), 17(700), 18(800), 19(800), 20(800), 25(1900), 26(850), 28(700), 32(1500), 66(1700/2100)',
        bands5g: 'SA/NSA/Sub6/mmWave'
      },
      body: {
        dimensions: '146.6 x 70.6 x 8.25 mm',
        weight: 187,
        build: 'Glass front (Corning-made glass), titanium frame, glass back',
        sim: 'Nano SIM and eSIM',
        waterResistance: 'IP68 dust/water resistant (up to 6m for 30 mins)'
      },
      display: {
        type: 'Super Retina XDR OLED, 120Hz, HDR10, Dolby Vision, 1000 nits (typ), 1600 nits (peak)',
        size: 6.1,
        resolution: '1179 x 2556 pixels',
        ppi: 460,
        refreshRate: 120,
        protection: 'Ceramic Shield glass',
        features: 'Always-On display, Dolby Vision, HDR10+, True Tone, Wide color (P3), Haptic Touch, 2,000,000:1 contrast ratio'
      },
      platform: {
        os: 'iOS 17',
        chipset: 'Apple A17 Pro (3 nm)',
        cpu: 'Hexa-core (2x3.78 GHz + 4x)',
        gpu: 'Apple GPU (6-core graphics)'
      },
      memory: {
        ram: ['8GB'],
        storage: ['128GB', '256GB', '512GB', '1TB'],
        cardSlot: 'No',
        ufsVersion: null
      },
      mainCamera: {
        count: 3,
        cameras: [
          { megapixels: 48, aperture: 'f/1.8', sensor: '1/1.28"', pixelSize: '1.22μm' },
          { megapixels: 12, aperture: 'f/2.8', sensor: '1/3.5"', pixelSize: '1.12μm' },
          { megapixels: 12, aperture: 'f/2.2', sensor: '1/2.55"', pixelSize: '1.4μm' }
        ],
        features: ['LED flash', 'HDR', 'panorama', '4K@24/25/30/60fps', '1080p@25/30/60/120fps', 'gyro-EIS', 'Cinematic mode (4K@30fps)', 'ProRes'],
        video: ['4K@24/25/30/60fps', '1080p@25/30/60/120fps', 'gyro-EIS', 'Cinematic mode (4K@30fps)', 'ProRes']
      },
      selfieCamera: {
        count: 1,
        cameras: [
          { megapixels: 12, aperture: 'f/1.9', sensor: '1/3.6"', pixelSize: '1.9μm' }
        ],
        features: ['HDR', '4K@24/25/30/60fps', '1080p@25/30/60/120fps', 'gyro-EIS', 'Cinematic mode', 'ProRes'],
        video: ['4K@24/25/30/60fps', '1080p@25/30/60/120fps']
      },
      sound: {
        loudspeaker: true,
        jack: false,
        features: ['stereo speakers', 'spatial audio', 'Dolby Atmos']
      },
      connectivity: {
        wlan: ['Wi-Fi 802.11 a/b/g/n/ac/6e/7', 'dual-band', 'Hotspot'],
        bluetooth: '5.3, A2DP, LE',
        gps: true,
        nfc: true,
        radio: false,
        usb: 'USB Type-C 3.1, DisplayPort'
      },
      features: {
        sensors: ['Face ID', 'accelerometer', 'gyro', 'proximity', 'compass', 'barometer'],
        fingerprint: null,
        faceUnlock: true,
        otherFeatures: ['Siri', 'Ultra Wideband (UWB) support', 'Emergency SOS', 'iBeacon microlocation']
      },
      battery: {
        type: 'Li-Ion',
        capacity: 3274,
        fastCharging: '27W wired, PD2.0, 50% in 30 min',
        wirelessCharging: true,
        reverseCharging: false,
        batteryLife: null
      },
      misc: {
        colors: ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium'],
        models: 'A2849, A3101, A3102, A3104',
        sar: '1.15 W/kg (head) 1.15 W/kg (body)'
      }
    }
  },
  {
    id: 'samsung-galaxy-s24-ultra',
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    brandId: 'samsung',
    modelNumber: 'SM-S928B',
    status: 'latest',
    releaseDate: '2024-01-17',
    price: '$1199',
    marketPriceMin: '$1100',
    marketPriceMax: '$1400',
    currency: 'USD',
    availability: 'available',
    featured: true,
    shortDescription: 'The ultimate Android flagship with S Pen and exceptional camera capabilities.',
    thumbnail: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=100&h=100&fit=crop&crop=center',
    images: [
      { url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop', alt: 'Galaxy S24 Ultra front view' },
      { url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400&h=400&fit=crop', alt: 'Galaxy S24 Ultra back view' }
    ],
    views: 12850,
    createdAt: '2024-01-01',
    updatedAt: '2024-10-30',
    metaTitle: 'Samsung Galaxy S24 Ultra - Ultimate Android Smartphone',
    metaDescription: 'Discover the Galaxy S24 Ultra with S Pen, 200MP camera, and premium features.',
    slug: 'samsung-galaxy-s24-ultra',
    focusKeyword: 'Galaxy S24 Ultra',
    tags: ['flagship', 'android', 's-pen', '5G'],
    relatedDevices: ['samsung-galaxy-s24', 'samsung-galaxy-s23-ultra'],
    pros: 'Excellent camera, S Pen included, Large screen',
    cons: 'Heavy, Expensive',
    editorReview: 'Samsung\'s Galaxy S24 Ultra continues to impress with its comprehensive feature set...',
    expertRating: 9.2,
    specifications: {
      network: {
        technology: ['GSM', 'HSPA', 'LTE', '5G'],
        bands2g: 'GSM 850 / 900 / 1800 / 1900',
        bands3g: 'HSDPA 850 / 900 / 1700(AWS) / 1900 / 2100',
        bands4g: 'LTE band 1(2100), 2(1900), 3(1800), 4(1700/2100), 5(850), 6(900), 7(2600), 8(900), 12(700), 13(700), 17(700), 18(800), 19(800), 20(800), 25(1900), 26(850), 28(700), 32(1500), 66(1700/2100)',
        bands5g: 'SA/NSA/Sub6/mmWave'
      },
      body: {
        dimensions: '162.3 x 79.0 x 8.6 mm',
        weight: 232,
        build: 'Glass front (Gorilla Glass Victus 2), titanium frame, glass back',
        sim: 'Nano SIM and eSIM',
        waterResistance: 'IP68 dust/water resistant (up to 1.5m for 30 mins)'
      },
      display: {
        type: 'Dynamic AMOLED 2X, 120Hz, HDR10+, 2600 nits (peak)',
        size: 6.8,
        resolution: '1440 x 3120 pixels',
        ppi: 505,
        refreshRate: 120,
        protection: 'Gorilla Glass Victus 2',
        features: 'Always-On display, Vision Booster, 16M colors, Dolby Vision, HDR10+'
      },
      platform: {
        os: 'Android 14, One UI 6.1',
        chipset: 'Qualcomm SM8650-AC Snapdragon 8 Gen 3 (4 nm)',
        cpu: 'Octa-core (1x3.39 GHz Cortex-X4 & 3x3.1 GHz Cortex-A720 & 2x2.9 GHz Cortex-A720 & 2x2.2 GHz Cortex-A520)',
        gpu: 'Adreno 750'
      },
      memory: {
        ram: ['12GB'],
        storage: ['256GB', '512GB', '1TB'],
        cardSlot: 'No',
        ufsVersion: '4.0'
      },
      mainCamera: {
        count: 4,
        cameras: [
          { megapixels: 200, aperture: 'f/1.7', sensor: '1/1.3"', pixelSize: '0.6μm' },
          { megapixels: 50, aperture: 'f/2.4', sensor: '1/2.52"', pixelSize: '0.7μm' },
          { megapixels: 12, aperture: 'f/2.2', sensor: '1/2.93"', pixelSize: '1.4μm' },
          { megapixels: 10, aperture: 'f/4.9', sensor: '1/3.52"', pixelSize: '1.12μm' }
        ],
        features: ['LED flash', 'HDR', 'panorama', '8K@24/30fps', '4K@30/60fps', '1080p@30/60/120fps', 'gyro-EIS', 'OIS'],
        video: ['8K@24/30fps', '4K@30/60fps', '1080p@30/60/120fps']
      },
      selfieCamera: {
        count: 1,
        cameras: [
          { megapixels: 12, aperture: 'f/2.2', sensor: '1/2.93"', pixelSize: '1.4μm' }
        ],
        features: ['HDR', '4K@30/60fps', '1080p@30/60fps'],
        video: ['4K@30/60fps', '1080p@30/60fps']
      },
      sound: {
        loudspeaker: true,
        jack: false,
        features: ['stereo speakers', 'Dolby Atmos']
      },
      connectivity: {
        wlan: ['Wi-Fi 802.11 a/b/g/n/ac/6e/7', 'dual-band', 'Wi-Fi Direct', 'Hotspot'],
        bluetooth: '5.3, A2DP, LE, aptX HD',
        gps: true,
        nfc: true,
        radio: false,
        usb: 'USB Type-C 3.2, DisplayPort'
      },
      features: {
        sensors: ['Fingerprint (under display, ultrasonic)', 'accelerometer', 'gyro', 'proximity', 'compass', 'barometer'],
        fingerprint: 'under display',
        faceUnlock: false,
        otherFeatures: ['S Pen', 'Samsung DeX', 'Samsung Pay', 'Bixby', 'Ultra Wideband (UWB) support']
      },
      battery: {
        type: 'Li-Ion',
        capacity: 5000,
        fastCharging: '45W wired, PD3.0, 65% in 30 min',
        wirelessCharging: true,
        reverseCharging: true,
        batteryLife: null
      },
      misc: {
        colors: ['Titanium Black', 'Titanium Gray', 'Titanium Violet', 'Titanium Yellow', 'Titanium Blue', 'Titanium Green'],
        models: 'SM-S928B, SM-S928N, SM-S928U, SM-S928U1',
        sar: '0.99 W/kg (head) 1.09 W/kg (body)'
      }
    }
  }
];

const brands = [
  { id: 'apple', name: 'Apple' },
  { id: 'samsung', name: 'Samsung' },
  { id: 'google', name: 'Google' },
  { id: 'oneplus', name: 'OnePlus' },
  { id: 'xiaomi', name: 'Xiaomi' }
];

const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'];
const statuses = ['latest', 'upcoming', 'discontinued'];
const availabilities = ['available', 'out_of_stock', 'pre_order'];

// Device Management Analytics Dashboard
const DeviceAnalyticsDashboard = ({ devices, isDark }: { devices: any[]; isDark: boolean }) => {
  const stats = useMemo(() => ({
    total: devices.length,
    latest: devices.filter(d => d.status === 'latest').length,
    upcoming: devices.filter(d => d.status === 'upcoming').length,
    discontinued: devices.filter(d => d.status === 'discontinued').length,
    featured: devices.filter(d => d.featured).length,
    totalViews: devices.reduce((sum, d) => sum + d.views, 0),
    avgRating: devices.reduce((sum, d) => sum + d.expertRating, 0) / devices.length,
    brands: new Set(devices.map(d => d.brand)).size
  }), [devices]);

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white overflow-hidden">
          <CardContent className="p-6 relative">
            <div className="absolute top-4 right-4 opacity-20">
              <Database className="h-12 w-12" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-100">Total Devices</p>
                <h3 className="text-3xl font-bold mt-2">{stats.total}</h3>
              </div>
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Smartphone className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-blue-100">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span>Across {stats.brands} brands</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white overflow-hidden">
          <CardContent className="p-6 relative">
            <div className="absolute top-4 right-4 opacity-20">
              <Activity className="h-12 w-12" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-100">Latest Devices</p>
                <h3 className="text-3xl font-bold mt-2">{stats.latest}</h3>
              </div>
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <CheckCircle className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 text-sm text-green-100">
              <span>{((stats.latest / stats.total) * 100).toFixed(0)}% of total</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-500 to-indigo-600 text-white overflow-hidden">
          <CardContent className="p-6 relative">
            <div className="absolute top-4 right-4 opacity-20">
              <Eye className="h-12 w-12" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-100">Total Views</p>
                <h3 className="text-3xl font-bold mt-2">{stats.totalViews.toLocaleString()}</h3>
              </div>
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <BarChart3 className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 text-sm text-purple-100">
              <span>Across all devices</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-500 to-red-600 text-white overflow-hidden">
          <CardContent className="p-6 relative">
            <div className="absolute top-4 right-4 opacity-20">
              <Star className="h-12 w-12" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-100">Avg. Rating</p>
                <h3 className="text-3xl font-bold mt-2">{stats.avgRating.toFixed(1)}</h3>
              </div>
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Award className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 text-sm text-orange-100">
              <span>Expert ratings</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <PieChart className="h-5 w-5 text-blue-600" />
              Device Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Latest</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{stats.latest}</span>
                  <span className="text-sm text-gray-500">({((stats.latest / stats.total) * 100).toFixed(0)}%)</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm">Upcoming</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{stats.upcoming}</span>
                  <span className="text-sm text-gray-500">({((stats.upcoming / stats.total) * 100).toFixed(0)}%)</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-sm">Discontinued</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{stats.discontinued}</span>
                  <span className="text-sm text-gray-500">({((stats.discontinued / stats.total) * 100).toFixed(0)}%)</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Featured Devices</span>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  <Star className="h-3 w-3 mr-1 fill-current" />
                  {stats.featured}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Avg. Views per Device</span>
                <span className="font-semibold">{Math.round(stats.totalViews / stats.total).toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Top Rated Devices</span>
                <span className="font-semibold">{devices.filter(d => d.expertRating >= 9).length}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="h-5 w-5 text-purple-600" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button className="w-full justify-start bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add New Device
              </Button>
              <Button variant="outline" className={`w-full justify-start ${isDark ? 'hover:bg-gray-800 hover:border-gray-700' : 'hover:bg-gray-100 hover:border-gray-300'}`}>
                <Download className="h-4 w-4 mr-2" />
                Export All Devices
              </Button>
              <Button variant="outline" className={`w-full justify-start ${isDark ? 'hover:bg-gray-800 hover:border-gray-700' : 'hover:bg-gray-100 hover:border-gray-300'}`}>
                <Upload className="h-4 w-4 mr-2" />
                Import Devices
              </Button>
              <Button variant="outline" className={`w-full justify-start ${isDark ? 'hover:bg-gray-800 hover:border-gray-700' : 'hover:bg-gray-100 hover:border-gray-300'}`}>
                <BarChart4 className="h-4 w-4 mr-2" />
                View Analytics
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Device Card Component for Grid View
const DeviceCard = ({
  device,
  selected,
  onSelect,
  onView,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleFeatured
}: {
  device: any;
  selected: boolean;
  onSelect: (id: string, selected: boolean) => void;
  onView: (device: any) => void;
  onEdit: (device: any) => void;
  onDuplicate: (device: any) => void;
  onDelete: (id: string) => void;
  onToggleFeatured: (id: string, featured: boolean) => void;
}) => {
  return (
    <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900">
      <CardContent className="p-0">
        <div className="relative">
          {/* Featured Badge */}
          {device.featured && (
            <div className="absolute top-3 right-3 z-10">
              <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 shadow-lg border-0">
                <Crown className="h-3 w-3 mr-1 fill-current" />
                Featured
              </Badge>
            </div>
          )}

          {/* Selection Checkbox */}
          <div className="absolute top-3 left-3 z-10">
            <Checkbox
              checked={selected}
              onCheckedChange={(checked) => onSelect(device.id, checked === true)}
              onClick={(e) => e.stopPropagation()}
              className="border-2 border-white bg-white/90 backdrop-blur-sm"
            />
          </div>

          {/* Thumbnail */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center h-40 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 group-hover:from-blue-500/10 group-hover:to-purple-500/10 transition-all duration-300"></div>
            <img
              src={device.thumbnail}
              alt={device.name}
              className="w-24 h-24 object-contain relative z-10 transition-transform duration-300 group-hover:scale-110"
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Header */}
          <div>
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors line-clamp-2">
                {device.name}
              </h3>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Building className="h-4 w-4" />
              <span>{device.brand}</span>
              <span>•</span>
              <Calendar className="h-4 w-4" />
              <span>{new Date(device.releaseDate).getFullYear()}</span>
            </div>
          </div>

          {/* Price & Status */}
          <div className="flex items-center justify-between">
            <div className="font-semibold text-lg text-gray-900 dark:text-white">
              {device.price}
            </div>
            <Badge
              className={
                device.status === 'latest'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border-0'
                  : device.status === 'upcoming'
                  ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300 border-0'
                  : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 border-0'
              }
            >
              {device.status}
            </Badge>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Eye className="h-4 w-4 text-blue-600 mx-auto" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Views</p>
              <p className="font-semibold text-gray-900 dark:text-white">{device.views.toLocaleString()}</p>
            </div>
            <div className="text-center">
              <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <Star className="h-4 w-4 text-green-600 mx-auto" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Rating</p>
              <p className="font-semibold text-gray-900 dark:text-white">{device.expertRating}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-3 border-t">
            <div className="flex gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 hover:bg-blue-100 hover:text-blue-600"
                      onClick={() => onView(device)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>View Details</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 hover:bg-green-100 hover:text-green-600"
                      onClick={() => onEdit(device)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Edit Device</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 hover:bg-purple-100 hover:text-purple-600"
                      onClick={() => onDuplicate(device)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Duplicate</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 hover:bg-red-100 hover:text-red-600"
                      onClick={() => onDelete(device.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Delete Device</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`h-8 w-8 ${device.featured ? 'text-yellow-600 hover:bg-yellow-100' : 'hover:bg-gray-100'}`}
                    onClick={() => onToggleFeatured(device.id, !device.featured)}
                  >
                    <Star className={`h-4 w-4 ${device.featured ? 'fill-current' : ''}`} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {device.featured ? 'Remove from Featured' : 'Mark as Featured'}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default function EnhancedDeviceManagementPage() {
  const { isDark } = useTheme();
  const [devices, setDevices] = useState(mockDevices);
  const [filteredDevices, setFilteredDevices] = useState(mockDevices);
  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('releaseDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [activeTab, setActiveTab] = useState('overview');

  // Advanced Filters
  const [filterBrand, setFilterBrand] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriceMin, setFilterPriceMin] = useState<string>('');
  const [filterPriceMax, setFilterPriceMax] = useState<string>('');
  const [filterReleaseDateStart, setFilterReleaseDateStart] = useState<string>('');
  const [filterReleaseDateEnd, setFilterReleaseDateEnd] = useState<string>('');
  const [filterFeatured, setFilterFeatured] = useState<boolean | null>(null);
  const [quickFilters, setQuickFilters] = useState<string[]>([]);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<any>(null);
  const [viewingDevice, setViewingDevice] = useState<any>(null);
  const [deletingDevice, setDeletingDevice] = useState<any>(null);

  const itemsPerPage = 12;

  // Enhanced filtering and sorting
  useEffect(() => {
    let filtered = devices.filter(device => {
      const matchesSearch = device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.modelNumber?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesBrand = filterBrand === 'all' || device.brandId === filterBrand;
      const matchesStatus = filterStatus === 'all' || device.status === filterStatus;
      const matchesFeatured = filterFeatured === null || device.featured === filterFeatured;

      const devicePrice = parseFloat(device.price.replace('$', '').replace(',', ''));
      const matchesPrice = (!filterPriceMin || devicePrice >= parseFloat(filterPriceMin)) &&
        (!filterPriceMax || devicePrice <= parseFloat(filterPriceMax));

      const deviceDate = new Date(device.releaseDate);
      const matchesDate = (!filterReleaseDateStart || deviceDate >= new Date(filterReleaseDateStart)) &&
        (!filterReleaseDateEnd || deviceDate <= new Date(filterReleaseDateEnd));

      const matchesQuickFilters = quickFilters.length === 0 ||
        quickFilters.every(filter => {
          switch (filter) {
            case 'latest': return device.status === 'latest';
            case 'upcoming': return device.status === 'upcoming';
            case 'discontinued': return device.status === 'discontinued';
            case 'featured': return device.featured;
            default: return true;
          }
        });

      return matchesSearch && matchesBrand && matchesStatus && matchesFeatured &&
        matchesPrice && matchesDate && matchesQuickFilters;
    });

    filtered.sort((a, b) => {
      let aValue: any = a[sortBy as keyof typeof a];
      let bValue: any = b[sortBy as keyof typeof b];

      if (sortBy === 'price') {
        aValue = parseFloat(a.price.replace('$', '').replace(',', ''));
        bValue = parseFloat(b.price.replace('$', '').replace(',', ''));
      } else if (sortBy === 'releaseDate') {
        aValue = new Date(a.releaseDate);
        bValue = new Date(b.releaseDate);
      } else if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredDevices(filtered);
    setCurrentPage(1);
  }, [devices, searchTerm, sortBy, sortOrder, filterBrand, filterStatus, filterPriceMin, filterPriceMax, filterReleaseDateStart, filterReleaseDateEnd, filterFeatured, quickFilters]);

  // Pagination
  const totalPages = Math.ceil(filteredDevices.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDevices = filteredDevices.slice(startIndex, startIndex + itemsPerPage);

  // Enhanced handlers
  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedDevices(paginatedDevices.map(device => device.id));
    } else {
      setSelectedDevices([]);
    }
  };

  const handleSelectDevice = (deviceId: string, checked: boolean) => {
    if (checked) {
      setSelectedDevices([...selectedDevices, deviceId]);
    } else {
      setSelectedDevices(selectedDevices.filter(id => id !== deviceId));
    }
  };

  const handleQuickFilter = (filter: string) => {
    setQuickFilters(prev =>
      prev.includes(filter)
        ? prev.filter(f => f !== filter)
        : [...prev, filter]
    );
  };

  const handleToggleFeatured = (deviceId: string, featured: boolean) => {
    setDevices(devices.map(device =>
      device.id === deviceId
        ? { ...device, featured }
        : device
    ));
  };

  const handleDeleteDevice = (deviceId: string) => {
    const device = devices.find(d => d.id === deviceId);
    setDevices(devices.filter(device => device.id !== deviceId));
  };

  const handleExport = (format: 'csv' | 'excel', selectedOnly = false) => {
    const dataToExport = selectedOnly ? devices.filter(d => selectedDevices.includes(d.id)) : devices;
    // Export logic would go here
    console.log(`Exporting ${dataToExport.length} devices as ${format}`);
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-900 text-white border-slate-800' : 'bg-gradient-to-br from-white via-gray-50 to-gray-100 text-gray-900 border-gray-200'}`}>
      <div className="max-w-8xl mx-auto p-6 space-y-6">
        {/* Enhanced Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                <Smartphone className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Device Management
                </h1>
                <p className={`text-lg mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Comprehensive device catalog management with advanced features
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              className={`border-2 shadow-sm ${isDark ? 'hover:bg-gray-800 hover:border-gray-700' : 'hover:bg-gray-100 hover:border-gray-300'}`}
              onClick={() => handleExport('csv')}
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              className={`border-2 shadow-sm ${isDark ? 'hover:bg-gray-800 hover:border-gray-700' : 'hover:bg-gray-100 hover:border-gray-300'}`}
              onClick={() => handleExport('excel')}
            >
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Export Excel
            </Button>
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/50 hover:shadow-xl hover:shadow-blue-500/60 transition-all"
              onClick={() => setIsAddDialogOpen(true)}
            >
              <Plus className="h-5 w-5 mr-2" />
              Add New Device
            </Button>
          </div>
        </div>

        {/* Enhanced Tabs Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className={`grid w-full grid-cols-2 lg:w-auto lg:inline-flex backdrop-blur-sm border p-1 rounded-2xl transition-all duration-300 ${isDark ? 'bg-gray-800/50 border-gray-700 text-gray-400' : 'bg-white/50 border-gray-200 text-gray-600'}`}>
            <TabsTrigger
              value="overview"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-600/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden lg:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger
              value="devices"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Smartphone className="h-4 w-4" />
              <span className="hidden lg:inline">Devices</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <DeviceAnalyticsDashboard devices={devices} isDark={isDark} />
          </TabsContent>

          <TabsContent value="devices" className="space-y-6">
            {/* Advanced Filter Panel */}
            <Card className={`border-0 shadow-lg backdrop-blur-sm ${isDark ? 'bg-gray-800/50' : 'bg-white/50'}`}>
              <CardHeader className="pb-4">
                <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  <Filter className="h-5 w-5 text-blue-600" />
                  Advanced Filters
                </CardTitle>
                <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                  Filter devices by multiple criteria to find exactly what you need
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Brand</label>
                    <Select value={filterBrand} onValueChange={setFilterBrand}>
                      <SelectTrigger className={`mt-1 ${isDark ? 'border-slate-700 bg-slate-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`}>
                        <SelectValue placeholder="All brands" />
                      </SelectTrigger>
                      <SelectContent className={isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Brands</SelectItem>
                        {brands.map((brand, index) => (
                          <SelectItem key={brand.id} value={brand.id} className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} ${index === brands.length - 1 ? 'last:border-b-0' : ''} transition-all duration-300 cursor-pointer py-1 px-7`}>{brand.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Status</label>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className={`mt-1 ${isDark ? 'border-slate-700 bg-slate-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`}>
                        <SelectValue placeholder="All statuses" />
                      </SelectTrigger>
                      <SelectContent className={isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Statuses</SelectItem>
                        <SelectItem value="latest" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Latest</SelectItem>
                        <SelectItem value="upcoming" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Upcoming</SelectItem>
                        <SelectItem value="discontinued" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Discontinued</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Price Range</label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={filterPriceMin}
                        onChange={(e) => setFilterPriceMin(e.target.value)}
                        className={`flex-1 ${isDark ? 'bg-slate-900 border-slate-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={filterPriceMax}
                        onChange={(e) => setFilterPriceMax(e.target.value)}
                        className={`flex-1 ${isDark ? 'bg-slate-900 border-slate-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Release Date</label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        type="date"
                        value={filterReleaseDateStart}
                        onChange={(e) => setFilterReleaseDateStart(e.target.value)}
                        className={`flex-1 ${isDark ? 'bg-slate-900 border-slate-700 text-white [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-datetime-edit-fields-wrapper]:text-white [&::-webkit-datetime-edit]:text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                      />
                      <Input
                        type="date"
                        value={filterReleaseDateEnd}
                        onChange={(e) => setFilterReleaseDateEnd(e.target.value)}
                        className={`flex-1 ${isDark ? 'bg-slate-900 border-slate-700 text-white [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-datetime-edit-fields-wrapper]:text-white [&::-webkit-datetime-edit]:text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Filters */}
                <div className="flex flex-wrap gap-2 pt-4 border-t">
                  <span className={`text-sm font-medium mr-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Quick Filters:</span>
                  {[
                    { key: 'latest', label: 'Latest', icon: CheckCircle },
                    { key: 'upcoming', label: 'Upcoming', icon: Clock },
                    { key: 'discontinued', label: 'Discontinued', icon: XCircle },
                    { key: 'featured', label: 'Featured', icon: Star }
                  ].map(filter => {
                    const Icon = filter.icon;
                    const isActive = quickFilters.includes(filter.key);
                    return (
                      <Button
                        key={filter.key}
                        variant={isActive ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleQuickFilter(filter.key)}
                        className={isActive ? "bg-blue-600 hover:bg-blue-700 text-white" : `${isDark ? 'border-slate-700 bg-slate-900 text-white hover:bg-slate-800' : 'border-gray-300 bg-white text-gray-900 hover:bg-gray-100'}`}
                      >
                        <Icon className="h-4 w-4 mr-1" />
                        {filter.label}
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Search and View Controls */}
            <Card className={`border-0 shadow-lg backdrop-blur-sm ${isDark ? 'bg-gray-800/50' : 'bg-white/50'}`}>
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className={`h-5 w-5 absolute left-3 top-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                      <Input
                        placeholder="Search devices by name, brand, model..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-12 text-lg border-2 focus:border-blue-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className={`w-48 h-12 border-2 ${isDark ? 'border-slate-700 bg-slate-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}>
                        <SelectItem value="name" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Name</SelectItem>
                        <SelectItem value="brand" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Brand</SelectItem>
                        <SelectItem value="price" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Price</SelectItem>
                        <SelectItem value="releaseDate" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Release Date</SelectItem>
                        <SelectItem value="views" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Views</SelectItem>
                        <SelectItem value="expertRating" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Rating</SelectItem>
                      </SelectContent>
                    </Select>

                    <div className={`flex border-2 rounded-xl overflow-hidden ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'}`}>
                      <Button
                        variant={viewMode === 'table' ? 'default' : 'ghost'}
                        size="icon"
                        onClick={() => setViewMode('table')}
                        className={`rounded-none h-12 w-12 ${viewMode === 'table' ? 'bg-blue-600 hover:bg-blue-700 text-white' : `${isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}`}
                      >
                        <List className="h-5 w-5" />
                      </Button>
                      <Button
                        variant={viewMode === 'grid' ? 'default' : 'ghost'}
                        size="icon"
                        onClick={() => setViewMode('grid')}
                        className={`rounded-none h-12 w-12 ${viewMode === 'grid' ? 'bg-blue-600 hover:bg-blue-700 text-white' : `${isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}`}
                      >
                        <Grid3x3 className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bulk Actions */}
            {selectedDevices.length > 0 && (
              <Card className={`border-0 shadow-lg border-l-4 border-l-blue-500 ${isDark ? 'bg-gradient-to-r from-blue-950/50 to-indigo-950/50' : 'bg-gradient-to-r from-blue-50 to-indigo-50'}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-600 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-white" />
                      </div>
                      <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {selectedDevices.length} device{selectedDevices.length > 1 ? 's' : ''} selected
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className={`shadow-sm border-2 ${isDark ? 'hover:bg-gray-800 hover:border-gray-700' : 'hover:bg-gray-100 hover:border-gray-300'}`}>
                        <Download className="h-4 w-4 mr-2" />
                        Export Selected
                      </Button>
                      <Button variant="outline" onClick={() => setSelectedDevices([])} className={`shadow-sm border-2 ${isDark ? 'hover:bg-gray-800 hover:border-gray-700' : 'hover:bg-gray-100 hover:border-gray-300'}`}>
                        <X className="h-4 w-4 mr-2" />
                        Clear Selection
                      </Button>
                      <Button variant="destructive" className="shadow-sm">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Selected
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Results Summary */}
            <div className={`flex items-center justify-between text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              <span>
                Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredDevices.length)} of {filteredDevices.length} devices
              </span>
              <span>
                {selectedDevices.length > 0 && `${selectedDevices.length} selected`}
              </span>
            </div>

            {/* Content Area */}
            {viewMode === 'table' ? (
              /* Enhanced Table View */
              <Card className="border-0 shadow-lg overflow-hidden">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className={`bg-gradient-to-r ${isDark ? 'from-gray-800 to-gray-900' : 'from-gray-50 to-gray-100'} border-b-2 border-gray-200 dark:border-gray-700`}>
                          <TableHead className="w-12">
                            <Checkbox
                              checked={paginatedDevices.length > 0 && selectedDevices.length === paginatedDevices.length}
                              onCheckedChange={handleSelectAll}
                              className={`${isDark ? 'border-gray-300 bg-gray-600  data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300 '}`}
                            />
                          </TableHead>
                          <TableHead className="font-semibold">Device</TableHead>
                          <TableHead className="font-semibold">Brand</TableHead>
                          <TableHead className="font-semibold">Release Date</TableHead>
                          <TableHead className="font-semibold">Price</TableHead>
                          <TableHead className="font-semibold">Status</TableHead>
                          <TableHead className="font-semibold">Views</TableHead>
                          <TableHead className="font-semibold">Featured</TableHead>
                          <TableHead className="font-semibold text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedDevices.map((device) => (
                          <TableRow key={device.id} className={`hover:${isDark ? 'bg-gray-800/50' : 'bg-gray-50'} transition-colors border-b border-gray-100 dark:border-gray-800`}>
                            <TableCell>
                              <Checkbox
                                checked={selectedDevices.includes(device.id)}
                                onCheckedChange={(checked) => handleSelectDevice(device.id, checked as boolean)}
                                className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300 '}`}
                              />
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <img
                                  src={device.thumbnail}
                                  alt={device.name}
                                  className="w-10 h-10 object-contain rounded-lg border-2 border-gray-200 dark:border-gray-700"
                                />
                                <div>
                                  <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{device.name}</div>
                                  <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{device.modelNumber}</div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Building className="h-4 w-4 text-gray-400" />
                                <span className="text-sm font-medium">{device.brand}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                <span className="text-sm">{new Date(device.releaseDate).toLocaleDateString()}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="font-semibold text-gray-900 dark:text-white">{device.price}</span>
                            </TableCell>
                            <TableCell>
                              <Badge className={
                                device.status === 'latest'
                                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border-0'
                                  : device.status === 'upcoming'
                                  ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300 border-0'
                                  : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 border-0'
                              }>
                                {device.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Eye className="h-4 w-4 text-gray-400" />
                                <span className="text-sm font-medium">{device.views.toLocaleString()}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleToggleFeatured(device.id, !device.featured)}
                                className={device.featured ? 'text-yellow-600' : 'text-gray-400'}
                              >
                                <Star className={`h-4 w-4 ${device.featured ? 'fill-current' : ''}`} />
                              </Button>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center justify-end gap-1">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" onClick={() => setViewingDevice(device)}>
                                        <Eye className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>View Details</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" onClick={() => setEditingDevice(device)}>
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Edit Device</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" onClick={() => setDeletingDevice(device)}>
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Delete Device</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            ) : (
              /* Grid View */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {paginatedDevices.map((device) => (
                  <DeviceCard
                    key={device.id}
                    device={device}
                    selected={selectedDevices.includes(device.id)}
                    onSelect={handleSelectDevice}
                    onView={setViewingDevice}
                    onEdit={setEditingDevice}
                    onDuplicate={(device) => {
                      const newDevice = {
                        ...device,
                        id: Date.now().toString(),
                        name: `${device.name} (Copy)`,
                        slug: `${device.slug}-copy`,
                        createdAt: new Date().toISOString().split('T')[0],
                        updatedAt: new Date().toISOString().split('T')[0]
                      };
                      setDevices([...devices, newDevice]);
                    }}
                    onDelete={handleDeleteDevice}
                    onToggleFeatured={handleToggleFeatured}
                  />
                ))}
              </div>
            )}

            {/* Enhanced Pagination */}
            {totalPages > 1 && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Page {currentPage} of {totalPages}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setCurrentPage(1)}
                        disabled={currentPage === 1}
                        className="h-10 w-10"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="h-10 w-10"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>

                      <div className="flex items-center gap-1">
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
                              variant={currentPage === pageNumber ? "default" : "outline"}
                              size="icon"
                              onClick={() => setCurrentPage(pageNumber)}
                              className={`h-10 w-10 ${
                                currentPage === pageNumber
                                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                                  : ''
                              }`}
                            >
                              {pageNumber}
                            </Button>
                          );
                        })}
                      </div>

                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="h-10 w-10"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setCurrentPage(totalPages)}
                        disabled={currentPage === totalPages}
                        className="h-10 w-10"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Empty State */}
            {filteredDevices.length === 0 && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                    <Search className="h-10 w-10 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No devices found</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                    {searchTerm || filterBrand !== 'all' || filterStatus !== 'all' || quickFilters.length > 0
                      ? 'No devices match your current filters. Try adjusting your search criteria.'
                      : 'Get started by adding your first device to the catalog.'}
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSearchTerm('');
                        setFilterBrand('all');
                        setFilterStatus('all');
                        setFilterPriceMin('');
                        setFilterPriceMax('');
                        setFilterReleaseDateStart('');
                        setFilterReleaseDateEnd('');
                        setFilterFeatured(null);
                        setQuickFilters([]);
                      }}
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Clear Filters
                    </Button>
                    <Button
                      onClick={() => setIsAddDialogOpen(true)}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Device
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Add/Edit Device Dialog - Simplified for now */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className={`max-w-2xl ${isDark ? 'bg-slate-900 text-white border-slate-700' : 'bg-white text-gray-900 border-gray-200'}`}>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                {editingDevice ? 'Edit Device' : 'Add New Device'}
              </DialogTitle>
              <DialogDescription>
                {editingDevice ? 'Update device information' : 'Add a new device to your catalog'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Device Name</label>
                  <Input
                    placeholder="e.g., iPhone 15 Pro"
                    className={`mt-1 ${isDark ? 'bg-slate-900 border-slate-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                  />
                </div>
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Brand</label>
                  <Select>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select brand" />
                    </SelectTrigger>
                    <SelectContent className={isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}>
                      {brands.map((brand, index) => (
                        <SelectItem key={brand.id} value={brand.id} className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} ${index === brands.length - 1 ? 'last:border-b-0' : ''} transition-all duration-300 cursor-pointer py-1 px-7`}>{brand.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Model Number</label>
                  <Input
                    placeholder="e.g., A2849"
                    className={`mt-1 ${isDark ? 'bg-slate-900 border-slate-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                  />
                </div>
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Status</label>
                  <Select>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent className={isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}>
                      <SelectItem value="latest" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Latest</SelectItem>
                      <SelectItem value="upcoming" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Upcoming</SelectItem>
                      <SelectItem value="discontinued" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Discontinued</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Release Date</label>
                  <Input
                    type="date"
                    className={`mt-1 ${isDark ? 'bg-slate-900 border-slate-700 text-white [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-datetime-edit-fields-wrapper]:text-white [&::-webkit-datetime-edit]:text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                  />
                </div>
                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Price</label>
                  <Input
                    placeholder="e.g., $999"
                    className={`mt-1 ${isDark ? 'bg-slate-900 border-slate-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                  />
                </div>
              </div>

              <div>
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Short Description</label>
                <Textarea
                  placeholder="Brief description of the device"
                  rows={3}
                  className={`mt-1 ${isDark ? 'bg-slate-900 border-slate-700 text-white placeholder:text-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500'}`}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch className={`${isDark ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`} />
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Featured Device</label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
                {editingDevice ? 'Update Device' : 'Add Device'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* View Device Dialog */}
        <Dialog open={!!viewingDevice} onOpenChange={() => setViewingDevice(null)}>
          <DialogContent className={`max-w-4xl max-h-[90vh] overflow-y-auto ${isDark ? 'bg-slate-900 text-white border-slate-700' : 'bg-white text-gray-900 border-gray-200'}`}>
            {viewingDevice && (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-4">
                    <img src={viewingDevice.thumbnail} alt={viewingDevice.name} className="w-20 h-20 object-contain rounded-2xl border-4 border-gray-200 dark:border-gray-700 p-3 bg-white dark:bg-gray-900" />
                    <div className="flex-1">
                      <DialogTitle className={`text-3xl ${isDark ? 'text-white' : 'text-gray-900'}`}>{viewingDevice.name}</DialogTitle>
                      <DialogDescription className={`flex items-center gap-3 mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        <div className="flex items-center gap-1">
                          <Building className="h-4 w-4" />
                          {viewingDevice.brand}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Released {new Date(viewingDevice.releaseDate).toLocaleDateString()}
                        </div>
                        <Badge className={
                          viewingDevice.status === 'latest'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border-0'
                            : viewingDevice.status === 'upcoming'
                            ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300 border-0'
                            : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 border-0'
                        }>
                          {viewingDevice.status}
                        </Badge>
                      </DialogDescription>
                    </div>
                    {viewingDevice.featured && (
                      <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 text-sm py-2 px-3">
                        <Crown className="h-4 w-4 mr-1 fill-current" />
                        Featured
                      </Badge>
                    )}
                  </div>
                </DialogHeader>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card className={`border-0 shadow-lg ${isDark ? 'bg-gray-800/50' : 'bg-white/50'}`}>
                      <CardContent className="p-4 text-center">
                        <DollarSign className="h-8 w-8 mx-auto text-green-600 mb-2" />
                        <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{viewingDevice.price}</p>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Price</p>
                      </CardContent>
                    </Card>
                    <Card className={`border-0 shadow-lg ${isDark ? 'bg-gray-800/50' : 'bg-white/50'}`}>
                      <CardContent className="p-4 text-center">
                        <Eye className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                        <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{viewingDevice.views.toLocaleString()}</p>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Views</p>
                      </CardContent>
                    </Card>
                    <Card className={`border-0 shadow-lg ${isDark ? 'bg-gray-800/50' : 'bg-white/50'}`}>
                      <CardContent className="p-4 text-center">
                        <Star className="h-8 w-8 mx-auto text-yellow-600 mb-2" />
                        <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{viewingDevice.expertRating}</p>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Rating</p>
                      </CardContent>
                    </Card>
                    <Card className={`border-0 shadow-lg ${isDark ? 'bg-gray-800/50' : 'bg-white/50'}`}>
                      <CardContent className="p-4 text-center">
                        <TrendingUp className="h-8 w-8 mx-auto text-purple-600 mb-2" />
                        <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{viewingDevice.marketShare}%</p>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Market Share</p>
                      </CardContent>
                    </Card>
                  </div>

                  <div>
                    <h3 className={`font-semibold text-lg mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Description</h3>
                    <p className={`leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{viewingDevice.shortDescription}</p>
                  </div>

                  {viewingDevice.pros && (
                    <div>
                      <h3 className="font-semibold text-lg mb-3 text-green-600">Pros</h3>
                      <p className={`leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{viewingDevice.pros}</p>
                    </div>
                  )}

                  {viewingDevice.cons && (
                    <div>
                      <h3 className="font-semibold text-lg mb-3 text-red-600">Cons</h3>
                      <p className={`leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{viewingDevice.cons}</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-6 border-t">
                  <Button
                    onClick={() => {
                      setEditingDevice(viewingDevice);
                      setViewingDevice(null);
                    }}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Device
                  </Button>
                  <Button variant="outline" onClick={() => setViewingDevice(null)} className={`border-2 ${isDark ? 'hover:bg-gray-800 hover:border-gray-700' : 'hover:bg-gray-100 hover:border-gray-300'}`}>
                    Close
                  </Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Device Alert Dialog */}
        <AlertDialog open={!!deletingDevice} onOpenChange={() => setDeletingDevice(null)}>
          <AlertDialogContent className={isDark ? 'bg-slate-900 text-white border-slate-700' : 'bg-white text-gray-900 border-gray-200'}>
            <AlertDialogHeader>
              <AlertDialogTitle className="text-xl font-semibold">Delete Device</AlertDialogTitle>
              <AlertDialogDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                Are you sure you want to delete "{deletingDevice?.name}"? This action cannot be undone and will permanently remove the device from your catalog.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setDeletingDevice(null)} className={`border-2 ${isDark ? 'hover:bg-gray-800 hover:border-gray-700' : 'hover:bg-gray-100 hover:border-gray-300'}`}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (deletingDevice) {
                    handleDeleteDevice(deletingDevice.id);
                    setDeletingDevice(null);
                  }
                }}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Delete Device
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
