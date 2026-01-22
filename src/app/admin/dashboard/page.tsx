'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useDatabaseStatus } from '@/hooks/useDatabaseStatus';

import {
  Smartphone,
  Building2,
  Newspaper,
  Users,
  Eye,
  TrendingUp,
  TrendingDown,
  Plus,
  Edit,
  Play,
  Database,
  Server,
  Shield,
  Clock,
  Activity,
  Download,
  Filter,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  BarChart3,
  PieChart,
  LineChart,
  RefreshCw
} from 'lucide-react';

// Scraper Status Monitor Interface
interface ScraperStatusData {
  success: boolean;
  isActive: boolean;
  status: 'idle' | 'running' | 'complete' | 'error';
  sessionId: string | null;
  currentDeviceId: string | null;
  nextDeviceId: string | null;
  startTime: string | null;
  endTime: string | null;
  currentUrl: string | null;
  progress: number;
  processedCount: number;
  totalDevices: number;
  successfulScrapes: number;
  failedScrapes: number;
  totalDatabaseDevices: number;
  lastScrapedDeviceId: string | null;
  estimatedEndTime: string | null;
  averageProcessingTime: number;
  processingSpeed: number;
  latestDeviceData: any;
}

// Progress Bar Component dengan tema dark yang lebih baik
const ProgressBar = ({ percentage, color }: { percentage: number; color: string }) => (
  <div className="w-full bg-gray-200/50 dark:bg-gray-700/50 rounded-full h-2 backdrop-blur-sm">
    <div
      className={`h-2 rounded-full transition-all duration-500 ease-out ${color}`}
      style={{ width: `${percentage}%` }}
    ></div>
  </div>
);

// Enhanced StatCard dengan tema dark yang lebih modern
const StatCard = ({
  title,
  value,
  change,
  target,
  icon: Icon,
  trend,
  color
}: {
  title: string;
  value: number;
  change: number;
  target: number;
  icon: any;
  trend: 'up' | 'down';
  color: string;
}) => {
  const progress = (value / target) * 100;

  return (
    <Card className={`relative overflow-hidden border shadow-lg hover:shadow-xl transition-all duration-300 group backdrop-blur-sm bg-white border-gray-200 hover:border-gray-300`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-5 group-hover:opacity-10 transition-opacity`}></div>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-xl bg-gradient-to-br ${color} shadow-lg backdrop-blur-sm`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm bg-emerald-100 text-emerald-700`}>
            <ArrowUpRight className="h-3 w-3" />
            <span>{Math.abs(change).toFixed(1)}%</span>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Progress to target</span>
              <span className="font-medium text-gray-700">{progress.toFixed(1)}%</span>
            </div>
            <ProgressBar
              percentage={progress}
              color={color.replace('from-', 'bg-gradient-to-r ').replace(' to-', ' ')}
            />
            <p className="text-xs text-gray-500">
              Target: {target.toLocaleString()}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

function ScraperStatusMonitor() {
  const [data, setData] = useState<ScraperStatusData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [changeDetected, setChangeDetected] = useState(false);
  const [isPolling, setIsPolling] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const previousDataRef = useRef<string>('');

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    try {
      setError(null);
      const response = await fetch('/api/scraper/status', { signal });

      if (!response.ok) {
        // If the status endpoint doesn't exist, set a default status
        if (response.status === 404) {
          const defaultData: ScraperStatusData = {
            success: true,
            isActive: false,
            status: 'idle',
            sessionId: null,
            currentDeviceId: null,
            nextDeviceId: null,
            startTime: null,
            endTime: null,
            currentUrl: null,
            progress: 0,
            processedCount: 0,
            totalDevices: 0,
            successfulScrapes: 0,
            failedScrapes: 0,
            totalDatabaseDevices: 0,
            lastScrapedDeviceId: null,
            estimatedEndTime: null,
            averageProcessingTime: 0,
            processingSpeed: 0,
            latestDeviceData: null
          };
          setData(defaultData);
          setLastUpdate(new Date());
          return;
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      // Check if the response indicates success (either success: true or no success property but valid data)
      if (result.success === false) {
        throw new Error(result.error || result.message || 'Failed to fetch scraper status');
      }

      const currentDataString = JSON.stringify(result);

      // Check if data has changed
      if (previousDataRef.current && previousDataRef.current !== currentDataString && previousDataRef.current !== '{}') {
        setChangeDetected(true);
        // Clear change detection after 3 seconds
        setTimeout(() => setChangeDetected(false), 3000);
      }

      // Update previous data
      previousDataRef.current = currentDataString;

      setData(result);
      setLastUpdate(new Date());
    } catch (err: any) {
      // Handle AbortError specifically
      if (err.name === 'AbortError') {
        console.log('🚫 Scraper status fetch was aborted');
        return;
      }
      const errorMessage = err.message || 'Unknown error occurred';
      setError(errorMessage);
      console.error('Error fetching scraper status:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Auto-refresh every 5 seconds with AbortController support
  useEffect(() => {
    let abortController: AbortController | null = null;

    const performFetch = async () => {
      // Create new AbortController for each fetch
      abortController = new AbortController();
      await fetchData(abortController.signal);
    };

    performFetch(); // Initial fetch

    if (isPolling) {
      intervalRef.current = setInterval(performFetch, 5000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      // Cleanup: abort any ongoing request and clear interval
      if (abortController) {
        abortController.abort();
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchData, isPolling]);

  const handleTogglePolling = () => {
    setIsPolling(!isPolling);
  };

  const handleManualRefresh = () => {
    fetchData();
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'running': return 'default';
      case 'complete': return 'secondary';
      case 'error': return 'destructive';
      case 'idle': return 'outline';
      default: return 'outline';
    }
  };

  const formatTime = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  const formatDuration = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  if (isLoading && !data) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Scraper Status Monitor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin mr-2" />
            Loading...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Scraper Status Monitor
            {changeDetected && (
              <Badge variant="default" className="animate-pulse bg-green-500">
                Data Changed!
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleManualRefresh}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant={isPolling ? "destructive" : "default"}
              size="sm"
              onClick={handleTogglePolling}
            >
              {isPolling ? 'Stop Auto-Refresh' : 'Start Auto-Refresh'}
            </Button>
          </div>
        </CardTitle>
        {lastUpdate && (
          <p className="text-sm text-gray-500">
            Last updated: {lastUpdate.toLocaleString()}
            {!isPolling && (
              <span className="text-red-500 ml-2">(Auto-refresh stopped)</span>
            )}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">⚠️ Error: {error}</p>
          </div>
        )}

        {data && (
          <>
            {/* Status Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <Badge variant={getStatusBadgeVariant(data.status)} className="mb-2">
                  {data.status.toUpperCase()}
                </Badge>
                <p className="text-sm text-gray-600">Status</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{data.progress}%</div>
                <p className="text-sm text-gray-600">Progress</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{data.processedCount}</div>
                <p className="text-sm text-gray-600">Processed</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{data.totalDevices}</div>
                <p className="text-sm text-gray-600">Total</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Scraping Progress</span>
                <span>{data.processedCount}/{data.totalDevices}</span>
              </div>
              <Progress value={data.progress} className="h-2" />
            </div>

            {/* Detailed Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    Database
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-1 text-sm">
                    <p>Total Devices: <span className="font-medium">{data.totalDatabaseDevices}</span></p>
                    <p>Last Scraped: <span className="font-medium">{data.lastScrapedDeviceId || 'N/A'}</span></p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Performance
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-1 text-sm">
                    <p>Speed: <span className="font-medium">{data.processingSpeed} dev/min</span></p>
                    <p>Avg Time: <span className="font-medium">
                      {data.averageProcessingTime > 0 ? formatDuration(data.averageProcessingTime) : 'N/A'}
                    </span></p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Session Info
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-1 text-sm">
                    <p>Session ID: <span className="font-medium">{data.sessionId || 'N/A'}</span></p>
                    <p>Started: <span className="font-medium">{formatTime(data.startTime)}</span></p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Success/Failure Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-lg font-bold text-green-600">{data.successfulScrapes}</div>
                <p className="text-sm text-green-600">Successful</p>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-lg font-bold text-red-600">{data.failedScrapes}</div>
                <p className="text-sm text-red-600">Failed</p>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-lg font-bold text-blue-600">{data.currentDeviceId || 'N/A'}</div>
                <p className="text-sm text-blue-600">Current ID</p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-lg font-bold text-purple-600">{data.nextDeviceId || 'N/A'}</div>
                <p className="text-sm text-purple-600">Next ID</p>
              </div>
            </div>

            {/* Current URL */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Current URL</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm break-all font-mono bg-gray-50 p-2 rounded">
                  {data.currentUrl || 'N/A'}
                </p>
              </CardContent>
            </Card>

            {/* Estimated Completion */}
            {data.estimatedEndTime && data.isActive && (
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-blue-700">Estimated Completion</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-blue-700">
                    {formatTime(data.estimatedEndTime)}
                  </p>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

// Mock data dengan lebih banyak detail
const mockStats = {
  totalDevices: { current: 1247, previous: 1180, change: 5.7, target: 1500 },
  totalBrands: { current: 87, previous: 82, change: 6.1, target: 100 },
  totalNewsArticles: { current: 342, previous: 298, change: 14.8, target: 400 },
  totalUsers: { current: 15483, previous: 14201, change: 9.0, target: 20000 },
  pageViews: {
    today: 8234,
    week: 52847,
    month: 198456,
    chartData: [12000, 19000, 15000, 25000, 22000, 30000, 28000, 35000, 30000, 32000, 40000, 45000]
  },
  popularDevices: [
    { id: '1', name: 'iPhone 15 Pro Max', views: 15420, trend: 'up', change: 12.5, category: 'Flagship' },
    { id: '2', name: 'Samsung Galaxy S24 Ultra', views: 13891, trend: 'up', change: 8.3, category: 'Flagship' },
    { id: '3', name: 'Google Pixel 8 Pro', views: 11256, trend: 'down', change: -3.2, category: 'Flagship' },
    { id: '4', name: 'OnePlus 12', views: 9874, trend: 'up', change: 15.7, category: 'Flagship' },
    { id: '5', name: 'Xiaomi 14 Pro', views: 8932, trend: 'up', change: 22.1, category: 'Flagship' }
  ]
};

const mockActivities = [
  { id: '1', type: 'device', description: 'Added new device: iPhone 15 Pro Max', timestamp: '2025-10-31T10:30:00', user: 'John Doe', userId: 'u1', timeAgo: '2 minutes ago', icon: '📱', priority: 'high' },
  { id: '2', type: 'brand', description: 'Updated brand: Samsung', timestamp: '2025-10-31T10:15:00', user: 'Jane Smith', userId: 'u2', timeAgo: '15 minutes ago', icon: '🏢', priority: 'medium' },
  { id: '3', type: 'news', description: 'Published article: New smartphone trends', timestamp: '2025-10-31T09:45:00', user: 'Mike Johnson', userId: 'u3', timeAgo: '45 minutes ago', icon: '📰', priority: 'medium' },
  { id: '4', type: 'user', description: 'New user registered', timestamp: '2025-10-31T09:30:00', user: 'System', userId: 'sys', timeAgo: '1 hour ago', icon: '👤', priority: 'low' },
  { id: '5', type: 'system', description: 'Price scraper completed successfully', timestamp: '2025-10-31T09:00:00', user: 'System', userId: 'sys', timeAgo: '1.5 hours ago', icon: '⚙️', priority: 'low' }
];

const mockSystemStatus = {
  database: { status: 'online', connectionTime: '2ms', uptime: '99.9%', lastChecked: '2025-10-31T10:30:00', performance: 95 },
  server: { status: 'online', uptime: '45 days', memory: { used: 12.4, total: 32, percentage: 38.75 }, cpu: 23, loadAverage: [0.5, 0.7, 0.8], performance: 87 },
  backup: { status: 'completed', lastBackup: '2025-10-31T02:00:00', size: '2.4 GB', nextScheduled: '2025-11-01T02:00:00', performance: 100 },
  security: { status: 'secure', lastScan: '2025-10-31T08:00:00', threats: 0, performance: 92 }
};

export default function DashboardPage() {
  const { isDark } = useTheme();
  const { status: dbStatus, isLoading: dbLoading, lastChecked: dbLastChecked } = useDatabaseStatus();
  const [stats, setStats] = useState(mockStats);
  const [activities, setActivities] = useState(mockActivities);
  const [systemStatus, setSystemStatus] = useState(mockSystemStatus);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };



  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className={`font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-white'} p-6`}>
      <div className="space-y-6 max-w-8xl mx-auto">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-2xl backdrop-blur-sm shadow-lg border ${
              isDark
                ? 'bg-gray-900 border-gray-800'
                : 'bg-white border-gray-200'
            }`}>
              <Calendar className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                October 2024
              </h3>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Current reporting period
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              className={`space-x-2 backdrop-blur-sm ${
                isDark
                  ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                  : 'border-gray-300 bg-white hover:bg-gray-100'
              }`}
            >
              <Download className="h-4 w-4" />
              <span>Export Report</span>
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white space-x-2 shadow-lg backdrop-blur-sm">
              <Plus className="h-4 w-4" />
              <span>Add New Device</span>
            </Button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Devices"
            value={stats.totalDevices.current}
            change={stats.totalDevices.change}
            target={stats.totalDevices.target}
            icon={Smartphone}
            trend={stats.totalDevices.change >= 0 ? 'up' : 'down'}
            color="from-blue-500 to-blue-600"
          />
          <StatCard
            title="Total Brands"
            value={stats.totalBrands.current}
            change={stats.totalBrands.change}
            target={stats.totalBrands.target}
            icon={Building2}
            trend={stats.totalBrands.change >= 0 ? 'up' : 'down'}
            color="from-purple-500 to-purple-600"
          />
          <StatCard
            title="News Articles"
            value={stats.totalNewsArticles.current}
            change={stats.totalNewsArticles.change}
            target={stats.totalNewsArticles.target}
            icon={Newspaper}
            trend={stats.totalNewsArticles.change >= 0 ? 'up' : 'down'}
            color="from-orange-500 to-orange-600"
          />
          <StatCard
            title="Total Users"
            value={stats.totalUsers.current}
            change={stats.totalUsers.change}
            target={stats.totalUsers.target}
            icon={Users}
            trend={stats.totalUsers.change >= 0 ? 'up' : 'down'}
            color="from-green-500 to-green-600"
          />
        </div>

        {/* Analytics & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Analytics Card */}
          <Card className={`lg:col-span-2 shadow-lg overflow-hidden backdrop-blur-sm ${
            isDark
              ? 'bg-gray-900 border-gray-800'
              : 'bg-white border-gray-200'
          }`}>
            <CardHeader className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl mb-1">Website Analytics</CardTitle>
                  <p className="text-blue-100/80 text-sm">Real-time traffic monitoring</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white/90 hover:bg-white/20 backdrop-blur-sm"
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    This Week
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className={`text-center p-4 rounded-xl backdrop-blur-sm border ${
                  isDark
                    ? 'bg-blue-500/10 border-blue-500/20'
                    : 'bg-blue-50/50 border-blue-100/50'
                }`}>
                  <Eye className={`h-5 w-5 mx-auto mb-2 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                  <div className={`text-2xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                    {stats.pageViews.today.toLocaleString()}
                  </div>
                  <div className={`text-xs mt-1 ${isDark ? 'text-gray-400/80' : 'text-gray-600'}`}>
                    Today
                  </div>
                </div>
                <div className={`text-center p-4 rounded-xl backdrop-blur-sm border ${
                  isDark
                    ? 'bg-green-500/10 border-green-500/20'
                    : 'bg-green-50/50 border-green-100/50'
                }`}>
                  <TrendingUp className={`h-5 w-5 mx-auto mb-2 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
                  <div className={`text-2xl font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                    {stats.pageViews.week.toLocaleString()}
                  </div>
                  <div className={`text-xs mt-1 ${isDark ? 'text-gray-400/80' : 'text-gray-600'}`}>
                    This Week
                  </div>
                </div>
                <div className={`text-center p-4 rounded-xl backdrop-blur-sm border ${
                  isDark
                    ? 'bg-purple-500/10 border-purple-500/20'
                    : 'bg-purple-50/50 border-purple-100/50'
                }`}>
                  <BarChart3 className={`h-5 w-5 mx-auto mb-2 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                  <div className={`text-2xl font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                    {stats.pageViews.month.toLocaleString()}
                  </div>
                  <div className={`text-xs mt-1 ${isDark ? 'text-gray-400/80' : 'text-gray-600'}`}>
                    This Month
                  </div>
                </div>
              </div>

              {/* Chart Visualization */}
              <div className={`h-48 rounded-xl flex items-center justify-center border-2 border-dashed backdrop-blur-sm ${
                isDark
                  ? 'bg-blue-500/5 border-blue-500/20'
                  : 'bg-gradient-to-br from-blue-50/50 to-indigo-50/50 border-blue-200/50'
              }`}>
                <div className="text-center">
                  <LineChart className={`h-12 w-12 mx-auto mb-3 ${isDark ? 'text-blue-500/70' : 'text-blue-400'}`} />
                  <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Traffic Analytics Chart
                  </p>
                  <p className={`text-xs mt-1 ${isDark ? 'text-gray-400/80' : 'text-gray-500'}`}>
                    Interactive visualization of user traffic
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions Card */}
          <Card className={`shadow-lg backdrop-blur-sm ${
            isDark
              ? 'bg-gray-900 border-gray-800'
              : 'bg-white border-gray-200'
          }`}>
            <CardHeader>
              <CardTitle className={`text-lg flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <Zap className="h-5 w-5 mr-2 text-yellow-500" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md backdrop-blur-sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Device
              </Button>
              <Button className="w-full justify-start bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white shadow-md backdrop-blur-sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Brand
              </Button>
              <Button className="w-full justify-start bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-md backdrop-blur-sm">
                <Edit className="h-4 w-4 mr-2" />
                Write Article
              </Button>
              <Button className="w-full justify-start bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md backdrop-blur-sm">
                <Play className="h-4 w-4 mr-2" />
                Run Scraper
              </Button>

              {/* System Status Summary */}
              <div className={`mt-6 p-4 rounded-xl backdrop-blur-sm border ${
                isDark
                  ? 'bg-gray-800/50 border-gray-700/50'
                  : 'bg-gray-50/50 border-gray-200/50'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    System Status
                  </span>
                  <Badge className="bg-green-500/90 text-white border-0 shadow-sm backdrop-blur-sm">
                    All Systems Online
                  </Badge>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Uptime:</span>
                    <span className={`font-medium ${isDark ? 'text-green-400' : 'text-green-600'}`}>99.9%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Response Time:</span>
                    <span className={`font-medium ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>42ms</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>



        {/* Trending Devices & Recent Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Trending Devices */}
          <Card className={`shadow-lg backdrop-blur-sm ${
            isDark
              ? 'bg-gray-900 border-gray-800'
              : 'bg-white border-gray-200'
          }`}>
            <CardHeader className={`border-b ${
              isDark
                ? 'border-gray-800 bg-gray-800/50'
                : 'border-gray-200 bg-gray-50/50'
            }`}>
              <CardTitle className={`text-lg flex items-center justify-between ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <span className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-green-500" />
                  Trending Devices
                </span>
                <Badge className={`border-0 backdrop-blur-sm ${
                  isDark
                    ? 'bg-green-500/20 text-green-300'
                    : 'bg-green-100 text-green-700'
                }`}>
                  This Week
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {stats.popularDevices.map((device, index) => (
                  <div
                    key={device.id}
                    className={`flex items-center justify-between p-3 rounded-xl transition-colors group backdrop-blur-sm border border-transparent ${
                      isDark
                        ? 'hover:bg-gray-800/50 hover:border-gray-700/50'
                        : 'hover:bg-gray-50/50 hover:border-gray-200/50'
                    }`}
                  >
                    <div className="flex items-center space-x-3 flex-1">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-md backdrop-blur-sm ${
                        index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-500' :
                        index === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-500' :
                        index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-500' :
                        'bg-gradient-to-br from-blue-400 to-blue-500'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`font-semibold transition-colors truncate ${
                          isDark
                            ? 'group-hover:text-blue-400 text-white'
                            : 'group-hover:text-blue-600 text-gray-900'
                        }`}>
                          {device.name}
                        </div>
                        <div className={`text-sm flex items-center space-x-2 ${
                          isDark ? 'text-gray-400/80' : 'text-gray-500'
                        }`}>
                          <Eye className="h-3 w-3" />
                          <span>{device.views.toLocaleString()} views</span>
                          <span>•</span>
                          <span>{device.category}</span>
                        </div>
                      </div>
                    </div>
                    <div className={`flex items-center space-x-2 ${
                      device.trend === 'up'
                        ? isDark ? 'text-green-400' : 'text-green-600'
                        : isDark ? 'text-red-400' : 'text-red-600'
                    }`}>
                      <span className="text-xs font-semibold">
                        {device.trend === 'up' ? '+' : ''}{device.change}%
                      </span>
                      <div className={`p-2 rounded-lg backdrop-blur-sm ${
                        device.trend === 'up'
                          ? isDark ? 'bg-green-500/20' : 'bg-green-100/80'
                          : isDark ? 'bg-red-500/20' : 'bg-red-100/80'
                      }`}>
                        {device.trend === 'up' ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activities */}
          <Card className={`shadow-lg backdrop-blur-sm ${
            isDark
              ? 'bg-gray-900 border-gray-800'
              : 'bg-white border-gray-200'
          }`}>
            <CardHeader className={`border-b ${
              isDark
                ? 'border-gray-800 bg-gray-800/50'
                : 'border-gray-200 bg-gray-50/50'
            }`}>
              <CardTitle className={`text-lg flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <Activity className="h-5 w-5 mr-2 text-blue-500" />
                Recent Activities
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className={`flex items-start space-x-3 p-3 rounded-xl transition-colors backdrop-blur-sm border border-transparent ${
                      isDark
                        ? 'hover:bg-gray-800/50 hover:border-gray-700/50'
                        : 'hover:bg-gray-50/50 hover:border-gray-200/50'
                    }`}
                  >
                    <div className="text-2xl">{activity.icon}</div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {activity.description}
                      </p>
                      <div className="flex items-center space-x-2 text-xs">
                        <span className={`font-medium ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                          {activity.user}
                        </span>
                        <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>•</span>
                        <span className={isDark ? 'text-gray-400/80' : 'text-gray-500'}>
                          {activity.timeAgo}
                        </span>
                        {activity.priority === 'high' && (
                          <Badge className={`text-xs border-0 backdrop-blur-sm ${
                            isDark
                              ? 'bg-red-500/20 text-red-300'
                              : 'bg-red-100/80 text-red-700'
                          }`}>
                            High
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Status Dashboard */}
        <Card className={`shadow-lg overflow-hidden backdrop-blur-sm ${
          isDark
            ? 'bg-gray-900 border-gray-800'
            : 'bg-white border-gray-200'
        }`}>
          <CardHeader className="bg-gradient-to-r from-slate-700 to-slate-800 text-white">
            <CardTitle className="text-lg flex items-center">
              <Server className="h-5 w-5 mr-2" />
              System Health & Status
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Database Status */}
              <div className={`p-4 rounded-xl border backdrop-blur-sm ${
                dbStatus?.isConnected
                  ? isDark
                    ? 'bg-green-500/10 border-green-500/20'
                    : 'bg-gradient-to-br from-green-50/50 to-emerald-50/50 border-green-200/50'
                  : isDark
                    ? 'bg-red-500/10 border-red-500/20'
                    : 'bg-gradient-to-br from-red-50/50 to-rose-50/50 border-red-200/50'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Database className={`h-5 w-5 ${
                      dbStatus?.isConnected
                        ? isDark ? 'text-green-400' : 'text-green-600'
                        : isDark ? 'text-red-400' : 'text-red-600'
                    }`} />
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Database
                    </span>
                  </div>
                  <Badge className={`${
                    dbStatus?.isConnected
                      ? 'bg-green-500/90 text-white'
                      : 'bg-red-500/90 text-white'
                  } border-0 shadow-sm backdrop-blur-sm`}>
                    {dbLoading ? 'Checking...' : (dbStatus?.isConnected ? 'Online' : 'Offline')}
                  </Badge>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Connection:</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {dbLoading ? 'Checking...' : (dbStatus ? `${dbStatus.latency}ms` : 'N/A')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Status:</span>
                    <span className={`font-medium ${
                      dbStatus?.isConnected
                        ? isDark ? 'text-green-400' : 'text-green-600'
                        : isDark ? 'text-red-400' : 'text-red-600'
                    }`}>
                      {dbLoading ? 'Checking...' : (dbStatus?.isConnected ? 'Connected' : 'Disconnected')}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Last Checked</span>
                      <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {dbLastChecked ? dbLastChecked.toLocaleTimeString() : 'Never'}
                      </span>
                    </div>
                    <ProgressBar
                      percentage={dbStatus?.isConnected ? 100 : 0}
                      color={dbStatus?.isConnected ? "bg-gradient-to-r from-green-400 to-green-500" : "bg-gradient-to-r from-red-400 to-red-500"}
                    />
                  </div>
                  {dbStatus?.error && (
                    <div className={`text-xs p-2 rounded ${
                      isDark ? 'bg-red-500/20 text-red-300' : 'bg-red-50 text-red-700'
                    }`}>
                      Error: {dbStatus.error}
                    </div>
                  )}
                </div>
              </div>

              {/* Server Status */}
              <div className={`p-4 rounded-xl border backdrop-blur-sm ${
                isDark
                  ? 'bg-blue-500/10 border-blue-500/20'
                  : 'bg-gradient-to-br from-blue-50/50 to-indigo-50/50 border-blue-200/50'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Server className={`h-5 w-5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Server
                    </span>
                  </div>
                  <Badge className="bg-blue-500/90 text-white border-0 shadow-sm backdrop-blur-sm">
                    Online
                  </Badge>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>CPU:</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {systemStatus.server.cpu}%
                    </span>
                </div>
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Memory:</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {systemStatus.server.memory.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Performance</span>
                      <span className={`font-medium ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                        {systemStatus.server.performance}%
                      </span>
                    </div>
                    <ProgressBar
                      percentage={systemStatus.server.performance}
                      color="bg-gradient-to-r from-blue-400 to-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Backup Status */}
              <div className={`p-4 rounded-xl border backdrop-blur-sm ${
                isDark
                  ? 'bg-purple-500/10 border-purple-500/20'
                  : 'bg-gradient-to-br from-purple-50/50 to-violet-50/50 border-purple-200/50'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Shield className={`h-5 w-5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Backup
                    </span>
                  </div>
                  <Badge className="bg-purple-500/90 text-white border-0 shadow-sm backdrop-blur-sm">
                    Active
                  </Badge>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Size:</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {systemStatus.backup.size}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Status:</span>
                    <span className={`font-medium ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                      Complete
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Reliability</span>
                      <span className={`font-medium ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                        {systemStatus.backup.performance}%
                      </span>
                    </div>
                    <ProgressBar
                      percentage={systemStatus.backup.performance}
                      color="bg-gradient-to-r from-purple-400 to-purple-500"
                    />
                  </div>
                </div>
              </div>

              {/* Security Status */}
              <div className={`p-4 rounded-xl border backdrop-blur-sm ${
                isDark
                  ? 'bg-orange-500/10 border-orange-500/20'
                  : 'bg-gradient-to-br from-orange-50/50 to-amber-50/50 border-orange-200/50'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Shield className={`h-5 w-5 ${isDark ? 'text-orange-400' : 'text-orange-600'}`} />
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Security
                    </span>
                  </div>
                  <Badge className="bg-orange-500/90 text-white border-0 shadow-sm backdrop-blur-sm">
                    Secure
                  </Badge>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Last Scan:</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Today
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Threats:</span>
                    <span className={`font-medium ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                      {systemStatus.security.threats} detected
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className={isDark ? 'text-gray-400/80' : 'text-gray-600'}>Security Score</span>
                      <span className={`font-medium ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                        {systemStatus.security.performance}%
                      </span>
                    </div>
                    <ProgressBar
                      percentage={systemStatus.security.performance}
                      color="bg-gradient-to-r from-orange-400 to-orange-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scraper Status Monitor */}
        <Card className={`shadow-lg overflow-hidden backdrop-blur-sm w-full ${
          isDark
            ? 'bg-gray-900 border-gray-800'
            : 'bg-white border-gray-200'
        }`}>
          <CardHeader className="flex justify-center items-center">
            <CardTitle className="text-xl font-bold text-center">Scraper Status Monitor</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <ScraperStatusMonitor />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}