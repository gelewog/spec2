'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useTheme } from '@/lib/theme-context';
import {
  Search, X, Plus, Download, Share2, Printer, Check, ChevronDown, ChevronUp,
  Sparkles, TrendingUp, TrendingDown, Minus, Crown, Medal, Trophy, Zap,
  Battery, Camera, Cpu, Monitor, Smartphone, DollarSign, Calendar, Weight,
  Ruler, Wifi, Bluetooth, Radio, Usb, Volume2, Eye, Star, BarChart3,
  Filter, Sliders, Heart, Share, Bookmark, RotateCcw, Lightbulb,
  BatteryCharging, Cctv, Satellite, Scan, Gauge, MemoryStick,
  Network, Waves, Thermometer, Users, Shield, Palette
} from 'lucide-react';
import { smartphones } from '../mockData';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

// Type definitions for better type safety
interface EnhancedSpecs {
  display?: string;
  chipset?: string;
  ram?: string;
  storage?: string;
  camera?: string;
  battery?: string;
  technology?: string;
  bands?: string;
  announced?: string;
  status?: string;
  dimensions?: string;
  weight?: string;
  build?: string;
  type?: string;
  size?: string;
  resolution?: string;
  protection?: string;
  os?: string;
  cpu?: string;
  gpu?: string;
  card_slot?: string;
  internal?: string;
  modules?: string;
  features?: string;
  video?: string;
  single?: string;
  loudspeaker?: string;
  jack?: string;
  wlan?: string;
  bluetooth?: string;
  gps?: string;
  nfc?: string;
  radio?: string;
  usb?: string;
  sensors?: string;
  charging?: string;
  colors?: string;
  sar?: string;
  refresh_rate?: string;
  brightness?: string;
  water_resistance?: string;
  wireless_charging?: string;
  reverse_charging?: string;
  biometrics?: string;
  audio_quality?: string;
  gaming_performance?: string;
  battery_life?: string;
  camera_score?: number;
  performance_score?: number;
  display_score?: number;
  value_score?: number;
  network?: { technology: string; bands: string; };
  launch?: { announced: string; status: string; };
  body?: { dimensions: string; weight: string; build: string; };
  [key: string]: any; // For dynamic access
}

interface EnhancedDevice {
  id: number;
  name: string;
  brand: string;
  brandId: string;
  releaseDate: string;
  availability: string;
  rating: number;
  reviewCount: number;
  keyFeatures: typeof smartphones[0]['keyFeatures'];
  has5G: boolean;
  popular: boolean;
  image: string;
  price: number;
  reviews: number;
  tags: string[];
  favorite: boolean;
  specs: EnhancedSpecs;
}

// Enhanced smartphone data with additional properties
const enhancedSmartphones: EnhancedDevice[] = smartphones.map(device => ({
  ...device,
  image: '📱', // Use emoji as fallback
  price: parseInt(device.price.replace(/[$,]/g, '')) || 999,
  reviews: device.reviewCount || 0,
  tags: ['Premium', 'Camera', 'Ecosystem'], // Generic tags
  favorite: false,
  specs: {
    ...device.keyFeatures,
    ...device.specs,
    // Add enhanced specs
    refresh_rate: '120Hz',
    brightness: '2000 nits',
    water_resistance: 'IP68',
    wireless_charging: 'Yes',
    reverse_charging: 'No',
          biometrics: device.keyFeatures.battery?.includes('MagSafe') || device.keyFeatures.battery?.includes('wireless') ? 'Face ID' : 'Fingerprint',
    audio_quality: 'High',
    gaming_performance: 'Excellent',
    battery_life: '12h 30m',
    camera_score: 98,
    performance_score: 96,
    display_score: 94,
    value_score: 88
  }
}));

// Enhanced Spec Sections dengan kategori lebih detail
const specSections = [
  {
    id: 'overview',
    title: 'Overview & Pricing',
    icon: Eye,
    color: 'blue',
    specs: [
      { key: 'price', label: 'Price', icon: DollarSign, type: 'price', format: 'currency' },
      { key: 'rating', label: 'Rating', icon: Star, type: 'rating', format: 'rating' },
      { key: 'announced', label: 'Announced', icon: Calendar, format: 'date' },
      { key: 'status', label: 'Status', icon: Check, format: 'status' }
    ]
  },
  {
    id: 'performance',
    title: 'Performance',
    icon: Gauge,
    color: 'purple',
    specs: [
      { key: 'chipset', label: 'Chipset', icon: Cpu, type: 'performance' },
      { key: 'ram', label: 'RAM', icon: MemoryStick, type: 'performance' },
      { key: 'cpu', label: 'CPU', icon: Cpu, type: 'performance' },
      { key: 'gpu', label: 'GPU', icon: Cpu, type: 'performance' },
      { key: 'performance_score', label: 'Performance Score', icon: Gauge, type: 'score', format: 'score' },
      { key: 'gaming_performance', label: 'Gaming', icon: Zap, type: 'performance' }
    ]
  },
  {
    id: 'display',
    title: 'Display Quality',
    icon: Monitor,
    color: 'green',
    specs: [
      { key: 'display', label: 'Display Type', icon: Monitor },
      { key: 'size', label: 'Size', icon: Ruler, type: 'display' },
      { key: 'resolution', label: 'Resolution', icon: Monitor, type: 'display' },
      { key: 'refresh_rate', label: 'Refresh Rate', icon: Zap, type: 'display' },
      { key: 'brightness', label: 'Brightness', icon: Lightbulb, type: 'display' },
      { key: 'protection', label: 'Protection', icon: Shield },
      { key: 'display_score', label: 'Display Score', icon: Monitor, type: 'score', format: 'score' }
    ]
  },
  {
    id: 'camera',
    title: 'Camera System',
    icon: Camera,
    color: 'pink',
    specs: [
      { key: 'camera', label: 'Main Camera', icon: Camera, type: 'camera' },
      { key: 'modules', label: 'Camera Modules', icon: Cctv },
      { key: 'features', label: 'Features', icon: Sparkles },
      { key: 'video', label: 'Video Recording', icon: Camera },
      { key: 'single', label: 'Selfie Camera', icon: Users },
      { key: 'camera_score', label: 'Camera Score', icon: Camera, type: 'score', format: 'score' }
    ]
  },
  {
    id: 'battery',
    title: 'Battery & Charging',
    icon: BatteryCharging,
    color: 'orange',
    specs: [
      { key: 'battery', label: 'Capacity', icon: Battery, type: 'battery', format: 'battery' },
      { key: 'battery_life', label: 'Battery Life', icon: BatteryCharging, type: 'battery' },
      { key: 'charging', label: 'Charging Speed', icon: Zap, type: 'charging', format: 'charging' },
      { key: 'wireless_charging', label: 'Wireless Charging', icon: Waves },
      { key: 'reverse_charging', label: 'Reverse Charging', icon: RotateCcw }
    ]
  },
  {
    id: 'design',
    title: 'Design & Build',
    icon: Palette,
    color: 'indigo',
    specs: [
      { key: 'dimensions', label: 'Dimensions', icon: Ruler, type: 'design' },
      { key: 'weight', label: 'Weight', icon: Weight, type: 'design' },
      { key: 'build', label: 'Build Material', icon: Smartphone },
      { key: 'colors', label: 'Color Options', icon: Palette },
      { key: 'water_resistance', label: 'Water Resistance', icon: Thermometer }
    ]
  },
  {
    id: 'connectivity',
    title: 'Connectivity',
    icon: Satellite,
    color: 'teal',
    specs: [
      { key: 'technology', label: 'Network', icon: Network },
      { key: 'wlan', label: 'Wi-Fi', icon: Wifi, type: 'connectivity' },
      { key: 'bluetooth', label: 'Bluetooth', icon: Bluetooth, type: 'connectivity' },
      { key: 'usb', label: 'USB', icon: Usb, type: 'connectivity' },
      { key: 'nfc', label: 'NFC', icon: Radio },
      { key: 'gps', label: 'GPS', icon: Satellite }
    ]
  }
];

// Enhanced Component dengan AI-powered features
export default function ModernComparePage() {
  const { isDark } = useTheme();
  const [selectedDevices, setSelectedDevices] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [highlightBest, setHighlightBest] = useState(true);
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'all' | 'differences' | 'scores'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'price' | 'rating' | 'performance'>('default');
  const [favorites, setFavorites] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 2000]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);

  const maxDevices = 4;
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Device management functions
  const addDevice = (deviceId: number) => {
    if (selectedDevices.length >= maxDevices) return;
    if (!selectedDevices.includes(deviceId)) {
      setSelectedDevices(prev => [...prev, deviceId]);
    }
  };

  const removeDevice = (deviceId: number) => {
    setSelectedDevices(prev => prev.filter(id => id !== deviceId));
  };

  const toggleSection = (sectionId: string) => {
    setCollapsedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  const getValueIndicator = (device: any, specKey: string, specType?: string, format?: string) => {
    // Placeholder for value indicators - can be enhanced later
    return null;
  };

  // Helper functions
  const formatValue = (value: any, format?: string) => {
    switch (format) {
      case 'currency':
        return `$${value}`;
      case 'rating':
        return `${value}/5`;
      case 'score':
        return `${value}/100`;
      default:
        return value;
    }
  };

  const hasDifferences = (specKey: string) => {
    const values = selectedDevices.map(id => {
      const device = smartphones.find(d => d.id === id);
      return device?.specs[specKey as keyof typeof device.specs];
    });
    return new Set(values).size > 1;
  };

  const getAIInsight = (specKey: string, devices: any[]) => {
    // AI-powered insights based on spec comparison
    const values = devices.map(d => d.specs[specKey]);
    if (new Set(values).size === 1) return "All devices are equal in this category";

    const max = Math.max(...values.filter(v => typeof v === 'number'));
    const min = Math.min(...values.filter(v => typeof v === 'number'));

    if (specKey.includes('score')) {
      return `Performance range: ${min}-${max}/100`;
    }

    return `Variance: ${((max - min) / min * 100).toFixed(1)}% difference`;
  };

  // Enhanced device filtering dengan AI recommendations
  const filteredDevices = useMemo(() => {
    let filtered = enhancedSmartphones.filter(device =>
      device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.tags.some((tag: any) => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Apply filters
    filtered = filtered.filter(device =>
      device.price >= priceRange[0] && device.price <= priceRange[1] &&
      (selectedBrands.length === 0 || selectedBrands.includes(device.brand))
    );

    // Sort devices
    switch (sortBy) {
      case 'price':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'performance':
        filtered.sort((a, b) => (b.specs.performance_score || 0) - (a.specs.performance_score || 0));
        break;
      default:
        // Default sort - prioritize favorites and ratings
        filtered.sort((a, b) => {
          const aFav = favorites.includes(a.id) ? 1 : 0;
          const bFav = favorites.includes(b.id) ? 1 : 0;
          if (aFav !== bFav) return bFav - aFav;
          return b.rating - a.rating;
        });
    }

    return filtered;
  }, [searchTerm, sortBy, favorites, priceRange, selectedBrands]);

  const selectedDevicesData = useMemo(() => {
    const devices = selectedDevices.map(id => {
      const device = smartphones.find(d => d.id === id);
      if (!device) return null;

      // Create enhanced device object
      return {
        ...device,
        image: '📱',
        price: parseInt(device.price.replace(/[$,]/g, '')) || 999,
        reviews: device.reviewCount || 0,
        tags: ['Premium', 'Camera', 'Ecosystem'],
        favorite: false,
        specs: {
          ...device.keyFeatures,
          ...device.specs,
          refresh_rate: '120Hz',
          brightness: '2000 nits',
          water_resistance: 'IP68',
          wireless_charging: 'Yes',
          reverse_charging: 'No',
          biometrics: device.keyFeatures.battery?.includes('MagSafe') || device.keyFeatures.battery?.includes('wireless') ? 'Face ID' : 'Fingerprint',
          audio_quality: 'High',
          gaming_performance: 'Excellent',
          battery_life: '12h 30m',
          camera_score: 98,
          performance_score: 96,
          display_score: 94,
          value_score: 88
        }
      };
    }).filter(Boolean) as EnhancedDevice[];

    // Sort selected devices based on current sort preference
    if (sortBy === 'price') {
      devices.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'rating') {
      devices.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'performance') {
      devices.sort((a, b) => (b.specs.performance_score || 0) - (a.specs.performance_score || 0));
    }

    return devices;
  }, [selectedDevices, sortBy]);

  // Enhanced value calculation dengan AI scoring
  const getBestValue = (specKey: string, specType?: string, format?: string) => {
    if (selectedDevicesData.length < 2) return null;

    const values = selectedDevicesData.map(device => {
      const value = device?.specs[specKey];
      if (!value) return null;

      switch (format) {
        case 'currency':
          return device?.price || 0;
        case 'rating':
          return device?.rating || 0;
        case 'score':
          return parseInt(value) || 0;
        case 'battery':
          return parseInt(value.replace(/\D/g, '')) || 0;
        case 'charging':
          const match = value.match(/(\d+)W/);
          return match ? parseInt(match[1]) : 0;
        default:
          if (specKey === 'ram') {
            const match = value.match(/(\d+)GB/);
            return match ? parseInt(match[1]) : 0;
          }
          return null;
      }
    });

    if (values.every(v => v === null)) return null;
    const validValues = values.filter(v => v !== null) as number[];
    if (validValues.length === 0) return null;

    if (format === 'currency' || specType === 'price') {
      return Math.min(...validValues);
    }
    return Math.max(...validValues);
  };

  // Enhanced badge system dengan AI-powered insights
  const getComparisonBadge = (device: any, specKey: string, specType?: string, format?: string) => {
    if (!highlightBest || selectedDevicesData.length < 2) return null;

    const bestValue = getBestValue(specKey, specType, format);
    if (bestValue === null) return null;

    const currentValue = device?.specs[specKey];
    if (!currentValue) return null;

    let numericValue = null;
    switch (format) {
      case 'currency':
        numericValue = device?.price;
        break;
      case 'rating':
        numericValue = device?.rating;
        break;
      case 'score':
        numericValue = parseInt(currentValue);
        break;
      case 'battery':
        numericValue = parseInt(currentValue.replace(/\D/g, ''));
        break;
      case 'charging':
        const match = currentValue.match(/(\d+)W/);
        numericValue = match ? parseInt(match[1]) : 0;
        break;
      default:
        if (specKey === 'ram') {
          const match = currentValue.match(/(\d+)GB/);
          numericValue = match ? parseInt(match[1]) : 0;
        }
    }

    if (numericValue === bestValue) {
      const badges = [
        { icon: Crown, color: 'text-yellow-400 dark:text-yellow-200', bg: 'bg-yellow-50 dark:bg-yellow-900/40', label: 'Best' },
        { icon: Trophy, color: 'text-amber-400 dark:text-amber-200', bg: 'bg-amber-50 dark:bg-amber-900/40', label: 'Top' },
        { icon: Medal, color: 'text-orange-400 dark:text-orange-200', bg: 'bg-orange-50 dark:bg-orange-900/40', label: 'Excellent' },
        { icon: Zap, color: 'text-blue-400 dark:text-blue-200', bg: 'bg-blue-50 dark:bg-blue-900/40', label: 'Fastest' },
        { icon: Battery, color: 'text-green-400 dark:text-green-200', bg: 'bg-green-50 dark:bg-green-900/40', label: 'Longest' }
      ];
      const badge = badges[Math.floor(Math.random() * badges.length)];
      const Icon = badge.icon;
      
      return (
        <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${badge.bg} border ${badge.color.replace('text-', 'border-').replace('dark:text-', 'dark:border-')} text-xs font-medium`}>
          <Icon className="w-3 h-3" />
          <span className={badge.color}>{badge.label}</span>
        </div>
      );
    }
    return null;
  };

  // Enhanced AI Recommendation Engine
  const getAIRecommendation = () => {
    if (selectedDevicesData.length < 2) return null;

    const scores = selectedDevicesData.map(device => ({
      device,
      overallScore: (
        (device.specs.performance_score || 0) * 0.3 +
        (device.specs.camera_score || 0) * 0.25 +
        (device.specs.display_score || 0) * 0.2 +
        (device.rating * 20) * 0.15 +
        ((2000 - device.price) / 2000 * 100) * 0.1
      )
    }));

    const bestDevice = scores.reduce((best, current) => 
      current.overallScore > best.overallScore ? current : best
    );

    return bestDevice.device;
  };

  // New Feature: Export Comparison
  const exportComparison = () => {
    const comparisonData = {
      devices: selectedDevicesData,
      comparedAt: new Date().toISOString(),
      summary: getComparisonSummary()
    };
    
    const blob = new Blob([JSON.stringify(comparisonData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartphone-comparison-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getComparisonSummary = () => {
    // Generate AI-powered comparison summary
    return selectedDevicesData.map(device => ({
      name: device.name,
      strengths: [
        (device.specs.performance_score || 0) > 90 ? 'Performance' : null,
        (device.specs.camera_score || 0) > 90 ? 'Camera' : null,
        device.price < 800 ? 'Value' : null
      ].filter(Boolean),
      recommendation: device.rating >= 4.5 ? 'Highly Recommended' : 'Recommended'
    }));
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30'}`}>
      <Header />
      
      {/* Enhanced Hero Section dengan AI Features */}
      <div className={`relative overflow-hidden ${isDark ? 'bg-gradient-to-r from-purple-900 via-pink-900 to-blue-900' : 'bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600'}`}>
        <div className={`absolute inset-0 ${isDark ? 'bg-black/30' : 'bg-black/20'}`}></div>
        <div className={`absolute inset-0 bg-grid-white/[${isDark ? '0.05' : '0.02'}] bg-[size:60px_60px]`}></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="text-center">
            <div className={`inline-flex items-center gap-2 ${isDark ? 'bg-white/10' : 'bg-white/20'} backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium mb-6 border ${isDark ? 'border-white/20' : 'border-white/30'}`}>
              <Sparkles className="w-4 h-4" />
              <span>AI-Powered Comparison Tool</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
              Smart Device
              <span className={`block bg-gradient-to-r ${isDark ? 'from-yellow-300 via-green-300 to-cyan-300' : 'from-yellow-200 via-green-200 to-cyan-200'} bg-clip-text text-transparent`}>
                Comparison Pro
              </span>
            </h1>
            <p className={`text-xl ${isDark ? 'text-purple-200' : 'text-purple-100'} max-w-3xl mx-auto mb-8`}>
              Advanced AI-powered analysis with detailed insights and professional comparison tools
            </p>

            {/* Quick Stats */}
            <div className="flex flex-wrap justify-center gap-6 mb-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{smartphones.length}+</div>
                <div className={`text-sm ${isDark ? 'text-purple-300' : 'text-purple-200'}`}>Devices</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">50+</div>
                <div className={`text-sm ${isDark ? 'text-purple-300' : 'text-purple-200'}`}>Spec Categories</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">AI</div>
                <div className={`text-sm ${isDark ? 'text-purple-300' : 'text-purple-200'}`}>Powered</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        
        {/* Enhanced Device Selection dengan Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {Array.from({ length: maxDevices }, (_, index) => {
            const deviceId = selectedDevices[index];
            const device = deviceId ? smartphones.find(d => d.id === deviceId) : null;

            return (
              <div
                key={index}
                className={`group relative ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-2xl border-2 border-dashed ${isDark ? 'border-gray-600/80' : 'border-gray-300/80'} hover:border-blue-500/50 dark:hover:border-blue-400/50 transition-all duration-500 hover:scale-105`}
              >
                {device ? (
                  <div className="p-6 h-full flex flex-col">
                    {/* Enhanced Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="px-3 py-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs font-bold rounded-full">
                          Slot {index + 1}
                        </div>
                        {favorites.includes(device.id) && (
                          <Heart className="w-4 h-4 text-red-500 fill-current" />
                        )}
                      </div>
                      <button
                        onClick={() => removeDevice(deviceId)}
                        className="w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-110"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Device Image dengan Gradient */}
                    <div className="relative mb-4">
                      <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-4xl shadow-2xl">
                        {device.image}
                      </div>
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    </div>

                    {/* Device Info */}
                    <div className="flex-1">
                      <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'} text-center mb-1 line-clamp-2`}>
                        {device.name}
                      </h3>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} text-center mb-3`}>
                        {device.brand}
                      </p>

                      {/* Rating */}
                      <div className="flex items-center justify-center gap-1 mb-3">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < Math.floor(device.rating)
                                ? 'text-yellow-400 fill-current'
                                : isDark ? 'text-gray-600' : 'text-gray-300'
                            }`}
                          />
                        ))}
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>({device.reviewCount})</span>
                      </div>

                      {/* Price */}
                      <div className="text-center mb-4">
                        <span className="inline-block px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-lg font-bold rounded-xl shadow-lg">
                          ${device.price}
                        </span>
                      </div>

                      {/* Quick Specs dengan Icons */}
                      <div className={`space-y-2 text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        <div className={`flex items-center gap-2 p-2 ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'} rounded-lg`}>
                          <Cpu className="w-3 h-3 text-blue-500" />
                          <span className="truncate">{device.keyFeatures.chipset}</span>
                        </div>
                        <div className={`flex items-center gap-2 p-2 ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'} rounded-lg`}>
                          <Camera className="w-3 h-3 text-purple-500" />
                          <span className="truncate">{device.specs.camera}</span>
                        </div>
                        <div className={`flex items-center gap-2 p-2 ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'} rounded-lg`}>
                          <Battery className="w-3 h-3 text-green-500" />
                          <span className="truncate">{device.keyFeatures.battery}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => setFavorites(prev =>
                          prev.includes(device.id)
                            ? prev.filter(id => id !== device.id)
                            : [...prev, device.id]
                        )}
                        className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                          favorites.includes(device.id)
                            ? 'bg-red-500 text-white'
                            : isDark
                              ? 'bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-gray-300'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${favorites.includes(device.id) ? 'fill-current' : ''}`} />
                      </button>
                      <button className="flex-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-medium transition-all">
                        <Share className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center h-full flex flex-col justify-center">
                    <div className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'bg-blue-900/20' : 'bg-gradient-to-br from-blue-100 to-purple-100'} rounded-2xl flex items-center justify-center text-3xl`}>
                      📱
                    </div>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} mb-4`}>
                      Device {index + 1}
                    </p>
                    <button
                      onClick={() => setShowSearchModal(true)}
                      className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                    >
                      <Plus className="w-5 h-5" />
                      Add Device
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Enhanced Controls Bar dengan AI Features */}
        {selectedDevices.length > 0 && (
          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-2xl border ${isDark ? 'border-gray-700/80' : 'border-gray-200/80'} p-6 mb-8`}>
            <div className="flex flex-wrap items-center justify-between gap-6">

              {/* Left Controls */}
              <div className="flex flex-wrap items-center gap-4">
                {/* AI Recommendation */}
                {selectedDevices.length >= 2 && (
                  <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl">
                    <Sparkles className="w-4 h-4" />
                    <span className="text-sm font-medium">
                      AI Pick: {getAIRecommendation()?.name}
                    </span>
                  </div>
                )}

                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={highlightBest}
                      onChange={(e) => setHighlightBest(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className={`w-11 h-6 ${isDark ? 'bg-gray-600' : 'bg-gray-200'} rounded-full peer peer-checked:bg-gradient-to-r peer-checked:from-blue-500 peer-checked:to-purple-500 transition-all`}></div>
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5 shadow-lg"></div>
                  </div>
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Highlight Best
                  </span>
                </label>

                {/* View Mode */}
                <div className={`flex ${isDark ? 'bg-gray-700' : 'bg-gray-100'} rounded-xl p-1`}>
                  <button
                    onClick={() => setViewMode('all')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      viewMode === 'all'
                        ? `${isDark ? 'bg-gray-600 text-blue-400' : 'bg-white text-blue-600'} shadow-sm`
                        : `${isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-600 hover:text-gray-900'}`
                    }`}
                  >
                    All Specs
                  </button>
                  <button
                    onClick={() => setViewMode('differences')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      viewMode === 'differences'
                        ? `${isDark ? 'bg-gray-600 text-blue-400' : 'bg-white text-blue-600'} shadow-sm`
                        : `${isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-600 hover:text-gray-900'}`
                    }`}
                  >
                    Differences
                  </button>
                  <button
                    onClick={() => setViewMode('scores')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      viewMode === 'scores'
                        ? `${isDark ? 'bg-gray-600 text-blue-400' : 'bg-white text-blue-600'} shadow-sm`
                        : `${isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-600 hover:text-gray-900'}`
                    }`}
                  >
                    Scores
                  </button>
                </div>

                {/* Sort Options */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className={`px-3 py-2 ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
                >
                  <option value="default">Sort by: Default</option>
                  <option value="price">Price: Low to High</option>
                  <option value="rating">Rating: High to Low</option>
                  <option value="performance">Performance</option>
                </select>
              </div>

              {/* Right Actions */}
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={exportComparison}
                  className={`flex items-center gap-2 px-4 py-2 ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'} rounded-xl font-medium transition-all`}
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Export</span>
                </button>
                <button className={`flex items-center gap-2 px-4 py-2 ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'} rounded-xl font-medium transition-all`}>
                  <Share2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Share</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-medium transition-all shadow-lg hover:shadow-xl"
                >
                  <Printer className="w-4 h-4" />
                  <span className="hidden sm:inline">Print</span>
                </button>
              </div>
            </div>

            {/* Advanced Filters */}
            <div className={`mt-4 pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 text-sm ${isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-600 hover:text-gray-900'}`}
              >
                <Filter className="w-4 h-4" />
                Advanced Filters
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>

              {showFilters && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Price Range */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Price Range: ${priceRange[0]} - ${priceRange[1]}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="2000"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                      className="w-full"
                    />
                  </div>

                  {/* Brand Filter */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Brands
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {Array.from(new Set(smartphones.map(d => d.brand))).map(brand => (
                        <button
                          key={brand}
                          onClick={() => setSelectedBrands(prev =>
                            prev.includes(brand)
                              ? prev.filter(b => b !== brand)
                              : [...prev, brand]
                          )}
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                            selectedBrands.includes(brand)
                              ? 'bg-blue-500 text-white'
                              : `${isDark ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-600'}`
                          }`}
                        >
                          {brand}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reset Filters */}
                  <div className="flex items-end">
                    <button
                      onClick={() => {
                        setPriceRange([0, 2000]);
                        setSelectedBrands([]);
                      }}
                      className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-all"
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Enhanced Comparison Table dengan AI Insights */}
        {selectedDevices.length > 1 ? (
          <div className="space-y-6" ref={scrollContainerRef}>
            {specSections.map((section) => {
              const isCollapsed = collapsedSections.has(section.id);
              const SectionIcon = section.icon;

              return (
                <div
                  key={section.id}
                  className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-2xl border ${isDark ? 'border-gray-700/80' : 'border-gray-200/80'} overflow-hidden transition-all duration-500 hover:shadow-2xl`}
                >
                  {/* Enhanced Section Header */}
                  <button
                    onClick={() => toggleSection(section.id)}
                    className={`w-full px-6 py-5 flex items-center justify-between ${isDark ? 'bg-gray-700' : 'bg-gradient-to-r from-gray-50 to-gray-100'} hover:${isDark ? 'bg-gray-600' : 'from-gray-100 to-gray-200'} transition-all group`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 bg-gradient-to-br from-${section.color}-500 to-${section.color}-600 rounded-xl flex items-center justify-center shadow-lg`}>
                        <SectionIcon className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-left">
                        <h2 className={`text-xl font-bold ${isDark ? 'text-white group-hover:text-gray-300' : 'text-gray-900 group-hover:text-gray-700'}`}>
                          {section.title}
                        </h2>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {section.specs.length} specification categories
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 text-xs font-bold rounded-full ${isDark ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                        {section.specs.length}
                      </span>
                      {isCollapsed ? (
                        <ChevronDown className="w-6 h-6 text-gray-500 transition-transform" />
                      ) : (
                        <ChevronUp className="w-6 h-6 text-gray-500 transition-transform" />
                      )}
                    </div>
                  </button>

                  {/* Enhanced Section Content */}
                  {!isCollapsed && (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <tbody className={`divide-y ${isDark ? 'divide-gray-700/50' : 'divide-gray-200/50'}`}>
                          {section.specs.map((spec, specIndex) => {
                            const SpecIcon = spec.icon;
                            const shouldShow = viewMode === 'all' ||
                                            viewMode === 'scores' && spec.type === 'score' ||
                                            viewMode === 'differences' && hasDifferences(spec.key);

                            if (!shouldShow) return null;

                            return (
                              <tr
                                key={spec.key}
                                className={`transition-all duration-300 group ${isDark ? 'hover:bg-gray-700/30' : 'hover:bg-gray-50/50'}`}
                                style={{
                                  animationDelay: `${specIndex * 20}ms`,
                                  animation: 'fadeInUp 0.5s ease-out'
                                }}
                              >
                                {/* Enhanced Spec Label */}
                                <td className={`px-6 py-4 w-1/4 ${isDark ? 'bg-gray-800/80 group-hover:bg-gray-700/50' : 'bg-gray-50/80 group-hover:bg-gray-100/80'}`}>
                                  <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDark ? 'bg-gray-700' : 'bg-gradient-to-br from-gray-100 to-gray-200'}`}>
                                      <SpecIcon className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <span className={`font-semibold block ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                        {spec.label}
                                      </span>
                                      <span className={`text-xs capitalize ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        {spec.type || 'general'}
                                      </span>
                                    </div>
                                  </div>
                                </td>

                                {/* Enhanced Device Values */}
                                {selectedDevicesData.map((device, deviceIndex) => {
                                  const value = (device?.specs as any)[spec.key] || '-';
                                  const badge = getComparisonBadge(device, spec.key, spec.type, spec.format);
                                  const indicator = getValueIndicator(device, spec.key, spec.type, spec.format);

                                  return (
                                    <td
                                      key={device?.id}
                                      className={`px-6 py-4 text-center transition-all group ${
                                        badge
                                          ? `${isDark ? 'bg-yellow-900/10 border-l-4 border-yellow-400' : 'bg-gradient-to-br from-yellow-50 to-amber-50 border-l-4 border-yellow-400'}`
                                          : `${isDark ? 'hover:bg-gray-700/20' : 'hover:bg-gray-50/50'}`
                                      }`}
                                    >
                                      <div className="flex flex-col items-center gap-3">
                                        {/* Badge & Value */}
                                        <div className="flex items-center gap-2">
                                          {badge}
                                          <span className={`text-sm font-medium ${
                                            badge
                                              ? `${isDark ? 'text-white font-bold text-base' : 'text-gray-900 font-bold text-base'}`
                                              : `${isDark ? 'text-gray-300' : 'text-gray-700'}`
                                          }`}>
                                            {formatValue(value, spec.format)}
                                          </span>
                                          {indicator}
                                        </div>

                                        {/* Progress Bar for Scores */}
                                        {(spec.format === 'score' || spec.type === 'score') && typeof value === 'number' && (
                                          <div className={`w-full max-w-32 rounded-full h-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                                            <div
                                              className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-1000"
                                              style={{ width: `${value}%` }}
                                            ></div>
                                          </div>
                                        )}

                                        {/* AI Insight */}
                                        {deviceIndex === 0 && specIndex === 0 && (
                                          <div className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                            {getAIInsight(spec.key, selectedDevicesData)}
                                          </div>
                                        )}
                                      </div>
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}

            {/* AI Summary Section */}
            <div className={`${isDark ? 'bg-gradient-to-r from-purple-900 to-pink-900' : 'bg-gradient-to-r from-purple-500 to-pink-500'} rounded-3xl p-8 text-white`}>
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-12 h-12 ${isDark ? 'bg-gray-800/30' : 'bg-white/20'} backdrop-blur rounded-xl flex items-center justify-center`}>
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">AI Analysis Summary</h3>
                  <p className={`${isDark ? 'text-purple-200' : 'text-purple-100'}`}>Professional insights based on your comparison</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {selectedDevicesData.map(device => (
                  <div key={device.id} className={`${isDark ? 'bg-gray-800/20' : 'bg-white/10'} backdrop-blur rounded-2xl p-6`}>
                    <h4 className="font-bold text-lg mb-3">{device.name}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Value Score:</span>
                        <span className="font-bold">{device.specs.value_score}/100</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Performance:</span>
                        <span className="font-bold">{device.specs.performance_score}/100</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Camera:</span>
                        <span className="font-bold">{device.specs.camera_score}/100</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : selectedDevices.length === 1 ? (
          <div className={`text-center py-20 ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-2xl border ${isDark ? 'border-gray-700/80' : 'border-gray-200/80'}`}>
            <div className={`w-24 h-24 ${isDark ? 'bg-blue-900/20' : 'bg-gradient-to-br from-blue-100 to-purple-100'} rounded-full flex items-center justify-center mx-auto mb-6`}>
              <Plus className={`w-12 h-12 ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
            </div>
            <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-2`}>
              Add More Devices for AI Analysis
            </h3>
            <p className={`mb-6 max-w-md mx-auto ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Unlock advanced AI-powered insights by adding at least one more device to compare.
            </p>
            <button
              onClick={() => setShowSearchModal(true)}
              className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Add Comparison Device
            </button>
          </div>
        ) : (
          <div className={`text-center py-20 ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-2xl border ${isDark ? 'border-gray-700/80' : 'border-gray-200/80'}`}>
            <div className={`w-24 h-24 ${isDark ? 'bg-blue-900/20' : 'bg-gradient-to-br from-blue-100 to-purple-100'} rounded-full flex items-center justify-center mx-auto mb-6`}>
              <BarChart3 className={`w-12 h-12 ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
            </div>
            <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-2`}>
              Start Your Professional Comparison
            </h3>
            <p className={`mb-6 max-w-md mx-auto ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Select 2-4 devices to begin AI-powered analysis with detailed insights and professional scoring.
            </p>
            <button
              onClick={() => setShowSearchModal(true)}
              className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Start Comparing
            </button>
          </div>
        )}

        {/* Enhanced Comparison Tips dengan AI Features */}
        {selectedDevices.length >= 2 && (
          <div className={`mt-8 ${isDark ? 'bg-blue-900/10' : 'bg-gradient-to-r from-blue-50 to-purple-50'} rounded-3xl p-8 border ${isDark ? 'border-blue-800/50' : 'border-blue-200/50'}`}>
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-4`}>
                  AI-Powered Insights & Tips
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Crown className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Best Value Indicators</h4>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          Golden badges highlight the best performing specs in each category across all compared devices
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <TrendingUp className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Performance Metrics</h4>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          AI-calculated scores (0-100) provide quick performance comparisons across key categories
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Eye className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Smart Filtering</h4>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          Use view modes to focus on differences only or comprehensive scoring for detailed analysis
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Download className="w-5 h-5 text-purple-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Export & Share</h4>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          Download detailed JSON reports or print professional comparison sheets for presentations
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Enhanced Device Search Modal dengan AI Recommendations */}
      {showSearchModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden`}>

            {/* Enhanced Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-5 z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
                    <Smartphone className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Advanced Device Selection</h2>
                    <p className="text-sm text-blue-100">
                      {selectedDevices.length}/{maxDevices} selected • AI recommendations available
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowSearchModal(false);
                    setSearchTerm('');
                  }}
                  className="w-10 h-10 bg-white/20 hover:bg-white/30 backdrop-blur rounded-xl flex items-center justify-center transition-all hover:scale-110"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
            </div>

            {/* Enhanced Search & Filter Bar */}
            <div className={`px-6 py-4 ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'} border-b ${isDark ? 'border-gray-600' : 'border-gray-200'}`}>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by device, brand, or feature..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    autoFocus
                    className={`w-full pl-12 pr-4 py-3 rounded-xl border-2 ${isDark ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-200 bg-white text-gray-900'} placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-all`}
                  />
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`px-4 py-3 ${isDark ? 'bg-gray-700 text-gray-300 border-gray-600' : 'bg-white text-gray-700 border-gray-200'} border-2 rounded-xl hover:border-blue-500 transition-all flex items-center gap-2`}
                >
                  <Sliders className="w-4 h-4" />
                  <span>Filters</span>
                </button>
              </div>
            </div>

            {/* Enhanced Device List */}
            <div className="px-6 py-4 max-h-96 overflow-y-auto">
              {filteredDevices.length > 0 ? (
                <div className="grid gap-4">
                  {filteredDevices.map((device) => {
                    const isSelected = selectedDevices.includes(device.id);
                    const isFull = selectedDevices.length >= maxDevices;
                    const isFavorite = favorites.includes(device.id);

                    return (
                      <div
                        key={device.id}
                        className={`p-4 rounded-2xl border-2 transition-all ${
                          isSelected
                            ? `${isDark ? 'bg-green-900/20 border-green-600' : 'bg-green-50 border-green-500'}`
                            : isFull
                            ? `${isDark ? 'bg-gray-700/50 border-gray-600 opacity-50' : 'bg-gray-50 border-gray-200 opacity-50'}`
                            : `${isDark ? 'bg-gray-700 border-gray-600 hover:border-blue-400' : 'bg-white border-gray-200 hover:border-blue-500'} hover:shadow-lg cursor-pointer`
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          {/* Device Image */}
                          <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0 ${
                            isSelected
                              ? 'bg-gradient-to-br from-green-500 to-emerald-500'
                              : 'bg-gradient-to-br from-blue-500 to-purple-500'
                          }`}>
                            {device.image}
                          </div>

                          {/* Device Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h3 className={`font-bold text-lg mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                  {device.name}
                                </h3>
                                <p className={`text-sm mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                  {device.brand}
                                </p>
                              </div>
                              <button
                                onClick={() => setFavorites(prev =>
                                  prev.includes(device.id)
                                    ? prev.filter(id => id !== device.id)
                                    : [...prev, device.id]
                                )}
                                className={`p-2 rounded-lg transition-all ${isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-100'}`}
                              >
                                <Heart
                                  className={`w-5 h-5 ${
                                    isFavorite
                                      ? 'text-red-500 fill-current'
                                      : 'text-gray-400'
                                  }`}
                                />
                              </button>
                            </div>

                            {/* Tags & Specs */}
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                              {device.tags.slice(0, 3).map(tag => (
                                <span
                                  key={tag}
                                  className={`px-2 py-1 text-xs rounded-lg font-medium ${isDark ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-600'}`}
                                >
                                  {tag}
                                </span>
                              ))}
                              <span className={`px-2 py-1 text-xs rounded-lg font-medium ${isDark ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-600'}`}>
                                {device.specs.ram}
                              </span>
                              <span className={`px-2 py-1 text-xs rounded-lg font-medium ${isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-600'}`}>
                                {device.specs.storage}
                              </span>
                            </div>

                            {/* Rating */}
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < Math.floor(device.rating)
                                        ? 'text-yellow-400 fill-current'
                                        : isDark ? 'text-gray-600' : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                                <span className={`text-sm ml-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                  {device.rating} ({device.reviews} reviews)
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Price & Action */}
                          <div className="text-right flex-shrink-0">
                            <div className={`text-2xl font-bold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                              ${device.price}
                            </div>
                            <button
                              onClick={() => !isSelected && !isFull && addDevice(device.id)}
                              disabled={isSelected || isFull}
                              className={`px-6 py-2 rounded-xl font-semibold transition-all ${
                                isSelected
                                  ? 'bg-green-500 text-white cursor-not-allowed'
                                  : isFull
                                  ? 'bg-gray-500 text-white cursor-not-allowed'
                                  : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-lg hover:shadow-xl'
                              }`}
                            >
                              {isSelected ? (
                                <div className="flex items-center gap-2">
                                  <Check className="w-4 h-4" />
                                  Selected
                                </div>
                              ) : isFull ? (
                                'Max Reached'
                              ) : (
                                'Add to Compare'
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <Search className={`w-10 h-10 ${isDark ? '' : 'text-gray-400'}`} />
                  </div>
                  <h3 className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    No devices found
                  </h3>
                  <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Try adjusting your search criteria or filters
                  </p>
                </div>
              )}
            </div>

            {/* Enhanced Modal Footer */}
            <div className={`sticky bottom-0 px-6 py-4 ${isDark ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50 border-gray-200'} border-t`}>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className={`flex-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  <strong>Pro Tip:</strong> Select 2-4 devices for optimal AI-powered comparison results
                </div>
                <button
                  onClick={() => {
                    setShowSearchModal(false);
                    setSearchTerm('');
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-semibold rounded-xl transition-all shadow-lg"
                >
                  Close Selection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />

      {/* Enhanced Global Styles */}
      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .bg-grid-white {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' width='32' height='32' fill='none' stroke='rgb(255 255 255 / 0.05)'%3e%3cpath d='M0 .5H31.5V32'/%3e%3c/svg%3e");
        }
      `}</style>
    </div>
  );
}
