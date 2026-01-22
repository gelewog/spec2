'use client';

import { useState, useMemo, useEffect } from 'react';
import { useTheme } from '@/lib/theme-context';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import {
  Search, SlidersHorizontal, TrendingUp, Globe, Package,
  ChevronDown, X, Grid3x3, List, Eye, BarChart3, Sparkles,
  Filter, Zap, Users, Crown, Star, Calendar, MapPin,
  Smartphone, Award, TrendingDown, CheckCircle, XCircle,
  Play, Pause, RotateCcw, Share2, Heart, Download,
  BarChart4, PieChart, Target, Rocket, Lightbulb,
  Shield, Battery, Camera, Cpu, Wifi
} from 'lucide-react';

// Enhanced mock data dengan lebih banyak detail
const brands = [
  { 
    id: 1, 
    name: 'Apple', 
    country: 'USA', 
    deviceCount: 45, 
    popularity: 98, 
    isActive: true, 
    logo: '🍎', 
    description: 'Premium smartphones and ecosystem',
    founded: 2007,
    marketShare: 22.3,
    revenue: 383.3,
    flagship: 'iPhone 15 Pro Max',
    innovationScore: 95,
    sustainability: 88,
    growth: 12.5,
    tags: ['Premium', 'Ecosystem', 'Innovation'],
    color: 'from-gray-600 to-gray-800',
    featured: true
  },
  { 
    id: 2, 
    name: 'Samsung', 
    country: 'South Korea', 
    deviceCount: 120, 
    popularity: 95, 
    isActive: true, 
    logo: '📱', 
    description: 'Global innovation leader in mobile tech',
    founded: 1969,
    marketShare: 20.1,
    revenue: 228.4,
    flagship: 'Galaxy S24 Ultra',
    innovationScore: 92,
    sustainability: 85,
    growth: 8.7,
    tags: ['Innovation', 'Foldable', 'Display'],
    color: 'from-blue-500 to-blue-700',
    featured: true
  },
  { 
    id: 3, 
    name: 'Xiaomi', 
    country: 'China', 
    deviceCount: 85, 
    popularity: 88, 
    isActive: true, 
    logo: '⚡', 
    description: 'Value-focused innovation and AIoT ecosystem',
    founded: 2010,
    marketShare: 12.8,
    revenue: 152.2,
    flagship: 'Xiaomi 14 Pro',
    innovationScore: 85,
    sustainability: 78,
    growth: 15.3,
    tags: ['Value', 'AIoT', 'Innovation'],
    color: 'from-orange-500 to-red-500'
  },
  { 
    id: 4, 
    name: 'Google', 
    country: 'USA', 
    deviceCount: 12, 
    popularity: 85, 
    isActive: true, 
    logo: '🔍', 
    description: 'Pure Android experience with AI integration',
    founded: 2016,
    marketShare: 3.2,
    revenue: 89.1,
    flagship: 'Pixel 8 Pro',
    innovationScore: 90,
    sustainability: 92,
    growth: 25.8,
    tags: ['AI', 'Software', 'Camera'],
    color: 'from-green-500 to-blue-500'
  },
  { 
    id: 5, 
    name: 'OnePlus', 
    country: 'China', 
    deviceCount: 32, 
    popularity: 82, 
    isActive: true, 
    logo: '➕', 
    description: 'Never Settle - Flagship killer philosophy',
    founded: 2013,
    marketShare: 2.8,
    revenue: 45.6,
    flagship: 'OnePlus 12',
    innovationScore: 80,
    sustainability: 75,
    growth: 5.2,
    tags: ['Performance', 'Fast Charging', 'Clean OS'],
    color: 'from-red-500 to-red-700'
  },
  { 
    id: 6, 
    name: 'Nothing', 
    country: 'UK', 
    deviceCount: 4, 
    popularity: 79, 
    isActive: true, 
    logo: '✨', 
    description: 'Transparent design and unique user experience',
    founded: 2020,
    marketShare: 0.8,
    revenue: 12.3,
    flagship: 'Phone (2)',
    innovationScore: 88,
    sustainability: 82,
    growth: 185.4,
    tags: ['Design', 'Transparent', 'Unique'],
    color: 'from-black to-gray-700',
    featured: true
  }
];

const countries = ['All', 'USA', 'China', 'South Korea', 'Japan', 'Finland', 'UK'];
const sortOptions = [
  { value: 'popularity', label: 'Most Popular', icon: TrendingUp },
  { value: 'name', label: 'Name (A-Z)', icon: List },
  { value: 'devices', label: 'Device Count', icon: Package },
  { value: 'growth', label: 'Growth Rate', icon: Rocket },
  { value: 'innovation', label: 'Innovation', icon: Lightbulb },
  { value: 'revenue', label: 'Revenue', icon: BarChart4 }
];

type SortOption = 'popularity' | 'name' | 'devices' | 'growth' | 'innovation' | 'revenue';
type FilterOption = 'all' | 'active' | 'discontinued' | 'featured';
type ViewMode = 'grid' | 'list' | 'compact';

// New Components
const BrandCard = ({ brand, viewMode, index, isDark }: { brand: any; viewMode: string; index: number; isDark: boolean }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  const CardContent = {
    grid: (
      <div
        className={`group ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-lg hover:shadow-2xl border ${isDark ? 'border-gray-700' : 'border-gray-200'} overflow-hidden transition-all duration-500 hover:-translate-y-2 relative ${
          brand.featured ? 'ring-2 ring-yellow-400' : ''
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          animationDelay: `${index * 100}ms`,
          animation: 'slideUp 0.6s ease-out forwards'
        }}
      >
        {/* Featured Badge */}
        {brand.featured && (
          <div className="absolute top-4 left-4 z-10">
            <span className="px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold rounded-full flex items-center gap-1 shadow-lg">
              <Crown className="w-3 h-3" />
              Featured
            </span>
          </div>
        )}

        {/* Header with Gradient */}
        <div className={`relative h-32 bg-gradient-to-br ${brand.color} overflow-hidden`}>
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute top-4 right-4 flex gap-2">
            <button 
              onClick={(e) => { e.stopPropagation(); setIsLiked(!isLiked); }}
              className={`w-8 h-8 rounded-full backdrop-blur-sm flex items-center justify-center transition-all ${
                isLiked 
                  ? 'bg-red-500 text-white' 
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>
            {brand.isActive ? (
              <span className="px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full backdrop-blur-sm">Active</span>
            ) : (
              <span className="px-3 py-1 bg-gray-500 text-white text-xs font-bold rounded-full backdrop-blur-sm">Discontinued</span>
            )}
          </div>
          
          {/* Animated Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[length:20px_20px]"></div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 relative">
          {/* Logo */}
          <div className={`absolute -top-10 left-6 w-20 h-20 ${isDark ? 'bg-gray-700' : 'bg-white'} rounded-2xl shadow-2xl flex items-center justify-center text-4xl border-4 ${isDark ? 'border-gray-800' : 'border-white'} group-hover:scale-110 transition-transform duration-300`}>
            {brand.logo}
          </div>

          <div className="mt-12">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-1 group-hover:text-blue-600 ${isDark ? 'group-hover:text-blue-400' : ''} transition-colors`}>
                  {brand.name}
                </h3>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} line-clamp-2`}>{brand.description}</p>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1 mb-4">
              {brand.tags.map((tag: string, i: number) => (
                <span key={i} className={`px-2 py-1 ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'} text-xs rounded-lg`}>
                  {tag}
                </span>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className={`text-center p-2 ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'} rounded-xl`}>
                <div className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.deviceCount}</div>
                <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Devices</div>
              </div>
              <div className={`text-center p-2 ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'} rounded-xl`}>
                <div className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.growth}%</div>
                <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Growth</div>
              </div>
            </div>

            {/* Progress Bars */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-xs">
                <span className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Innovation</span>
                <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.innovationScore}%</span>
              </div>
              <div className={`w-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2 overflow-hidden`}>
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000"
                  style={{ width: `${brand.innovationScore}%` }}
                ></div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group-hover:shadow-lg">
                <Eye className="w-4 h-4" />
                View
              </button>
              <button className={`w-12 h-12 ${isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} rounded-xl flex items-center justify-center transition-all`}>
                <Share2 className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Hover Effect */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>
    ),
    list: (
      <div
        className={`group ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-lg hover:shadow-2xl border ${isDark ? 'border-gray-700' : 'border-gray-200'} p-6 transition-all duration-500 hover:scale-[1.02]`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex items-center gap-6">
          {/* Logo */}
          <div className={`w-24 h-24 bg-gradient-to-br ${brand.color} rounded-2xl flex items-center justify-center text-4xl shadow-lg flex-shrink-0 relative overflow-hidden`}>
            {brand.logo}
            {brand.featured && (
              <div className="absolute top-2 right-2">
                <Crown className="w-4 h-4 text-yellow-400 fill-current" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} group-hover:text-blue-600 ${isDark ? 'group-hover:text-blue-400' : ''} transition-colors`}>
                    {brand.name}
                  </h3>
                  {brand.isActive ? (
                    <span className={`px-3 py-1 ${isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'} text-sm font-bold rounded-xl flex items-center gap-1`}>
                      <CheckCircle className="w-4 h-4" />
                      Active
                    </span>
                  ) : (
                    <span className={`px-3 py-1 ${isDark ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-700'} text-sm font-bold rounded-xl flex items-center gap-1`}>
                      <XCircle className="w-4 h-4" />
                      Discontinued
                    </span>
                  )}
                </div>
                <p className={`text-lg mb-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{brand.description}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {brand.tags.map((tag: string, i: number) => (
                    <span key={i} className={`px-3 py-1 ${isDark ? 'bg-blue-900/20 text-blue-400' : 'bg-blue-50 text-blue-600'} text-sm rounded-lg font-medium`}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-4 gap-4 mb-4">
              <div className="text-center">
                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.deviceCount}</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Devices</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.marketShare}%</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Market Share</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.innovationScore}</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Innovation</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>{brand.growth}%</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Growth</div>
              </div>
            </div>

            {/* Progress Bars */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Popularity</span>
                  <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.popularity}%</span>
                </div>
                <div className={`w-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2 overflow-hidden`}>
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-blue-500 rounded-full transition-all duration-1000"
                    style={{ width: `${brand.popularity}%` }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Sustainability</span>
                  <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.sustainability}%</span>
                </div>
                <div className={`w-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2 overflow-hidden`}>
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-1000"
                    style={{ width: `${brand.sustainability}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between">
              <div className={`flex items-center gap-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{brand.country}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>Since {brand.founded}</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  <span>${brand.revenue}B Revenue</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-semibold rounded-xl transition-all duration-300 flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  View Details
                </button>
                <button className={`w-12 h-12 ${isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} rounded-xl flex items-center justify-center transition-all`}>
                  <Share2 className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  };

  return CardContent[viewMode as keyof typeof CardContent] || CardContent.grid;
};

const AdvancedFilterPanel = ({ isOpen, filters, onFiltersChange, onClose, isDark }: { isOpen: boolean; filters: any; onFiltersChange: () => void; onClose: () => void; isDark: boolean }) => {
  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);

  const features = [
    { id: '5g', name: '5G Support', icon: Wifi },
    { id: 'wireless', name: 'Wireless Charging', icon: Battery },
    { id: 'water', name: 'Water Resistant', icon: Shield },
    { id: 'camera', name: 'Premium Camera', icon: Camera },
    { id: 'performance', name: 'High Performance', icon: Cpu }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className={`p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Advanced Filters</h2>
            <button
              onClick={onClose}
              className={`w-10 h-10 ${isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} rounded-xl flex items-center justify-center transition-colors`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Price Range */}
          <div>
            <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'} mb-4`}>Price Range</h3>
            <div className="space-y-4">
              <div className={`flex justify-between text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <span>${priceRange[0]}</span>
                <span>${priceRange[1]}+</span>
              </div>
              <input
                type="range"
                min="0"
                max="2000"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                className={`w-full h-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-lg appearance-none cursor-pointer`}
              />
            </div>
          </div>

          {/* Features */}
          <div>
            <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'} mb-4`}>Features</h3>
            <div className="grid grid-cols-2 gap-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                const isSelected = selectedFeatures.includes(feature.id);
                return (
                  <button
                    key={feature.id}
                    onClick={() => {
                      setSelectedFeatures(prev =>
                        isSelected
                          ? prev.filter(f => f !== feature.id)
                          : [...prev, feature.id]
                      );
                    }}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : `${isDark ? 'border-gray-700 hover:border-gray-600' : 'border-gray-200 hover:border-gray-300'}`
                    }`}
                  >
                    <Icon className={`w-6 h-6 mb-2 ${isSelected ? 'text-blue-500' : 'text-gray-400'}`} />
                    <div className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{feature.name}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Market Share */}
          <div>
            <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'} mb-4`}>Market Share</h3>
            <div className="space-y-2">
              {[
                { label: 'Over 20%', value: 'high' },
                { label: '10% - 20%', value: 'medium' },
                { label: 'Under 10%', value: 'low' }
              ].map((option) => (
                <label key={option.value} className={`flex items-center gap-3 p-3 ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} rounded-xl cursor-pointer`}>
                  <input type="radio" name="marketShare" className="w-4 h-4 text-blue-500" />
                  <span className={`${isDark ? 'text-white' : 'text-gray-900'}`}>{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className={`p-6 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'} flex gap-3`}>
          <button className={`flex-1 px-6 py-3 ${isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} rounded-xl font-semibold transition-colors`}>
            Reset
          </button>
          <button className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-indigo-600 transition-all">
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default function ModernBrandsPage() {
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popularity');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedBrands, setSelectedBrands] = useState<number[]>([]);

  const filteredAndSortedBrands = useMemo(() => {
    const filtered = brands.filter((brand) => {
      const matchesSearch = brand.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           brand.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           brand.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCountry = selectedCountry === 'All' || brand.country === selectedCountry;
      const matchesStatus =
        filterBy === 'all' ||
        (filterBy === 'active' && brand.isActive) ||
        (filterBy === 'discontinued' && !brand.isActive) ||
        (filterBy === 'featured' && brand.featured);

      return matchesSearch && matchesCountry && matchesStatus;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'devices':
          return b.deviceCount - a.deviceCount;
        case 'popularity':
          return b.popularity - a.popularity;
        case 'growth':
          return b.growth - a.growth;
        case 'innovation':
          return b.innovationScore - a.innovationScore;
        case 'revenue':
          return b.revenue - a.revenue;
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchQuery, sortBy, filterBy, selectedCountry]);

  const stats = useMemo(() => ({
    total: brands.length,
    active: brands.filter(b => b.isActive).length,
    featured: brands.filter(b => b.featured).length,
    totalDevices: brands.reduce((sum, b) => sum + b.deviceCount, 0),
    avgPopularity: Math.round(brands.reduce((sum, b) => sum + b.popularity, 0) / brands.length),
    totalRevenue: brands.reduce((sum, b) => sum + b.revenue, 0),
    avgGrowth: Math.round(brands.reduce((sum, b) => sum + b.growth, 0) / brands.length)
  }), []);

  const clearFilters = () => {
    setSearchQuery('');
    setFilterBy('all');
    setSelectedCountry('All');
    setSortBy('popularity');
    setSelectedBrands([]);
  };

  const hasActiveFilters = searchQuery || filterBy !== 'all' || selectedCountry !== 'All' || sortBy !== 'popularity' || selectedBrands.length > 0;

  return (
    <>
      <Header />
      <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-gray-950 via-gray-900 to-slate-900' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50'}`}>
        <style jsx global>{`
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .animate-slide-up {
            animation: slideUp 0.6s ease-out forwards;
          }
        `}</style>
      
      {/* Enhanced Hero Section */}
      <div className={`relative overflow-hidden ${isDark ? 'bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900' : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600'}`}>
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMC41IiBvcGFjaXR5PSIwLjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              <span>Discover Premium Smartphone Brands</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
              Explore The World's
              <span className="block bg-gradient-to-r from-yellow-200 to-orange-200 bg-clip-text text-transparent">
                Leading Brands
              </span>
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8 leading-relaxed">
              Comprehensive database of {stats.total} smartphone manufacturers with {stats.totalDevices}+ devices worldwide. 
              Track innovation, market trends, and brand performance in real-time.
            </p>

            {/* Enhanced Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto mb-8">
              {[
                { label: 'Total Brands', value: stats.total, icon: Package, color: 'from-blue-500 to-cyan-500' },
                { label: 'Active Brands', value: stats.active, icon: TrendingUp, color: 'from-green-500 to-emerald-500' },
                { label: 'Total Devices', value: `${stats.totalDevices}+`, icon: Smartphone, color: 'from-purple-500 to-pink-500' },
                { label: 'Featured Brands', value: stats.featured, icon: Award, color: 'from-orange-500 to-red-500' }
              ].map((stat, i) => (
                <div key={i} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-white hover:bg-white/20 transition-all duration-300 group hover:scale-105">
                  <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold mb-1">{stat.value}</div>
                  <div className="text-sm opacity-80">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Quick Insights */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 max-w-4xl mx-auto">
              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-2xl font-bold text-white">${stats.totalRevenue}B+</div>
                  <div className="text-blue-200 text-sm">Combined Revenue</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{stats.avgGrowth}%</div>
                  <div className="text-blue-200 text-sm">Average Growth</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{stats.avgPopularity}%</div>
                  <div className="text-blue-200 text-sm">Avg Popularity</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Animated Background Elements */}
        <div className="absolute top-0 left-0 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute top-0 right-0 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-75"></div>
        <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-150"></div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        
        {/* Enhanced Search and Filter Bar */}
        <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-2xl border ${isDark ? 'border-gray-700' : 'border-gray-200'} p-6 mb-8`}>
          <div className="flex flex-col lg:flex-row gap-4">
            
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
              <input
                type="text"
                placeholder="Search brands, descriptions, features..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-12 pr-4 py-4 rounded-2xl border-2 ${isDark ? 'border-gray-600 bg-gray-800 text-white placeholder-gray-500 focus:border-blue-400 focus:bg-gray-700' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:bg-gray-50'} transition-all duration-300`}
              />
            </div>

            {/* Filter Toggle Button (Mobile) */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`lg:hidden flex items-center justify-center gap-2 px-6 py-4 rounded-2xl ${isDark ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} transition-all font-medium`}
            >
              <SlidersHorizontal className="w-5 h-5" />
              Filters
              {hasActiveFilters && (
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              )}
            </button>

            {/* Desktop Filters */}
            <div className="hidden lg:flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className={`px-4 py-4 rounded-2xl border-2 ${isDark ? 'border-gray-600 bg-gray-800 text-white focus:border-blue-400' : 'border-gray-300 bg-white text-gray-900 focus:border-blue-500'} transition-all font-medium cursor-pointer min-w-48`}
              >
                {sortOptions.map(option => {
                  const Icon = option.icon;
                  return (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  );
                })}
              </select>

              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value as FilterOption)}
                className={`px-4 py-4 rounded-2xl border-2 ${isDark ? 'border-gray-600 bg-gray-800 text-white focus:border-blue-400' : 'border-gray-300 bg-white text-gray-900 focus:border-blue-500'} transition-all font-medium cursor-pointer`}
              >
                <option value="all">All Status</option>
                <option value="active">✅ Active</option>
                <option value="discontinued">❌ Discontinued</option>
                <option value="featured">⭐ Featured</option>
              </select>

              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className={`px-4 py-4 rounded-2xl border-2 ${isDark ? 'border-gray-600 bg-gray-800 text-white focus:border-blue-400' : 'border-gray-300 bg-white text-gray-900 focus:border-blue-500'} transition-all font-medium cursor-pointer`}
              >
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {country === 'All' ? '🌍 All Countries' : country}
                  </option>
                ))}
              </select>

              {/* Advanced Filters */}
              <button
                onClick={() => setShowAdvancedFilters(true)}
                className={`px-4 py-4 rounded-2xl border-2 ${isDark ? 'border-gray-600 bg-gray-800 text-white hover:border-blue-400' : 'border-gray-300 bg-white text-gray-900 hover:border-blue-500'} transition-all font-medium flex items-center gap-2`}
              >
                <Filter className="w-5 h-5" />
                Advanced
              </button>

              {/* View Mode Toggle */}
              <div className={`flex ${isDark ? 'bg-gray-700' : 'bg-gray-100'} rounded-2xl p-1`}>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? `${isDark ? 'bg-gray-600' : 'bg-white'} shadow-sm` : `hover:${isDark ? 'bg-gray-600' : 'bg-gray-200'}`}`}
                >
                  <Grid3x3 className={`w-5 h-5 ${isDark ? 'text-gray-200' : 'text-gray-700'}`} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? `${isDark ? 'bg-gray-600' : 'bg-white'} shadow-sm` : `hover:${isDark ? 'bg-gray-600' : 'bg-gray-200'}`}`}
                >
                  <List className={`w-5 h-5 ${isDark ? 'text-gray-200' : 'text-gray-700'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Filters Dropdown */}
          {showFilters && (
            <div className="lg:hidden mt-4 pt-4 border-t border-gray-200 dark:border-gray-600 space-y-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-all"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value as FilterOption)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-all"
              >
                <option value="all">All Status</option>
                <option value="active">✅ Active</option>
                <option value="discontinued">❌ Discontinued</option>
                <option value="featured">⭐ Featured</option>
              </select>

              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-all"
              >
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {country === 'All' ? '🌍 All Countries' : country}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`flex-1 py-3 rounded-xl transition-all font-medium ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200'}`}
                >
                  <Grid3x3 className="w-5 h-5 mx-auto" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`flex-1 py-3 rounded-xl transition-all font-medium ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200'}`}
                >
                  <List className="w-5 h-5 mx-auto" />
                </button>
              </div>
            </div>
          )}

          {/* Active Filters & Results */}
          <div className={`flex flex-wrap items-center justify-between gap-4 mt-4 pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center gap-3 text-sm">
              <span className={`${isDark ? 'text-gray-300' : 'text-gray-600'} font-medium`}>
                Showing <span className={`${isDark ? 'text-blue-400' : 'text-blue-600'} font-bold`}>{filteredAndSortedBrands.length}</span> of {brands.length} brands
              </span>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className={`flex items-center gap-1 px-3 py-1 ${isDark ? 'bg-red-900/30 text-red-300 hover:bg-red-900/50' : 'bg-red-50 text-red-600 hover:bg-red-100'} rounded-lg transition-all font-medium`}
                >
                  <X className="w-4 h-4" />
                  Clear Filters
                </button>
              )}
            </div>

            {/* Quick Stats */}
            <div className={`flex items-center gap-4 text-xs ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
              <span>Avg Growth: <strong className={`${isDark ? 'text-green-400' : 'text-green-600'}`}>{stats.avgGrowth}%</strong></span>
              <span>Active: <strong>{stats.active}</strong></span>
              <span>Featured: <strong>{stats.featured}</strong></span>
            </div>
          </div>
        </div>

        {/* Brands Display */}
        {filteredAndSortedBrands.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAndSortedBrands.map((brand, index) => (
                <BrandCard
                  key={brand.id}
                  brand={brand}
                  viewMode={viewMode}
                  index={index}
                  isDark={isDark}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAndSortedBrands.map((brand, index) => (
                <BrandCard
                  key={brand.id}
                  brand={brand}
                  viewMode={viewMode}
                  index={index}
                  isDark={isDark}
                />
              ))}
            </div>
          )
        ) : (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No brands found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
              We couldn't find any brands matching your search criteria. Try adjusting your filters or search query.
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-semibold rounded-xl transition-all flex items-center gap-2 mx-auto"
            >
              <RotateCcw className="w-4 h-4" />
              Clear All Filters
            </button>
          </div>
        )}
      </main>

      {/* Advanced Filter Panel */}
      <AdvancedFilterPanel
        isOpen={showAdvancedFilters}
        filters={{}}
        onFiltersChange={() => {}}
        onClose={() => setShowAdvancedFilters(false)}
        isDark={isDark}
      />
      </div>
      <Footer />
    </>
  );
}
