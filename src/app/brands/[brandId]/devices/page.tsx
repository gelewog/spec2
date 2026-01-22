// src/app/brands/[brandid]/devices/page.tsx
'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useTheme } from '@/lib/theme-context';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Image from 'next/image';
import { smartphones } from '../../../mockData';
import {
  Search, SlidersHorizontal, X, ChevronDown, Filter, Grid3x3, List,
  TrendingUp, Star, Zap, Battery, Camera, Cpu, HardDrive, Smartphone,
  Wifi, Check, ChevronLeft, ChevronRight, AlertCircle, Heart,
  Share2, BarChart3, Clock, MapPin, Eye, Scale, Sparkles,
  SmartphoneIcon, BatteryFull, Aperture, Monitor,
  WifiIcon, Radio, CpuIcon, Layers, SmartphoneCharging,
  ArrowUpDown, Calendar, DollarSign, Award, Users,
  BookmarkPlus, Download, RotateCcw, Play
} from 'lucide-react';

// Enhanced mock data dengan lebih banyak detail
const brand = {
  id: 'apple',
  name: 'Apple',
  logo: '/api/placeholder/120/120',
  deviceCount: 156,
  foundedYear: 1976,
  country: 'United States',
  description: 'Innovating the future of mobile technology with cutting-edge design and ecosystem integration.',
  marketShare: '18.2%',
  avgRating: 4.7,
  flagship: 'iPhone 15 Pro Max'
};

interface DeviceSpecs {
  ram: string;
  storage: string;
  camera: string;
  display: number;
  battery: number;
  os: string;
  chipset: string;
  refreshRate: string;
  weight: string;
  resolution: string;
  charging: string;
  wirelessCharging: boolean;
  waterResistance: string;
}

interface Device {
  id: number;
  name: string;
  brand: string;
  brandId: string;
  releaseDate: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  image: string;
  images: string[];
  specs: DeviceSpecs;
  category: string;
  status: string;
  has5G: boolean;
  popular: boolean;
  trending: boolean;
  discount?: number;
  colors: string[];
  inStock: boolean;
  shipping: string;
  ecoRating: number;
  performanceScore: number;
  cameraScore: number;
  batteryScore: number;
}

const mockDevices: Device[] = [
  {
    id: 1,
    name: 'iPhone 15 Pro Max',
    brand: 'Apple',
    brandId: 'apple',
    releaseDate: '2023-09-15',
    price: 1199,
    originalPrice: 1299,
    rating: 4.8,
    reviewCount: 2847,
    image: '/api/placeholder/300/400',
    images: ['/api/placeholder/300/400', '/api/placeholder/300/400', '/api/placeholder/300/400'],
    specs: {
      ram: '8GB',
      storage: '256GB',
      camera: '48MP Triple',
      display: 6.7,
      battery: 4422,
      os: 'iOS 17',
      chipset: 'A17 Pro',
      refreshRate: '120Hz',
      weight: '221g',
      resolution: '2796x1290',
      charging: '27W',
      wirelessCharging: true,
      waterResistance: 'IP68'
    },
    category: 'flagship',
    status: 'latest',
    has5G: true,
    popular: true,
    trending: true,
    discount: 8,
    colors: ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium'],
    inStock: true,
    shipping: 'Free 2-Day',
    ecoRating: 4.2,
    performanceScore: 98,
    cameraScore: 96,
    batteryScore: 88
  },
  // ... tambahkan device lain dengan enhanced data
];

interface State {
  viewMode: 'grid' | 'list';
  showFilters: boolean;
  searchQuery: string;
  priceRange: [number, number];
  releaseFilter: string;
  ramFilters: string[];
  storageFilters: string[];
  displayRange: [number, number];
  cameraRange: number;
  batteryRange: number;
  osFilters: string[];
  has5G: boolean;
  statusFilter: string;
  sortBy: string;
  currentPage: number;
  compareMode: boolean;
  comparedDevices: number[];
  savedDevices: number[];
  quickViewDevice: Device | null;
  showAdvancedFilters: boolean;
  searchSuggestions: string[];
  loading: boolean;
}

export default function ModernDeviceListPage() {
  const { isDark } = useTheme();
  const params = useParams();
  const brandId = params.brandId as string;

  // State management
  const [state, setState] = useState<State>({
    viewMode: 'grid',
    showFilters: true,
    searchQuery: '',
    priceRange: [0, 2000],
    releaseFilter: 'all',
    ramFilters: [],
    storageFilters: [],
    displayRange: [4, 7],
    cameraRange: 10,
    batteryRange: 2000,
    osFilters: [],
    has5G: false,
    statusFilter: 'all',
    sortBy: 'popular',
    currentPage: 1,
    compareMode: false,
    comparedDevices: [],
    savedDevices: [],
    quickViewDevice: null,
    showAdvancedFilters: false,
    searchSuggestions: [],
    loading: false
  });

  const itemsPerPage = 8;
  const searchInputRef = useRef<HTMLInputElement>(null);
  const observerRef = useRef<HTMLDivElement>(null);

  // Enhanced filtering dengan lebih banyak criteria
  const filteredDevices = useMemo(() => {
    const filtered = smartphones.filter((device: any) => device.brandId === brandId).map((device: any) => ({
      ...device,
      price: parseFloat(device.price.replace(/[$,]/g, '')),
      originalPrice: parseFloat(device.price.replace(/[$,]/g, '')),
      specs: {
        ...device.specs,
        ram: device.specs.ram,
        storage: device.specs.storage,
        camera: device.specs.camera,
        display: 6.7, // default value since not in mockData
        battery: 4383, // default battery value
        chipset: device.specs.ram === '8GB' ? 'A17 Pro' : 'Snapdragon 8 Gen 3', // default chipset
        os: device.specs.os,
        refreshRate: '120Hz',
        weight: '221g',
        resolution: '2796x1290',
        charging: '27W',
        wirelessCharging: true,
        waterResistance: 'IP68'
      },
      category: device.category,
      status: device.status,
      has5G: device.has5G,
      popular: device.popular,
      trending: false, // add default
      discount: undefined, // default
      colors: ['Space Gray', 'Silver'], // default colors
      inStock: device.availability !== 'Unavailable',
      shipping: 'Free 2-Day',
      ecoRating: 4.2,
      performanceScore: device.status === 'new' ? 98 : 85,
      cameraScore: 96,
      batteryScore: 88
    })).filter((device: Device) => {
      // Enhanced search - search in multiple fields
      if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase();
        const searchableFields = [
          device.name,
          device.specs.chipset,
          device.specs.os,
          ...device.colors,
          device.category
        ].join(' ').toLowerCase();
        
        if (!searchableFields.includes(query)) return false;
      }

      // Price filter dengan discount consideration
      const currentPrice = device.discount ? device.price * (1 - device.discount / 100) : device.price;
      if (currentPrice < state.priceRange[0] || currentPrice > state.priceRange[1]) return false;

      // Enhanced release date filter
      if (state.releaseFilter !== 'all') {
        const deviceDate = new Date(device.releaseDate);
        const now = new Date();
        const timeDiff = now.getTime() - deviceDate.getTime();
        const daysDiff = timeDiff / (1000 * 3600 * 24);

        switch (state.releaseFilter) {
          case 'last-week': return daysDiff <= 7;
          case 'last-month': return daysDiff <= 30;
          case 'last-3-months': return daysDiff <= 90;
          case 'last-year': return daysDiff <= 365;
          case 'upcoming': return deviceDate > now;
          default: return true;
        }
      }

      // Additional filters...
      if (state.ramFilters.length > 0 && !state.ramFilters.includes(device.specs.ram)) return false;
      if (state.storageFilters.length > 0 && !state.storageFilters.includes(device.specs.storage)) return false;
      if (device.specs.display < state.displayRange[0] || device.specs.display > state.displayRange[1]) return false;
      
      const cameraNumeric = parseInt(device.specs.camera, 10);
      if (cameraNumeric < state.cameraRange) return false;
      
      if (device.specs.battery < state.batteryRange) return false;
      if (state.osFilters.length > 0 && !state.osFilters.includes(device.specs.os)) return false;
      if (state.has5G && !device.has5G) return false;
      if (state.statusFilter !== 'all' && device.status !== state.statusFilter) return false;

      return true;
    });

    // Enhanced sorting algorithms
    switch (state.sortBy) {
      case 'price-low':
        filtered.sort((a: Device, b: Device) => (a.discount ? a.price * (1 - a.discount / 100) : a.price) - 
          (b.discount ? b.price * (1 - b.discount / 100) : b.price));
        break;
      case 'price-high':
        filtered.sort((a: Device, b: Device) => (b.discount ? b.price * (1 - b.discount / 100) : b.price) - 
          (a.discount ? a.price * (1 - a.discount / 100) : a.price));
        break;
      case 'rating':
        filtered.sort((a: Device, b: Device) => b.rating - a.rating);
        break;
      case 'review-count':
        filtered.sort((a: Device, b: Device) => b.reviewCount - a.reviewCount);
        break;
      case 'performance':
        filtered.sort((a: Device, b: Device) => b.performanceScore - a.performanceScore);
        break;
      case 'battery':
        filtered.sort((a: Device, b: Device) => b.batteryScore - a.batteryScore);
        break;
      case 'camera':
        filtered.sort((a: Device, b: Device) => b.cameraScore - a.cameraScore);
        break;
      case 'newest':
        filtered.sort((a: Device, b: Device) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
        break;
      case 'popular':
        filtered.sort((a: Device, b: Device) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0) || (b.trending ? 1 : 0) - (a.trending ? 1 : 0));
        break;
      case 'eco-friendly':
        filtered.sort((a: Device, b: Device) => b.ecoRating - a.ecoRating);
        break;
    }

    return filtered;
  }, [state]);

  // Enhanced pagination dengan virtual scrolling preparation
  const totalPages = Math.ceil(filteredDevices.length / itemsPerPage);
  const paginatedDevices = filteredDevices.slice(
    (state.currentPage - 1) * itemsPerPage,
    state.currentPage * itemsPerPage
  );

  // Enhanced filter options
  const filterOptions = {
    ram: ['4GB', '6GB', '8GB', '12GB', '16GB+'],
    storage: ['64GB', '128GB', '256GB', '512GB', '1TB+'],
    os: ['iOS', 'Android 14', 'Android 13', 'HarmonyOS', 'Other'],
    release: [
      { value: 'all', label: 'All Time' },
      { value: 'upcoming', label: 'Upcoming' },
      { value: 'last-week', label: 'Last Week' },
      { value: 'last-month', label: 'Last Month' },
      { value: 'last-3-months', label: 'Last 3 Months' },
      { value: 'last-year', label: 'Last Year' }
    ],
    status: [
      { value: 'all', label: 'All Status' },
      { value: 'latest', label: 'Latest Releases' },
      { value: 'upcoming', label: 'Upcoming' },
      { value: 'discontinued', label: 'Discontinued' }
    ]
  };

  // Enhanced interaction handlers
  const toggleCompare = (deviceId: number) => {
    setState(prev => ({
      ...prev,
      comparedDevices: prev.comparedDevices.includes(deviceId)
        ? prev.comparedDevices.filter((id: number) => id !== deviceId)
        : [...prev.comparedDevices, deviceId].slice(0, 4) // Max 4 devices
    }));
  };

  const toggleSave = (deviceId: number) => {
    setState(prev => ({
      ...prev,
      savedDevices: prev.savedDevices.includes(deviceId)
        ? prev.savedDevices.filter((id: number) => id !== deviceId)
        : [...prev.savedDevices, deviceId]
    }));
  };

  const quickView = (device: Device) => {
    setState(prev => ({ ...prev, quickViewDevice: device }));
  };

  const activeFiltersCount = useMemo(() => {
    return state.ramFilters.length + state.storageFilters.length + state.osFilters.length + 
           (state.has5G ? 1 : 0) + (state.statusFilter !== 'all' ? 1 : 0) + 
           (state.releaseFilter !== 'all' ? 1 : 0);
  }, [state]);

  const clearAllFilters = () => {
    setState(prev => ({
      ...prev,
      priceRange: [0, 2000],
      releaseFilter: 'all',
      ramFilters: [],
      storageFilters: [],
      displayRange: [4, 7],
      cameraRange: 10,
      batteryRange: 2000,
      osFilters: [],
      has5G: false,
      statusFilter: 'all',
      searchQuery: ''
    }));
  };

  // Enhanced Device Card Component
  const DeviceCard = ({ device, viewMode }: { device: Device; viewMode: 'grid' | 'list' }) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const isCompared = state.comparedDevices.includes(device.id);
    const isSaved = state.savedDevices.includes(device.id);
    const currentPrice = device.discount ? device.price * (1 - device.discount / 100) : device.price;

    const cardClasses = `group relative rounded-3xl shadow-lg hover:shadow-2xl border overflow-hidden transition-all duration-500 hover:-translate-y-2 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`;
    const textPrimary = isDark ? 'text-white' : 'text-gray-900';
    const textSecondary = isDark ? 'text-gray-300' : 'text-gray-700';
    const textMuted = isDark ? 'text-gray-400' : 'text-gray-500';
    const bgMuted = isDark ? 'bg-gray-700' : 'bg-gray-100';
    const borderMuted = isDark ? 'border-gray-600' : 'border-gray-300';

    if (viewMode === 'grid') {
      return (
        <div
          className={`group relative rounded-3xl shadow-lg hover:shadow-2xl border overflow-hidden transition-all duration-500 hover:-translate-y-2 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Image Container dengan Enhanced Overlay */}
          <div className={`relative h-72 overflow-hidden ${isDark ? 'bg-gradient-to-br from-gray-700 to-gray-600' : 'bg-gradient-to-br from-gray-100 to-gray-200'}`}>
            {!imageLoaded && (
              <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-600 dark:to-gray-500 animate-pulse rounded-t-3xl"></div>
            )}
            <img
              src={device.image}
              alt={device.name}
              onLoad={() => setImageLoaded(true)}
              className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
            
            {/* Enhanced Badge System */}
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {device.status === 'latest' && (
                <div className="px-3 py-1.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-bold rounded-full backdrop-blur-sm flex items-center gap-1 shadow-lg">
                  <Zap className="w-3 h-3" />
                  LATEST
                </div>
              )}
              {device.trending && (
                <div className="px-3 py-1.5 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold rounded-full backdrop-blur-sm flex items-center gap-1 shadow-lg">
                  <TrendingUp className="w-3 h-3" />
                  TRENDING
                </div>
              )}
              {device.discount && (
                <div className="px-3 py-1.5 bg-gradient-to-r from-red-500 to-pink-600 text-white text-xs font-bold rounded-full backdrop-blur-sm shadow-lg">
                  -{device.discount}% OFF
                </div>
              )}
            </div>

            {/* Enhanced Action Buttons */}
            <div className={`absolute top-4 right-4 flex flex-col gap-2 transition-all duration-300 ${
              isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
            }`}>
              <button
                onClick={() => toggleSave(device.id)}
                className={`w-10 h-10 backdrop-blur-md rounded-xl flex items-center justify-center transition-all duration-300 ${
                  isSaved 
                    ? 'bg-red-500 text-white shadow-lg scale-110' 
                    : 'bg-white/90 dark:bg-gray-800/90 text-gray-700 dark:text-gray-300 hover:scale-110'
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={() => toggleCompare(device.id)}
                className={`w-10 h-10 backdrop-blur-md rounded-xl flex items-center justify-center transition-all duration-300 ${
                  isCompared
                    ? 'bg-blue-500 text-white shadow-lg scale-110'
                    : 'bg-white/90 dark:bg-gray-800/90 text-gray-700 dark:text-gray-300 hover:scale-110'
                }`}
              >
                <Scale className="w-4 h-4" />
              </button>
              <button
                onClick={() => quickView(device)}
                className="w-10 h-10 backdrop-blur-md bg-white/90 dark:bg-gray-800/90 rounded-xl flex items-center justify-center text-gray-700 dark:text-gray-300 hover:scale-110 transition-all duration-300"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>

            {/* 5G Indicator */}
            {device.has5G && (
              <div className="absolute bottom-4 left-4">
                <div className="px-3 py-1.5 bg-black/70 backdrop-blur-sm text-white text-xs font-semibold rounded-full flex items-center gap-1">
                  <Wifi className="w-3 h-3" />
                  5G READY
                </div>
              </div>
            )}

            {/* Performance Score */}
            <div className="absolute bottom-4 right-4">
              <div className="px-3 py-1.5 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full">
                <div className="text-xs font-bold text-gray-900 dark:text-white">
                  Score: <span className="text-blue-600">{device.performanceScore}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Content Container */}
          <div className="p-6">
            {/* Header dengan Title dan Rating */}
            <div className="flex items-start justify-between mb-3">
              <h3 className={`font-bold text-lg line-clamp-2 group-hover:text-blue-600 transition-colors leading-tight ${isDark ? 'text-white group-hover:text-blue-400' : 'text-gray-900'}`}>
                {device.name}
              </h3>
                <div className="flex items-center gap-1 ml-3 flex-shrink-0">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{device.rating}</span>
                  <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>({device.reviewCount})</span>
                </div>
            </div>

            {/* Price Section */}
            <div className="flex items-center gap-2 mb-4">
              <span className={`text-2xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                ${currentPrice}
              </span>
              {device.discount && (
                <span className={`text-sm line-through ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  ${device.price}
                </span>
              )}
              {device.discount && (
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'}`}>
                  Save ${device.price - currentPrice}
                </span>
              )}
            </div>

            {/* Key Specs Grid */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-blue-900/30' : 'bg-blue-100'}`}>
                  <Cpu className={`w-4 h-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                </div>
                <div>
                  <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>RAM</div>
                  <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{device.specs.ram}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-green-900/30' : 'bg-green-100'}`}>
                  <HardDrive className={`w-4 h-4 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
                </div>
                <div>
                  <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Storage</div>
                  <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{device.specs.storage}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-purple-900/30' : 'bg-purple-100'}`}>
                  <Camera className={`w-4 h-4 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                </div>
                <div>
                  <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Camera</div>
                  <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{device.specs.camera}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-orange-900/30' : 'bg-orange-100'}`}>
                  <Battery className={`w-4 h-4 ${isDark ? 'text-orange-400' : 'text-orange-600'}`} />
                </div>
                <div>
                  <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Battery</div>
                  <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{device.specs.battery}mAh</div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white px-4 py-3 rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/25 flex items-center justify-center gap-2">
                <Eye className="w-4 h-4" />
                View Details
              </button>
              <button className={`px-4 py-3 border-2 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${isDark ? 'border-gray-600 text-gray-300 hover:border-blue-400 hover:text-blue-400' : 'border-gray-300 text-gray-700 hover:border-blue-500 hover:text-blue-600'}`}>
                <Scale className="w-4 h-4" />
                Compare
              </button>
            </div>
          </div>

          {/* Hover Overlay Effect */}
          <div className={`absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl pointer-events-none`}></div>
        </div>
      );
    }

    // List view implementation...
    return (
      <div className={`group rounded-3xl shadow-lg hover:shadow-xl border overflow-hidden transition-all duration-300 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex flex-col md:flex-row">
          {/* Image Section */}
          <div className={`relative w-full md:w-64 h-64 flex-shrink-0 ${isDark ? 'bg-gradient-to-br from-gray-700 to-gray-600' : 'bg-gradient-to-br from-gray-100 to-gray-200'}`}>
            <img
              src={device.image}
              alt={device.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {/* Badges and actions similar to grid view */}
          </div>

          {/* Content Section */}
          <div className="flex-1 p-6">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className={`text-xl font-bold mb-2 group-hover:text-blue-600 transition-colors ${isDark ? 'text-white group-hover:text-blue-400' : 'text-gray-900'}`}>
                  {device.name}
                </h3>
                <div className={`flex items-center gap-4 text-sm mb-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(device.releaseDate).toLocaleDateString()}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    {device.rating} ({device.reviewCount})
                  </span>
                  {device.has5G && (
                    <>
                      <span>•</span>
                      <span className={`flex items-center gap-1 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                        <Wifi className="w-4 h-4" />
                        5G
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className={`text-3xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>${currentPrice}</div>
                {device.discount && (
                  <div className={`text-sm ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                    Save ${device.price - currentPrice}
                  </div>
                )}
              </div>
            </div>

            {/* Enhanced Specs Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
                { icon: Cpu, label: 'Chipset', value: device.specs.chipset },
                { icon: Cpu, label: 'RAM', value: device.specs.ram },
                { icon: HardDrive, label: 'Storage', value: device.specs.storage },
                { icon: Monitor, label: 'Display', value: `${device.specs.display}"` },
                { icon: Aperture, label: 'Camera', value: device.specs.camera },
                { icon: BatteryFull, label: 'Battery', value: `${device.specs.battery}mAh` },
                { icon: SmartphoneCharging, label: 'Charging', value: device.specs.charging },
                { icon: Layers, label: 'OS', value: device.specs.os }
              ].map((spec, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <spec.icon className={`w-5 h-5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                  </div>
                  <div>
                    <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{spec.label}</div>
                    <div className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{spec.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/25 flex items-center justify-center gap-2">
                <Eye className="w-4 h-4" />
                Full Specifications
              </button>
              <button className={`px-6 py-3 border-2 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${isDark ? 'border-gray-600 text-gray-300 hover:border-blue-400 hover:text-blue-400' : 'border-gray-300 text-gray-700 hover:border-blue-500 hover:text-blue-600'}`}>
                <Scale className="w-4 h-4" />
                Add to Compare
              </button>
              <button className={`px-4 py-3 border-2 rounded-xl transition-all duration-300 ${isDark ? 'border-gray-600 text-gray-300 hover:border-red-400 hover:text-red-400' : 'border-gray-300 text-gray-700 hover:border-red-500 hover:text-red-600'}`}>
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <Header />
      <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gradient-to-br from-gray-50 via-blue-50/20 to-gray-50'}`}>

        {/* Enhanced Hero Header */}
        <div className="relative bg-gradient-to-r mt-20 from-blue-600 via-purple-600 to-blue-700 overflow-hidden">
          {/* Animated Background */}
          <div className="absolute inset-0">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400 rounded-full filter blur-3xl opacity-20 animate-float"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-400 rounded-full filter blur-3xl opacity-20 animate-float" style={{ animationDelay: '2s' }}></div>
            <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-400 rounded-full filter blur-3xl opacity-20 animate-float" style={{ animationDelay: '4s' }}></div>
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="text-center">
              {/* Enhanced Brand Logo */}
              <div className="inline-flex items-center justify-center w-28 h-28 bg-white/10 backdrop-blur-md rounded-3xl mb-8 border border-white/20 shadow-2xl">
                <img src={brand.logo} alt={brand.name} className="w-20 h-20 rounded-2xl" />
              </div>

              <h1 className="text-6xl md:text-7xl font-bold text-white mb-6">
                {brand.name} <span className="text-blue-200">Collection</span>
              </h1>

              <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto leading-relaxed">
                {brand.description} Explore {brand.deviceCount} meticulously crafted devices with cutting-edge technology.
              </p>

              {/* Enhanced Brand Stats */}
              <div className="flex items-center justify-center space-x-12 text-blue-100">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center">
                    <Award className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-bold">{brand.avgRating}</div>
                    <div className="text-sm opacity-90">Avg Rating</div>
                  </div>
                </div>

                <div className="w-px h-12 bg-blue-300/30"></div>

                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center">
                    <Users className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-bold">{brand.marketShare}</div>
                    <div className="text-sm opacity-90">Market Share</div>
                  </div>
                </div>

                <div className="w-px h-12 bg-blue-300/30"></div>

                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-bold">{brand.foundedYear}</div>
                    <div className="text-sm opacity-90">Established</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${isDark ? 'text-white' : 'text-gray-900'}`}>

          {/* Enhanced Search and Controls */}
          <div className={`rounded-3xl shadow-xl p-8 mb-8 border backdrop-blur-sm ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="flex flex-col xl:flex-row gap-6">
            
            {/* Enhanced Search */}
            <div className="flex-1 relative">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search devices, specs, features..."
                  value={state.searchQuery}
                  onChange={(e) => setState(prev => ({ ...prev, searchQuery: e.target.value }))}
                  className={`w-full pl-12 pr-12 py-4 border rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg ${
                    isDark
                      ? 'border-gray-600 bg-gray-700 text-white placeholder-gray-400'
                      : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'
                  }`}
                />
                {state.searchQuery && (
                  <button 
                    onClick={() => setState(prev => ({ ...prev, searchQuery: '' }))}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              
              {/* Search Suggestions */}
              {state.searchSuggestions.length > 0 && (
                <div className={`absolute top-full left-0 right-0 mt-2 rounded-2xl shadow-2xl border z-50 overflow-hidden ${
                  isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
                  {state.searchSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      className={`w-full px-4 py-3 text-left transition-colors flex items-center gap-3 ${
                        isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-50 text-gray-700'
                      }`}
                      onClick={() => setState(prev => ({ ...prev, searchQuery: suggestion, searchSuggestions: [] }))}
                    >
                      <Search className="w-4 h-4 text-gray-400" />
                      <span>{suggestion}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Enhanced Controls Group */}
            <div className="flex flex-col sm:flex-row gap-4">
              
              {/* Sort Dropdown */}
              <div className="relative">
                <select
                  value={state.sortBy}
                  onChange={(e) => setState(prev => ({ ...prev, sortBy: e.target.value }))}
                  className={`appearance-none pl-4 pr-12 py-4 border rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer min-w-[200px] ${
                    isDark
                      ? 'border-gray-600 bg-gray-700 text-white'
                      : 'border-gray-300 bg-white text-gray-900'
                  }`}
                >
                  <option value="popular">Most Popular</option>
                  <option value="newest">Newest First</option>
                  <option value="rating">Highest Rated</option>
                  <option value="review-count">Most Reviews</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="performance">Best Performance</option>
                  <option value="battery">Best Battery</option>
                  <option value="camera">Best Camera</option>
                  <option value="eco-friendly">Eco Rating</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>

              {/* View Toggle */}
              <div className={`flex items-center rounded-2xl p-2 ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                <button
                  onClick={() => setState(prev => ({ ...prev, viewMode: 'grid' }))}
                  className={`p-3 rounded-xl transition-all ${
                    state.viewMode === 'grid'
                      ? `${isDark ? 'bg-gray-600 text-blue-400' : 'bg-white text-blue-600'} shadow-lg`
                      : `${isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'}`
                  }`}
                >
                  <Grid3x3 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setState(prev => ({ ...prev, viewMode: 'list' }))}
                  className={`p-3 rounded-xl transition-all ${
                    state.viewMode === 'list'
                      ? `${isDark ? 'bg-gray-600 text-blue-400' : 'bg-white text-blue-600'} shadow-lg`
                      : `${isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'}`
                  }`}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>

              {/* Enhanced Filter Toggle */}
              <button
                onClick={() => setState(prev => ({ ...prev, showFilters: !prev.showFilters }))}
                className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl min-w-[140px] justify-center"
              >
                <SlidersHorizontal className="w-5 h-5" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <span className="bg-white text-blue-600 rounded-full px-2 py-1 text-xs font-bold min-w-[20px]">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Enhanced Active Filters */}
          {activeFiltersCount > 0 && (
            <div className={`mt-6 pt-6 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex flex-wrap items-center gap-3">
                <span className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Active filters:</span>
                {state.ramFilters.map(ram => (
                  <span key={ram} className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${isDark ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-700'}`}>
                    <Cpu className="w-4 h-4" />
                    <span>RAM: {ram}</span>
                    <button
                      onClick={() => setState(prev => ({
                        ...prev,
                        ramFilters: prev.ramFilters.filter(r => r !== ram)
                      }))}
                      className={`hover:${isDark ? 'text-blue-300' : 'text-blue-900'}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {/* Similar for other filters */}
                <button
                  onClick={clearAllFilters}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${isDark ? 'bg-red-900/30 text-red-400 hover:bg-red-800/40' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}
                >
                  <X className="w-3 h-3" />
                  <span>Clear all filters</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col xl:flex-row gap-8">
          
          {/* Enhanced Filters Sidebar */}
          {state.showFilters && (
            <div className="xl:w-80 flex-shrink-0">
              <div className={`rounded-3xl shadow-xl p-6 border sticky top-8 backdrop-blur-sm ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className={`text-xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    <Filter className="w-5 h-5 text-blue-600" />
                    Smart Filters
                  </h3>
                  {activeFiltersCount > 0 && (
                    <button
                      onClick={clearAllFilters}
                      className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                    >
                      Reset All
                    </button>
                  )}
                </div>

                <div
                  className="space-y-6 max-h-[calc(100vh-200px)] overflow-y-hidden hover:overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-500 scrollbar-track-transparent hover:scrollbar-thumb-gray-400 dark:hover:scrollbar-thumb-gray-400"
                  style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: isDark ? '#6b7280 #1f2937' : '#d1d5db transparent',
                    transition: 'scrollbar-color 0.3s ease'
                  }}
                >
                  {/* Enhanced filter sections dengan icons dan better styling */}
                  {/* Price Range */}
                  <div className={`pb-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                    <label className={`block text-sm font-semibold mb-4 flex items-center gap-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      <DollarSign className="w-4 h-4 text-green-600" />
                      Price Range
                    </label>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>${state.priceRange[0]}</span>
                        <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>${state.priceRange[1]}</span>
                      </div>
                      <div className="relative">
                        <input
                          type="range"
                          min="0"
                          max="2000"
                          step="50"
                          value={state.priceRange[1]}
                          onChange={(e) => setState(prev => ({
                            ...prev,
                            priceRange: [prev.priceRange[0], Number(e.target.value)]
                          }))}
                          className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-blue-600 ${isDark ? 'bg-blue-800' : 'bg-blue-200'}`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Release Date */}
                  <div className={`pb-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                    <label className={`block text-sm font-semibold mb-3 flex items-center gap-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      <Calendar className="w-4 h-4 text-blue-600" />
                      Release Date
                    </label>
                    <select
                      value={state.releaseFilter}
                      onChange={(e) => setState(prev => ({ ...prev, releaseFilter: e.target.value }))}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isDark
                          ? 'border-gray-600 bg-gray-700 text-white'
                          : 'border-gray-300 bg-white text-gray-900'
                      }`}
                    >
                      {filterOptions.release.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* RAM */}
                  <div className={`pb-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                    <label className={`block text-sm font-semibold mb-3 flex items-center gap-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      <Cpu className="w-4 h-4 text-blue-600" />
                      RAM
                    </label>
                    <div className="space-y-2">
                      {filterOptions.ram.map((ram: string) => (
                        <label key={ram} className="flex items-center group cursor-pointer">
                          <input
                            type="checkbox"
                            checked={state.ramFilters.includes(ram)}
                            onChange={(e) => {
                              const newFilters = e.target.checked
                                ? [...state.ramFilters, ram]
                                : state.ramFilters.filter((f: string) => f !== ram);
                              setState(prev => ({ ...prev, ramFilters: newFilters }));
                            }}
                            className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500"
                          />
                          <span className={`ml-3 text-sm group-hover:text-blue-600 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{ram}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Storage */}
                  <div className={`pb-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                    <label className={`block text-sm font-semibold mb-3 flex items-center gap-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      <HardDrive className="w-4 h-4 text-green-600" />
                      Storage
                    </label>
                    <div className="space-y-2">
                      {filterOptions.storage.map((storage: string) => (
                        <label key={storage} className="flex items-center group cursor-pointer">
                          <input
                            type="checkbox"
                            checked={state.storageFilters.includes(storage)}
                            onChange={(e) => {
                              const newFilters = e.target.checked
                                ? [...state.storageFilters, storage]
                                : state.storageFilters.filter((f: string) => f !== storage);
                              setState(prev => ({ ...prev, storageFilters: newFilters }));
                            }}
                            className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-green-600 focus:ring-2 focus:ring-green-500"
                          />
                          <span className={`ml-3 text-sm group-hover:text-green-600 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{storage}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Operating System */}
                  <div className={`pb-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                    <label className={`block text-sm font-semibold mb-3 flex items-center gap-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      <Smartphone className="w-4 h-4 text-purple-600" />
                      Operating System
                    </label>
                    <div className="space-y-2">
                      {filterOptions.os.map((os: string) => (
                        <label key={os} className="flex items-center group cursor-pointer">
                          <input
                            type="checkbox"
                            checked={state.osFilters.includes(os)}
                            onChange={(e) => {
                              const newFilters = e.target.checked
                                ? [...state.osFilters, os]
                                : state.osFilters.filter((f: string) => f !== os);
                              setState(prev => ({ ...prev, osFilters: newFilters }));
                            }}
                            className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-purple-600 focus:ring-2 focus:ring-purple-500"
                          />
                          <span className={`ml-3 text-sm group-hover:text-purple-600 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{os}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* 5G Support */}
                  <div className={`pb-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                    <label className="flex items-center group cursor-pointer">
                      <input
                        type="checkbox"
                        checked={state.has5G}
                        onChange={(e) => setState(prev => ({ ...prev, has5G: e.target.checked }))}
                        className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500"
                      />
                      <span className={`ml-3 text-sm font-semibold group-hover:text-blue-600 flex items-center ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        <Wifi className="w-4 h-4 mr-2" />
                        5G Support
                      </span>
                    </label>
                  </div>

                  {/* Status */}
                  <div>
                    <label className={`block text-sm font-semibold mb-3 flex items-center gap-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      <Check className="w-4 h-4 text-green-600" />
                      Status
                    </label>
                    <select
                      value={state.statusFilter}
                      onChange={(e) => setState(prev => ({ ...prev, statusFilter: e.target.value }))}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isDark
                          ? 'border-gray-600 bg-gray-700 text-white'
                          : 'border-gray-300 bg-white text-gray-900'
                      }`}
                    >
                      {filterOptions.status.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Additional enhanced filter sections */}
                  {/* ... other filter sections dengan enhanced UI */}
                  
                </div>
              </div>
            </div>
          )}

          {/* Main Content Area */}
          <div className="flex-1">
            
            {/* Enhanced Results Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-4">
              <div>
                <h2 className={`text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {filteredDevices.length} Premium Device{filteredDevices.length !== 1 ? 's' : ''}
                </h2>
                <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Discover the perfect device for your needs
                </p>
              </div>

              {/* Results Summary */}
              <div className={`flex items-center gap-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                <span>
                  Showing {((state.currentPage - 1) * itemsPerPage) + 1} - {Math.min(state.currentPage * itemsPerPage, filteredDevices.length)} of {filteredDevices.length}
                </span>
                <div className={`w-px h-4 ${isDark ? 'bg-gray-600' : 'bg-gray-300'}`}></div>
                <span>Page {state.currentPage} of {totalPages}</span>
              </div>
            </div>

            {/* Empty State */}
            {filteredDevices.length === 0 && (
              <div className={`rounded-3xl shadow-xl p-16 text-center border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className={`w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-6 ${isDark ? 'bg-gradient-to-br from-blue-900/20 to-purple-900/20' : 'bg-gradient-to-br from-blue-100 to-purple-100'}`}>
                  <AlertCircle className={`w-12 h-12 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                </div>
                <h3 className={`text-2xl font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  No devices found
                </h3>
                <p className={`text-lg mb-8 max-w-md mx-auto ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Try adjusting your filters or search criteria. We might not have what you're looking for yet.
                </p>
                <div className="flex gap-4 justify-center">
                  <button
                    onClick={clearAllFilters}
                    className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl font-semibold"
                  >
                    Clear All Filters
                  </button>
                  <button className={`px-8 py-4 border-2 rounded-2xl transition-all font-semibold ${isDark ? 'border-gray-600 text-gray-300 hover:border-blue-400 hover:text-blue-400' : 'border-gray-300 text-gray-700 hover:border-blue-500 hover:text-blue-600'}`}>
                    Contact Support
                  </button>
                </div>
              </div>
            )}

            {/* Devices Grid/List */}
            {filteredDevices.length > 0 && (
              <div className={state.viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8" 
                : "space-y-6"
              }>
                {paginatedDevices.map((device: Device) => (
                  <DeviceCard 
                    key={device.id} 
                    device={device} 
                    viewMode={state.viewMode}
                  />
                ))}
              </div>
            )}

            {/* Enhanced Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 flex justify-center">
                <nav className={`flex items-center gap-2 rounded-2xl shadow-lg p-3 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <button
                    onClick={() => setState(prev => ({ ...prev, currentPage: Math.max(1, prev.currentPage - 1) }))}
                    disabled={state.currentPage === 1}
                    className={`p-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:scale-105 ${isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                    let pageNumber: number;
                    if (totalPages <= 7) {
                      pageNumber = i + 1;
                    } else if (state.currentPage <= 4) {
                      pageNumber = i + 1;
                    } else if (state.currentPage >= totalPages - 3) {
                      pageNumber = totalPages - 6 + i;
                    } else {
                      pageNumber = state.currentPage - 3 + i;
                    }
                    
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => setState(prev => ({ ...prev, currentPage: pageNumber }))}
                        className={`w-12 h-12 rounded-xl font-semibold transition-all hover:scale-105 ${
                          state.currentPage === pageNumber
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg scale-105'
                            : `${isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => setState(prev => ({ ...prev, currentPage: Math.min(totalPages, prev.currentPage + 1) }))}
                    disabled={state.currentPage === totalPages}
                    className={`p-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:scale-105 ${isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
      <Footer />
    </>
  );
}
