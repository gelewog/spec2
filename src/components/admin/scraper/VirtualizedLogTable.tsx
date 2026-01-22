'use client';

import React, { useState, useRef, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle, XCircle, AlertTriangle, Info, Eye, Database,
  Clock, Cpu, Server, ExternalLink, Filter, ChevronRight,
  Zap, Loader2
} from 'lucide-react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  ColumnResizeMode,
  ColumnResizeDirection,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { motion, AnimatePresence } from 'framer-motion';

// Types
interface ScrapingLogWithDevice {
  id: string | number;
  time: number;
  level: 'info' | 'warning' | 'error' | 'success';
  source: string;
  type: string;
  message: string;
  item_id: number;
  item_name: string;
  duration?: number;
  isSkeleton: boolean;
}

interface VirtualizedLogTableProps {
  logs: ScrapingLogWithDevice[];
  isDark: boolean;
  height?: number;
  itemHeight?: number;
  onLogClick?: (log: ScrapingLogWithDevice) => void;
  isLoading?: boolean;
}

// Helper Functions
const getLogLevelInfo = (level: string, isDark: boolean) => {
  const levelConfigs = {
    success: {
      icon: <CheckCircle className="h-4 w-4" />,
      color: isDark 
        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
        : 'bg-emerald-50 text-emerald-700 border-emerald-200',
      gradient: 'from-emerald-500/10 to-emerald-500/5',
      label: 'Success'
    },
    error: {
      icon: <XCircle className="h-4 w-4" />,
      color: isDark 
        ? 'bg-red-500/10 text-red-400 border-red-500/20' 
        : 'bg-red-50 text-red-700 border-red-200',
      gradient: 'from-red-500/10 to-red-500/5',
      label: 'Error'
    },
    warning: {
      icon: <AlertTriangle className="h-4 w-4" />,
      color: isDark 
        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
        : 'bg-amber-50 text-amber-700 border-amber-200',
      gradient: 'from-amber-500/10 to-amber-500/5',
      label: 'Warning'
    },
    info: {
      icon: <Info className="h-4 w-4" />,
      color: isDark 
        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
        : 'bg-blue-50 text-blue-700 border-blue-200',
      gradient: 'from-blue-500/10 to-blue-500/5',
      label: 'Info'
    }
  };
  return levelConfigs[level as keyof typeof levelConfigs] || levelConfigs.info;
};

const getSourceIcon = (source: string) => {
  const sourceIcons = {
    scraper: <Server className="h-3.5 w-3.5" />,
    parser: <Cpu className="h-3.5 w-3.5" />,
    validator: <CheckCircle className="h-3.5 w-3.5" />,
    default: <Zap className="h-3.5 w-3.5" />
  };
  return sourceIcons[source as keyof typeof sourceIcons] || sourceIcons.default;
};

const formatDuration = (ms: number) => {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

// Define columns with percentage-based widths
const getColumns = (isDark: boolean, onLogClick?: (log: ScrapingLogWithDevice) => void): ColumnDef<ScrapingLogWithDevice>[] => [
  {
    accessorKey: 'time',
    header: () => (
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4" />
        <span>Time</span>
      </div>
    ),
    cell: ({ row }) => {
      const log = row.original;
      if (log.isSkeleton) {
        return (
          <div className="animate-pulse">
            <div className="h-5 w-24 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-md" />
          </div>
        );
      }
      
      const date = new Date(log.time);
      const timeString = date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit'
      });
      
      return (
        <div className="flex flex-col min-w-0">
          <div className="text-sm font-mono text-gray-900 dark:text-gray-100 truncate">
            {timeString}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
            {date.toLocaleDateString()}
          </div>
        </div>
      );
    },
    size: 15, // 15% of container width
    minSize: 120,
    maxSize: 200,
  },
  {
    accessorKey: 'level',
    header: () => (
      <div className="flex items-center justify-center gap-2">
        <span>Status</span>
      </div>
    ),
    cell: ({ row }) => {
      const log = row.original;
      const levelInfo = getLogLevelInfo(log.level, isDark);
      
      if (log.isSkeleton) {
        return (
          <div className="animate-pulse flex justify-center">
            <div className="h-6 w-20 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-full" />
          </div>
        );
      }
      
      return (
        <motion.div
          className={`
            inline-flex items-center justify-center gap-2 px-3 py-1.5
            rounded-full border backdrop-blur-sm
            whitespace-nowrap w-full group
            ${levelInfo.color}
          `}
          whileHover={{
            scale: 1.05,
            y: -1,
            boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
            transition: { duration: 0.2 }
          }}
          whileTap={{
            scale: 0.95,
            transition: { duration: 0.1 }
          }}
        >
          <motion.div
            className="flex items-center justify-center"
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.2 }}
          >
            <span className="text-sm opacity-90">
              {levelInfo.icon}
            </span>
          </motion.div>
          <motion.span
            className="text-xs font-semibold tracking-wide truncate"
            whileHover={{
              letterSpacing: "0.05em",
              transition: { duration: 0.2 }
            }}
          >
            {levelInfo.label}
          </motion.span>
        </motion.div>
      );
    },
    size: 15, // 15% of container width
    minSize: 120,
    maxSize: 200,
  },
  {
    accessorKey: 'type',
    header: () => (
      <div className="flex items-center justify-center gap-2">
        <Filter className="h-4 w-4" />
        <span>Type</span>
      </div>
    ),
    cell: ({ row }) => {
      const log = row.original;
      
      if (log.isSkeleton) {
        return (
          <div className="animate-pulse flex justify-center">
            <div className="h-5 w-24 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-md" />
          </div>
        );
      }
      
      return (
      <div className={`
  inline-flex items-center justify-center px-3 py-1.5 rounded-lg 
  transition-all duration-200 whitespace-nowrap w-full
  backdrop-blur-sm
  ${isDark 
    ? 'bg-gray-900/40 text-gray-200 border border-gray-700/60 shadow-lg shadow-gray-900/20' 
    : 'bg-white/70 text-gray-800 border border-gray-300/80 shadow-sm shadow-gray-200/50'
  }
  hover:scale-[1.02] active:scale-[0.98]
`}>
  <span className="text-xs font-medium tracking-wider truncate text-center w-full 
                   bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent
                   dark:from-gray-300 dark:to-gray-100">
    {log.type}
  </span>
</div>
      );
    },
    size: 12, // 12% of container width
    minSize: 100,
    maxSize: 150,
  },
  {
    accessorKey: 'source',
    header: () => (
      <div className="flex items-center justify-center gap-2">
        <span>Source</span>
      </div>
    ),
    cell: ({ row }) => {
      const log = row.original;
      
      if (log.isSkeleton) {
        return (
          <div className="animate-pulse flex justify-center">
            <div className="h-6 w-36 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-md" />
          </div>
        );
      }
      
      return (
        <div className={`
  inline-flex items-center justify-center gap-2 px-3 py-1.5 
  rounded-xl whitespace-nowrap mx-auto group relative
  backdrop-blur-sm transition-all duration-300
  border shadow-sm hover:shadow-md
  ${isDark 
    ? 'bg-slate-900/40 text-slate-200 border-slate-700/50 hover:border-slate-600/60' 
    : 'bg-white/80 text-slate-800 border-slate-300/60 hover:border-slate-400/70'
  }
  hover:scale-[1.02] active:scale-95
`}>
  {/* Shine effect on hover */}
  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 
                  transition-opacity duration-500 pointer-events-none
                  bg-gradient-to-r from-transparent via-white/5 to-transparent 
                  -translate-x-full group-hover:translate-x-full" />
  
  <div className="relative flex items-center justify-center">
    <span className={`
      transition-all duration-300 group-hover:scale-110
      ${isDark ? 'text-slate-400 group-hover:text-slate-300' : 'text-slate-500 group-hover:text-slate-700'}
    `}>
      {getSourceIcon(log.source)}
    </span>
  </div>
  
  <span className="relative text-xs font-medium font-mono truncate 
                   tracking-tight group-hover:tracking-normal transition-all duration-300">
    {log.source}
  </span>
</div>
      );
    },
    size: 18, // 18% of container width
    minSize: 150,
    maxSize: 250,
  },
  {
    accessorKey: 'item_id',
    header: () => (
      <div className="flex items-center justify-center gap-2">
        <span>Item ID</span>
      </div>
    ),
    cell: ({ row }) => {
      const log = row.original;

      if (log.isSkeleton) {
        return (
          <div className="animate-pulse flex justify-center">
            <div className="h-6 w-24 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-md" />
          </div>
        );
      }

      return (
        <div className={`text-sm font-mono ${isDark ? 'text-gray-300' : 'text-gray-700'} truncate mx-auto justify-center w-full text-center`}>
          {log.item_id || '—'}
        </div>
      );
    },
    size: 10, // 10% of container width
    minSize: 80,
    maxSize: 120,
  },
  {
    accessorKey: 'item_name',
    header: 'Item',
    cell: ({ row }) => {
      const log = row.original;

      if (log.isSkeleton) {
        return (
          <div className="space-y-2 animate-pulse">
            <div className="h-4 w-full bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded" />
            <div className="h-3 w-full bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded" />
          </div>
        );
      }

      return (
        <div className="flex-1 min-w-0 space-y-1">
          <div className={`text-sm font-semibold truncate ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            {log.item_name || 'Unknown Item'}
          </div>
          {log.message && (
            <span className={`text-xs truncate ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
              • {log.message}
            </span>
          )}
        </div>
      );
    },
    size: 25, // 25% of container width
    minSize: 250,
    enableResizing: false,
  },
  {
    accessorKey: 'duration',
    header: () => (
      <div className="flex items-center justify-center gap-2">
        <span className="font-semibold text-xs uppercase tracking-wide">Duration</span>
      </div>
    ),
    cell: ({ row }) => {
      const log = row.original;
      
      if (log.isSkeleton) {
        return (
          <div className="animate-pulse flex justify-center">
            <div className="h-5 w-12 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-md" />
          </div>
        );
      }
      
      if (!log.duration) return null;
      
      const getDurationColor = () => {
        if (log.duration! > 5000) return 'text-red-500 dark:text-red-400';
        if (log.duration! > 2000) return 'text-amber-500 dark:text-amber-400';
        return 'text-emerald-500 dark:text-emerald-400';
      };
      
      return (
        <div className="flex justify-center">
          <div className={`
            inline-flex items-center px-2 py-1 rounded-lg whitespace-nowrap
            ${isDark ? 'bg-gray-800/30' : 'bg-gray-100'}
          `}>
            <span className={`text-xs font-semibold font-mono ${getDurationColor()}`}>
              {formatDuration(log.duration)}
            </span>
          </div>
        </div>
      );
    },
    size: 8, // 8% of container width
    minSize: 80,
    maxSize: 120,
  },
  {
    id: 'actions',
    header: () => (
      <div className="flex items-center justify-center gap-2">
        <span className="font-semibold text-xs uppercase tracking-wide">Actions</span>
      </div>
    ),
    cell: ({ row }) => {
      const log = row.original;
      
      if (log.isSkeleton) {
        return (
          <div className="animate-pulse flex justify-center">
            <div className="h-9 w-24 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-lg" />
          </div>
        );
      }
      
      return (
        <div className="flex justify-center">
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              onLogClick?.(log);
            }}
            className={`
              group inline-flex items-center gap-2 h-9 px-4
              text-sm font-medium rounded-lg border whitespace-nowrap
              ${isDark
                ? 'text-gray-300 hover:text-gray-100 hover:bg-gray-800/50 border-gray-700/50 hover:border-gray-600/50'
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100/50 border-gray-200 hover:border-gray-300'
              }
            `}
            whileHover={{
              scale: 1.05,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
              transition: { duration: 0.2 }
            }}
            whileTap={{
              scale: 0.95,
              transition: { duration: 0.1 }
            }}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.3 }}
          >
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ duration: 0.2 }}
            >
              <Eye className="h-4 w-4" />
            </motion.div>
            <span>View</span>
            <motion.div
              className="opacity-0 -translate-x-2"
              whileHover={{
                opacity: 1,
                x: 0,
                transition: { duration: 0.2 }
              }}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </motion.div>
          </motion.button>
        </div>
      );
    },
    size: 7, // 7% of container width
    minSize: 100,
    maxSize: 140,
  },
];

// Main Virtualized Log Table Component
const VirtualizedLogTable: React.FC<VirtualizedLogTableProps> = ({
  logs,
  isDark,
  height = 600,
  itemHeight = 72,
  onLogClick,
  isLoading = false
}) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [columnSizing, setColumnSizing] = useState({});
  
  // Move refs up here, before any usage
  const parentRef = useRef<HTMLDivElement>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  // Attach isDark and onLogClick to each row for access in cells
  const data = useMemo(() => 
    logs.map(log => ({ 
      ...log, 
      isDark, 
      onLogClick,
      key: `${log.id}-${log.time}` 
    })), 
    [logs, isDark, onLogClick]
  );

  const columns = useMemo(() => getColumns(isDark, onLogClick), [isDark, onLogClick]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    state: {
      columnSizing,
    },
    onColumnSizingChange: setColumnSizing,
    columnResizeMode: 'onChange',
    defaultColumn: {
      minSize: 60,
      size: 150, // default size
      maxSize: 400,
    },
  });

  // Calculate column widths as percentages of container
  const columnWidths = useMemo(() => {
    const containerWidth = tableContainerRef.current?.clientWidth || 0;
    if (containerWidth === 0) return {};
    
    return table.getHeaderGroups()[0]?.headers.reduce((acc, header) => {
      const percentage = header.column.columnDef.size as number;
      const width = Math.floor((containerWidth * percentage) / 100);
      acc[header.id] = width;
      return acc;
    }, {} as Record<string, number>);
  }, [table, tableContainerRef.current?.clientWidth]);

  const { rows } = table.getRowModel();

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => itemHeight,
    overscan: 10,
  });

  const virtualRows = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  // Calculate total width of columns
  const totalColumnWidth = useMemo(() => {
    return table.getHeaderGroups()[0]?.headers.reduce(
      (total, header) => total + (header.getSize() || 0), 
      0
    ) || 0;
  }, [table]);

  // Calculate stats
  const stats = useMemo(() => {
    const total = logs.filter(l => !l.isSkeleton).length;
    const success = logs.filter(l => l.level === 'success').length;
    const errors = logs.filter(l => l.level === 'error').length;
    const warnings = logs.filter(l => l.level === 'warning').length;
    
    return { total, success, errors, warnings };
  }, [logs]);

  return (
    <motion.div
      className="flex flex-col h-full w-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
    >
      {/* Main Table Container */}
      <motion.div
        ref={tableContainerRef}
        className={`
          flex-1 rounded-xl border overflow-hidden w-full
          ${isDark
            ? 'bg-gray-900/20 border-gray-800/50'
            : 'bg-white/50 border-gray-200/50'
          }
          backdrop-blur-sm
        `}
        style={{ height: `${height}px` }}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          delay: 0.2,
          duration: 0.5,
          ease: [0.25, 0.46, 0.45, 0.94]
        }}
      >
        {/* Table Header */}
        <div
          className={`
            border-b sticky top-0 z-10 backdrop-blur-md
            ${isDark 
              ? 'border-gray-800/50 bg-gray-900/70' 
              : 'border-gray-200/50 bg-white/70'
            }
          `}
        >
          <div className="relative">
            {table.getHeaderGroups().map(headerGroup => (
              <div 
                key={headerGroup.id} 
                className="flex"
                style={{ 
                  width: '100%',
                  minWidth: '100%'
                }}
              >
                {headerGroup.headers.map(header => (
                  <div
                    key={header.id}
                    className={`
                      px-6 py-4 text-xs font-semibold tracking-wide uppercase relative group
                      ${isDark ? 'text-gray-400' : 'text-gray-600'}
                    `}
                    style={{ 
                      width: columnWidths[header.id] || header.getSize(),
                      minWidth: header.column.columnDef.minSize,
                      maxWidth: header.column.columnDef.maxSize,
                    }}
                  >
                    <div className="truncate">
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </div>
                    
                    {/* Column resize handler */}
                    <div
                      onMouseDown={header.getResizeHandler()}
                      onTouchStart={header.getResizeHandler()}
                      className={`
                        absolute top-0 right-0 h-full w-1 cursor-col-resize 
                        hover:w-2 hover:bg-blue-400/50 transition-all
                        ${header.column.getIsResizing() 
                          ? 'w-2 bg-blue-400/70' 
                          : ''
                        }
                      `}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Virtualized Body */}
        <div
          ref={parentRef}
          className="overflow-auto w-full"
          style={{ height: `calc(100% - 65px)`, minHeight: `calc(100% - 65px)` }}
        >
          {isLoading && rows.length === 0 ? (
            // Loading skeleton for initial API load - ensure it fills full height
            <div
              className="w-full p-6"
              style={{ height: `calc(100% - 65px)`, minHeight: `calc(100% - 65px)` }}
            >
              <div className="flex flex-col space-y-4 h-full">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse flex space-x-4"
                    style={{
                      animationDelay: `${index * 0.1}s`
                    }}
                  >
                    <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded w-24" />
                    <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded w-20" />
                    <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded w-16" />
                    <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded w-32" />
                    <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded w-12" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded" />
                      <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded w-3/4" />
                    </div>
                    <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded w-16" />
                    <div className="h-8 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-lg w-20" />
                  </div>
                ))}
                <div className="flex-1 flex justify-center items-center pt-8">
                  <div className="flex items-center gap-3">
                    <div className="animate-spin">
                      <Loader2 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Loading historical logs...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : rows.length > 0 ? (
            <motion.div
              style={{
                height: `${totalSize}px`,
                position: 'relative',
                width: '100%',
                minWidth: '100%'
              }}
            >
              <AnimatePresence>
                {virtualRows.map((virtualRow, index) => {
                  const row = rows[virtualRow.index];
                  const log = row.original;
                  const levelInfo = getLogLevelInfo(log.level, isDark);
                  const isHovered = hoveredRow === virtualRow.index;

                  return (
                    <motion.div
                      key={row.id}
                      className={`
                        absolute top-0 left-0 flex border-b cursor-pointer
                        ${isDark
                          ? 'border-gray-800/30 hover:border-gray-700/50'
                          : 'border-gray-200/30 hover:border-gray-300/50'
                        }
                        ${isHovered
                          ? isDark ? 'bg-gray-800/20' : 'bg-gray-50/50'
                          : ''
                        }
                        ${log.isSkeleton ? 'animate-pulse' : ''}
                      `}
                      style={{
                        height: `${virtualRow.size}px`,
                        width: '100%',
                        minWidth: '100%',
                        top: `${virtualRow.start}px`
                      }}
                      initial={{ opacity: 0, x: -20, scale: 0.95 }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        scale: isHovered ? 1.01 : 1,
                        transition: {
                          duration: 0.4,
                          delay: index * 0.05,
                          ease: [0.25, 0.46, 0.45, 0.94]
                        }
                      }}
                      whileHover={{
                        scale: 1.01,
                        transition: { duration: 0.2 }
                      }}
                      onMouseEnter={() => setHoveredRow(virtualRow.index)}
                      onMouseLeave={() => setHoveredRow(null)}
                      onClick={() => onLogClick?.(log)}
                    >
                      {/* Background gradient based on level */}
                      {!log.isSkeleton && (
                        <motion.div
                          className={`
                            absolute inset-0
                            ${levelInfo.gradient}
                          `}
                          initial={{ opacity: 0.05 }}
                          animate={{
                            opacity: isHovered ? 0.15 : 0.08,
                            transition: { duration: 0.3 }
                          }}
                        />
                      )}

                      {/* Row content */}
                      <div className="relative z-10 flex w-full">
                        {row.getVisibleCells().map(cell => (
                          <motion.div
                            key={cell.id}
                            className="px-6 py-4 flex items-center overflow-hidden"
                            style={{
                              width: columnWidths[cell.column.id] || cell.column.getSize(),
                              minWidth: cell.column.columnDef.minSize,
                              maxWidth: cell.column.columnDef.maxSize,
                            }}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              transition: {
                                delay: (index * 0.05) + 0.1,
                                duration: 0.3
                              }
                            }}
                          >
                            <div className="truncate w-full">
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      {/* Hover indicator */}
                      <AnimatePresence>
                        {isHovered && !log.isSkeleton && (
                          <motion.div
                            className="absolute right-4 top-1/2 transform -translate-y-1/2"
                            initial={{ opacity: 0, scale: 0.8, x: 10 }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                              x: 0,
                              transition: { duration: 0.2 }
                            }}
                            exit={{
                              opacity: 0,
                              scale: 0.8,
                              x: 10,
                              transition: { duration: 0.15 }
                            }}
                          >
                            <ExternalLink className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-12 w-full">
              <div className={`
                p-6 rounded-2xl mb-6
                ${isDark
                  ? 'bg-gray-800/30 border border-gray-700/50'
                  : 'bg-white/50 border border-gray-200/50'
                }
              `}>
                <Database className={`h-16 w-16 mb-4 mx-auto ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
              </div>
              <h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                No logs available
              </h3>
              <p className={`text-sm max-w-md ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                Logs will appear here as scraping operations run. Start a scraping job to see real-time logs.
              </p>
            </div>
          )}
        </div>
        
        {/* Footer */}
        {rows.length > 0 && (
          <div className={`
            border-t px-6 py-3 text-sm flex justify-between items-center
            ${isDark 
              ? 'border-gray-800/50 bg-gray-900/30 text-gray-400' 
              : 'border-gray-200/50 bg-white/30 text-gray-600'
            }
          `}>
            <div className="flex items-center gap-4">
              <span>Showing {rows.length} logs</span>
              {logs.some(l => l.isSkeleton) && (
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>Loading more logs...</span>
                </div>
              )}
            </div>
            <div className="text-xs font-mono">
              <span className="opacity-50">Width: </span>
              {Math.round(totalColumnWidth)}px
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default VirtualizedLogTable;