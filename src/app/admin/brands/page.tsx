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
  Globe,
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  Filter,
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
  Users,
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
  HardDrive
} from 'lucide-react';

// Enhanced mock data with more realistic information
const mockBrands = [
  {
    id: 'apple',
    name: 'Apple',
    logo: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=100&h=100&fit=crop&crop=center',
    country: 'United States',
    foundedYear: 1976,
    website: 'https://apple.com',
    description: 'Apple Inc. is an American multinational technology company that specializes in consumer electronics, software, and online services. Apple is the world\'s largest technology company by revenue and one of the most valuable companies in the world.',
    totalDevices: 42,
    status: 'active',
    metaTitle: 'Apple - Innovation and Technology Leader',
    metaDescription: 'Discover Apple\'s innovative products including iPhone, iPad, Mac, Apple Watch, and more. Experience cutting-edge technology and premium design.',
    slug: 'apple',
    createdAt: '2023-01-01',
    updatedAt: '2024-10-31',
    featured: true,
    popularity: 98,
    marketShare: 24.1,
    growth: 12.5,
    revenue: '383.29B',
    employeeCount: '164,000',
    headquarters: 'Cupertino, California',
    socialMedia: {
      twitter: 'apple',
      facebook: 'apple',
      instagram: 'apple'
    },
    performance: {
      traffic: 95,
      engagement: 88,
      conversion: 76
    },
    devices: {
      smartphones: 15,
      tablets: 8,
      laptops: 6,
      wearables: 5,
      others: 8
    }
  },
  {
    id: 'samsung',
    name: 'Samsung',
    logo: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=100&h=100&fit=crop&crop=center',
    country: 'South Korea',
    foundedYear: 1938,
    website: 'https://samsung.com',
    description: 'Samsung Electronics is a global leader in technology, opening new possibilities for people everywhere. Through relentless innovation and discovery, we are transforming the worlds of TVs, smartphones, wearable devices, tablets, digital appliances, network systems, and more.',
    totalDevices: 158,
    status: 'active',
    metaTitle: 'Samsung Electronics - Leading the Digital Revolution',
    metaDescription: 'Explore Samsung\'s innovative technology including Galaxy smartphones, QLED TVs, home appliances, and more. Discover the future of digital innovation.',
    slug: 'samsung',
    createdAt: '2023-01-02',
    updatedAt: '2024-10-30',
    featured: true,
    popularity: 95,
    marketShare: 21.8,
    growth: 8.3,
    revenue: '245.2B',
    employeeCount: '287,000',
    headquarters: 'Suwon, South Korea',
    socialMedia: {
      twitter: 'samsung',
      facebook: 'samsung',
      instagram: 'samsung'
    },
    performance: {
      traffic: 92,
      engagement: 85,
      conversion: 72
    },
    devices: {
      smartphones: 45,
      tablets: 12,
      laptops: 8,
      wearables: 15,
      others: 78
    }
  },
  {
    id: 'google',
    name: 'Google',
    logo: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=100&h=100&fit=crop&crop=center',
    country: 'United States',
    foundedYear: 1998,
    website: 'https://google.com',
    description: 'Google LLC is an American multinational technology company focusing on artificial intelligence, online advertising, search engine technology, cloud computing, computer software, quantum computing, e-commerce, and consumer electronics.',
    totalDevices: 23,
    status: 'active',
    metaTitle: 'Google Pixel - Smartphones and Technology',
    metaDescription: 'Discover Google Pixel smartphones featuring advanced AI, exceptional camera technology, and pure Android experience.',
    slug: 'google',
    createdAt: '2023-01-03',
    updatedAt: '2024-10-29',
    featured: false,
    popularity: 87,
    marketShare: 4.5,
    growth: 15.2,
    revenue: '283.5B',
    employeeCount: '190,234',
    headquarters: 'Mountain View, California',
    socialMedia: {
      twitter: 'google',
      facebook: 'google',
      instagram: 'google'
    },
    performance: {
      traffic: 88,
      engagement: 82,
      conversion: 68
    },
    devices: {
      smartphones: 8,
      tablets: 3,
      laptops: 4,
      wearables: 2,
      others: 6
    }
  },
  {
    id: 'oneplus',
    name: 'OnePlus',
    logo: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=100&h=100&fit=crop&crop=center',
    country: 'China',
    foundedYear: 2013,
    website: 'https://oneplus.com',
    description: 'OnePlus Technology is a Chinese consumer electronics manufacturer headquartered in Shenzhen, Guangdong. It is a subsidiary of Oppo. OnePlus was founded by Pete Lau and Carl Pei on December 17, 2013, to develop a high-end flagship smartphone running CyanogenMod that would come to be known as the OnePlus One.',
    totalDevices: 31,
    status: 'active',
    metaTitle: 'OnePlus - Never Settle for Less',
    metaDescription: 'Experience OnePlus smartphones with flagship performance, sleek design, and innovative technology. Never settle for less than the best.',
    slug: 'oneplus',
    createdAt: '2023-01-04',
    updatedAt: '2024-10-28',
    featured: false,
    popularity: 76,
    marketShare: 2.1,
    growth: 5.7,
    revenue: '2.1B',
    employeeCount: '2,800',
    headquarters: 'Shenzhen, China',
    socialMedia: {
      twitter: 'oneplus',
      facebook: 'oneplus',
      instagram: 'oneplus'
    },
    performance: {
      traffic: 78,
      engagement: 74,
      conversion: 65
    },
    devices: {
      smartphones: 12,
      tablets: 2,
      laptops: 3,
      wearables: 4,
      others: 10
    }
  },
  {
    id: 'xiaomi',
    name: 'Xiaomi',
    logo: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=100&h=100&fit=crop&crop=center',
    country: 'China',
    foundedYear: 2010,
    website: 'https://xiaomi.com',
    description: 'Xiaomi Corporation is a Chinese designer and manufacturer of consumer electronics and related software, home appliances, and household items. Behind Samsung, it is the second largest manufacturer of smartphones in the world, most of which run the MIUI operating system.',
    totalDevices: 89,
    status: 'active',
    metaTitle: 'Xiaomi - Innovation for Everyone',
    metaDescription: 'Discover Xiaomi smartphones, smart home devices, and ecosystem products. Quality technology accessible to everyone.',
    slug: 'xiaomi',
    createdAt: '2023-01-05',
    updatedAt: '2024-10-27',
    featured: true,
    popularity: 91,
    marketShare: 12.3,
    growth: 18.9,
    revenue: '37.5B',
    employeeCount: '33,618',
    headquarters: 'Beijing, China',
    socialMedia: {
      twitter: 'xiaomi',
      facebook: 'xiaomi',
      instagram: 'xiaomi'
    },
    performance: {
      traffic: 85,
      engagement: 79,
      conversion: 71
    },
    devices: {
      smartphones: 25,
      tablets: 8,
      laptops: 6,
      wearables: 12,
      others: 38
    }
  }
];

const countries = ['United States', 'South Korea', 'China', 'Japan', 'Germany', 'Finland', 'Taiwan', 'India', 'United Kingdom', 'France'];

// Enhanced Analytics Dashboard Component
const AnalyticsDashboard = ({ brands, isDark }: { brands: any[]; isDark: boolean }) => {
  const stats = useMemo(() => ({
    total: brands.length,
    active: brands.filter(b => b.status === 'active').length,
    totalDevices: brands.reduce((sum, b) => sum + b.totalDevices, 0),
    avgDevices: Math.round(brands.reduce((sum, b) => sum + b.totalDevices, 0) / brands.length),
    totalMarketShare: brands.reduce((sum, b) => sum + b.marketShare, 0),
    avgPopularity: Math.round(brands.reduce((sum, b) => sum + b.popularity, 0) / brands.length),
    featured: brands.filter(b => b.featured).length,
    growth: brands.reduce((sum, b) => sum + b.growth, 0) / brands.length
  }), [brands]);

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className={`border-0 shadow-lg overflow-hidden ${isDark ? 'bg-gradient-to-br from-blue-600 to-blue-700' : 'bg-gradient-to-br from-blue-500 to-blue-600'} text-white`}>
          <CardContent className="p-6 relative">
            <div className="absolute top-4 right-4 opacity-20">
              <Building className="h-12 w-12" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-100">Total Brands</p>
                <h3 className="text-3xl font-bold mt-2">{stats.total}</h3>
              </div>
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Database className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-blue-100">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span>All time collection</span>
            </div>
          </CardContent>
        </Card>

        <Card className={`border-0 shadow-lg overflow-hidden ${isDark ? 'bg-gradient-to-br from-green-600 to-emerald-700' : 'bg-gradient-to-br from-green-500 to-emerald-600'} text-white`}>
          <CardContent className="p-6 relative">
            <div className="absolute top-4 right-4 opacity-20">
              <Activity className="h-12 w-12" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-100">Active Brands</p>
                <h3 className="text-3xl font-bold mt-2">{stats.active}</h3>
              </div>
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <CheckCircle className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 text-sm text-green-100">
              <span>{((stats.active / stats.total) * 100).toFixed(0)}% of total</span>
            </div>
          </CardContent>
        </Card>

        <Card className={`border-0 shadow-lg overflow-hidden ${isDark ? 'bg-gradient-to-br from-purple-600 to-indigo-700' : 'bg-gradient-to-br from-purple-500 to-indigo-600'} text-white`}>
          <CardContent className="p-6 relative">
            <div className="absolute top-4 right-4 opacity-20">
              <Smartphone className="h-12 w-12" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-100">Total Devices</p>
                <h3 className="text-3xl font-bold mt-2">{stats.totalDevices}</h3>
              </div>
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <BarChart3 className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 text-sm text-purple-100">
              <span>Across all brands</span>
            </div>
          </CardContent>
        </Card>

        <Card className={`border-0 shadow-lg overflow-hidden ${isDark ? 'bg-gradient-to-br from-orange-600 to-red-700' : 'bg-gradient-to-br from-orange-500 to-red-600'} text-white`}>
          <CardContent className="p-6 relative">
            <div className="absolute top-4 right-4 opacity-20">
              <Target className="h-12 w-12" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-100">Avg. Devices</p>
                <h3 className="text-3xl font-bold mt-2">{stats.avgDevices}</h3>
              </div>
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <TrendingUp className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 text-sm text-orange-100">
              <span>Per brand average</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800/50' : 'bg-white/80'}`}>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <PieChart className="h-5 w-5 text-blue-600" />
              Market Share Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {brands.slice(0, 5).map((brand) => (
                <div key={brand.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={brand.logo} alt={brand.name} className="w-8 h-8 object-contain rounded" />
                    <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`w-24 rounded-full h-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                      <div
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(brand.marketShare / stats.totalMarketShare) * 100}%` }}
                      />
                    </div>
                    <span className={`text-sm font-semibold w-12 text-right ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.marketShare}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800/50' : 'bg-white/80'}`}>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Avg. Popularity</span>
                <div className="flex items-center gap-2">
                  <div className={`w-20 rounded-full h-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    <div
                      className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full"
                      style={{ width: `${stats.avgPopularity}%` }}
                    />
                  </div>
                  <span className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{stats.avgPopularity}%</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Avg. Growth</span>
                <div className="flex items-center gap-2">
                  <div className={`w-20 rounded-full h-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    <div
                      className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full"
                      style={{ width: `${stats.growth}%` }}
                    />
                  </div>
                  <span className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{stats.growth.toFixed(1)}%</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Featured Brands</span>
                <Badge variant="secondary" className={`bg-yellow-100 text-yellow-800 ${isDark ? 'bg-yellow-900/20 text-yellow-300' : ''}`}>
                  <Star className="h-3 w-3 mr-1 fill-current" />
                  {stats.featured}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`border-0 shadow-lg ${isDark ? 'bg-slate-800/50' : 'bg-white/80'}`}>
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
                Add New Brand
              </Button>
              <Button variant="outline" className={`w-full justify-start ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
              <Button variant="outline" className={`w-full justify-start ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                <BarChart4 className="h-4 w-4 mr-2" />
                View Analytics
              </Button>
              <Button variant="outline" className={`w-full justify-start ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                <Settings className="h-4 w-4 mr-2" />
                Manage Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Enhanced Brand Card Component
const BrandCard = ({ brand, selected, onSelect, onView, onEdit, onDuplicate, onDelete, isDark }: {
  brand: any;
  selected: boolean;
  onSelect: (id: string, selected: boolean) => void;
  onView: (brand: any) => void;
  onEdit: (brand: any) => void;
  onDuplicate: (brand: any) => void;
  onDelete: (id: string) => void;
  isDark: boolean;
}) => {
  return (
    <Card className={`border-0 shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden bg-gradient-to-br ${isDark ? 'from-gray-800 to-gray-900' : 'from-white to-gray-50'}`}>
      <CardContent className="p-0">
        <div className="relative">
          {/* Featured Badge */}
          {brand.featured && (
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
              onCheckedChange={(checked) => onSelect(brand.id, checked === true)}
              onClick={(e) => e.stopPropagation()}
              className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2 backdrop-blur-sm`}
            />
          </div>

          {/* Logo Background */}
          <div className={`p-6 bg-gradient-to-br ${isDark ? 'from-gray-800 to-gray-900' : 'from-gray-50 to-gray-100'} flex items-center justify-center h-40 relative overflow-hidden`}>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 group-hover:from-blue-500/10 group-hover:to-purple-500/10 transition-all duration-300"></div>
            <div className={`absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] ${isDark ? 'from-transparent via-transparent to-gray-800/10' : 'from-transparent via-transparent to-white/10'}`}></div>
            <img
              src={brand.logo}
              alt={brand.name}
              className="w-24 h-24 object-contain relative z-10 transition-transform duration-300 group-hover:scale-110"
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Header */}
          <div>
            <div className="flex items-start justify-between mb-2">
              <h3 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-gray-900'} group-hover:text-blue-600 transition-colors line-clamp-1`}>
                {brand.name}
              </h3>
            </div>
            <div className={`flex items-center gap-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              <MapPin className="h-4 w-4" />
              <span>{brand.country}</span>
              <span>•</span>
              <Calendar className="h-4 w-4" />
              <span>{brand.foundedYear}</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <div className={`p-2 ${isDark ? 'bg-blue-900/20' : 'bg-blue-50'} rounded-lg`}>
                <Smartphone className="h-4 w-4 text-blue-600 mx-auto" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Devices</p>
              <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.totalDevices}</p>
            </div>
            <div className="text-center">
              <div className={`p-2 ${isDark ? 'bg-green-900/20' : 'bg-green-50'} rounded-lg`}>
                <TrendingUp className="h-4 w-4 text-green-600 mx-auto" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Popularity</p>
              <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.popularity}%</p>
            </div>
            <div className="text-center">
              <div className={`p-2 ${isDark ? 'bg-purple-900/20' : 'bg-purple-50'} rounded-lg`}>
                <BarChart3 className="h-4 w-4 text-purple-600 mx-auto" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Market</p>
              <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.marketShare}%</p>
            </div>
          </div>

          {/* Performance Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Performance</span>
              <span className={`font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {brand.performance.traffic}%
              </span>
            </div>
            <div className={`w-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2`}>
              <div
                className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${brand.performance.traffic}%` }}
              />
            </div>
          </div>

          {/* Status & Actions */}
          <div className="flex items-center justify-between pt-3 border-t">
            <Badge
              className={
                brand.status === 'active'
                  ? `${isDark ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-700'} border-0`
                  : `${isDark ? 'bg-red-900 text-red-300' : 'bg-red-100 text-red-700'} border-0`
              }
            >
              {brand.status === 'active' ? (
                <><CheckCircle className="h-3 w-3 mr-1" />Active</>
              ) : (
                <><XCircle className="h-3 w-3 mr-1" />Inactive</>
              )}
            </Badge>

            <div className="flex gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 hover:bg-blue-100 hover:text-blue-600"
                      onClick={() => onView(brand)}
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
                      onClick={() => onEdit(brand)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Edit Brand</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 hover:bg-purple-100 hover:text-purple-600"
                      onClick={() => onDuplicate(brand)}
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
                      onClick={() => onDelete(brand.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Delete Brand</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default function EnhancedBrandsManagementPage() {
  const { isDark } = useTheme();
  const [brands, setBrands] = useState(mockBrands);
  const [filteredBrands, setFilteredBrands] = useState(mockBrands);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [filterFeatured, setFilterFeatured] = useState<boolean | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<any>(null);
  const [viewingBrand, setViewingBrand] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    country: '',
    foundedYear: 0,
    website: '',
    description: '',
    status: 'active' as 'active' | 'inactive',
    metaTitle: '',
    metaDescription: '',
    slug: '',
    featured: false,
    popularity: 0,
    marketShare: 0,
    growth: 0,
    revenue: '',
    employeeCount: '',
    headquarters: '',
    socialMedia: { twitter: '', facebook: '', instagram: '' }
  });

  const itemsPerPage = 12;

  // Enhanced filtering and sorting
  useEffect(() => {
    let filtered = brands.filter(brand => {
      const matchesSearch = brand.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        brand.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        brand.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
        brand.headquarters?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === 'all' || brand.status === filterStatus;
      const matchesFeatured = filterFeatured === null || brand.featured === filterFeatured;
      
      return matchesSearch && matchesStatus && matchesFeatured;
    });

    filtered.sort((a, b) => {
      let aValue = a[sortBy as keyof typeof a];
      let bValue = b[sortBy as keyof typeof b];

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredBrands(filtered);
    setCurrentPage(1);
  }, [brands, searchTerm, sortBy, sortOrder, filterStatus, filterFeatured]);

  // Pagination
  const totalPages = Math.ceil(filteredBrands.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedBrands = filteredBrands.slice(startIndex, startIndex + itemsPerPage);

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
      setSelectedBrands(paginatedBrands.map(brand => brand.id));
    } else {
      setSelectedBrands([]);
    }
  };

  const handleSelectBrand = (brandId: string, checked: boolean) => {
    if (checked) {
      setSelectedBrands([...selectedBrands, brandId]);
    } else {
      setSelectedBrands(selectedBrands.filter(id => id !== brandId));
    }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };

  // Enhanced form submission
  const handleFormSubmit = () => {
    if (!formData.name.trim()) return;

    const slug = formData.slug || generateSlug(formData.name);

    if (editingBrand) {
      setBrands(brands.map(brand =>
        brand.id === editingBrand.id
          ? { 
              ...brand, 
              ...formData, 
              slug, 
              updatedAt: new Date().toISOString().split('T')[0],
              performance: brand.performance // Preserve performance data
            }
          : brand
      ));
    } else {
      const newBrand = {
        id: Date.now().toString(),
        ...formData,
        slug,
        totalDevices: 0,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        performance: {
          traffic: Math.floor(Math.random() * 30) + 70,
          engagement: Math.floor(Math.random() * 30) + 65,
          conversion: Math.floor(Math.random() * 30) + 60
        },
        devices: {
          smartphones: 0,
          tablets: 0,
          laptops: 0,
          wearables: 0,
          others: 0
        }
      };
      setBrands([...brands, newBrand]);
    }

    // Reset form
    setFormData({
      name: '',
      logo: '',
      country: '',
      foundedYear: 0,
      website: '',
      description: '',
      status: 'active',
      metaTitle: '',
      metaDescription: '',
      slug: '',
      featured: false,
      popularity: 0,
      marketShare: 0,
      growth: 0,
      revenue: '',
      employeeCount: '',
      headquarters: '',
      socialMedia: { twitter: '', facebook: '', instagram: '' }
    });
    setIsAddDialogOpen(false);
    setEditingBrand(null);
  };

  // Enhanced brand editing
  const handleEditBrand = (brand: any) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name,
      logo: brand.logo,
      country: brand.country,
      foundedYear: brand.foundedYear,
      website: brand.website,
      description: brand.description,
      status: brand.status,
      metaTitle: brand.metaTitle,
      metaDescription: brand.metaDescription,
      slug: brand.slug,
      featured: brand.featured || false,
      popularity: brand.popularity || 0,
      marketShare: brand.marketShare || 0,
      growth: brand.growth || 0,
      revenue: brand.revenue || '',
      employeeCount: brand.employeeCount || '',
      headquarters: brand.headquarters || '',
      socialMedia: brand.socialMedia || { twitter: '', facebook: '', instagram: '' }
    });
    setIsAddDialogOpen(true);
  };

  const handleDeleteBrand = (brandId: string) => {
    const brand = brands.find(b => b.id === brandId);
    if (confirm(`Are you sure you want to delete ${brand?.name}? This action cannot be undone.`)) {
      setBrands(brands.filter(brand => brand.id !== brandId));
    }
  };

  const handleDuplicateBrand = (brand: any) => {
    const newBrand = {
      ...brand,
      id: Date.now().toString(),
      name: `${brand.name} (Copy)`,
      slug: `${brand.slug}-copy`,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };
    setBrands([...brands, newBrand]);
  };

  return (
    <div className={`min-h-screen relative overflow-hidden border-t ${
      isDark
        ? 'bg-slate-900 text-white border-slate-800'
        : 'bg-gradient-to-br from-white via-gray-50 to-gray-100 text-gray-900 border-gray-200'
    }`}>
      <div className="max-w-8xl mx-auto p-6 space-y-6">
        {/* Enhanced Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                <Building className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Brands Management
                </h1>
                <p className={`text-lg mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Manage and analyze smartphone brands with advanced insights
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              className={`border-2 shadow-sm ${isDark ? 'border-slate-700' : 'border-gray-200'}`}
            >
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/50 hover:shadow-xl hover:shadow-blue-500/60 transition-all"
              onClick={() => {
                setEditingBrand(null);
                setFormData({
                  name: '',
                  logo: '',
                  country: '',
                  foundedYear: 0,
                  website: '',
                  description: '',
                  status: 'active',
                  metaTitle: '',
                  metaDescription: '',
                  slug: '',
                  featured: false,
                  popularity: 0,
                  marketShare: 0,
                  growth: 0,
                  revenue: '',
                  employeeCount: '',
                  headquarters: '',
                  socialMedia: { twitter: '', facebook: '', instagram: '' }
                });
                setIsAddDialogOpen(true);
              }}
            >
              <Plus className="h-5 w-5 mr-2" />
              Add New Brand
            </Button>
          </div>
        </div>

        {/* Enhanced Tabs Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className={`grid w-full grid-cols-3 lg:w-auto lg:inline-flex backdrop-blur-sm border p-1 rounded-2xl ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white/50 border-gray-200'}`}>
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
              value="brands"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Building className="h-4 w-4" />
              <span className="hidden lg:inline">Brands</span>
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <PieChart className="h-4 w-4" />
              <span className="hidden lg:inline">Analytics</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <AnalyticsDashboard brands={brands} isDark={isDark} />
          </TabsContent>

          <TabsContent value="brands" className="space-y-6">
            {/* Enhanced Search and Filters */}
            <Card className={`border-0 shadow-lg backdrop-blur-sm ${
              isDark
                ? 'bg-slate-800/50 border-slate-700'
                : 'bg-white/80 border-gray-200'
            }`}>
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
                      <Input
                        placeholder="Search brands by name, country, headquarters..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-12 text-lg border-2 focus:border-blue-500 transition-colors"
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-2 flex-wrap">
                    <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
                      <SelectTrigger className="w-40 h-12 border-2">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Status</SelectItem>
                        <SelectItem value="active" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Active Only</SelectItem>
                        <SelectItem value="inactive" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Inactive Only</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select
                      value={filterFeatured === null ? 'all' : filterFeatured.toString()}
                      onValueChange={(value: string) => setFilterFeatured(value === 'all' ? null : value === 'true')}
                    >
                      <SelectTrigger className="w-40 h-12 border-2">
                        <Star className="h-4 w-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Brands</SelectItem>
                        <SelectItem value="true" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Featured</SelectItem>
                        <SelectItem value="false" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Not Featured</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-48 h-12 border-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <SelectItem value="name" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Name</SelectItem>
                        <SelectItem value="country" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Country</SelectItem>
                        <SelectItem value="totalDevices" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Devices</SelectItem>
                        <SelectItem value="foundedYear" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Year</SelectItem>
                        <SelectItem value="popularity" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Popularity</SelectItem>
                        <SelectItem value="marketShare" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Market Share</SelectItem>
                        <SelectItem value="growth" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sort by Growth</SelectItem>
                      </SelectContent>
                    </Select>

                    <div className={`flex border-2 rounded-xl overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
                      <Button
                        variant={viewMode === 'table' ? 'default' : 'ghost'}
                        size="icon"
                        onClick={() => setViewMode('table')}
                        className={`rounded-none h-12 w-12 ${viewMode === 'table' ? `bg-gradient-to-r from-blue-600 to-indigo-600 text-white ${isDark ? 'shadow-lg shadow-blue-500/30' : 'shadow-lg shadow-blue-500/50'}` : ''}`}
                      >
                        <List className="h-5 w-5" />
                      </Button>
                      <Button
                        variant={viewMode === 'grid' ? 'default' : 'ghost'}
                        size="icon"
                        onClick={() => setViewMode('grid')}
                        className={`rounded-none h-12 w-12 ${viewMode === 'grid' ? `bg-gradient-to-r from-blue-600 to-indigo-600 text-white ${isDark ? 'shadow-lg shadow-blue-500/30' : 'shadow-lg shadow-blue-500/50'}` : ''}`}
                      >
                        <Grid3x3 className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bulk Actions */}
            {selectedBrands.length > 0 && (
              <Card className={`border-0 shadow-lg backdrop-blur-sm ${
                isDark
                  ? 'bg-slate-800/50 border-slate-700 border-l-4 border-l-blue-500'
                  : 'bg-white/80 border-gray-200 border-l-4 border-l-blue-500'
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-600 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-white" />
                      </div>
                      <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {selectedBrands.length} brand{selectedBrands.length > 1 ? 's' : ''} selected
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className="shadow-sm border-2">
                        <Download className="h-4 w-4 mr-2" />
                        Export CSV
                      </Button>
                      <Button variant="outline" onClick={() => setSelectedBrands([])} className="shadow-sm border-2">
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

            {/* Content Area */}
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {paginatedBrands.map((brand) => (
                  <BrandCard
                    key={brand.id}
                    brand={brand}
                    selected={selectedBrands.includes(brand.id)}
                    onSelect={handleSelectBrand}
                    onView={setViewingBrand}
                    onEdit={handleEditBrand}
                    onDuplicate={handleDuplicateBrand}
                    onDelete={handleDeleteBrand}
                    isDark={isDark}
                  />
                ))}
              </div>
            ) : (
              /* Enhanced Table View */
              <Card className={`border-0 shadow-lg overflow-hidden ${
                isDark
                  ? 'bg-slate-800/50 border-slate-700'
                  : 'bg-white/80 border-gray-200'
              }`}>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className={`border-b-2 ${isDark ? 'bg-gradient-to-r from-gray-800 to-gray-900 border-gray-700' : 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200'}`}>
                          <TableHead className="w-12">
                            <Checkbox
                              checked={paginatedBrands.length > 0 && selectedBrands.length === paginatedBrands.length}
                              onCheckedChange={handleSelectAll}
                              className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2`}
                            />
                          </TableHead>
                          <TableHead
                            onClick={() => handleSort('name')}
                            className={`cursor-pointer hover:${isDark ? 'bg-gray-800' : 'bg-gray-100'} transition-colors font-semibold`}
                          >
                            <div className="flex items-center gap-2">
                              Brand
                              {sortBy === 'name' && (
                                <span className="text-blue-600">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                              )}
                            </div>
                          </TableHead>
                          <TableHead className="font-semibold">Country</TableHead>
                          <TableHead
                            onClick={() => handleSort('totalDevices')}
                            className={`cursor-pointer hover:${isDark ? 'bg-gray-800' : 'bg-gray-100'} transition-colors font-semibold`}
                          >
                            <div className="flex items-center gap-2">
                              Devices
                              {sortBy === 'totalDevices' && (
                                <span className="text-blue-600">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                              )}
                            </div>
                          </TableHead>
                          <TableHead className="font-semibold">Performance</TableHead>
                          <TableHead className="font-semibold">Status</TableHead>
                          <TableHead className="font-semibold text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedBrands.map((brand) => (
                          <TableRow key={brand.id} className={`transition-colors border-b ${isDark ? 'hover:bg-gray-800/50 border-gray-800' : 'hover:bg-gray-50 border-gray-100'}`}>
                            <TableCell>
                              <Checkbox
                                checked={selectedBrands.includes(brand.id)}
                                onCheckedChange={(checked) => handleSelectBrand(brand.id, checked as boolean)}
                                className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2`}
                              />
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="relative">
                                  <img
                                    src={brand.logo}
                                    alt={brand.name}
                                    className="w-10 h-10 object-contain rounded-lg border-2 border-gray-200 dark:border-gray-700 p-1"
                                  />
                                  {brand.featured && (
                                    <Star className="h-3 w-3 text-yellow-500 fill-current absolute -top-1 -right-1" />
                                  )}
                                </div>
                                <div>
                                  <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{brand.name}</div>
                                  <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} flex items-center gap-1`}>
                                    <MapPin className="h-3 w-3" />
                                    {brand.headquarters}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Globe className="h-4 w-4 text-gray-400" />
                                <span className="text-sm font-medium">{brand.country}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
                                  <Smartphone className="h-3 w-3 mr-1" />
                                  {brand.totalDevices}
                                </Badge>
                                <span className="text-xs text-gray-500">{brand.growth}% growth</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                                    <div 
                                      className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all" 
                                      style={{ width: `${brand.performance.traffic}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-xs font-medium w-8 text-right">{brand.performance.traffic}%</span>
                                </div>
                                <div className="text-xs text-gray-500">Traffic Score</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={brand.status === 'active' 
                                ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border-0' 
                                : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 border-0'}>
                                {brand.status === 'active' ? (
                                  <><CheckCircle className="h-3 w-3 mr-1" />Active</>
                                ) : (
                                  <><XCircle className="h-3 w-3 mr-1" />Inactive</>
                                )}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center justify-end gap-1">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" onClick={() => setViewingBrand(brand)}>
                                        <Eye className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>View Details</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" onClick={() => handleEditBrand(brand)}>
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Edit Brand</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" onClick={() => handleDeleteBrand(brand.id)}>
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Delete Brand</TooltipContent>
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
            )}

            {/* Enhanced Pagination */}
            {totalPages > 1 && (
              <Card className={`border-0 shadow-lg backdrop-blur-sm ${
                isDark
                  ? 'bg-slate-800/50 border-slate-700'
                  : 'bg-white/80 border-gray-200'
              }`}>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Showing <span className="font-semibold text-gray-900 dark:text-white">{startIndex + 1}</span> to{' '}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {Math.min(startIndex + itemsPerPage, filteredBrands.length)}
                      </span>{' '}
                      of <span className="font-semibold text-gray-900 dark:text-white">{filteredBrands.length}</span> brands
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
                        <ChevronLeft className="h-4 w-4 -ml-3" />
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
                        <ChevronRight className="h-4 w-4 -ml-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Empty State */}
            {filteredBrands.length === 0 && (
              <Card className={`border-0 shadow-lg backdrop-blur-sm ${
                isDark
                  ? 'bg-slate-800/50 border-slate-700'
                  : 'bg-white/80 border-gray-200'
              }`}>
                <CardContent className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                    <Search className="h-10 w-10 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No brands found</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                    {searchTerm ? `No results found for "${searchTerm}". Try adjusting your search terms or filters.` : 'Get started by adding your first brand to the catalog.'}
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSearchTerm('');
                        setFilterStatus('all');
                        setFilterFeatured(null);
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
                      Add First Brand
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="analytics">
            <Card className={`border-0 shadow-lg backdrop-blur-sm ${
              isDark
                ? 'bg-slate-800/50 border-slate-700'
                : 'bg-white/80 border-gray-200'
            }`}>
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <BarChart4 className="h-6 w-6 text-blue-600" />
                  Advanced Analytics
                </CardTitle>
                <CardDescription>
                  Detailed insights and performance metrics for all brands
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BarChart4 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Analytics Dashboard
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Advanced analytics features coming soon...
                  </p>
                  <Button>
                    <Rocket className="h-4 w-4 mr-2" />
                    Explore Features
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Enhanced Add/Edit Brand Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className={`max-w-4xl max-h-[90vh] overflow-y-auto ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                {editingBrand ? 'Edit Brand' : 'Create New Brand'}
              </DialogTitle>
              <DialogDescription>
                {editingBrand ? 'Update brand information and settings' : 'Add a new smartphone brand to your catalog with detailed information'}
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="basic" className="w-full">
              <TabsList className={`grid w-full grid-cols-4 ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-gray-100 border border-gray-200'} p-1 rounded-lg`}>
                <TabsTrigger value="basic" className={`rounded-md data-[state=active]:bg-blue-600 data-[state=active]:text-white`}>Basic Info</TabsTrigger>
                <TabsTrigger value="details" className={`rounded-md data-[state=active]:bg-blue-600 data-[state=active]:text-white`}>Details</TabsTrigger>
                <TabsTrigger value="seo" className={`rounded-md data-[state=active]:bg-blue-600 data-[state=active]:text-white`}>SEO</TabsTrigger>
                <TabsTrigger value="social" className={`rounded-md data-[state=active]:bg-blue-600 data-[state=active]:text-white`}>Social</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-6 pt-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} flex items-center gap-2`}>
                      <Building className="h-4 w-4" />
                      Brand Name <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (!editingBrand) {
                          setFormData(prev => ({ ...prev, slug: generateSlug(e.target.value) }));
                        }
                      }}
                      placeholder="e.g., Apple, Samsung, Google"
                      className={`mt-2 h-12 text-lg ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Country</label>
                    <Select value={formData.country} onValueChange={(value) => setFormData({ ...formData, country: value })}>
                      <SelectTrigger className={`mt-2 h-12 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        {countries.map((country, index) => (
                          <SelectItem key={country} value={country} className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} ${index === countries.length - 1 ? 'last:border-b-0' : ''} transition-all duration-300 cursor-pointer py-1 px-7`}>{country}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Founded Year</label>
                    <Input
                      type="number"
                      value={formData.foundedYear || ''}
                      onChange={(e) => setFormData({ ...formData, foundedYear: parseInt(e.target.value) || 0 })}
                      placeholder="2023"
                      className={`mt-2 h-12 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>

                  <div className="col-span-2">
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Website URL</label>
                    <Input
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      placeholder="https://example.com"
                      className={`mt-2 h-12 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>
                </div>

                {/* Logo Upload Section */}
                <div className="space-y-4">
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} flex items-center gap-2`}>
                    <Image className="h-4 w-4" />
                    Brand Logo
                  </label>
                  <div className={`border-2 border-dashed ${isDark ? 'border-gray-600 bg-gray-800/50' : 'border-gray-300 bg-gray-50'} rounded-xl p-6 hover:border-blue-500 transition-colors`}>
                    {formData.logo ? (
                      <div className="flex items-center space-x-4">
                        <div className="relative">
                          <img src={formData.logo} alt="Logo preview" className={`w-20 h-20 object-contain rounded-lg border-2 p-2 ${isDark ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`} />
                        </div>
                        <div className="flex-1">
                          <Input
                            value={formData.logo}
                            onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                            placeholder="Logo URL"
                            className={`${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                          />
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setFormData({ ...formData, logo: '' })}
                          className="hover:bg-red-100 hover:text-red-600"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center">
                        <Upload className="h-10 w-10 mx-auto text-gray-400 mb-3" />
                        <p className={`text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Upload brand logo</p>
                        <p className="text-xs text-gray-500 mb-3">PNG, JPG, SVG up to 2MB</p>
                        <Input
                          value={formData.logo}
                          onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                          placeholder="Or paste logo URL"
                          className={`mt-2 ${isDark ? 'bg-gray-900 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                  />
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Brand Description</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Provide a detailed description of the brand, its history, and key products..."
                    rows={4}
                    className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>{formData.description.length} characters</span>
                    <span>Recommended: 150-300 characters</span>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="details" className="space-y-6 pt-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Popularity Score (0-100)</label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.popularity || ''}
                      onChange={(e) => setFormData({ ...formData, popularity: parseInt(e.target.value) || 0 })}
                      placeholder="85"
                      className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Market Share (%)</label>
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={formData.marketShare || ''}
                      onChange={(e) => setFormData({ ...formData, marketShare: parseFloat(e.target.value) || 0 })}
                      placeholder="15.5"
                      className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Growth Rate (%)</label>
                    <Input
                      type="number"
                      step="0.1"
                      value={formData.growth || ''}
                      onChange={(e) => setFormData({ ...formData, growth: parseFloat(e.target.value) || 0 })}
                      placeholder="12.5"
                      className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Annual Revenue</label>
                    <Input
                      value={formData.revenue}
                      onChange={(e) => setFormData({ ...formData, revenue: e.target.value })}
                      placeholder="383.29B"
                      className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Employee Count</label>
                    <Input
                      value={formData.employeeCount}
                      onChange={(e) => setFormData({ ...formData, employeeCount: e.target.value })}
                      placeholder="164,000"
                      className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Headquarters</label>
                    <Input
                      value={formData.headquarters}
                      onChange={(e) => setFormData({ ...formData, headquarters: e.target.value })}
                      placeholder="Cupertino, California"
                      className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Status</label>
                    <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                      <SelectTrigger className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <SelectItem value="active" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            Active
                          </div>
                        </SelectItem>
                        <SelectItem value="inactive" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>
                          <div className="flex items-center gap-2">
                            <XCircle className="h-4 w-4 text-red-500" />
                            Inactive
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2 pt-6">
                    <Switch
                      id="featured"
                      checked={formData.featured}
                      onCheckedChange={(checked: boolean) => setFormData({ ...formData, featured: checked })}
                   className={`${isDark ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`} 
                    />
                    <label
                      htmlFor="featured"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2"
                    >
                      <Star className="h-4 w-4 text-yellow-500" />
                      Featured Brand
                    </label>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="seo" className="space-y-6 pt-6">
                <div className="space-y-4">
                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Meta Title</label>
                    <Input
                      value={formData.metaTitle}
                      onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                      placeholder="Optimized title for search engines (50-60 characters)"
                      className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>{formData.metaTitle.length}/60 characters</span>
                      <span className={formData.metaTitle.length > 60 ? 'text-red-500' : 'text-green-500'}>
                        {formData.metaTitle.length > 60 ? 'Too long' : 'Good'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Meta Description</label>
                    <Textarea
                      value={formData.metaDescription}
                      onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                      placeholder="Brief description for search results (120-160 characters)"
                      rows={3}
                      className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>{formData.metaDescription.length}/160 characters</span>
                      <span className={formData.metaDescription.length > 160 ? 'text-red-500' : 'text-green-500'}>
                        {formData.metaDescription.length > 160 ? 'Too long' : 'Good'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>URL Slug</label>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-sm text-gray-500">/brands/</span>
                      <Input
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        placeholder="url-friendly-slug"
                        className={`${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Auto-generated from brand name. Use lowercase and hyphens only.</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="social" className="space-y-6 pt-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} flex items-center gap-2`}>
                      <span>🐦</span>
                      Twitter Handle
                    </label>
                    <Input
                      value={formData.socialMedia.twitter}
                      onChange={(e) => setFormData({
                        ...formData,
                        socialMedia: { ...formData.socialMedia, twitter: e.target.value }
                      })}
                      placeholder="username"
                      className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>

                  <div>
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} flex items-center gap-2`}>
                      <span>📘</span>
                      Facebook Page
                    </label>
                    <Input
                      value={formData.socialMedia.facebook}
                      onChange={(e) => setFormData({
                        ...formData,
                        socialMedia: { ...formData.socialMedia, facebook: e.target.value }
                      })}
                      placeholder="pagename"
                      className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>

                  <div className="col-span-2">
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} flex items-center gap-2`}>
                      <span>📷</span>
                      Instagram Handle
                    </label>
                    <Input
                      value={formData.socialMedia.instagram}
                      onChange={(e) => setFormData({
                        ...formData,
                        socialMedia: { ...formData.socialMedia, instagram: e.target.value }
                      })}
                      placeholder="username"
                      className={`mt-2 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleFormSubmit} 
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg"
                disabled={!formData.name.trim()}
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {editingBrand ? 'Update Brand' : 'Create Brand'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Enhanced View Brand Dialog */}
        <Dialog open={!!viewingBrand} onOpenChange={() => setViewingBrand(null)}>
          <DialogContent className={`max-w-4xl ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
            {viewingBrand && (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-4">
                    <img src={viewingBrand.logo} alt={viewingBrand.name} className={`w-20 h-20 object-contain rounded-2xl border-4 p-3 ${isDark ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`} />
                    <div className="flex-1">
                      <DialogTitle className="text-3xl">{viewingBrand.name}</DialogTitle>
                      <DialogDescription className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {viewingBrand.country}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Founded {viewingBrand.foundedYear}
                        </div>
                        <div className="flex items-center gap-1">
                          <Building className="h-4 w-4" />
                          {viewingBrand.headquarters}
                        </div>
                      </DialogDescription>
                    </div>
                    {viewingBrand.featured && (
                      <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 text-sm py-2 px-3">
                        <Crown className="h-4 w-4 mr-1 fill-current" />
                        Featured
                      </Badge>
                    )}
                  </div>
                </DialogHeader>

                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className={`grid w-full grid-cols-4 ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-gray-100 border border-gray-200'} p-1 rounded-lg`}>
                    <TabsTrigger value="overview" className={`rounded-md data-[state=active]:bg-blue-600 data-[state=active]:text-white`}>Overview</TabsTrigger>
                    <TabsTrigger value="performance" className={`rounded-md data-[state=active]:bg-blue-600 data-[state=active]:text-white`}>Performance</TabsTrigger>
                    <TabsTrigger value="devices" className={`rounded-md data-[state=active]:bg-blue-600 data-[state=active]:text-white`}>Devices</TabsTrigger>
                    <TabsTrigger value="details" className={`rounded-md data-[state=active]:bg-blue-600 data-[state=active]:text-white`}>Details</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-6 pt-6">
                    <div>
                      <h3 className="font-semibold text-lg mb-3">Description</h3>
                      <p className={`leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{viewingBrand.description}</p>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white' : 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200'}`}>
                        <CardContent className="p-4 text-center">
                          <Smartphone className={`h-8 w-8 mx-auto mb-2 ${isDark ? 'text-blue-200' : 'text-blue-600'}`} />
                          <p className="text-2xl font-bold">{viewingBrand.totalDevices}</p>
                          <p className={`text-sm ${isDark ? 'text-blue-200' : 'text-gray-600'}`}>Total Devices</p>
                        </CardContent>
                      </Card>
                      <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-green-600 to-emerald-700 text-white' : 'bg-gradient-to-br from-green-50 to-green-100 border-green-200'}`}>
                        <CardContent className="p-4 text-center">
                          <TrendingUp className={`h-8 w-8 mx-auto mb-2 ${isDark ? 'text-green-200' : 'text-green-600'}`} />
                          <p className="text-2xl font-bold">{viewingBrand.popularity}%</p>
                          <p className={`text-sm ${isDark ? 'text-green-200' : 'text-gray-600'}`}>Popularity</p>
                        </CardContent>
                      </Card>
                      <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-purple-600 to-indigo-700 text-white' : 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200'}`}>
                        <CardContent className="p-4 text-center">
                          <BarChart3 className={`h-8 w-8 mx-auto mb-2 ${isDark ? 'text-purple-200' : 'text-purple-600'}`} />
                          <p className="text-2xl font-bold">{viewingBrand.marketShare}%</p>
                          <p className={`text-sm ${isDark ? 'text-purple-200' : 'text-gray-600'}`}>Market Share</p>
                        </CardContent>
                      </Card>
                      <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-orange-600 to-red-700 text-white' : 'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200'}`}>
                        <CardContent className="p-4 text-center">
                          <Zap className={`h-8 w-8 mx-auto mb-2 ${isDark ? 'text-orange-200' : 'text-orange-600'}`} />
                          <p className="text-2xl font-bold">{viewingBrand.growth}%</p>
                          <p className={`text-sm ${isDark ? 'text-orange-200' : 'text-gray-600'}`}>Growth</p>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="performance" className="space-y-6 pt-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Traffic Performance</span>
                        <span className="font-semibold text-blue-600">{viewingBrand.performance.traffic}%</span>
                      </div>
                      <div className={`w-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-3 overflow-hidden`}>
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${viewingBrand.performance.traffic}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>User Engagement</span>
                        <span className="font-semibold text-green-600">{viewingBrand.performance.engagement}%</span>
                      </div>
                      <div className={`w-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-3 overflow-hidden`}>
                        <div
                          className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${viewingBrand.performance.engagement}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Conversion Rate</span>
                        <span className="font-semibold text-purple-600">{viewingBrand.performance.conversion}%</span>
                      </div>
                      <div className={`w-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-3 overflow-hidden`}>
                        <div
                          className="bg-gradient-to-r from-purple-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${viewingBrand.performance.conversion}%` }}
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="devices" className="space-y-6 pt-6">
                    <div className="grid grid-cols-2 gap-4">
                      <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white' : 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200'}`}>
                        <CardContent className="p-4 text-center">
                          <Smartphone className={`h-6 w-6 mx-auto mb-2 ${isDark ? 'text-blue-200' : 'text-blue-600'}`} />
                          <p className="text-xl font-bold">{viewingBrand.devices.smartphones}</p>
                          <p className={`text-sm ${isDark ? 'text-blue-200' : 'text-gray-600'}`}>Smartphones</p>
                        </CardContent>
                      </Card>
                      <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-green-600 to-emerald-700 text-white' : 'bg-gradient-to-br from-green-50 to-green-100 border-green-200'}`}>
                        <CardContent className="p-4 text-center">
                          <Smartphone className={`h-6 w-6 mx-auto mb-2 ${isDark ? 'text-green-200' : 'text-green-600'}`} />
                          <p className="text-xl font-bold">{viewingBrand.devices.tablets}</p>
                          <p className={`text-sm ${isDark ? 'text-green-200' : 'text-gray-600'}`}>Tablets</p>
                        </CardContent>
                      </Card>
                      <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-purple-600 to-indigo-700 text-white' : 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200'}`}>
                        <CardContent className="p-4 text-center">
                          <Smartphone className={`h-6 w-6 mx-auto mb-2 ${isDark ? 'text-purple-200' : 'text-purple-600'}`} />
                          <p className="text-xl font-bold">{viewingBrand.devices.laptops}</p>
                          <p className={`text-sm ${isDark ? 'text-purple-200' : 'text-gray-600'}`}>Laptops</p>
                        </CardContent>
                      </Card>
                      <Card className={`border-0 shadow-lg ${isDark ? 'bg-gradient-to-br from-orange-600 to-red-700 text-white' : 'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200'}`}>
                        <CardContent className="p-4 text-center">
                          <Smartphone className={`h-6 w-6 mx-auto mb-2 ${isDark ? 'text-orange-200' : 'text-orange-600'}`} />
                          <p className="text-xl font-bold">{viewingBrand.devices.wearables}</p>
                          <p className={`text-sm ${isDark ? 'text-orange-200' : 'text-gray-600'}`}>Wearables</p>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="details" className="space-y-6 pt-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div className={`p-4 rounded-lg border ${isDark ? 'bg-slate-600 border-slate-500' : 'bg-white border-gray-200'}`}>
                        <h4 className={`font-medium text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Website</h4>
                        <a href={viewingBrand.website} target="_blank" rel="noopener noreferrer" className={`hover:underline text-sm flex items-center gap-2 ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}>
                          {viewingBrand.website} <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                      <div className={`p-4 rounded-lg border ${isDark ? 'bg-slate-600 border-slate-500' : 'bg-white border-gray-200'}`}>
                        <h4 className={`font-medium text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Status</h4>
                        <Badge className={viewingBrand.status === 'active'
                          ? `${isDark ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-700'} border-0`
                          : `${isDark ? 'bg-red-900 text-red-300' : 'bg-red-100 text-red-700'} border-0`}>
                          {viewingBrand.status}
                        </Badge>
                      </div>
                      <div className={`p-4 rounded-lg border ${isDark ? 'bg-slate-600 border-slate-500' : 'bg-white border-gray-200'}`}>
                        <h4 className={`font-medium text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>URL Slug</h4>
                        <code className={`text-sm px-3 py-2 rounded-lg font-mono block ${isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-100 text-gray-800'}`}>/brands/{viewingBrand.slug}</code>
                      </div>
                      <div className={`p-4 rounded-lg border ${isDark ? 'bg-slate-600 border-slate-500' : 'bg-white border-gray-200'}`}>
                        <h4 className={`font-medium text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Annual Revenue</h4>
                        <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{viewingBrand.revenue}</p>
                      </div>
                      <div className={`p-4 rounded-lg border ${isDark ? 'bg-slate-600 border-slate-500' : 'bg-white border-gray-200'}`}>
                        <h4 className={`font-medium text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Employees</h4>
                        <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{viewingBrand.employeeCount}</p>
                      </div>
                      <div className={`p-4 rounded-lg border ${isDark ? 'bg-slate-600 border-slate-500' : 'bg-white border-gray-200'}`}>
                        <h4 className={`font-medium text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Social Media</h4>
                        <div className="flex gap-2 flex-wrap">
                          {viewingBrand.socialMedia.twitter && (
                            <Badge variant="outline" className={`text-xs ${isDark ? 'border-slate-600 text-gray-300' : 'border-gray-300 text-gray-700'}`}>
                              𝕏 @{viewingBrand.socialMedia.twitter}
                            </Badge>
                          )}
                          {viewingBrand.socialMedia.instagram && (
                            <Badge variant="outline" className={`text-xs ${isDark ? 'border-slate-600 text-gray-300' : 'border-gray-300 text-gray-700'}`}>
                              📷 @{viewingBrand.socialMedia.instagram}
                            </Badge>
                          )}
                          {viewingBrand.socialMedia.facebook && (
                            <Badge variant="outline" className={`text-xs ${isDark ? 'border-slate-600 text-gray-300' : 'border-gray-300 text-gray-700'}`}>
                              📘 @{viewingBrand.socialMedia.facebook}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex gap-3 pt-6 border-t">
                  <Button 
                    onClick={() => {
                      handleEditBrand(viewingBrand);
                      setViewingBrand(null);
                    }} 
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Brand
                  </Button>
                  <Button variant="outline" onClick={() => window.open(viewingBrand.website, '_blank')}>
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Visit Website
                  </Button>
                  <Button variant="outline" onClick={() => handleDuplicateBrand(viewingBrand)}>
                    <Copy className="h-4 w-4 mr-2" />
                    Duplicate
                  </Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
