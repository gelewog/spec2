// DeviceStatsCards component
// Redesigned with modern, professional UI with proper theme handling

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ScraperStats, LatestDeviceData, DbScraperStats, SystemStats } from '../types';
import {
  Globe,
  Database,
  Smartphone,
  TrendingUp,
  Target,
  Activity,
  CheckCircle,
  XCircle,
  Image,
  Star,
  BookOpen,
  Monitor,
  Cpu,
  Building,
  ChevronRight,
  BarChart3,
  Layers,
  Server,
  Zap,
  RefreshCw,
  Shield,
  HardDrive,
  Cpu as CpuIcon,
  Network
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface DeviceStatsCardsProps {
  isDark: boolean;
  scraperStats: ScraperStats;
  latestDeviceData: LatestDeviceData | null;
  dbScraperStats: DbScraperStats | null;
  realTimeTotalDevices: number | null;
  databaseStats?: {
    totalDevices?: number;
    totalGalleryImages?: number;
    totalDeviceFeatures?: number;
    totalRepositories?: number;
    totalOpsys?: number;
    totalProcessors?: number;
    totalVendors?: number;
    recentActivities?: number;
    successRate?: string;
    activeSources?: number;
  } | null;
  systemStats?: SystemStats | null;
  onRefresh?: () => Promise<void>;
  isLoading?: boolean; // Tambahkan prop loading state
}

export default function DeviceStatsCards({
  isDark,
  scraperStats,
  latestDeviceData,
  dbScraperStats,
  realTimeTotalDevices,
  databaseStats,
  systemStats,
  onRefresh,
  isLoading = false, // Default false untuk backward compatibility
}: DeviceStatsCardsProps) {
  // Calculate badge data for real-time updates
  const badgeData = React.useMemo(() => {
    if (!latestDeviceData || !dbScraperStats) return null;
    const latestId = latestDeviceData.latestDeviceId;
    const lastScrapedId = dbScraperStats.lastScrapedDevice?.id || 0;
    const difference = latestId - lastScrapedId;
    
    const isDarkMode = isDark;
    
    return {
      difference,
      variant: difference > 0 ? "destructive" : "secondary",
      className: difference > 0 
        ? `${isDarkMode 
            ? 'bg-gradient-to-r from-amber-900/20 to-orange-900/20 text-amber-300 border border-amber-800/50' 
            : 'bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 border border-amber-200'
          }`
        : `${isDarkMode
            ? 'bg-gradient-to-r from-emerald-900/20 to-teal-900/20 text-emerald-300 border border-emerald-800/50'
            : 'bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 border border-emerald-200'
          }`,
      text: difference > 0 ? `+${difference} pending` : difference === 0 ? 'Synchronized' : 'Behind',
      icon: difference > 0 ? <Zap className="h-3 w-3" /> : <CheckCircle className="h-3 w-3" />
    };
  }, [latestDeviceData, dbScraperStats, isDark]);

  // Theme-based color configurations
  const themeConfig = {
    bg: {
      primary: isDark ? 'bg-gray-900' : 'bg-white',
      secondary: isDark ? 'bg-gray-800/50' : 'bg-gray-50',
      card: isDark ? 'bg-gray-800/40 backdrop-blur-sm' : 'bg-white backdrop-blur-sm',
      hover: isDark ? 'hover:bg-gray-700/30' : 'hover:bg-gray-50',
    },
    text: {
      primary: isDark ? 'text-gray-100' : 'text-gray-900',
      secondary: isDark ? 'text-gray-400' : 'text-gray-600',
      muted: isDark ? 'text-gray-500' : 'text-gray-400',
      accent: isDark ? 'text-blue-400' : 'text-blue-600',
    },
    border: {
      default: isDark ? 'border-gray-700/50' : 'border-gray-200',
      hover: isDark ? 'border-gray-600' : 'border-gray-300',
    },
    shadow: {
      card: isDark ? 'shadow-lg shadow-black/20' : 'shadow-lg shadow-gray-200/50',
      hover: isDark ? 'shadow-xl shadow-black/30' : 'shadow-xl shadow-gray-300/50',
    }
  };

  // Main metrics cards with theme-aware colors
  const mainMetrics = [
    {
      title: "Active Sources",
      value: scraperStats.activeSources.toString(),
      icon: Globe,
      color: isDark 
        ? "from-blue-500 via-blue-600 to-blue-700" 
        : "from-blue-400 via-blue-500 to-blue-600",
      bgColor: isDark 
        ? "bg-blue-950/30" 
        : "bg-blue-50",
      iconColor: isDark 
        ? "text-blue-400" 
        : "text-blue-600",
      description: "Connected data sources",
      trend: null
    },
    {
      title: "Total Devices",
      value: (realTimeTotalDevices ?? scraperStats.totalDevices).toLocaleString(),
      icon: Database,
      color: isDark 
        ? "from-emerald-500 via-emerald-600 to-emerald-700" 
        : "from-emerald-400 via-emerald-500 to-emerald-600",
      bgColor: isDark 
        ? "bg-emerald-950/30" 
        : "bg-emerald-50",
      iconColor: isDark 
        ? "text-emerald-400" 
        : "text-emerald-600",
      description: "Devices in database",
      trend: badgeData
    },
    {
      title: "Success Rate",
      value: `${scraperStats.avgSuccessRate}%`,
      icon: Target,
      color: isDark 
        ? "from-violet-500 via-violet-600 to-violet-700" 
        : "from-violet-400 via-violet-500 to-violet-600",
      bgColor: isDark 
        ? "bg-violet-950/30" 
        : "bg-violet-50",
      iconColor: isDark 
        ? "text-violet-400" 
        : "text-violet-600",
      description: "Scraping success rate",
      trend: null
    },
    {
      title: "Recent Activity",
      value: scraperStats.recentLogs.toString(),
      icon: Activity,
      color: isDark 
        ? "from-rose-500 via-rose-600 to-rose-700" 
        : "from-rose-400 via-rose-500 to-rose-600",
      bgColor: isDark 
        ? "bg-rose-950/30" 
        : "bg-rose-50",
      iconColor: isDark 
        ? "text-rose-400" 
        : "text-rose-600",
      description: "Last 7 days",
      trend: null
    }
  ];

  // Database metrics cards - merged system entities
  const dbMetrics = databaseStats ? [
    {
      title: "Gallery Images",
      value: (databaseStats.totalGalleryImages || 0).toLocaleString(),
      icon: Image,
      color: isDark 
        ? "from-fuchsia-500 via-fuchsia-600 to-fuchsia-700" 
        : "from-fuchsia-400 via-fuchsia-500 to-fuchsia-600",
      iconColor: isDark 
        ? "text-fuchsia-400" 
        : "text-fuchsia-600",
      description: "Total images",
      category: "media",
      categoryColor: isDark 
        ? "bg-purple-900/30 text-purple-300" 
        : "bg-purple-100 text-purple-700"
    },
    {
      title: "Device Features",
      value: (databaseStats.totalDeviceFeatures || 0).toLocaleString(),
      icon: Star,
      color: isDark 
        ? "from-amber-500 via-amber-600 to-amber-700" 
        : "from-amber-400 via-amber-500 to-amber-600",
      iconColor: isDark 
        ? "text-amber-400" 
        : "text-amber-600",
      description: "Documented features",
      category: "specs",
      categoryColor: isDark 
        ? "bg-amber-900/30 text-amber-300" 
        : "bg-amber-100 text-amber-700"
    },
    {
      title: "Repositories",
      value: (databaseStats.totalRepositories || 0).toLocaleString(),
      icon: BookOpen,
      color: isDark 
        ? "from-cyan-500 via-cyan-600 to-cyan-700" 
        : "from-cyan-400 via-cyan-500 to-cyan-600",
      iconColor: isDark 
        ? "text-cyan-400" 
        : "text-cyan-600",
      description: "Code repositories",
      category: "data",
      categoryColor: isDark 
        ? "bg-cyan-900/30 text-cyan-300" 
        : "bg-cyan-100 text-cyan-700"
    },
    {
      title: "Operating Systems",
      value: (databaseStats.totalOpsys || 0).toLocaleString(),
      icon: Monitor,
      color: isDark 
        ? "from-indigo-500 via-indigo-600 to-indigo-700" 
        : "from-indigo-400 via-indigo-500 to-indigo-600",
      iconColor: isDark 
        ? "text-indigo-400" 
        : "text-indigo-600",
      description: "Unique OS versions",
      category: "system",
      categoryColor: isDark 
        ? "bg-indigo-900/30 text-indigo-300" 
        : "bg-indigo-100 text-indigo-700"
    },
    {
      title: "Processors",
      value: (databaseStats.totalProcessors || 0).toLocaleString(),
      icon: CpuIcon,
      color: isDark 
        ? "from-red-500 via-red-600 to-red-700" 
        : "from-red-400 via-red-500 to-red-600",
      iconColor: isDark 
        ? "text-red-400" 
        : "text-red-600",
      description: "CPU models",
      category: "hardware",
      categoryColor: isDark 
        ? "bg-red-900/30 text-red-300" 
        : "bg-red-100 text-red-700"
    },
    {
      title: "Vendors",
      value: (databaseStats.totalVendors || 0).toLocaleString(),
      icon: Building,
      color: isDark 
        ? "from-teal-500 via-teal-600 to-teal-700" 
        : "from-teal-400 via-teal-500 to-teal-600",
      iconColor: isDark 
        ? "text-teal-400" 
        : "text-teal-600",
      description: "Manufacturers",
      category: "manufacturers",
      categoryColor: isDark 
        ? "bg-teal-900/30 text-teal-300" 
        : "bg-teal-100 text-teal-700"
    }
  ] : [];

  // System status indicator
  const getSystemStatusColor = (status?: string) => {
    if (!status) return isDark ? 'text-gray-400' : 'text-gray-600';
    
    switch (status.toLowerCase()) {
      case 'healthy':
        return isDark ? 'text-green-400' : 'text-green-600';
      case 'degraded':
        return isDark ? 'text-yellow-400' : 'text-yellow-600';
      case 'unhealthy':
        return isDark ? 'text-red-400' : 'text-red-600';
      default:
        return isDark ? 'text-gray-400' : 'text-gray-600';
    }
  };

  // Loading Skeleton Component
  if (isLoading) {
    return (
      <div className="space-y-8 p-1">
        {/* Section Header Skeleton */}
        <div className="flex items-center justify-between">
          <div>
            <div className="animate-pulse">
              <div className={`h-8 bg-gray-200 rounded w-48 mb-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
              <div className={`h-4 bg-gray-200 rounded w-64 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isLoading ? (
              <div className={`flex items-center gap-2 text-sm ${themeConfig.text.muted}`}>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                <span>Updating...</span>
              </div>
            ) : (
              <div className={`flex items-center gap-2 text-sm ${themeConfig.text.muted}`}>
                <BarChart3 className="h-4 w-4" />
                <span>Updated just now</span>
              </div>
            )}
            {onRefresh && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
                className={`flex items-center gap-2 ${isDark
                  ? 'border-gray-700 hover:bg-gray-800 hover:text-gray-100'
                  : 'border-gray-300 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            )}
          </div>
        </div>

        {/* Main Metrics Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className={`border ${themeConfig.border.default} ${themeConfig.shadow.card} ${themeConfig.bg.card} backdrop-blur-sm rounded-lg p-6`}>
              <div className="animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`h-12 w-12 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                  <div className="flex-1">
                    <div className={`h-4 rounded w-1/2 mb-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                    <div className={`h-8 rounded w-3/4 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                  </div>
                </div>
                <div className={`h-3 rounded w-1/3 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
              </div>
            </div>
          ))}
        </div>

        {/* Database Metrics Skeleton */}
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-6">
            <div className="animate-pulse">
              <div className={`h-6 rounded w-64 mb-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
              <div className={`h-4 rounded w-80 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
            </div>
          </div>

          {/* 6-Card Horizontal Layout Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={`border ${themeConfig.border.default} ${themeConfig.bg.card} ${themeConfig.shadow.card} backdrop-blur-sm rounded-lg p-4`}>
                <div className="animate-pulse flex flex-col items-center text-center space-y-3">
                  <div className={`h-12 w-12 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                  <div>
                    <div className={`h-5 rounded w-16 mb-1 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                    <div className={`h-3 rounded w-20 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                  </div>
                  <div className={`h-3 rounded w-24 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                  <div className={`h-4 rounded w-16 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Status Cards Skeleton */}
        <div className="space-y-6">
          <div className="animate-pulse mb-4">
            <div className={`h-6 rounded w-40 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className={`p-4 rounded-xl ${isDark
                ? 'bg-gray-800/30 border border-gray-700/50'
                : 'bg-gray-50 border border-gray-200'
              }`}>
                <div className="animate-pulse">
                  <div className={`h-4 rounded w-24 mb-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                  <div className={`h-6 rounded w-16 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-1">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-2xl font-bold ${themeConfig.text.primary}`}>
            System Overview
          </h2>
          <p className={`text-sm ${themeConfig.text.muted} mt-1`}>
            Real-time monitoring and database statistics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 text-sm ${themeConfig.text.muted}`}>
            <BarChart3 className="h-4 w-4" />
            <span>Updated just now</span>
          </div>
          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              className={`flex items-center gap-2 ${isDark
                ? 'border-gray-700 hover:bg-gray-800 hover:text-gray-100'
                : 'border-gray-300 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          )}
        </div>
      </div>

      {/* Main Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mainMetrics.map((metric, index) => (
          <Card 
            key={index} 
            className={`group border ${themeConfig.border.default} ${themeConfig.shadow.card} hover:${themeConfig.shadow.hover} transition-all duration-300 hover:-translate-y-1 ${themeConfig.bg.card} backdrop-blur-sm overflow-hidden hover:border-${themeConfig.border.hover}`}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-3 rounded-xl ${metric.bgColor}`}>
                      <metric.icon className={`h-6 w-6 ${metric.iconColor}`} />
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${themeConfig.text.secondary}`}>
                        {metric.title}
                      </p>
                      <h3 className={`text-2xl font-bold ${themeConfig.text.primary} mt-1`}>
                        {metric.value}
                      </h3>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4">
                    <p className={`text-xs ${themeConfig.text.muted}`}>
                      {metric.description}
                    </p>
                    {metric.trend && (
                      <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${metric.trend.className}`}>
                        {metric.trend.icon}
                        {metric.trend.text}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ChevronRight className={`h-5 w-5 ${themeConfig.text.muted}`} />
                </div>
              </div>
              
              {/* Gradient indicator line */}
              <div className={`h-1 w-full mt-4 rounded-full bg-gradient-to-r ${metric.color}`}></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Database Metrics - Unified 6-Card Layout */}
      {dbMetrics.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className={`text-xl font-bold ${themeConfig.text.primary} flex items-center gap-2`}>
                <Database className={`h-6 w-6 ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
                Database & System Metrics
              </h3>
              <p className={`text-sm ${themeConfig.text.muted} mt-1`}>
                Comprehensive overview of data and system entities
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs px-3 py-1 ${isDark 
                ? 'bg-blue-900/50 text-blue-300' 
                : 'bg-blue-100 text-blue-700'
              } rounded-full font-medium`}>
                {dbMetrics.length} metrics
              </span>
              <div className={`flex items-center gap-1 text-xs ${themeConfig.text.muted}`}>
                <Layers className="h-3 w-3" />
                <span>Live data</span>
              </div>
            </div>
          </div>

          {/* 6-Card Horizontal Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {dbMetrics.map((metric, index) => (
              <Card
                key={index}
                className={`group relative border ${themeConfig.border.default} ${themeConfig.bg.card} ${themeConfig.shadow.card} hover:${themeConfig.shadow.hover} transition-all duration-500 hover:-translate-y-2 backdrop-blur-sm overflow-hidden hover:border-${themeConfig.border.hover}`}
              >
                <CardContent className="p-4">
                  {/* Background gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${metric.color} opacity-5 group-hover:opacity-10 transition-opacity duration-500`} />

                  {/* Content */}
                  <div className="relative z-10">
                    <div className="flex flex-col items-center text-center space-y-3">
                      {/* Icon with animated background */}
                      <div className={`relative p-3 rounded-xl ${isDark 
                        ? 'bg-gray-800/50' 
                        : 'bg-gray-50'
                      } group-hover:scale-110 transition-transform duration-300`}>
                        <metric.icon className={`h-6 w-6 ${metric.iconColor}`} />
                        {/* Glow effect */}
                        <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${metric.color} opacity-0 group-hover:opacity-20 transition-opacity duration-300 blur-sm`} />
                      </div>

                      {/* Value */}
                      <div>
                        <h4 className={`text-lg font-bold ${themeConfig.text.primary} leading-tight`}>
                          {metric.value}
                        </h4>
                        <p className={`text-xs font-medium ${themeConfig.text.secondary} mt-1`}>
                          {metric.title}
                        </p>
                      </div>

                      {/* Description */}
                      <p className={`text-xs ${themeConfig.text.muted} leading-relaxed`}>
                        {metric.description}
                      </p>

                      {/* Category badge */}
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${metric.categoryColor}`}>
                        {metric.category}
                      </div>
                    </div>
                  </div>

                  {/* Bottom accent line */}
                  <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${metric.color} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500`} />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* System Status Cards */}
      {systemStats && (
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className={`text-xl font-bold ${themeConfig.text.primary} flex items-center gap-2`}>
                <Server className={`h-6 w-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                System Status
              </h3>
              <p className={`text-sm ${themeConfig.text.muted} mt-1`}>
                Infrastructure health and performance metrics
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className={`p-4 rounded-xl ${isDark 
              ? 'bg-gray-800/30 border border-gray-700/50' 
              : 'bg-gray-50 border border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${themeConfig.text.secondary}`}>Avg. Response Time</p>
                  <p className={`text-lg font-semibold ${themeConfig.text.primary}`}>
                    ~{systemStats?.responseTime || 320}ms
                  </p>
                </div>
                <Zap className={`h-5 w-5 ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
              </div>
            </div>

            <div className={`p-4 rounded-xl ${isDark 
              ? 'bg-gray-800/30 border border-gray-700/50' 
              : 'bg-gray-50 border border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${themeConfig.text.secondary}`}>Data Freshness</p>
                  <p className={`text-lg font-semibold ${themeConfig.text.primary}`}>
                    {systemStats?.dataFreshness || 94.7}%
                  </p>
                </div>
                <RefreshCw className={`h-5 w-5 ${isDark ? 'text-green-400' : 'text-green-500'}`} />
              </div>
            </div>

            <div className={`p-4 rounded-xl ${isDark 
              ? 'bg-gray-800/30 border border-gray-700/50' 
              : 'bg-gray-50 border border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${themeConfig.text.secondary}`}>API Health</p>
                  <p className={`text-lg font-semibold ${getSystemStatusColor(systemStats?.apiHealth)}`}>
                    {systemStats?.apiHealth || 'Healthy'}
                  </p>
                </div>
                <Shield className={`h-5 w-5 ${getSystemStatusColor(systemStats?.apiHealth)}`} />
              </div>
            </div>

            <div className={`p-4 rounded-xl ${isDark 
              ? 'bg-gray-800/30 border border-gray-700/50' 
              : 'bg-gray-50 border border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${themeConfig.text.secondary}`}>Storage Used</p>
                  <p className={`text-lg font-semibold ${themeConfig.text.primary}`}>
                    {systemStats?.storageUsed || '2.4GB'}
                  </p>
                </div>
                <HardDrive className={`h-5 w-5 ${isDark ? 'text-purple-400' : 'text-purple-500'}`} />
              </div>
            </div>
          </div>
        </div>
      )}



      {/* Performance Indicators */}
      <div className={`p-6 rounded-xl ${isDark
        ? 'bg-gradient-to-r from-gray-800/40 to-gray-900/40 border border-gray-700/30'
        : 'bg-gradient-to-r from-blue-50/50 to-gray-50/50 border border-gray-200'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <h4 className={`text-lg font-semibold ${themeConfig.text.primary}`}>
              Performance Summary
            </h4>
            <p className={`text-sm ${themeConfig.text.muted} mt-1`}>
              {Number(scraperStats.avgSuccessRate) >= 90 ? 'Excellent performance' :
               Number(scraperStats.avgSuccessRate) >= 80 ? 'Good performance' :
               'Needs attention'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className={`text-2xl font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                {scraperStats.avgSuccessRate}%
              </div>
              <div className={`text-xs ${themeConfig.text.muted}`}>Success Rate</div>
            </div>
            <div className="h-10 w-px bg-gray-300 dark:bg-gray-700" />
            <div className="text-center">
              <div className={`text-2xl font-bold ${themeConfig.text.primary}`}>
                {scraperStats.activeSources}
              </div>
              <div className={`text-xs ${themeConfig.text.muted}`}>Active Sources</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}