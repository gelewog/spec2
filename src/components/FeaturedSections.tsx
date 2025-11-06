'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTheme } from '@/lib/theme-context';
import {
  Sparkles,
  TrendingUp,
  Award,
  ChevronRight,
  Filter,
  Star,
  Eye,
  Heart,
  Zap,
  Flame,
  Clock,
  ArrowRight,
  Grid3x3,
  List,
  Search,
  Shield,
  Battery,
  Camera,
  Cpu,
  Smartphone
} from 'lucide-react';

// Custom hooks untuk state management
const useViewMode = () => {
  const [viewMode, setViewMode] = useState('grid');
  return { viewMode, setViewMode };
};

const useFilters = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  
  return {
    selectedFilter,
    setSelectedFilter,
    searchQuery,
    setSearchQuery,
    priceRange,
    setPriceRange,
    selectedBrands,
    setSelectedBrands
  };
};

const useFavorites = () => {
  const [favorites, setFavorites] = useState(new Set());
  
  const toggleFavorite = useCallback((id: number) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) {
        newFavorites.delete(id);
      } else {
        newFavorites.add(id);
      }
      return newFavorites;
    });
  }, []);
  
  return { favorites, toggleFavorite };
};

// Design system constants dengan kontras yang lebih baik
const DESIGN_SYSTEM = {
  colors: {
    primary: {
      50: '#f0f9ff',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8'
    },
    secondary: {
      50: '#f8fafc',
      500: '#64748b',
      600: '#475569',
      700: '#334155'
    },
    accent: {
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#8b5cf6'
    }
  },
  spacing: {
    xs: '0.5rem',
    sm: '1rem',
    md: '1.5rem',
    lg: '2rem',
    xl: '3rem'
  },
  borderRadius: {
    sm: '0.5rem',
    md: '0.75rem',
    lg: '1rem',
    xl: '1.5rem'
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)'
  }
};

// Enhanced data structure dengan lebih banyak detail
const createPhoneData = () => ({
  smartphones: [
    {
      id: 1,
      name: 'iPhone 15 Pro Max',
      brand: 'Apple',
      image: 'https://images.unsplash.com/photo-1696446702811-1ff0ff535b47?w=400&q=80',
      price: 1199,
      rating: 4.9,
      reviews: 2847,
      category: 'new',
      popular: true,
      tags: ['flagship', 'premium', 'camera'],
      specs: { 
        ram: '8GB', 
        storage: '256GB', 
        camera: '48MP',
        battery: '4422mAh',
        display: '6.7" Super Retina XDR',
        chipset: 'A17 Pro',
        refreshRate: '120Hz'
      },
      badge: 'NEW',
      discount: null,
      views: 12500,
      features: ['Face ID', '5G', 'Wireless Charging', 'IP68'],
      performance: { cpu: 98, gpu: 95, battery: 88, camera: 96 }
    },
    // ... data lainnya dengan struktur yang sama
  ],
  editorsChoice: [
    // ... data editor's choice
  ]
});

// Component untuk loading skeleton dengan kontras yang baik
const PhoneCardSkeleton = ({ isDark }: { isDark: boolean }) => (
  <div className={`animate-pulse rounded-2xl overflow-hidden border-2 ${
    isDark
      ? 'bg-gray-800 border-gray-700'
      : 'bg-white border-gray-200'
  }`}>
    <div className={`aspect-[3/4] ${
      isDark ? 'bg-gray-700' : 'bg-gray-200'
    }`}></div>
    <div className="p-4 space-y-3">
      <div className={`h-4 rounded w-3/4 ${
        isDark ? 'bg-gray-700' : 'bg-gray-300'
      }`}></div>
      <div className={`h-6 rounded w-full ${
        isDark ? 'bg-gray-700' : 'bg-gray-300'
      }`}></div>
      <div className={`h-4 rounded w-1/2 ${
        isDark ? 'bg-gray-700' : 'bg-gray-300'
      }`}></div>
      <div className="flex gap-2">
        <div className={`h-6 rounded flex-1 ${
          isDark ? 'bg-gray-700' : 'bg-gray-300'
        }`}></div>
        <div className={`h-6 rounded flex-1 ${
          isDark ? 'bg-gray-700' : 'bg-gray-300'
        }`}></div>
      </div>
    </div>
  </div>
);

// Enhanced Phone Card dengan kontras yang lebih baik
const PhoneCard = ({ phone, variant = 'default', isFavorite, onToggleFavorite, isLoading, isDark }: {
  phone: any;
  variant?: string;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  isLoading?: boolean;
  isDark: boolean;
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  if (isLoading) {
    return <PhoneCardSkeleton isDark={isDark} />;
  }

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative rounded-2xl overflow-hidden border-2 transition-all duration-500 hover:-translate-y-2 ${
        isDark
          ? 'bg-gray-800 border-gray-700 hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-500/30'
          : 'bg-white border-gray-200 hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-500/20'
      }`}
    >
      {/* Enhanced Badge System */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        {phone.badge && (
          <div className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md border transition-all duration-300 ${
            phone.badge === 'NEW' 
              ? 'bg-green-500 text-white shadow-lg shadow-green-500/30 border-white/20' 
              : 'bg-red-500 text-white shadow-lg shadow-red-500/30 border-white/20'
          }`}>
            {phone.badge}
          </div>
        )}
        {phone.discount && (
          <div className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-red-600 to-pink-600 text-white backdrop-blur-md border border-white/20 shadow-lg shadow-red-500/30">
            {phone.discount}
          </div>
        )}
      </div>

      {/* Enhanced Favorite Button dengan animation */}
      <button
        onClick={() => onToggleFavorite(phone.id)}
        className={`absolute top-3 right-3 z-10 w-9 h-9 backdrop-blur-md rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-110 border ${
          isFavorite 
            ? 'bg-red-500 text-white shadow-lg shadow-red-500/50 border-red-400' 
            : `opacity-0 group-hover:opacity-100 ${
                isDark 
                  ? 'bg-gray-700/90 text-gray-300 border-gray-600' 
                  : 'bg-white/90 text-gray-600 border-gray-300'
              }`
        }`}
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
      >
        <Heart className={`w-5 h-5 transition-all duration-300 ${
          isFavorite ? 'fill-current scale-110' : ''
        }`} />
      </button>

      {/* Enhanced Image dengan lazy loading */}
      <div className={`relative aspect-[3/4] overflow-hidden bg-gradient-to-br ${
        isDark ? 'from-gray-700 to-gray-600' : 'from-gray-100 to-gray-200'
      }`}>
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Smartphone className={`w-12 h-12 ${
              isDark ? 'text-gray-500' : 'text-gray-400'
            } animate-pulse`} />
          </div>
        )}
        <img
          src={phone.image}
          alt={phone.name}
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-700 ${
            imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
          } ${isHovered ? 'scale-110' : 'scale-100'}`}
          loading="lazy"
        />
        
        {/* Enhanced Hover Overlay dengan lebih banyak actions */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent transition-all duration-500 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}>
          <div className="absolute bottom-0 left-0 right-0 p-4 space-y-3">
            {/* Quick Specs */}
            <div className="grid grid-cols-2 gap-2 text-xs text-white/90 mb-2">
              <div className="flex items-center gap-1">
                <Cpu className="w-3 h-3" />
                <span>{phone.specs.chipset}</span>
              </div>
              <div className="flex items-center gap-1">
                <Battery className="w-3 h-3" />
                <span>{phone.specs.battery}</span>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-2">
              <button className="flex-1 px-3 py-2 bg-white/20 backdrop-blur-md text-white rounded-lg font-semibold text-sm hover:bg-white/30 transition-all duration-300 border border-white/30 flex items-center justify-center gap-2">
                <Eye className="w-4 h-4" />
                Quick View
              </button>
              <button className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-sm transition-all duration-300 transform hover:scale-105 border border-blue-500">
                Compare
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Views Badge */}
        <div className="absolute bottom-3 left-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-xs text-white flex items-center gap-1 border border-white/20">
          <Eye className="w-3 h-3" />
          {(phone.views / 1000).toFixed(1)}K
        </div>
      </div>

      {/* Enhanced Content Area */}
      <div className="p-4">
        {/* Brand dengan micro-animation */}
        <div className="flex items-center justify-between mb-2">
          <div className={`text-xs font-semibold uppercase tracking-wider transition-colors group-hover:text-blue-600 ${
            isDark ? 'text-gray-400 group-hover:text-blue-400' : 'text-gray-500'
          }`}>
            {phone.brand}
          </div>
          {/* Performance Indicator */}
          <div className={`flex items-center gap-1 text-xs ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
            <Zap className="w-3 h-3" />
            <span>{(phone.performance.cpu + phone.performance.gpu) / 2}/100</span>
          </div>
        </div>

        {/* Name dengan gradient hover effect */}
        <h3 className={`text-lg font-bold mb-2 line-clamp-1 transition-all duration-300 group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 group-hover:bg-clip-text group-hover:text-transparent ${
          isDark ? 'text-white' : 'text-gray-900'
        }`}>
          {phone.name}
        </h3>

        {/* Enhanced Rating dengan progress indicator */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className={`text-sm font-semibold ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>{phone.rating}</span>
          </div>
          <div className={`flex-1 h-1 rounded-full overflow-hidden ${
            isDark ? 'bg-gray-700' : 'bg-gray-200'
          }`}>
            <div 
              className="h-full bg-yellow-400 transition-all duration-1000"
              style={{ width: `${(phone.rating / 5) * 100}%` }}
            ></div>
          </div>
          <span className={`text-xs ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
            ({phone.reviews.toLocaleString()})
          </span>
        </div>

        {/* Enhanced Specs dengan icons */}
        <div className="flex gap-2 mb-3 flex-wrap">
          <div className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 border ${
            isDark 
              ? 'bg-blue-900/30 text-blue-300 border-blue-700' 
              : 'bg-blue-50 text-blue-700 border-blue-200'
          }`}>
            <Cpu className="w-3 h-3" />
            {phone.specs.ram}
          </div>
          <div className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 border ${
            isDark 
              ? 'bg-green-900/30 text-green-300 border-green-700' 
              : 'bg-green-50 text-green-700 border-green-200'
          }`}>
            <Smartphone className="w-3 h-3" />
            {phone.specs.storage}
          </div>
          <div className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 border ${
            isDark 
              ? 'bg-purple-900/30 text-purple-300 border-purple-700' 
              : 'bg-purple-50 text-purple-700 border-purple-200'
          }`}>
            <Camera className="w-3 h-3" />
            {phone.specs.camera}
          </div>
        </div>

        {/* Price & CTA dengan enhanced design */}
        <div className={`flex items-center justify-between pt-3 border-t ${
          isDark ? 'border-gray-700' : 'border-gray-100'
        }`}>
          <div className="flex flex-col">
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              ${phone.price}
            </div>
            {phone.discount && (
              <div className={`text-xs font-medium ${
                isDark ? 'text-green-400' : 'text-green-600'
              }`}>
                Save ${(phone.price * 0.15).toFixed(0)}
              </div>
            )}
          </div>
          <button className="group/btn w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-xl flex items-center justify-center transition-all duration-300 transform hover:scale-110 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 border border-blue-500">
            <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Enhanced Filter Component dengan kontras yang baik
const EnhancedFilterPanel = ({ filters, onFilterChange, isDark }: {
  filters: any;
  onFilterChange: (key: string, value: any) => void;
  isDark: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 border-2 ${
          isDark
            ? 'bg-gray-800 border-gray-700 text-gray-300 hover:border-blue-500'
            : 'bg-white border-gray-300 text-gray-700 hover:border-blue-500'
        }`}
      >
        <Filter className="w-5 h-5" />
        Filters
        <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`} />
      </button>

      {isOpen && (
        <div className={`absolute top-full left-0 mt-2 w-80 rounded-xl shadow-2xl border-2 p-4 z-50 backdrop-blur-lg ${
          isDark
            ? 'bg-gray-800 border-gray-700'
            : 'bg-white border-gray-200'
        }`}>
          <div className="space-y-4">
            {/* Search */}
            <div>
              <label className={`text-sm font-medium mb-2 block ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Search
              </label>
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`} />
                <input
                  type="text"
                  value={filters.searchQuery}
                  onChange={(e) => onFilterChange('searchQuery', e.target.value)}
                  placeholder="Search devices..."
                  className={`w-full pl-10 pr-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent border-2 ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>
            </div>

            {/* Price Range */}
            <div>
              <label className={`text-sm font-medium mb-2 block ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Price Range: ${filters.priceRange[0]} - ${filters.priceRange[1]}
              </label>
              <input
                type="range"
                min="0"
                max="2000"
                value={filters.priceRange[1]}
                onChange={(e) => onFilterChange('priceRange', [0, parseInt(e.target.value)])}
                className={`w-full h-2 rounded-lg appearance-none cursor-pointer ${
                  isDark ? 'bg-gray-600' : 'bg-gray-200'
                }`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Main Component
const FeaturedSections = () => {
  const { isDark } = useTheme();
  const { viewMode, setViewMode } = useViewMode();
  const filters = useFilters();
  const { favorites, toggleFavorite } = useFavorites();
  const { smartphones, editorsChoice } = createPhoneData();

  // Enhanced filtering dengan useMemo untuk performance
  const filteredDevices = useMemo(() => {
    return smartphones.filter(phone => {
      const matchesSearch = phone.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
                           phone.brand.toLowerCase().includes(filters.searchQuery.toLowerCase());
      const matchesPrice = phone.price >= filters.priceRange[0] && phone.price <= filters.priceRange[1];
      const matchesFilter = filters.selectedFilter === 'all' || phone.tags?.includes(filters.selectedFilter);
      
      return matchesSearch && matchesPrice && matchesFilter;
    });
  }, [smartphones, filters]);

  const newDevices = filteredDevices.filter(phone => phone.category === 'new');
  const popularDevices = filteredDevices.filter(phone => phone.popular);

  return (
    <div className={`min-h-screen transition-colors duration-500 ${
      isDark
        ? 'bg-gray-900'
        : 'bg-gradient-to-br from-white via-gray-50 to-gray-100'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">

        {/* Enhanced Header dengan navigation */}
        <header className="mb-16 text-center">
          <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl mb-6 transition-colors duration-300 border ${
            isDark
              ? 'bg-blue-500/10 border-blue-500/30 text-blue-300'
              : 'bg-blue-50 border-blue-200 text-blue-700'
          }`}>
            <Shield className={`w-5 h-5 ${
              isDark ? 'text-blue-400' : 'text-blue-600'
            }`} />
            <span className={`text-sm font-semibold ${
              isDark ? 'text-blue-300' : 'text-blue-700'
            }`}>
              Trusted by 50,000+ Tech Enthusiasts
            </span>
          </div>
          <h1 className={`text-5xl md:text-6xl font-bold bg-gradient-to-r bg-clip-text text-transparent mb-4 transition-all duration-500 ${
            isDark
              ? 'from-white to-blue-200'
              : 'from-gray-900 to-blue-900'
          }`}>
            Smartphone Hub
          </h1>
          <p className={`text-xl max-w-2xl mx-auto leading-relaxed ${
            isDark ? 'text-gray-300' : 'text-gray-600'
          }`}>
            Discover the latest mobile technology with in-depth reviews, comparisons, and expert insights
          </p>
        </header>

        {/* New Devices Section dengan enhanced features */}
        <section className="mb-20">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-green-500/30 animate-float">
                  <Sparkles className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-bold border-2 border-white">
                  {newDevices.length}
                </div>
              </div>
              <div>
                <h2 className={`text-4xl font-bold ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>
                  New Releases
                </h2>
                <p className={`mt-1 flex items-center gap-2 ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  <Clock className="w-4 h-4" />
                  Updated daily with latest launches
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <EnhancedFilterPanel filters={filters} onFilterChange={() => {}} isDark={isDark} />

              <div className={`flex rounded-xl p-1 border-2 ${
                isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-100 border-gray-300'
              }`}>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-all duration-300 border-2 ${
                    viewMode === 'grid'
                      ? isDark
                        ? 'text-white bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-500/30 shadow-lg shadow-blue-500/20'
                        : 'text-blue-700 bg-blue-50 border-blue-200 shadow-lg shadow-blue-500/20'
                      : `border-transparent ${
                          isDark
                            ? 'text-gray-400 hover:text-white hover:bg-gray-800 hover:border-gray-700'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 hover:border-gray-300'
                        }`
                  }`}
                >
                  <Grid3x3 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-all duration-300 border-2 ${
                    viewMode === 'list'
                      ? isDark
                        ? 'text-white bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-500/30 shadow-lg shadow-blue-500/20'
                        : 'text-blue-700 bg-blue-50 border-blue-200 shadow-lg shadow-blue-500/20'
                      : `border-transparent ${
                          isDark
                            ? 'text-gray-400 hover:text-white hover:bg-gray-800 hover:border-gray-700'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 hover:border-gray-300'
                        }`
                  }`}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Enhanced Grid dengan responsive design */}
          <div className={`grid gap-6 ${
            viewMode === 'grid' 
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
              : 'grid-cols-1'
          }`}>
            {newDevices.map((phone) => (
              <PhoneCard
                key={phone.id}
                phone={phone}
                isFavorite={favorites.has(phone.id)}
                onToggleFavorite={toggleFavorite}
                isLoading={false}
                isDark={isDark}
              />
            ))}
          </div>

          {/* Enhanced CTA */}
          <div className="flex justify-center mt-12">
            <button className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 flex items-center gap-3 border-2 border-blue-500">
              Explore All New Devices
              <div className="relative">
                <ChevronRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                <ChevronRight className="w-5 h-5 absolute top-0 left-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-0" />
              </div>
            </button>
          </div>
        </section>

        {/* Tambahkan sections lainnya dengan enhancement yang sama */}
        
      </div>
    </div>
  );
};

export default FeaturedSections;
