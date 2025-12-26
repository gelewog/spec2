'use client';

import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Alert,
  AlertDescription,
} from '@/components/ui/alert';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';

import {
  Play, Square, RefreshCw, Zap, Activity, CheckCircle, XCircle,
  Hash, Clock, Target, BarChart3, Database, AlertTriangle, Wifi, WifiOff,
  ChevronDown, X, Pause, Settings, PlayCircle, StopCircle,
  Cpu, Smartphone, Building, Package, Layers, ExternalLink,
  AlertCircle, Check, AlertOctagon, Loader2, Sparkles, Globe,
  LineChart, Shield, ZapIcon, PauseCircle, PlaySquare,
  Info, ChevronRight, Filter, Maximize2, TargetIcon,
  TrendingUp, AlertOctagonIcon, FileText, Server
} from 'lucide-react';
import { toast } from 'react-toastify';
import { ScrapingType, ScrapingTypeConfig } from './types';
import { SCRAPING_TYPES, getScrapingTypeConfig, getDefaultScrapingType } from './scraping-config';
import { SCRAPER_CONFIG, calculateRetryDelay, isTimeoutError, isNetworkError } from '@/lib/scraper-config';

interface LatestDeviceData {
  latestDeviceId: number;
  latestDeviceName: string;
}

interface ScraperStatusData {
  isActive: boolean;
  status: 'idle' | 'running' | 'paused' | 'complete';
  sessionId: string | null;
  currentDeviceId: string | null;
  processedCount: number;
  successfulScrapes: number;
  failedScrapes: number;
  totalDevices: number;
  progress: number;
  processingSpeed: number;
  resumableJob?: { sessionId: string; currentDeviceId: string } | null;
}

interface DbstascraperStats {
  lastScrapedDevice?: {
    id: number;
    brand: string;
    model: string;
  };
}

interface ClientSideScrapingState {
  isActive: boolean;
  isPaused: boolean;
  currentDeviceId: number;
  totalDevices: number;
  processedCount: number;
  successfulCount: number;
  failedCount: number;
  sessionId: string;
  shouldPause: boolean;
}

interface QuickScrapingActionsSectionProps {
  isDark: boolean;
  latestDeviceData: LatestDeviceData | null;
  dbscraperStats: DbstascraperStats | null;
  scraperStatus: ScraperStatusData | null;
  setScraperStatus?: (status: ScraperStatusData | null) => void;
  clientSideScraping: ClientSideScrapingState;
  setClientSideScraping: React.Dispatch<React.SetStateAction<ClientSideScrapingState>>;
  updateScrapedData: (deviceId: number, status: 'start' | 'success' | 'error', deviceData?: any, apiResponseData?: any) => void;
  saveToDatabase: boolean;
  setSaveToDatabase: (value: boolean) => void;
  backgroundMode: boolean;
  setBackgroundMode: (value: boolean) => void;
  anyhookRefresh: boolean;
  setAutoRefresh: (value: boolean) => void;
  isTestingSource: boolean;
  testResult: any;
  refreshError: string | null;
  handleTestSource: (sourceUrl?: string, sourceName?: string) => Promise<void>;
  selectedScrapingType: ScrapingTypeConfig;
  setSelectedScrapingType: React.Dispatch<React.SetStateAction<ScrapingTypeConfig>>;
}

const SESSION_LOCK_KEY = 'phonedb_scraper_session_lock';

const QuickScrapingActionsSection = memo(function QuickScrapingActionsSection({
  isDark,
  latestDeviceData,
  scraperStatus,
  clientSideScraping,
  setClientSideScraping,
  updateScrapedData,
  saveToDatabase,
  setSaveToDatabase,
  backgroundMode,
  setBackgroundMode,
  anyhookRefresh,
  setAutoRefresh,
  isTestingSource,
  testResult,
  refreshError,
  handleTestSource,
  selectedScrapingType,
  setSelectedScrapingType,
}: QuickScrapingActionsSectionProps) {
  // Auto & Manual range
  const [autoRange, setAutoRange] = useState<{ start: number; end: number; total: number } | null>(null);
  const [manualRange, setManualRange] = useState({ enabled: false, start: '', end: '' });
  const [isCalculatingRange, setIsCalculatingRange] = useState(false);
  
  // Advanced settings
  const [delay, setDelay] = useState(6); // seconds
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [maxRetries, setMaxRetries] = useState(3);
  const [timeout, setTimeout] = useState(30); // seconds
  const [concurrentRequests, setConcurrentRequests] = useState(1);
  const [enableCircuitBreaker, setEnableCircuitBreaker] = useState(true);
  
  // Single device test
  const [singleDeviceTestId, setSingleDeviceTestId] = useState('');
  const [isTestingDevice, setIsTestingDevice] = useState(false);
  
  // Confirmation dialog
  const [showStopDialog, setShowStopDialog] = useState(false);
  // Advanced settings dialog
  const [showMoreSettingsDialog, setShowMoreSettingsDialog] = useState(false);

  // === SESSION LOCK: Hanya 1 tab yang boleh scrape ===
  useEffect(() => {
    if (clientSideScraping.isActive && clientSideScraping.sessionId) {
      localStorage.setItem(SESSION_LOCK_KEY, clientSideScraping.sessionId);
    }
    return () => {
      if (clientSideScraping.isActive) {
        localStorage.removeItem(SESSION_LOCK_KEY);
      }
    };
  }, [clientSideScraping.isActive, clientSideScraping.sessionId]);

  useEffect(() => {
    const existingLock = localStorage.getItem(SESSION_LOCK_KEY);
    if (existingLock && existingLock !== clientSideScraping.sessionId && clientSideScraping.isActive) {
      toast.error('Another tab is already scraping! Only one tab allowed.', { autoClose: false });
      setClientSideScraping(prev => ({ ...prev, isActive: false, shouldPause: true }));
    }
  }, [clientSideScraping.sessionId, setClientSideScraping]);

  // === AUTO-PAUSE saat tab tidak aktif ===
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && clientSideScraping.isActive && !clientSideScraping.isPaused) {
        toast.warning('Tab not active → scraping paused automatically', { toastId: 'tab-hidden', autoClose: false });
        setClientSideScraping(prev => ({ ...prev, shouldPause: true, isPaused: true }));
      } else if (!document.hidden && clientSideScraping.isPaused && clientSideScraping.shouldPause) {
        toast.dismiss('tab-hidden');
        toast.success('Tab active again → click "Resume" to continue');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [clientSideScraping.isActive, clientSideScraping.isPaused, clientSideScraping.shouldPause, setClientSideScraping]);

  // === AUTO CALCULATE RANGE saat mount ===
  useEffect(() => {
    const calculateRange = async () => {
      if (autoRange || isCalculatingRange) return;

      setIsCalculatingRange(true);
      try {
        console.log(`🔄 Calculating auto range for ${selectedScrapingType.type}...`);

        // Get latest data from the enhanced latest API
        console.log('🌐 Fetching latest data from /api/scraper/latest...');
        const latestRes = await fetch('/api/scraper/latest');
        console.log('🌐 Latest API response status:', latestRes.status);

        if (latestRes.ok) {
          try {
            const latestData = await latestRes.json();
            console.log('📊 Latest API data:', latestData);

            if (latestData.success && latestData.data) {
              const data = latestData.data;

              // Extract latest ID for the selected type
              let latestId = 0;
              let totalFound = 0;

              switch (selectedScrapingType.type) {
                case 'devices':
                  latestId = data.latestDeviceId || 0;
                  totalFound = data.totalDevicesFound || 0;
                  break;
                case 'repository':
                  latestId = data.latestRepositoryId || 0;
                  totalFound = data.totalRepositoryFound || 0;
                  break;
                case 'opsys':
                  latestId = data.latestOpsysId || 0;
                  totalFound = data.totalOpsysFound || 0;
                  break;
                case 'processor':
                  latestId = data.latestProcessorId || 0;
                  totalFound = data.totalProcessorFound || 0;
                  break;
                case 'vendor':
                  latestId = data.latestVendorId || 0;
                  totalFound = data.totalVendorFound || 0;
                  break;
              }

              if (latestId > 0) {
                // Get the last scraped item from database for the selected type
                let lastId = 0;

                console.log(`📡 Fetching last scraped ${selectedScrapingType.type} from database...`);

                // Map each type to its API endpoint and ID field
                const typeApiMap = {
                  devices: { endpoint: '/api/devices', idField: 'deviceId', dataKey: 'devices' },
                  opsys: { endpoint: '/api/opsys', idField: 'itemId', dataKey: 'opsys' },
                  vendor: { endpoint: '/api/vendor', idField: 'itemId', dataKey: 'vendors' },
                  processor: { endpoint: '/api/processor', idField: 'itemId', dataKey: 'processors' },
                  repository: { endpoint: '/api/repository', idField: 'itemId', dataKey: 'repositories' }
                };

                const typeConfig = typeApiMap[selectedScrapingType.type as keyof typeof typeApiMap];

                if (typeConfig) {
                  const lastRes = await fetch(`${typeConfig.endpoint}?limit=1&sortBy=createdAt&sortOrder=desc`);
                  if (lastRes.ok) {
                    try {
                      const lastData = await lastRes.json();
                      const items = lastData[typeConfig.dataKey] || [];
                      if (lastData.success && items.length > 0) {
                        lastId = Number(items[0][typeConfig.idField]) || 0;
                      }
                    } catch (parseError) {
                      console.warn(`Failed to parse last ${selectedScrapingType.type} response:`, parseError);
                    }
                  }
                }

                // Calculate range based on available data
                const start = lastId > 0 ? lastId + 1 : Math.max(1, latestId - 999); // Last 1000 items as fallback
                const end = latestId;
                const total = Math.max(0, end - start + 1);

                console.log(`📈 Calculated range for ${selectedScrapingType.type}:`, { start, end, total, latestId, lastId, totalFound });

                setAutoRange({ start, end, total });
                toast.success(`Auto range ready: ${start.toLocaleString()} → ${end.toLocaleString()} (${total.toLocaleString()} ${selectedScrapingType.label.toLowerCase()})`);
                return;
              }
            }
          } catch (parseError) {
            console.warn('Failed to parse latest API response:', parseError);
          }
        } else {
          console.warn(`Latest API failed (${latestRes.status}), using fallback`);
        }

        // Fallback: Set default range if API fails or no data available
        const defaultStart = 1;
        const defaultEnd = 100; // Conservative default range
        const defaultTotal = defaultEnd - defaultStart + 1;

        console.log(`📈 Using fallback range for ${selectedScrapingType.type}: ${defaultStart} → ${defaultEnd} (${defaultTotal} items)`);

        setAutoRange({ start: defaultStart, end: defaultEnd, total: defaultTotal });
        toast.success(`Default range set for ${selectedScrapingType.label}: ${defaultStart} → ${defaultEnd} (${defaultTotal} items). Use manual range for custom IDs.`);
      } catch (err) {
        console.error('❌ Failed to calculate range:', err);
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        toast.error(`Failed to calculate range: ${errorMessage}. Using manual mode.`);

        // Set fallback default range on error
        if (!autoRange) {
          const fallbackStart = 1;
          const fallbackEnd = 50;
          const fallbackTotal = fallbackEnd - fallbackStart + 1;
          setAutoRange({ start: fallbackStart, end: fallbackEnd, total: fallbackTotal });
          toast.info(`Using fallback range: ${fallbackStart} → ${fallbackEnd}`);
        }
      } finally {
        setIsCalculatingRange(false);
      }
    };
    calculateRange();
  }, [autoRange, selectedScrapingType.type]);

  // === CORE SCRAPING LOOP ===
  useEffect(() => {
    if (!clientSideScraping.isActive || clientSideScraping.shouldPause) return;

    let cancelled = false;

    const scrapeItem = async (itemId: number) => {
      if (cancelled) return;

      // Add skeleton row to table
      updateScrapedData(itemId, 'start');

      try {
        // Build API URL based on selected scraping type
        const apiUrl = `${selectedScrapingType.apiEndpoint}?${selectedScrapingType.idParam}=${itemId}&saveToDatabase=true${
          selectedScrapingType.type === 'devices' ? '&gallery=true&mainImage=true' : ''
        }`;

        console.log(`Scraping ${selectedScrapingType.type} with URL: ${apiUrl}`);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), SCRAPER_CONFIG.timeouts.apiCall);

        const res = await fetch(apiUrl, {
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!res.ok) {
          // Handle different HTTP status codes
          if (res.status === 500) {
            throw new Error(`Server error - ${selectedScrapingType.type} ${itemId} may not exist or scraping failed`);
          } else if (res.status === 404) {
            throw new Error(`${selectedScrapingType.label} ${itemId} not found`);
          } else if (res.status === 429) {
            throw new Error(`Rate limited - too many requests`);
          } else {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`);
          }
        }

        // Check if response is JSON
        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          throw new Error(`Expected JSON response but got ${contentType || 'unknown content type'}`);
        }

        const data = await res.json();
        console.log(`API Response for ${selectedScrapingType.type} ${itemId}:`, data);

        if (data.success) {
          setClientSideScraping(prev => ({
            ...prev,
            successfulCount: prev.successfulCount + 1,
            processedCount: prev.processedCount + 1
          }));
          // Update skeleton row with success data
          updateScrapedData(itemId, 'success', data.data || data, data.data || data);
        } else {
          throw new Error(data.error || 'Unknown API error');
        }
      } catch (err: any) {
        console.error(`Scraping failed for ${selectedScrapingType.type} ${itemId}:`, err);
        setClientSideScraping(prev => ({
          ...prev,
          failedCount: prev.failedCount + 1,
          processedCount: prev.processedCount + 1
        }));
        updateScrapedData(itemId, 'error', { error: err.message });

        // Only show toast for certain types of errors, not for every 404/500
        if (err.message.includes('Rate limited') || err.message.includes('Network') || err.message.includes('timeout')) {
          toast.error(`${selectedScrapingType.label} ${itemId} failed: ${err.message}`, {
            autoClose: 3000,
          });
        }
      }
    };

    const next = () => {
      if (cancelled || clientSideScraping.shouldPause) return;
      const nextId = clientSideScraping.currentDeviceId + 1;
      setClientSideScraping(prev => ({ ...prev, currentDeviceId: nextId }));

      // Use configurable delay
      const baseDelay = delay * 1000;
      const jitter = Math.floor(Math.random() * 3000);
      setTimeout(() => scrapeItem(nextId), baseDelay + jitter);
    };

    scrapeItem(clientSideScraping.currentDeviceId).then(next);

    return () => { cancelled = true; };
  }, [clientSideScraping.currentDeviceId, clientSideScraping.isActive, clientSideScraping.shouldPause, setClientSideScraping, selectedScrapingType.type, selectedScrapingType.apiEndpoint, selectedScrapingType.idParam, selectedScrapingType.label, delay]);

  // === HANDLER: Start / Resume ===
  const handleStartOrResume = () => {
    // Allow resume if paused (when tab becomes active again)
    if (clientSideScraping.isActive && !clientSideScraping.isPaused) {
      toast.warning('Scraping already active');
      return;
    }

    // Handle resume case - reset pause state and continue scraping
    if (clientSideScraping.isActive && clientSideScraping.isPaused) {
      toast.success('Resuming scraping...');
      setClientSideScraping(prev => ({
        ...prev,
        isPaused: false,
        shouldPause: false
      }));
      return;
    }

    let startId: number;
    let total: number;

    if (manualRange.enabled && manualRange.start && manualRange.end) {
      startId = Number(manualRange.start);
      const endId = Number(manualRange.end);
      if (startId <= 0 || endId < startId) return toast.error('Invalid manual range');
      total = endId - startId + 1;
    } else if (autoRange) {
      startId = autoRange.start;
      total = autoRange.total;
    } else {
      return toast.error('Range not ready yet');
    }

    const sessionId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setClientSideScraping({
      isActive: true,
      isPaused: false,
      currentDeviceId: startId,
      totalDevices: total,
      processedCount: 0,
      successfulCount: 0,
      failedCount: 0,
      sessionId,
      shouldPause: false
    });

    toast.success(`Scraping started from ${selectedScrapingType.label.toLowerCase()} ${startId.toLocaleString()}`);
  };

  // === HANDLER: Pause ===
  const handlePause = () => {
    setClientSideScraping(prev => ({ ...prev, shouldPause: true, isPaused: true }));
    toast.info('Scraping paused – click "Resume" to continue');
  };

  // === HANDLER: Stop Session ===
  const handleStopSession = () => {
    // Clear session lock
    if (clientSideScraping.sessionId) {
      localStorage.removeItem(SESSION_LOCK_KEY);
    }

    // Reset all scraping state
    setClientSideScraping({
      isActive: false,
      isPaused: false,
      currentDeviceId: 1,
      totalDevices: 0,
      processedCount: 0,
      successfulCount: 0,
      failedCount: 0,
      sessionId: '',
      shouldPause: false
    });

    // Reset range calculation for new type selection
    setAutoRange(null);
    setIsCalculatingRange(false);
    setShowStopDialog(false);

    toast.success('Scraping session stopped - you can now change scraping type');
  };

  // === HANDLER: Test Single Item ===
  const handleTestSingleDevice = async () => {
    const id = parseInt(singleDeviceTestId);
    if (isNaN(id) || id < 1) return toast.error(`Enter valid ${selectedScrapingType.label.toLowerCase()} ID`);
    setIsTestingDevice(true);
    try {
      const apiUrl = `${selectedScrapingType.apiEndpoint}?${selectedScrapingType.idParam}=${id}&saveToDatabase=true${
        selectedScrapingType.type === 'devices' ? '&gallery=true&mainImage=true' : ''
      }`;

      const res = await fetch(apiUrl);
      const data = await res.json();
      if (data.success) {
        console.log(`TEST ${selectedScrapingType.type.toUpperCase()} RESULT:`, data);
        toast.success(`${selectedScrapingType.label} ${id} scraped successfully!`);
      } else {
        toast.error(`Failed: ${data.error}`);
      }
    } catch {
      toast.error('Network error');
    } finally {
      setIsTestingDevice(false);
    }
  };

  // === UI: Determine Main Button ===
  const showResume = scraperStatus?.resumableJob || clientSideScraping.isPaused;
  const isRunning = clientSideScraping.isActive && !clientSideScraping.isPaused;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'devices': return <Smartphone className="h-5 w-5 text-white" />;
      case 'processor': return <Cpu className="h-5 w-5 text-white" />;
      case 'vendor': return <Building className="h-5 w-5 text-white" />;
      case 'opsys': return <Layers className="h-5 w-5 text-white" />;
      case 'repository': return <Package className="h-5 w-5 text-white" />;
      default: return <ExternalLink className="h-5 w-5 text-white" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'devices': return 'bg-blue-500';
      case 'processor': return 'bg-purple-500';
      case 'vendor': return 'bg-amber-500';
      case 'opsys': return 'bg-emerald-500';
      case 'repository': return 'bg-pink-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header with Status Bar */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className={`text-3xl font-bold tracking-tight bg-gradient-to-r bg-clip-text text-transparent ${
              isDark
                ? 'from-slate-100 to-gray-400'
                : 'from-gray-900 to-gray-600'
            }`}>
              Data Scraper Dashboard
            </h1>
            <p className={`${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Professional data extraction and management interface</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge 
              variant={isRunning ? "default" : "outline"} 
              className={`px-4 py-2 rounded-full ${isRunning ? 'bg-gradient-to-r from-green-500 to-emerald-600' : 'border-gray-300'}`}
            >
              <div className="flex items-center gap-2">
                <div className={`h-2.5 w-2.5 rounded-full ${isRunning ? 'bg-white animate-pulse' : 'bg-gray-400'}`} />
                <span className="font-semibold">{isRunning ? 'Active Session' : 'Ready'}</span>
              </div>
            </Badge>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Info className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Real-time scraping dashboard</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
        <Separator className={`bg-gradient-to-r from-transparent to-transparent ${
          isDark ? 'via-slate-700' : 'via-gray-200'
        }`} />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column - Main Controls */}
        <div className="lg:col-span-2 space-y-8">
          {/* Configuration Card */}
          <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
            <div className={`h-2 ${getTypeColor(selectedScrapingType.type)}`} />
            <CardHeader className="pb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl  ${getTypeColor(selectedScrapingType.type).replace('bg-', 'bg-')} `}>
                    {getTypeIcon(selectedScrapingType.type)}
                  </div>
                  <div>
                    <CardTitle className="text-xl">Data Source Configuration</CardTitle>
                    <CardDescription>Select and configure your scraping target</CardDescription>
                  </div>
                </div>
                <Sparkles className="h-5 w-5 text-gray-400" />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Data Type Selection */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  <TargetIcon className="h-4 w-4" />
                  Data Type Selection
                </Label>
                <Select
                  value={selectedScrapingType.type}
                  onValueChange={(value) => {
                    const newType = getScrapingTypeConfig(value);
                    if (newType) {
                      setSelectedScrapingType(newType);
                      setAutoRange(null);
                      setIsCalculatingRange(false);
                    }
                  }}
                  disabled={clientSideScraping.isActive}
                >
                  <SelectTrigger className="h-12 border-2 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${getTypeColor(selectedScrapingType.type)} bg-opacity-10`}>
                        {getTypeIcon(selectedScrapingType.type)}
                      </div>
                      <div className="text-left">
                        <div className="font-semibold">{selectedScrapingType.label}</div>
                        <div className="text-xs text-muted-foreground">{selectedScrapingType.description}</div>
                      </div>
                    </div>
                  </SelectTrigger>
                  <SelectContent className={`rounded-xl ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}>
                    {SCRAPING_TYPES.map((type) => (
                      <SelectItem key={type.type} value={type.type} className={`py-3 ${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer`}>
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${getTypeColor(type.type)} bg-opacity-10 bg-blend-color-burn`}>
                            {getTypeIcon(type.type)}
                          </div>
                          <div>
                            <div className="font-medium">{type.label}</div>
                            <div className="text-xs text-muted-foreground">{type.description}</div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Range Configuration */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    ID Range Configuration
                  </Label>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={manualRange.enabled}
                      onCheckedChange={(c) => setManualRange(prev => ({ ...prev, enabled: !!c }))}
                      disabled={clientSideScraping.isActive}
                      className={`${isDark ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`}
                    />
                    <span className="text-sm font-medium">Manual Range</span>
                  </div>
                </div>

                {manualRange.enabled ? (
                  <div className={`grid grid-cols-2 gap-4 p-4 border rounded-xl bg-gradient-to-br ${
                    isDark
                      ? 'from-gray-900 to-gray-950 border-slate-700/50'
                      : 'from-gray-50 to-white border-gray-200/50'
                  }`}>
                    <div className="space-y-2">
                      <Label className="text-sm flex items-center gap-2">
                        <Hash className="h-3.5 w-3.5" />
                        Start ID
                      </Label>
                      <Input
                        type="number"
                        value={manualRange.start}
                        onChange={(e) => setManualRange(prev => ({ ...prev, start: e.target.value }))}
                        placeholder="Enter start ID"
                        disabled={clientSideScraping.isActive}
                        className="rounded-lg h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm flex items-center gap-2">
                        <Maximize2 className="h-3.5 w-3.5" />
                        End ID
                      </Label>
                      <Input
                        type="number"
                        value={manualRange.end}
                        onChange={(e) => setManualRange(prev => ({ ...prev, end: e.target.value }))}
                        placeholder="Enter end ID"
                        disabled={clientSideScraping.isActive}
                        className="rounded-lg h-11"
                      />
                    </div>
                  </div>
                ) : isCalculatingRange ? (
                  <div className={`p-6 border rounded-xl bg-gradient-to-br ${
                    isDark
                      ? 'from-gray-900 to-gray-950 border-slate-700/50'
                      : 'from-gray-50 to-white border-gray-200/50'
                  }`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="space-y-1">
                        <div className={`h-4 ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded w-32 animate-pulse`} />
                        <div className={`h-3 ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded w-24 animate-pulse`} />
                      </div>
                      <Skeleton className="h-6 w-16 rounded-full" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Loader2 className={`h-4 w-4 animate-spin ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
                      <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-muted-foreground'}`}>Calculating optimal range...</span>
                    </div>
                  </div>
                ) : autoRange ? (
                  <div className={`p-5 border rounded-xl bg-gradient-to-br ${
                    isDark
                      ? 'from-blue-950/30 to-indigo-950/30 border-slate-700/50'
                      : 'from-blue-50 to-indigo-50 border-gray-200/50'
                  }`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
                          isDark ? 'bg-blue-900/50' : 'bg-blue-100'
                        }`}>
                          <Target className={`h-4 w-4 ${
                            isDark ? 'text-blue-400' : 'text-blue-600'
                          }`} />
                        </div>
                        <div>
                          <div className="font-semibold">Auto-detected Range</div>
                          <div className={`text-sm ${
                            isDark ? 'text-slate-400' : 'text-gray-600'
                          }`}>Based on available data</div>
                        </div>
                      </div>
                      <Badge className={`px-3 py-1 rounded-full ${
                        isDark
                          ? 'bg-blue-900 text-blue-300'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {autoRange.total.toLocaleString()} items
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className={`${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Range</span>
                        <span className="font-semibold">
                          {autoRange.start.toLocaleString()} → {autoRange.end.toLocaleString()}
                        </span>
                      </div>
                      <div className={`h-2 rounded-full overflow-hidden ${
                        isDark ? 'bg-blue-900/50' : 'bg-blue-100'
                      }`}>
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
                          style={{ width: '100%' }}
                        />
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Advanced Settings */}
              <div className="space-y-3">
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className={`flex items-center justify-between w-full p-3 border rounded-xl transition-colors ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                >
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    <span className="font-medium">Advanced Settings</span>
                  </div>
                  <ChevronDown className={`h-4 w-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
                </button>
                
                {showAdvanced && (
                  <div className={`p-4 border rounded-xl bg-gradient-to-br space-y-4 animate-in slide-in-from-top-2 ${
                    isDark
                      ? 'from-gray-900 to-gray-950 border-slate-700/50'
                      : 'from-gray-50 to-white border-gray-200/50'
                  }`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium">Request Delay</Label>
                        <Badge variant="outline" className="font-mono">{delay}s</Badge>
                      </div>
                      <div className="space-y-2">
                        <Slider
                          value={[delay]}
                          onValueChange={([value]) => setDelay(value)}
                          min={2}
                          max={15}
                          step={1}
                          disabled={clientSideScraping.isActive}
                          className="py-4"
                        />
                        <div className={`flex justify-between text-xs ${
                          isDark ? 'text-muted-foreground' : 'text-muted-foreground'
                        }`}>
                          <span>Fast (2s)</span>
                          <span>Recommended (6-8s)</span>
                          <span>Slow (15s)</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <Button
                        variant="outline"
                        className="h-10"
                        disabled={clientSideScraping.isActive}
                        onClick={() => setDelay(6)}
                      >
                        <Zap className="h-3.5 w-3.5 mr-2" />
                        Reset
                      </Button>
                      <Button
                        variant="outline"
                        className="h-10"
                        onClick={() => setShowMoreSettingsDialog(true)}
                      >
                        <Shield className="h-3.5 w-3.5 mr-2" />
                        More Settings
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Test */}
              <div className="space-y-3 pt-2">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Single Item Test
                </Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder={`Test ${selectedScrapingType.label.toLowerCase().slice(0, -1)} ID`}
                    value={singleDeviceTestId}
                    onChange={(e) => setSingleDeviceTestId(e.target.value)}
                    disabled={clientSideScraping.isActive || isTestingDevice}
                    className="flex-1 rounded-lg h-11"
                  />
                  <Button
                    variant="secondary"
                    onClick={handleTestSingleDevice}
                    disabled={isTestingDevice || clientSideScraping.isActive}
                    className="shrink-0 h-11 px-6 rounded-lg"
                  >
                    {isTestingDevice ? (
                      <>
                        <Play className="h-5 w-5 mr-3" style={{ color: 'white', stroke: 'white' }} />
                        Start Scraping Session
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Test
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Live Statistics */}
          {clientSideScraping.isActive && (
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-green-500 to-emerald-500" />
              <CardHeader className="pb-6">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-green-100 dark:bg-green-900/30">
                      <Activity className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    Live Session Statistics
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-sm font-medium text-green-600 dark:text-green-400">Real-time</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className={`p-4 border rounded-xl text-center bg-gradient-to-br ${
                    isDark
                      ? 'from-blue-950/20 to-gray-900 border-slate-700/50'
                      : 'from-blue-50 to-white border-gray-200/50'
                  }`}>
                    <div className={`text-2xl font-bold mb-1 ${
                      isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}>
                      {clientSideScraping.currentDeviceId.toLocaleString()}
                    </div>
                    <div className={`text-xs font-medium ${
                      isDark ? 'text-slate-400' : 'text-muted-foreground'
                    }`}>Current ID</div>
                  </div>
                  <div className={`p-4 border rounded-xl text-center bg-gradient-to-br ${
                    isDark
                      ? 'from-green-950/20 to-gray-900 border-slate-700/50'
                      : 'from-green-50 to-white border-gray-200/50'
                  }`}>
                    <div className={`text-2xl font-bold mb-1 ${
                      isDark ? 'text-green-400' : 'text-green-600'
                    }`}>
                      {clientSideScraping.successfulCount}
                    </div>
                    <div className={`text-xs font-medium ${
                      isDark ? 'text-slate-400' : 'text-muted-foreground'
                    }`}>Successful</div>
                  </div>
                  <div className={`p-4 border rounded-xl text-center bg-gradient-to-br ${
                    isDark
                      ? 'from-red-950/20 to-gray-900 border-slate-700/50'
                      : 'from-red-50 to-white border-gray-200/50'
                  }`}>
                    <div className={`text-2xl font-bold mb-1 ${
                      isDark ? 'text-red-400' : 'text-red-600'
                    }`}>
                      {clientSideScraping.failedCount}
                    </div>
                    <div className={`text-xs font-medium ${
                      isDark ? 'text-slate-400' : 'text-muted-foreground'
                    }`}>Failed</div>
                  </div>
                  <div className={`p-4 border rounded-xl text-center bg-gradient-to-br ${
                    isDark
                      ? 'from-purple-950/20 to-gray-900 border-slate-700/50'
                      : 'from-purple-50 to-white border-gray-200/50'
                  }`}>
                    <div className={`text-2xl font-bold mb-1 ${
                      isDark ? 'text-purple-400' : 'text-purple-600'
                    }`}>
                      {clientSideScraping.processedCount}
                    </div>
                    <div className={`text-xs font-medium ${
                      isDark ? 'text-slate-400' : 'text-muted-foreground'
                    }`}>Processed</div>
                  </div>
                </div>
                
                {clientSideScraping.totalDevices > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="text-sm font-medium">Session Progress</div>
                        <div className="text-xs text-muted-foreground">
                          {clientSideScraping.processedCount} of {clientSideScraping.totalDevices} items
                        </div>
                      </div>
                      <div className="text-lg font-bold">
                        {Math.round((clientSideScraping.processedCount / clientSideScraping.totalDevices) * 100)}%
                      </div>
                    </div>
                    <Progress
                      value={(clientSideScraping.processedCount / clientSideScraping.totalDevices) * 100}
                      className="h-3 rounded-full [&>div]:bg-gradient-to-r [&>div]:from-green-500 [&>div]:to-emerald-500 [&>div]:rounded-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Start</span>
                      <span>Estimated: {Math.round((clientSideScraping.totalDevices - clientSideScraping.processedCount) * delay / 60)} min remaining</span>
                      <span>Complete</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Control Panel */}
        <div className="space-y-8">
          {/* Control Panel */}
          <Card className={`border-0 shadow-lg rounded-2xl overflow-hidden h-fit sticky top-8 z-50 backdrop-blur-sm ${
            isDark
              ? 'bg-slate-900/98 border-slate-700/70'
              : 'bg-white/98 border-gray-200/70'
          }`}>
            <div className={`h-2 ${
              isDark
                ? 'bg-gradient-to-r from-gray-700 to-gray-900'
                : 'bg-gradient-to-r from-gray-900 to-gray-700'
            }`} />
            <CardHeader className="pb-6">
              <CardTitle className="text-xl flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800">
                  <ZapIcon className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                </div>
                Session Controls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {isRunning ? (
                <div className="space-y-4">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full h-14 border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-800 rounded-xl shadow-sm"
                    onClick={handlePause}
                  >
                    <PauseCircle className="h-5 w-5 mr-3" />
                    Pause Session
                  </Button>
                    <Dialog open={showStopDialog} onOpenChange={setShowStopDialog}>
                      <DialogTrigger asChild>
                        <Button
                          size="lg"
                          variant="destructive"
                          className="w-full h-14 rounded-xl shadow-sm"
                        >
                          <StopCircle className="h-5 w-5 mr-3" />
                          Stop Session
                        </Button>
                      </DialogTrigger>
                      <DialogContent className={`rounded-2xl ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <DialogHeader>
                          <DialogTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            <AlertOctagonIcon className="h-5 w-5 text-red-500" />
                            Confirm Session Stop
                          </DialogTitle>
                          <DialogDescription className={`pt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            Are you sure you want to stop the current scraping session? This action cannot be undone.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                          <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription className={isDark ? 'text-red-200' : ''}>
                              Stopping will clear all session data and you'll need to reconfigure.
                            </AlertDescription>
                          </Alert>
                        </div>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => setShowStopDialog(false)}
                            className={`rounded-lg ${isDark ? 'border-gray-600 text-gray-300 hover:bg-gray-800' : ''}`}
                          >
                            Cancel
                          </Button>
                          <Button variant="destructive" onClick={handleStopSession} className="rounded-lg">
                            Stop Session
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                </div>
              ) : (
                <div className="space-y-4">
                  <Button
                    size="lg"
                    className="w-full h-14 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 !text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                    onClick={handleStartOrResume}
                    disabled={(!autoRange && !manualRange.enabled) || isCalculatingRange}
                  >
                    {showResume ? (
                      <>
                        <PlaySquare className="h-5 w-5 mr-3" />
                        Resume Session
                      </>
                    ) : (
                      <>
                        <Play className="h-5 w-5 mr-3 !text-white" />
                        Start Scraping Session
                      </>
                    )}
                  </Button>
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground mb-1">
                      {!autoRange && !manualRange.enabled
                        ? '⏳ Calculating optimal range...'
                        : manualRange.enabled
                        ? '📝 Manual range configured'
                        : '✅ Ready to start'}
                    </div>
                    <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                      {selectedScrapingType.label} • Delay: {delay}s
                    </div>
                  </div>
                </div>
              )}

              {/* More Settings Dialog - Always available */}
              <Dialog open={showMoreSettingsDialog} onOpenChange={setShowMoreSettingsDialog}>
                <DialogContent className={`rounded-2xl max-w-md ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}>
                  <DialogHeader>
                    <DialogTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      <Shield className="h-5 w-5 text-blue-500" />
                      Advanced Scraping Settings
                    </DialogTitle>
                    <DialogDescription className={`pt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Configure additional scraping parameters for better control and performance.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-6 py-4">
                    {/* Max Retries */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium flex items-center gap-2">
                          <RefreshCw className="h-4 w-4" />
                          Max Retries
                        </Label>
                        <Badge variant="outline" className="font-mono">{maxRetries}</Badge>
                      </div>
                      <div className="space-y-2">
                        <Slider
                          value={[maxRetries]}
                          onValueChange={([value]) => setMaxRetries(value)}
                          min={0}
                          max={10}
                          step={1}
                          className="py-4"
                        />
                        <div className={`flex justify-between text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          <span>0 (No retry)</span>
                          <span>5 (Recommended)</span>
                          <span>10 (Persistent)</span>
                        </div>
                      </div>
                    </div>

                    {/* Timeout */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          Request Timeout
                        </Label>
                        <Badge variant="outline" className="font-mono">{timeout}s</Badge>
                      </div>
                      <div className="space-y-2">
                        <Slider
                          value={[timeout]}
                          onValueChange={([value]) => setTimeout(value)}
                          min={10}
                          max={120}
                          step={5}
                          className="py-4"
                        />
                        <div className={`flex justify-between text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          <span>10s (Fast)</span>
                          <span>30s (Recommended)</span>
                          <span>120s (Slow)</span>
                        </div>
                      </div>
                    </div>

                    {/* Concurrent Requests */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium flex items-center gap-2">
                          <Zap className="h-4 w-4" />
                          Concurrent Requests
                        </Label>
                        <Badge variant="outline" className="font-mono">{concurrentRequests}</Badge>
                      </div>
                      <div className="space-y-2">
                        <Slider
                          value={[concurrentRequests]}
                          onValueChange={([value]) => setConcurrentRequests(value)}
                          min={1}
                          max={5}
                          step={1}
                          className="py-4"
                        />
                        <div className={`flex justify-between text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          <span>1 (Safe)</span>
                          <span>2-3 (Balanced)</span>
                          <span>5 (Aggressive)</span>
                        </div>
                      </div>
                    </div>

                    {/* Circuit Breaker */}
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <Label className="text-sm font-medium flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          Circuit Breaker Protection
                        </Label>
                        <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          Automatically stop scraping on repeated failures
                        </p>
                      </div>
                      <Switch
                        checked={enableCircuitBreaker}
                        onCheckedChange={setEnableCircuitBreaker}
                        className={`${isDark ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`}
                      />
                    </div>
                  </div>

                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setShowMoreSettingsDialog(false)}
                      className={`rounded-lg ${isDark ? 'border-gray-600 text-gray-300 hover:bg-gray-800' : ''}`}
                    >
                      Close
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Session Info */}
              <div className="pt-6 border-t space-y-4">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-muted-foreground">SESSION INFO</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full ${clientSideScraping.isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                        <span className="text-sm">Status</span>
                      </div>
                      <Badge variant={clientSideScraping.isActive ? "default" : "secondary"} className="rounded-full">
                        {clientSideScraping.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Data Type</span>
                      <div className="flex items-center gap-2">
                        <div className={`p-1 rounded ${getTypeColor(selectedScrapingType.type)} bg-opacity-20`}>
                          {getTypeIcon(selectedScrapingType.type)}
                        </div>
                        <span className="text-sm font-medium">{selectedScrapingType.label}</span>
                      </div>
                    </div>
                    {clientSideScraping.isActive && (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Mode</span>
                          <Badge variant={clientSideScraping.isPaused ? "outline" : "secondary"} className="rounded-full">
                            {clientSideScraping.isPaused ? 'Paused' : 'Continuous'}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Session ID</span>
                          <code className={`text-xs font-mono px-2 py-1 rounded ${
                            isDark ? 'bg-gray-800' : 'bg-gray-100'
                          }`}>
                            {clientSideScraping.sessionId.slice(0, 8)}...
                          </code>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* System Status */}
          <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800">
                  <Server className="h-5 w-5" />
                </div>
                System Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <Database className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <div className="font-medium text-sm">Auto-Save Enabled</div>
                  <div className="text-xs text-muted-foreground">All data saved to database</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                  <Wifi className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <div className="font-medium text-sm">Single Session</div>
                  <div className="text-xs text-muted-foreground">One active session per browser</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                  <Pause className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <div className="font-medium text-sm">Auto-Pause</div>
                  <div className="text-xs text-muted-foreground">Pauses on tab switch</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                  <TrendingUp className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <div className="font-medium text-sm">Performance</div>
                  <div className="text-xs text-muted-foreground">Optimized for reliability</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 gap-3">
            <Button
              variant="outline"
              className="rounded-xl h-11"
              disabled={clientSideScraping.isActive}
              onClick={() => {
                // Reset auto range to recalculate
                setAutoRange(null);
                setIsCalculatingRange(false);
                toast.success('Refreshing data ranges...');
              }}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Ranges
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
});

export default QuickScrapingActionsSection;
