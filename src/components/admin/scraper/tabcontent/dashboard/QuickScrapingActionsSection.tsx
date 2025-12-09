'use client';

import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Play, Square, RefreshCw, Zap, Activity, CheckCircle, XCircle,
  Hash, Clock, Target, BarChart3, Database, AlertTriangle, Wifi, WifiOff
} from 'lucide-react';
import { toast } from 'react-toastify';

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
}: QuickScrapingActionsSectionProps) {
  // Auto & Manual range
  const [autoRange, setAutoRange] = useState<{ start: number; end: number; total: number } | null>(null);
  const [manualRange, setManualRange] = useState({ enabled: false, start: '', end: '' });
  const [isCalculatingRange, setIsCalculatingRange] = useState(false);

  // Single device test
  const [singleDeviceTestId, setSingleDeviceTestId] = useState('');
  const [isTestingDevice, setIsTestingDevice] = useState(false);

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
        console.log('🔄 Calculating auto range...');

        // Get last scraped device ID from API endpoint
        console.log('📡 Fetching last device from /api/devices...');
        const lastRes = await fetch('/api/devices?limit=1&sortBy=createdAt&sortOrder=desc');
        console.log('📡 Last device response status:', lastRes.status);

        let lastId = 0;
        if (lastRes.ok) {
          try {
            const lastData = await lastRes.json();
            console.log('📊 Last device data:', lastData);
            lastId = lastData.success && lastData.devices?.[0]?.deviceId ? Number(lastData.devices[0].deviceId) : 0;
          } catch (parseError) {
            console.warn('Failed to parse last device response:', parseError);
            lastId = 0;
          }
        } else {
          console.warn(`Last device API failed (${lastRes.status}), using fallback`);
        }

        // Get latest device ID from website
        console.log('🌐 Fetching latest device from /api/scraper/latest...');
        const latestRes = await fetch('/api/scraper/latest');
        console.log('🌐 Latest device response status:', latestRes.status);

        let latestId = 1000;
        if (latestRes.ok) {
          try {
            const latestData = await latestRes.json();
            console.log('📊 Latest device data:', latestData);
            latestId = latestData.success && latestData.data?.latestDeviceId ? Number(latestData.data.latestDeviceId) : 1000;
          } catch (parseError) {
            console.warn('Failed to parse latest device response:', parseError);
            latestId = 1000;
          }
        } else {
          console.warn(`Latest device API failed (${latestRes.status}), using fallback`);
        }

        console.log('🔢 Calculated IDs:', { lastId, latestId });

        const start = lastId > 0 ? lastId + 1 : 1;
        const end = latestId;
        const total = Math.max(0, end - start + 1);

        console.log('📈 Final range:', { start, end, total });

        setAutoRange({ start, end, total });
        toast.success(`Auto range ready: ${start.toLocaleString()} → ${end.toLocaleString()} (${total.toLocaleString()} devices)`);
      } catch (err) {
        console.error('❌ Failed to calculate range:', err);
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        toast.error(`Failed to calculate range: ${errorMessage}. Using manual mode.`);
      } finally {
        setIsCalculatingRange(false);
      }
    };
    calculateRange();
  }, [autoRange]);

  // === CORE SCRAPING LOOP ===
  useEffect(() => {
    if (!clientSideScraping.isActive || clientSideScraping.shouldPause) return;

    let cancelled = false;

    const scrapeDevice = async (deviceId: number) => {
      if (cancelled) return;

      // Add skeleton row to table
      updateScrapedData(deviceId, 'start');

      try {
        const res = await fetch(`/api/scraper/devices?deviceId=${deviceId}&saveToDatabase=true&gallery=true&mainImage=true`, {
          signal: AbortSignal.timeout(30000)
        });

        if (!res.ok) {
          // Handle different HTTP status codes
          if (res.status === 500) {
            throw new Error(`Server error - device ${deviceId} may not exist or scraping failed`);
          } else if (res.status === 404) {
            throw new Error(`Device ${deviceId} not found`);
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
        console.log(`API Response for device ${deviceId}:`, data);

        if (data.success) {
          setClientSideScraping(prev => ({
            ...prev,
            successfulCount: prev.successfulCount + 1,
            processedCount: prev.processedCount + 1
          }));
          // Update skeleton row with success data - use data.data.device for the correct structure
          // Store the full API response data so it can be used by the modal
          updateScrapedData(deviceId, 'success', data.data?.device || data.device || data, data.data || data);
        } else {
          throw new Error(data.error || 'Unknown API error');
        }
      } catch (err: any) {
        console.error(`Scraping failed for device ${deviceId}:`, err);
        setClientSideScraping(prev => ({
          ...prev,
          failedCount: prev.failedCount + 1,
          processedCount: prev.processedCount + 1
        }));
        updateScrapedData(deviceId, 'error', { error: err.message });

        // Only show toast for certain types of errors, not for every 404/500
        if (err.message.includes('Rate limited') || err.message.includes('Network') || err.message.includes('timeout')) {
          toast.error(`Device ${deviceId} failed: ${err.message}`, {
            autoClose: 3000,
          });
        }
      }
    };

    const next = () => {
      if (cancelled || clientSideScraping.shouldPause) return;
      const nextId = clientSideScraping.currentDeviceId + 1;
      setClientSideScraping(prev => ({ ...prev, currentDeviceId: nextId }));

      // Delay 6–9 detik + jitter
      const delay = 6000 + Math.floor(Math.random() * 3000);
      setTimeout(() => scrapeDevice(nextId), delay);
    };

    scrapeDevice(clientSideScraping.currentDeviceId).then(next);

    return () => { cancelled = true; };
  }, [clientSideScraping.currentDeviceId, clientSideScraping.isActive, clientSideScraping.shouldPause, setClientSideScraping]);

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

    toast.success(`Scraping started from device ${startId.toLocaleString()}`);
  };

  // === HANDLER: Pause ===
  const handlePause = () => {
    setClientSideScraping(prev => ({ ...prev, shouldPause: true, isPaused: true }));
    toast.info('Scraping paused – click "Resume" to continue');
  };

  // === HANDLER: Test Single Device ===
  const handleTestSingleDevice = async () => {
    const id = parseInt(singleDeviceTestId);
    if (isNaN(id) || id < 1) return toast.error('Enter valid device ID');
    setIsTestingDevice(true);
    try {
      const res = await fetch(`/api/scraper/devices?deviceId=${id}&saveToDatabase=true&gallery=true&mainImage=true`);
      const data = await res.json();
      if (data.success) {
        console.log('TEST DEVICE RESULT:', data);
        toast.success(`Device ${id} scraped successfully!`);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className={`border-0 shadow-2xl ${isDark ? 'bg-slate-800/90' : 'bg-white/90'} backdrop-blur`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-blue-600">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl">PhoneDB Scraper Control Center</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Client-side • Always saves to DB • Auto-pause on inactivity
                </p>
              </div>
            </div>
            <Badge variant={isRunning ? "default" : "secondary"} className="text-lg px-4 py-2">
              {isRunning ? <><Wifi className="w-4 h-4 mr-2" />Active</> : <><WifiOff className="w-4 h-4 mr-2" />Idle</>}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Main Control */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-6">
            {/* Primary Action */}
            <div className="flex justify-center gap-4">
              {!isRunning && (
                <Button
                  size="lg"
                  className="h-16 px-12 text-lg font-bold"
                  onClick={handleStartOrResume}
                  disabled={!autoRange && !manualRange.enabled}
                >
                  <Play className="w-6 h-6 mr-3" />
                  {showResume ? 'Resume Scraping' : 'Start Scraping'}
                </Button>
              )}
              {isRunning && (
                <Button size="lg" variant="destructive" className="h-16 px-12 text-lg font-bold" onClick={handlePause}>
                  <Square className="w-6 h-6 mr-3" />
                  Pause Scraping
                </Button>
              )}
            </div>

            {/* Auto Range Display */}
            {autoRange && (
              <div className="text-center p-6 rounded-xl bg-muted">
                <p className="text-sm text-muted-foreground">Auto-detected range</p>
                <p className="text-2xl font-bold">
                  {autoRange.start.toLocaleString()} → {autoRange.end.toLocaleString()}
                </p>
                <p className="text-lg">{autoRange.total.toLocaleString()} devices remaining</p>
              </div>
            )}

            {/* Manual Range Toggle */}
            <div className="border rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <Checkbox
                  id="manual"
                  checked={manualRange.enabled}
                  onCheckedChange={(c) => setManualRange(prev => ({ ...prev, enabled: !!c }))}
                  disabled={clientSideScraping.isActive}
                />
                <Label htmlFor="manual" className="font-medium">Use Manual Range (override auto)</Label>
              </div>
              {manualRange.enabled && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Start ID</Label>
                    <Input
                      type="number"
                      value={manualRange.start}
                      onChange={(e) => setManualRange(prev => ({ ...prev, start: e.target.value }))}
                      placeholder="5000"
                    />
                  </div>
                  <div>
                    <Label>End ID</Label>
                    <Input
                      type="number"
                      value={manualRange.end}
                      onChange={(e) => setManualRange(prev => ({ ...prev, end: e.target.value }))}
                      placeholder="6500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Real-time Stats */}
            {clientSideScraping.isActive && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate__animated animate__fadeInUp animate__faster">
                <div className="text-center p-4 rounded-xl bg-muted animate__animated animate__zoomIn animate__delay-1s">
                  <Hash className="w-8 h-8 mx-auto mb-2 text-blue-600 animate__animated animate__bounceIn animate__infinite animate__slow" />
                  <div className="text-2xl font-bold animate__animated animate__pulse animate__infinite animate__slow">{clientSideScraping.currentDeviceId}</div>
                  <div className="text-sm text-muted-foreground">Current</div>
                </div>
                <div className="text-center p-4 rounded-xl bg-muted animate__animated animate__zoomIn animate__delay-1s">
                  <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-600 animate__animated animate__heartBeat animate__infinite animate__slow" />
                  <div className="text-2xl font-bold animate__animated animate__pulse animate__infinite animate__slow">{clientSideScraping.successfulCount}</div>
                  <div className="text-sm text-muted-foreground">Success</div>
                </div>
                <div className="text-center p-4 rounded-xl bg-muted animate__animated animate__zoomIn animate__delay-1s">
                  <XCircle className="w-8 h-8 mx-auto mb-2 text-red-600 animate__animated animate__shakeX animate__infinite animate__slow" />
                  <div className="text-2xl font-bold animate__animated animate__pulse animate__infinite animate__slow">{clientSideScraping.failedCount}</div>
                  <div className="text-sm text-muted-foreground">Failed</div>
                </div>
                <div className="text-center p-4 rounded-xl bg-muted animate__animated animate__zoomIn animate__delay-1s">
                  <Activity className="w-8 h-8 mx-auto mb-2 text-purple-600 animate__animated animate__rotateIn animate__infinite animate__slow" />
                  <div className="text-2xl font-bold animate__animated animate__pulse animate__infinite animate__slow">{clientSideScraping.processedCount}</div>
                  <div className="text-sm text-muted-foreground">Processed</div>
                </div>
              </div>
            )}

            {/* Single Device Test */}
            <div className="border-t pt-6">
              <h3 className="font-semibold mb-4">Test Single Device</h3>
              <div className="flex gap-3">
                <Input
                  type="number"
                  placeholder="Enter device ID (e.g. 7750)"
                  value={singleDeviceTestId}
                  onChange={(e) => setSingleDeviceTestId(e.target.value)}
                  disabled={clientSideScraping.isActive}
                />
                <Button onClick={handleTestSingleDevice} disabled={isTestingDevice || clientSideScraping.isActive}>
                  {isTestingDevice ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Test'}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
});

export default QuickScrapingActionsSection;
