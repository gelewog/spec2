import React from 'react';
import { Database, Info, RefreshCw, Eye, FileText, Download, ChevronDown, ExternalLink } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Prism from 'prismjs';
import 'prismjs/components/prism-json';
import 'prismjs/plugins/line-numbers/prism-line-numbers';
import 'prismjs/plugins/line-numbers/prism-line-numbers.css';
import 'prismjs/themes/prism-coy.css';

interface ScrapingLogWithDevice {
  id: number;
  time: string;
  level: 'info' | 'warning' | 'error' | 'success';
  source: string;
  message: string;
  type: 'devices' | 'news' | 'images' | 'glossary';
  duration?: number | null;
  action?: any;
  item_id?: number | null;
  item_name?: string | null;
}

interface PreviewTabProps {
  isDark: boolean;
  selectedLog: ScrapingLogWithDevice | null;
  apiData: any;
  sectionsData: any;
  featuresData: any;
  isLoadingApiData: boolean;
  apiError: string | null;
  isLiveApiDataPreviewExpanded: boolean;
  isScrapedDataPreviewExpanded: boolean;
  isFallbackDataPreviewExpanded: boolean;
  isFeaturesDataPreviewExpanded: boolean;
  handleLiveApiDataPreviewToggle: (expanded: boolean) => void;
  handleScrapedDataPreviewToggle: (expanded: boolean) => void;
  handleFallbackDataPreviewToggle: (expanded: boolean) => void;
  handleFeaturesDataPreviewToggle: (expanded: boolean) => void;
}

export default function PreviewTab({
  isDark,
  selectedLog,
  apiData,
  sectionsData,
  featuresData,
  isLoadingApiData,
  apiError,
  isLiveApiDataPreviewExpanded,
  isScrapedDataPreviewExpanded,
  isFallbackDataPreviewExpanded,
  isFeaturesDataPreviewExpanded,
  handleLiveApiDataPreviewToggle,
  handleScrapedDataPreviewToggle,
  handleFallbackDataPreviewToggle,
  handleFeaturesDataPreviewToggle,
}: PreviewTabProps) {
  // JSON Code Preview Component with PrismJS
  const JsonCodePreview = ({ data, isDark }: { data: any; isDark: boolean }) => {
    const [codeRef, setCodeRef] = React.useState<HTMLPreElement | null>(null);
    const [copyStatus, setCopyStatus] = React.useState<'idle' | 'copying' | 'copied' | 'error'>('idle');

    React.useEffect(() => {
      if (codeRef && Prism) {
        Prism.highlightAllUnder(codeRef);
      }
    }, [data, codeRef]);

    const jsonData = data ? JSON.stringify(data, null, 2) : 'No log data available';

    const handleCopy = async () => {
      try {
        setCopyStatus('copying');
        await navigator.clipboard.writeText(jsonData);
        setCopyStatus('copied');
        setTimeout(() => setCopyStatus('idle'), 2000);
      } catch (error) {
        setCopyStatus('error');
        setTimeout(() => setCopyStatus('idle'), 2000);
      }
    };

    const handleDownload = () => {
      try {
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `scraping-log-data-${data?.id || 'unknown'}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Download failed:', error);
      }
    };

    return (
      <div className={`rounded-xl overflow-hidden border backdrop-blur-sm ${isDark ? 'bg-slate-900/50 border-slate-700/50' : 'bg-white/95 border-gray-200/50'}`}>
        <div className={`flex items-center justify-between px-4 py-3 border-b ${isDark ? 'bg-slate-800/30 border-slate-700/50' : 'bg-gray-50/50 border-gray-200/50'}`}>
          <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
            JSON Data
          </span>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
              <span className="font-mono">application/json</span>
              <span>{jsonData.length.toLocaleString()} bytes</span>
              <span>• {jsonData.split('\n').length} lines</span>
            </div>
            <div className="flex items-center gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCopy}
                      className={`h-7 w-7 p-0 transition-all duration-200 ${isDark ? 'hover:bg-slate-700/50 text-slate-400 hover:text-slate-300' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'}`}
                      disabled={copyStatus === 'copying'}
                    >
                      {copyStatus === 'copying' ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : copyStatus === 'copied' ? (
                        <Eye className="h-3.5 w-3.5 text-emerald-500" />
                      ) : copyStatus === 'error' ? (
                        <Database className="h-3.5 w-3.5 text-red-500" />
                      ) : (
                        <FileText className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {copyStatus === 'copied' ? 'Copied!' : copyStatus === 'error' ? 'Copy failed' : 'Copy to clipboard'}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleDownload}
                      className={`h-7 w-7 p-0 transition-all duration-200 ${isDark ? 'hover:bg-slate-700/50 text-slate-400 hover:text-slate-300' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'}`}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Download JSON file
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>
        <div className="overflow-auto max-h-96">
          <pre ref={setCodeRef} className="line-numbers p-4 text-xs leading-relaxed">
            <code className={`language-json ${isDark ? 'text-slate-300' : 'text-gray-800'}`}>
              {jsonData}
            </code>
          </pre>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Loading State */}
      {isLoadingApiData && (
        <div className="flex flex-col items-center justify-center py-12">
          <div className={`p-4 rounded-2xl mb-4 ${isDark ? 'bg-slate-800/50' : 'bg-gray-100/50'}`}>
            <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
          </div>
          <div className="text-center space-y-2">
            <p className={`font-medium ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
              Loading live data
            </p>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
              Fetching current state from API...
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {apiError && !isLoadingApiData && (
        <div className={`flex items-start gap-4 p-6 rounded-2xl border ${isDark ? 'bg-rose-950/10 border-rose-800/30' : 'bg-rose-50 border-rose-200'}`}>
          <div className={`p-2.5 rounded-xl ${isDark ? 'bg-rose-900/20' : 'bg-rose-100'}`}>
            <Database className="h-5 w-5 text-rose-500" />
          </div>
          <div className="space-y-1.5">
            <p className={`font-medium ${isDark ? 'text-rose-300' : 'text-rose-800'}`}>
              Live Data Unavailable
            </p>
            <p className={`text-sm ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>
              {apiError}
            </p>
          </div>
        </div>
      )}

      {/* Live API Data Display */}
      {apiData && !isLoadingApiData && !apiError && (
        <div className="space-y-3">
          <button
            onClick={() => handleLiveApiDataPreviewToggle(!isLiveApiDataPreviewExpanded)}
            className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
              isDark
                ? 'text-emerald-400 hover:from-emerald-950/20 hover:to-teal-950/10 border-emerald-800/50 hover:border-emerald-700/70'
                : 'text-emerald-600 hover:from-emerald-50/50 hover:to-teal-50/30 border-emerald-200/50 hover:border-emerald-300/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Live API Data
              <Badge variant="default" className={`text-xs ${isDark ? 'bg-emerald-900/20 text-emerald-300' : 'bg-emerald-100 text-emerald-800'}`}>
                Current State
              </Badge>
            </div>
            <div className={`transition-transform duration-200 ${isLiveApiDataPreviewExpanded ? 'rotate-0' : '-rotate-90'}`}>
              <ChevronDown className="h-5 w-5" />
            </div>
          </button>

          {/* Collapsible Content */}
          {isLiveApiDataPreviewExpanded && (
            <div className={`bg-gradient-to-br ${isDark ? 'from-emerald-950/20 to-emerald-900' : 'from-emerald-50 to-emerald-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-emerald-700/50' : 'border-emerald-200/50'} animate-fade-down animate-once animate-duration-300`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-emerald-900/20' : 'bg-emerald-100'}`}>
                    <Database className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                      API Response Data
                    </h4>
                    
                          <a
                            href={`/api/${selectedLog?.type}/${selectedLog?.item_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1 text-xs transition-colors hover:underline cursor-pointer ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-500 hover:text-blue-600'}`}
                          >
                            
                            /api/{selectedLog?.type}/{selectedLog?.item_id}
                          <ExternalLink className="h-3 w-3" /></a>
                  </div>
                </div>
              </div>

              <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-slate-700 bg-slate-900/30' : 'border-gray-200 bg-white/50'}`}>
                <JsonCodePreview data={apiData} isDark={isDark} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Scraped Data Display */}
      {!isLoadingApiData && !apiError && selectedLog?.action && (
        <div className="space-y-3">
          <button
            onClick={() => handleScrapedDataPreviewToggle(!isScrapedDataPreviewExpanded)}
            className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
              isDark
                ? 'text-blue-400 hover:from-blue-950/20 hover:to-indigo-950/10 border-blue-800/50 hover:border-blue-700/70'
                : 'text-blue-600 hover:from-blue-50/50 hover:to-indigo-50/30 border-blue-200/50 hover:border-blue-300/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Scraped Data
              <Badge variant="outline" className={`text-xs ${isDark ? 'border-slate-600 text-slate-400' : 'border-gray-300 text-gray-600'}`}>
                Historical
              </Badge>
            </div>
            <div className={`transition-transform duration-200 ${isScrapedDataPreviewExpanded ? 'rotate-0' : '-rotate-90'}`}>
              <ChevronDown className="h-5 w-5" />
            </div>
          </button>

          {/* Collapsible Content */}
          {isScrapedDataPreviewExpanded && (
            <div className={`bg-gradient-to-br ${isDark ? 'from-blue-950/20 to-blue-900' : 'from-blue-50 to-blue-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-blue-700/50' : 'border-blue-200/50'} animate-fade-down animate-once animate-duration-300`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-900/20' : 'bg-blue-100'}`}>
                    <FileText className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                      Historical Scraped Data
                    </h4>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      Captured during scraping process
                    </p>
                  </div>
                </div>
              </div>

              <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-slate-700 bg-slate-900/30' : 'border-gray-200 bg-white/50'}`}>
                <JsonCodePreview data={selectedLog.action} isDark={isDark} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Fallback to Log Data */}
      {!apiData && !isLoadingApiData && !apiError && !selectedLog?.action && selectedLog && (
        <div className="space-y-3">
          <button
            onClick={() => handleFallbackDataPreviewToggle(!isFallbackDataPreviewExpanded)}
            className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
              isDark
                ? 'text-slate-400 hover:from-slate-950/20 hover:to-gray-950/10 border-slate-700/50 hover:border-slate-600/70'
                : 'text-slate-600 hover:from-slate-50/50 hover:to-gray-50/30 border-slate-200/50 hover:border-slate-300/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Log Entry
              <Badge variant="outline" className={`text-xs ${isDark ? 'border-slate-600 text-slate-400' : 'border-gray-300 text-gray-600'}`}>
                Fallback
              </Badge>
            </div>
            <div className={`transition-transform duration-200 ${isFallbackDataPreviewExpanded ? 'rotate-0' : '-rotate-90'}`}>
              <ChevronDown className="h-5 w-5" />
            </div>
          </button>

          {/* Collapsible Content */}
          {isFallbackDataPreviewExpanded && (
            <div className={`bg-gradient-to-br ${isDark ? 'from-slate-950/20 to-slate-900' : 'from-slate-50 to-slate-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-slate-700/50' : 'border-slate-200/50'} animate-fade-down animate-once animate-duration-300`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-gray-100'}`}>
                    <FileText className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      Complete Log Object
                    </h4>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      Full log entry data structure
                    </p>
                  </div>
                </div>
              </div>

              <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-slate-700 bg-slate-900/30' : 'border-gray-200 bg-white/50'}`}>
                <JsonCodePreview data={selectedLog} isDark={isDark} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Features Data for Devices */}
      {featuresData && selectedLog?.type === 'devices' && !isLoadingApiData && !apiError && (
        <div className="space-y-3">
          <button
            onClick={() => handleFeaturesDataPreviewToggle(!isFeaturesDataPreviewExpanded)}
            className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
              isDark
                ? 'text-purple-400 hover:from-purple-950/20 hover:to-violet-950/10 border-purple-800/50 hover:border-purple-700/70'
                : 'text-purple-600 hover:from-purple-50/50 hover:to-violet-50/30 border-purple-200/50 hover:border-purple-300/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <ExternalLink className="h-5 w-5" />
              Device Features
              <Badge variant="outline" className={`text-xs ${isDark ? 'border-purple-600 text-purple-400' : 'border-purple-300 text-purple-700'}`}>
                Additional Data
              </Badge>
            </div>
            <div className={`transition-transform duration-200 ${isFeaturesDataPreviewExpanded ? 'rotate-0' : '-rotate-90'}`}>
              <ChevronDown className="h-5 w-5" />
            </div>
          </button>

          {/* Collapsible Content */}
          {isFeaturesDataPreviewExpanded && (
            <div className={`bg-gradient-to-br ${isDark ? 'from-purple-950/20 to-purple-900' : 'from-purple-50 to-purple-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-purple-700/50' : 'border-purple-200/50'} animate-fade-down animate-once animate-duration-300`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-purple-900/20' : 'bg-purple-100'}`}>
                    <ExternalLink className="h-4 w-4 text-purple-600" />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${isDark ? 'text-purple-300' : 'text-purple-700'}`}>
                      Device Features Data
                    </h4>
                    
                          <a
                            href={`/api/devices/${selectedLog?.item_id}/features`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1 text-xs transition-colors hover:underline cursor-pointer ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-500 hover:text-blue-600'}`}
                          >
                           
                            /api/devices/{selectedLog?.item_id}/features  <ExternalLink className="h-3 w-3" />
                          </a>
                  </div>
                </div>
              </div>

              <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-slate-700 bg-slate-900/30' : 'border-gray-200 bg-white/50'}`}>
                <JsonCodePreview data={featuresData} isDark={isDark} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Data Comparison Info */}
      {apiData && selectedLog?.action && (
        <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-900/30 border-slate-700' : 'bg-gray-50/50 border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <Info className="h-4 w-4 text-blue-500" />
            <div className="space-y-1">
              <p className={`text-sm font-medium ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
                Data Comparison
              </p>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                Live API data shows current state, while Scraped Data shows historical state at scraping time.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
