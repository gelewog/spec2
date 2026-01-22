'use client';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  TargetIcon, Hash, Maximize2, Settings, ChevronDown, RefreshCw, CheckCircle,
  Loader2, Target, Database, Check, Clock, Globe, Pause, Sparkles, Filter,
  Smartphone, Package, Building, Cpu, Zap, Shield, FileText
} from 'lucide-react';
import { ScrapingTypeConfig } from '../types';
import { SCRAPING_TYPES, getScrapingTypeConfig } from '../scraping-config';

interface DatabaseMetadata {
  totalItems: number;
  lastUpdated: string;
  successRate: string;
  activeSources: number;
}

interface ConfigurationPanelProps {
  isDark: boolean;
  selectedScrapingType: ScrapingTypeConfig;
  setSelectedScrapingType: (type: ScrapingTypeConfig) => void;
  scrapingState: any;
  scrapingActions: any;
  showAdvanced: boolean;
  setShowAdvanced: (show: boolean) => void;
  setShowMoreSettingsDialog: (show: boolean) => void;
  delay: number;
  setDelay: (delay: number) => void;
  dbMetadata: DatabaseMetadata | null;
  handleRefreshRanges: () => void;
  singleDeviceTestId: string;
  setSingleDeviceTestId: (id: string) => void;
  isTestingDevice: boolean;
  handleTestSingleDevice: () => void;
  isRunning: boolean;
  sessionData: any;
  handleResetToBalanced: () => void;
}

const getTypeColor = (type: string) => {
  const colors = {
    devices: 'bg-blue-500',
    opsys: 'bg-green-500',
    vendor: 'bg-purple-500',
    processor: 'bg-orange-500',
    repository: 'bg-indigo-500'
  };
  return colors[type as keyof typeof colors] || 'bg-gray-500';
};

const getTypeIcon = (type: string) => {
  const icons = {
    devices: <Smartphone className="h-5 w-5" />,
    opsys: <Package className="h-5 w-5" />,
    vendor: <Building className="h-5 w-5" />,
    processor: <Cpu className="h-5 w-5" />,
    repository: <Database className="h-5 w-5" />
  };
  return icons[type as keyof typeof icons] || <Database className="h-5 w-5" />;
};

const ConfigurationPanel: React.FC<ConfigurationPanelProps> = ({
  isDark,
  selectedScrapingType,
  setSelectedScrapingType,
  scrapingState,
  scrapingActions,
  showAdvanced,
  setShowAdvanced,
  setShowMoreSettingsDialog,
  delay,
  setDelay,
  dbMetadata,
  handleRefreshRanges,
  singleDeviceTestId,
  setSingleDeviceTestId,
  isTestingDevice,
  handleTestSingleDevice,
  isRunning,
  sessionData,
  handleResetToBalanced
}) => {
  return (
    <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
      <div className={`h-2 ${getTypeColor(selectedScrapingType.type)}`} />
      <CardHeader className="pb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${getTypeColor(selectedScrapingType.type)}`}>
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
        {/* DATA TYPE SELECTION */}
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
                scrapingActions.clearRange();
                // setCalculatingRange will be handled by useRangeAccessor hook
              }
            }}
            disabled={isRunning}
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
            <SelectContent className={`rounded-xl ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
            }`}>
              {SCRAPING_TYPES.map((type) => (
                <SelectItem
                  key={type.type}
                  value={type.type}
                  className={`py-3 ${
                    isDark ? 'border-b border-slate-700 hover:bg-slate-800' : 'border-b border-gray-100 hover:bg-gray-50'
                  } last:border-b-0 transition-all duration-200 cursor-pointer`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${getTypeColor(type.type)} bg-opacity-10`}>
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

        {/* RANGE CONFIGURATION */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-semibold flex items-center gap-2">
              <Filter className="h-4 w-4" />
              ID Range Configuration
            </Label>
            <div className="flex items-center gap-2">
              <Switch
                checked={scrapingState.manualRange?.enabled || false}
                onCheckedChange={(checked) =>
                  scrapingActions.setManualRange({
                    enabled: checked,
                    start: scrapingState.manualRange?.start || '',
                    end: scrapingState.manualRange?.end || ''
                  })
                }
                disabled={isRunning}
                className={`${
                  isDark
                    ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-600'
                    : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300'
                }`}
              />
              <span className="text-sm font-medium">Manual Range</span>
            </div>
          </div>

          {scrapingState.manualRange?.enabled ? (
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
                  value={scrapingState.manualRange.start}
                  onChange={(e) =>
                    scrapingActions.setManualRange({
                      ...scrapingState.manualRange!,
                      start: e.target.value
                    })
                  }
                  placeholder="Enter start ID"
                  disabled={isRunning}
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
                  value={scrapingState.manualRange.end}
                  onChange={(e) =>
                    scrapingActions.setManualRange({
                      ...scrapingState.manualRange!,
                      end: e.target.value
                    })
                  }
                  placeholder="Enter end ID"
                  disabled={isRunning}
                  className="rounded-lg h-11"
                />
              </div>
            </div>
          ) : scrapingState.isCalculatingRange ? (
            <div className={`p-6 border rounded-xl bg-gradient-to-br transition-all duration-300 ease-in-out ${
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
                <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-muted-foreground'}`}>
                  Fetching range from database...
                </span>
              </div>
            </div>
          ) : scrapingState.autoRange ? (
            <div className={`p-5 border rounded-xl bg-gradient-to-br ${
              isDark
                ? 'from-blue-950/30 to-indigo-950/30 border-slate-700/50'
                : 'from-blue-50 to-indigo-50 border-gray-200/50'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-900/50' : 'bg-blue-100'}`}>
                    <Target className={`h-4 w-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                  </div>
                  <div>
                    <div className="font-semibold">Auto-detected Range</div>
                    <div className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      From database API
                    </div>
                  </div>
                </div>
                <Badge className={`px-3 py-1 rounded-full ${
                  isDark ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700'
                }`}>
                  {scrapingState.autoRange.total.toLocaleString()} items
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className={`${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Range</span>
                  <span className="font-semibold">
                    {scrapingState.autoRange.start.toLocaleString()} → {scrapingState.autoRange.end.toLocaleString()}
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

                {/* DATABASE METADATA */}
                {dbMetadata && (
                  <div className={`mt-3 pt-3 border-t ${isDark ? 'border-blue-800/30' : 'border-blue-200'}`}>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        <Database className={`h-3 w-3 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                        <span className={isDark ? 'text-slate-400' : 'text-gray-600'}>
                          {dbMetadata.totalItems} in DB
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CheckCircle className={`h-3 w-3 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
                        <span className={isDark ? 'text-slate-400' : 'text-gray-600'}>
                          {dbMetadata.successRate}% success
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Globe className={`h-3 w-3 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                        <span className={isDark ? 'text-slate-400' : 'text-gray-600'}>
                          {dbMetadata.activeSources} sources
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className={`h-3 w-3 ${isDark ? 'text-amber-400' : 'text-amber-600'}`} />
                        <span className={isDark ? 'text-slate-400' : 'text-gray-600'}>
                          {new Date(dbMetadata.lastUpdated).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* ADVANCED SETTINGS */}
        <div className="space-y-3">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`flex items-center justify-between w-full p-3 border rounded-xl transition-colors ${
              isDark ? 'hover:bg-gray-800 border-slate-700' : 'hover:bg-gray-50 border-gray-200'
            }`}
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
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className={`relative ${
                          isRunning && !sessionData.isPaused ? 'cursor-not-allowed' : 'cursor-pointer'
                        }`}>
                          <Slider
                            value={[delay]}
                            onValueChange={([value]) => setDelay(value)}
                            min={2}
                            max={15}
                            step={1}
                            disabled={isRunning && !sessionData.isPaused}
                            className={`py-4 ${isRunning && !sessionData.isPaused ? 'opacity-50' : ''}`}
                          />
                          {isRunning && !sessionData.isPaused && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <div className={`${
                                isDark
                                  ? 'bg-red-900/80 border-red-500/30'
                                  : 'bg-red-100 border-red-500/20'
                              } border rounded-lg px-2 py-1`}>
                                <div className="flex items-center gap-1">
                                  <Pause className="h-3 w-3 text-red-500" />
                                  <span className={`text-xs font-medium ${
                                    isDark ? 'text-red-300' : 'text-red-600'
                                  }`}>Disabled during active scraping</span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </TooltipTrigger>
                      {isRunning && !sessionData.isPaused && (
                        <TooltipContent className={isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}>
                          <p>Settings cannot be changed while scraping is active.<br />Pause the session first.</p>
                        </TooltipContent>
                      )}
                    </Tooltip>
                  </TooltipProvider>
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
                  disabled={isRunning && !sessionData.isPaused}
                  onClick={handleResetToBalanced}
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

        {/* QUICK TEST */}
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
              disabled={isRunning || isTestingDevice}
              className="flex-1 rounded-lg h-11"
            />
            <Button
              variant="secondary"
              onClick={handleTestSingleDevice}
              disabled={isTestingDevice || isRunning}
              className="shrink-0 h-11 px-6 rounded-lg"
            >
              {isTestingDevice ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Testing...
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
  );
};

export { getTypeColor, getTypeIcon };
export default ConfigurationPanel;