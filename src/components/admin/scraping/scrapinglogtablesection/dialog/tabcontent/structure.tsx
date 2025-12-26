import React, { useState } from 'react';
import { Database, FileText, Code, Info, RefreshCw, XCircle, ChevronDown, ChevronRight } from 'lucide-react';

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

interface StructureTabProps {
  isDark: boolean;
  selectedLog: ScrapingLogWithDevice | null;
  apiData: any;
  sectionsData: any;
  featuresData: any;
  isLoadingApiData: boolean;
  apiError: string | null;
  isLiveDataStructureExpanded: boolean;
  isScrapedDataStructureExpanded: boolean;
  isCompleteLogStructureExpanded: boolean;
  isFeaturesStructureExpanded: boolean;
  handleLiveDataStructureToggle: (expanded: boolean) => void;
  handleScrapedDataStructureToggle: (expanded: boolean) => void;
  handleCompleteLogStructureToggle: (expanded: boolean) => void;
  handleFeaturesStructureToggle: (expanded: boolean) => void;
}

export default function StructureTab({
  isDark,
  selectedLog,
  apiData,
  sectionsData,
  featuresData,
  isLoadingApiData,
  apiError,
  isLiveDataStructureExpanded,
  isScrapedDataStructureExpanded,
  isCompleteLogStructureExpanded,
  isFeaturesStructureExpanded,
  handleLiveDataStructureToggle,
  handleScrapedDataStructureToggle,
  handleCompleteLogStructureToggle,
  handleFeaturesStructureToggle,
}: StructureTabProps) {
  // JSON Structure Viewer Component with Expandable Accordion
  const JsonStructureViewer = ({ data, level = 0, maxItems = 10, isDark }: { data: any; level?: number; maxItems?: number; isDark: boolean }) => {
    const [isExpanded, setIsExpanded] = useState(level < 2); // Auto-expand first 2 levels
    const [showAll, setShowAll] = useState(false);

    const indent = '  '.repeat(level);

    if (data === null || data === undefined) {
      return <span className={isDark ? 'text-slate-500' : 'text-gray-500'}>null</span>;
    }

    if (typeof data === 'string') {
      return <span className={isDark ? 'text-emerald-400' : 'text-green-600'}>"{data}"</span>;
    }

    if (typeof data === 'number' || typeof data === 'boolean') {
      return <span className={isDark ? 'text-cyan-400' : 'text-blue-600'}>{String(data)}</span>;
    }

    if (Array.isArray(data)) {
      if (data.length === 0) {
        return <span className={isDark ? 'text-slate-500' : 'text-gray-500'}>[]</span>;
      }

      const displayItems = showAll ? data : data.slice(0, maxItems);

      return (
        <div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`inline-flex items-center justify-center whitespace-nowrap font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive rounded-md gap-1.5 has-[&svg]:px-2.5 h-6 px-2 text-xs font-mono cursor-pointer ${
              isDark
                ? 'hover:bg-slate-700/50 text-slate-300 hover:text-slate-200'
                : 'hover:bg-gray-100 text-gray-700 hover:text-gray-900'
            }`}
          >
            {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            Array ({data.length} items)
          </button>
          {isExpanded && (
            <div className={`ml-4 space-y-1 border-l-2 pl-3 ${isDark ? 'border-slate-600/50' : 'border-border/30'}`}>
              {displayItems.map((item, index) => (
                <div key={index}>
                  <JsonStructureViewer data={item} level={level + 1} maxItems={maxItems} isDark={isDark} />
                  {index < displayItems.length - 1 && ','}
                </div>
              ))}
              {data.length > maxItems && !showAll && (
                <button
                  onClick={() => setShowAll(true)}
                  className={`text-sm underline cursor-pointer transition-colors ${
                    isDark
                      ? 'text-blue-400 hover:text-blue-300'
                      : 'text-blue-500 hover:text-blue-600'
                  }`}
                >
                  ... and {data.length - maxItems} more items (click to show all)
                </button>
              )}
            </div>
          )}
        </div>
      );
    }

    if (typeof data === 'object') {
      const entries = Object.entries(data);
      if (entries.length === 0) {
        return <span className={isDark ? 'text-slate-500' : 'text-gray-500'}>{"{}"}</span>;
      }

      const displayEntries = showAll ? entries : entries.slice(0, maxItems);

      return (
        <div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`inline-flex items-center justify-center whitespace-nowrap font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive rounded-md gap-1.5 has-[&svg]:px-2.5 h-6 px-2 text-xs font-mono cursor-pointer ${
              isDark
                ? 'hover:bg-slate-700/50 text-slate-300 hover:text-slate-200'
                : 'hover:bg-gray-100 text-gray-700 hover:text-gray-900'
            }`}
          >
            {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            Object ({entries.length} properties)
          </button>
          {isExpanded && (
            <div className={`ml-4 space-y-1 border-l-2 pl-3 ${isDark ? 'border-slate-600/50' : 'border-border/30'}`}>
              {displayEntries.map(([key, value], index) => (
                <div key={key} className="flex gap-2 text-sm">
                  <span className={`font-semibold min-w-max ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{key}:</span>
                  <JsonStructureViewer data={value} level={level + 1} maxItems={maxItems} isDark={isDark} />
                  {index < displayEntries.length - 1 && ','}
                </div>
              ))}
              {entries.length > maxItems && !showAll && (
                <button
                  onClick={() => setShowAll(true)}
                  className={`text-sm underline cursor-pointer transition-colors ${
                    isDark
                      ? 'text-blue-400 hover:text-blue-300'
                      : 'text-blue-500 hover:text-blue-600'
                  }`}
                >
                  ... and {entries.length - maxItems} more properties (click to show all)
                </button>
              )}
            </div>
          )}
        </div>
      );
    }

    return <span className={isDark ? 'text-rose-400' : 'text-red-600'}>Unknown type</span>;
  };

  return (
    <div className="space-y-6">
      {/* Live API Data Structure */}
      {apiData && !isLoadingApiData && !apiError && (
        <div className="space-y-3">
          <button
            onClick={() => handleLiveDataStructureToggle(!isLiveDataStructureExpanded)}
            className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
              isDark
                ? 'text-emerald-400 hover:from-emerald-950/20 hover:to-teal-950/10 border-emerald-800/50 hover:border-emerald-700/70'
                : 'text-emerald-600 hover:from-emerald-50/50 hover:to-teal-50/30 border-emerald-200/50 hover:border-emerald-300/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Live Data Structure
              <span className={`text-xs px-2 py-1 rounded-md ${isDark ? 'bg-emerald-900/20 text-emerald-300' : 'bg-emerald-100 text-emerald-800'}`}>
                {Object.keys(apiData).length} properties
              </span>
            </div>
            <div className={`transition-transform duration-200 ${isLiveDataStructureExpanded ? 'rotate-0' : '-rotate-90'}`}>
              <ChevronDown className="h-5 w-5" />
            </div>
          </button>

          {/* Collapsible Content */}
          {isLiveDataStructureExpanded && (
            <div className={`bg-gradient-to-br ${isDark ? 'from-emerald-950/20 to-emerald-900' : 'from-emerald-50 to-emerald-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-emerald-700/50' : 'border-emerald-200/50'} animate-fade-down animate-once animate-duration-300`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-emerald-900/20' : 'bg-emerald-100'}`}>
                    <Database className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                      API Response Structure
                    </h4>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      Current API response data hierarchy
                    </p>
                  </div>
                </div>
              </div>

              <div className={`rounded-xl border p-4 h-[300px] overflow-auto ${isDark ? 'border-slate-700 bg-slate-900/30' : 'border-gray-200 bg-white/50'}`}>
                <div className="space-y-1">
                  <JsonStructureViewer data={apiData} isDark={isDark} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Scraped Data Structure */}
      {!isLoadingApiData && !apiError && selectedLog?.action && (
        <div className="space-y-3">
          <button
            onClick={() => handleScrapedDataStructureToggle(!isScrapedDataStructureExpanded)}
            className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
              isDark
                ? 'text-blue-400 hover:from-blue-950/20 hover:to-indigo-950/10 border-blue-800/50 hover:border-blue-700/70'
                : 'text-blue-600 hover:from-blue-50/50 hover:to-indigo-50/30 border-blue-200/50 hover:border-blue-300/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Scraped Data Structure
              <span className={`text-xs px-2 py-1 rounded-md ${isDark ? 'border-slate-600 text-slate-400' : 'border-gray-300 text-gray-600'}`}>
                {selectedLog.action ? Object.keys(selectedLog.action).length : 0} properties
              </span>
            </div>
            <div className={`transition-transform duration-200 ${isScrapedDataStructureExpanded ? 'rotate-0' : '-rotate-90'}`}>
              <ChevronDown className="h-5 w-5" />
            </div>
          </button>

          {/* Collapsible Content */}
          {isScrapedDataStructureExpanded && (
            <div className={`bg-gradient-to-br ${isDark ? 'from-blue-950/20 to-blue-900' : 'from-blue-50 to-blue-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-blue-700/50' : 'border-blue-200/50'} animate-fade-down animate-once animate-duration-300`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-900/20' : 'bg-blue-100'}`}>
                    <FileText className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                      Historical Data Structure
                    </h4>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      Historical data structure from scraping process
                    </p>
                  </div>
                </div>
              </div>

              <div className={`rounded-xl border p-4 h-[250px] overflow-auto ${isDark ? 'border-slate-700 bg-slate-900/30' : 'border-gray-200 bg-white/50'}`}>
                <div className="space-y-1">
                  <JsonStructureViewer data={selectedLog.action} isDark={isDark} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Complete Log Structure */}
      {!apiData && !isLoadingApiData && !apiError && !selectedLog?.action && selectedLog && (
        <div className="space-y-3">
          <button
            onClick={() => handleCompleteLogStructureToggle(!isCompleteLogStructureExpanded)}
            className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
              isDark
                ? 'text-slate-400 hover:from-slate-950/20 hover:to-gray-950/10 border-slate-700/50 hover:border-slate-600/70'
                : 'text-slate-600 hover:from-slate-50/50 hover:to-gray-50/30 border-slate-200/50 hover:border-slate-300/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              Complete Log Structure
              <span className={`text-xs px-2 py-1 rounded-md ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-gray-100 text-gray-700'}`}>
                {Object.keys(selectedLog).length} properties
              </span>
            </div>
            <div className={`transition-transform duration-200 ${isCompleteLogStructureExpanded ? 'rotate-0' : '-rotate-90'}`}>
              <ChevronDown className="h-5 w-5" />
            </div>
          </button>

          {/* Collapsible Content */}
          {isCompleteLogStructureExpanded && (
            <div className={`bg-gradient-to-br ${isDark ? 'from-slate-950/20 to-slate-900' : 'from-slate-50 to-slate-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-slate-700/50' : 'border-slate-200/50'} animate-fade-down animate-once animate-duration-300`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-gray-100'}`}>
                    <Code className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      Full Log Object Hierarchy
                    </h4>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      Complete structure of the log entry data
                    </p>
                  </div>
                </div>
              </div>

              <div className={`rounded-xl border p-4 h-[350px] overflow-auto ${isDark ? 'border-slate-700 bg-slate-900/30' : 'border-gray-200 bg-white/50'}`}>
                <div className="space-y-1">
                  <JsonStructureViewer data={selectedLog} isDark={isDark} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Features Data Structure */}
      {featuresData && selectedLog?.type === 'devices' && !isLoadingApiData && !apiError && (
        <div className="space-y-3">
          <button
            onClick={() => handleFeaturesStructureToggle(!isFeaturesStructureExpanded)}
            className={`w-full text-left text-lg font-semibold border-b pb-2 flex items-center justify-between hover:bg-gradient-to-r transition-all duration-200 rounded-lg px-3 py-2 -mx-3 ${
              isDark
                ? 'text-purple-400 hover:from-purple-950/20 hover:to-violet-950/10 border-purple-800/50 hover:border-purple-700/70'
                : 'text-purple-600 hover:from-purple-50/50 hover:to-violet-50/30 border-purple-200/50 hover:border-purple-300/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Features Structure
              <span className={`text-xs px-2 py-1 rounded-md ${isDark ? 'border-purple-600 text-purple-400' : 'border-purple-300 text-purple-700'}`}>
                {featuresData ? Object.keys(featuresData).length : 0} properties
              </span>
            </div>
            <div className={`transition-transform duration-200 ${isFeaturesStructureExpanded ? 'rotate-0' : '-rotate-90'}`}>
              <ChevronDown className="h-5 w-5" />
            </div>
          </button>

          {/* Collapsible Content */}
          {isFeaturesStructureExpanded && (
            <div className={`bg-gradient-to-br ${isDark ? 'from-purple-950/20 to-purple-900' : 'from-purple-50 to-purple-100'} rounded-xl p-6 shadow-sm border ${isDark ? 'border-purple-700/50' : 'border-purple-200/50'} animate-fade-down animate-once animate-duration-300`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-purple-900/20' : 'bg-purple-100'}`}>
                    <FileText className="h-4 w-4 text-purple-600" />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${isDark ? 'text-purple-300' : 'text-purple-700'}`}>
                      Device Features Hierarchy
                    </h4>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      Device features data structure
                    </p>
                  </div>
                </div>
              </div>

              <div className={`rounded-xl border p-4 h-[200px] overflow-auto ${isDark ? 'border-slate-700 bg-slate-900/30' : 'border-gray-200 bg-white/50'}`}>
                <div className="space-y-1">
                  <JsonStructureViewer data={featuresData} isDark={isDark} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Loading State */}
      {isLoadingApiData && (
        <div className="flex flex-col items-center justify-center py-12">
          <div className={`p-4 rounded-2xl mb-4 ${isDark ? 'bg-slate-800/50' : 'bg-gray-100/50'}`}>
            <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
          </div>
          <div className="text-center space-y-2">
            <p className={`font-medium ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
              Analyzing data structures
            </p>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
              Loading structure hierarchy...
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {apiError && !isLoadingApiData && (
        <div className={`flex items-start gap-4 p-6 rounded-2xl border ${isDark ? 'bg-rose-950/10 border-rose-800/30' : 'bg-rose-50 border-rose-200'}`}>
          <div className={`p-2.5 rounded-xl ${isDark ? 'bg-rose-900/20' : 'bg-rose-100'}`}>
            <XCircle className="h-5 w-5 text-rose-500" />
          </div>
          <div className="space-y-1.5">
            <p className={`font-medium ${isDark ? 'text-rose-300' : 'text-rose-800'}`}>
              Structure Analysis Failed
            </p>
            <p className={`text-sm ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>
              {apiError}
            </p>
          </div>
        </div>
      )}

      {/* Information Panel */}
      <div className={`p-6 rounded-2xl border ${isDark ? 'bg-slate-900/30 border-slate-700' : 'bg-gray-50/50 border-gray-200'}`}>
        <div className="flex items-start gap-4">
          <div className={`p-2.5 rounded-xl ${isDark ? 'bg-blue-900/20' : 'bg-blue-100'}`}>
            <Info className="h-5 w-5 text-blue-600" />
          </div>
          <div className="space-y-2">
            <h4 className={`font-medium ${isDark ? 'text-slate-200' : 'text-gray-900'}`}>
              Structure Explorer
            </h4>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
              Expand objects and arrays to explore nested data hierarchies.
              Each level shows property counts and data types for better understanding.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                  Object
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                  Array
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-gray-500" />
                <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                  Primitive
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
