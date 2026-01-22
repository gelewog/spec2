'use client';

import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, CheckCircle, XCircle, AlertCircle, RefreshCw, Timer, TrendingUp, Zap } from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { useScrapingContext } from '../ScrapingContext';

interface BatchProgressDisplayProps {
  className?: string;
}

export const BatchProgressDisplay = React.memo(function BatchProgressDisplay({ className }: BatchProgressDisplayProps) {
  const { state } = useScrapingContext();
  const { session } = state;
  const [completedBatches, setCompletedBatches] = useState<Array<{ id: string; status: string; timestamp: number }>>([]);
  const [animatingItems, setAnimatingItems] = useState<Set<string>>(new Set());
  const [concurrentRequest, setConcurrentRequest] = useState<number>(2); // Default to 2
  const prevCurrentBatch = useRef<string[]>([]);

  const { batchProgress } = session || {};
  const {
    currentBatch = [] as string[],
    batchStatus = {} as Record<string, string>,
    batchRetries = {} as Record<string, number>,
    batchTimeouts = {} as Record<string, number>,
    delayRemaining,
    nextBatch = [] as string[]
  } = batchProgress || {};

  // Memoize status counts calculation - always called to maintain hooks order
  const statusCounts = useMemo(() => {
    const counts = {
      pending: 0,
      running: 0,
      success: 0,
      failed: 0,
      retrying: 0,
      timeout: 0
    };

    currentBatch.forEach(itemId => {
      const status = batchStatus[itemId] || 'pending';
      counts[status]++;
    });

    return counts;
  }, [currentBatch, batchStatus]);

  // Memoize all successful check
  const allSuccessful = useMemo(() =>
    statusCounts.success === currentBatch.length &&
    statusCounts.failed === 0 &&
    statusCounts.running === 0 &&
    statusCounts.retrying === 0 &&
    statusCounts.timeout === 0,
    [statusCounts, currentBatch.length]
  );

  // Memoize simulated next batch generation
  const simulatedNextBatch = useMemo(() => {
    if (!nextBatch || nextBatch.length === 0) return [];

    // Find the highest ID number from nextBatch
    const maxId = Math.max(...nextBatch.map(id => {
      const num = parseInt(id);
      return isNaN(num) ? 0 : num;
    }));

    // Generate 2-3 rounds of simulated IDs based on concurrent setting
    const rounds = 3; // Fixed 3 rounds as requested
    const simulatedIds: string[] = [];

    for (let round = 1; round <= rounds; round++) {
      for (let i = 0; i < concurrentRequest; i++) {
        simulatedIds.push((maxId + (round - 1) * concurrentRequest + i + 1).toString());
      }
    }

    return simulatedIds;
  }, [nextBatch, concurrentRequest]);

  // Memoize status icon function
  const getStatusIcon = useCallback((status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-3 h-3 text-gray-400" />;
      case 'running':
        return <RefreshCw className="w-3 h-3 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-3 h-3 text-green-500" />;
      case 'failed':
        return <XCircle className="w-3 h-3 text-red-500" />;
      case 'retrying':
        return <RefreshCw className="w-3 h-3 text-orange-500 animate-pulse" />;
      case 'timeout':
        return <Timer className="w-3 h-3 text-yellow-500" />;
      default:
        return <AlertCircle className="w-3 h-3 text-gray-400" />;
    }
  }, []);

  // Memoize status color function
  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200';
      case 'running':
        return 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200 shadow-lg shadow-blue-500/20';
      case 'success':
        return 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200 shadow-lg shadow-green-500/20';
      case 'failed':
        return 'bg-red-100 text-red-700 border-red-200 hover:bg-red-200 shadow-lg shadow-red-500/20';
      case 'retrying':
        return 'bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-200 shadow-lg shadow-orange-500/20';
      case 'timeout':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-200 shadow-lg shadow-yellow-500/20';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200';
    }
  }, []);

  // Track batch completions and animate badges
  useEffect(() => {
    if (!session?.isActive || !session.batchProgress) {
      return; // Early return if session not active
    }

    const { batchProgress } = session;
    const { currentBatch, batchStatus } = batchProgress;

    const newCompletedItems: Array<{ id: string; status: string; timestamp: number }> = [];
    const newAnimatingItems = new Set<string>();

    // Check for completed items from previous batch
    prevCurrentBatch.current.forEach(itemId => {
      if (!currentBatch.includes(itemId)) {
        const status = batchStatus[itemId] || 'completed';
        newCompletedItems.push({
          id: itemId,
          status,
          timestamp: Date.now()
        });
        newAnimatingItems.add(itemId);
      }
    });

    if (newCompletedItems.length > 0) {
      setCompletedBatches(prev => {
        const updated = [...prev, ...newCompletedItems];
        // Keep only last 20 completed items for performance
        return updated.slice(-20);
      });
      setAnimatingItems(newAnimatingItems);

      // Remove animation after delay
      setTimeout(() => {
        setAnimatingItems(prev => {
          const newSet = new Set(prev);
          newCompletedItems.forEach(item => newSet.delete(item.id));
          return newSet;
        });
      }, 1000);
    }

    prevCurrentBatch.current = [...currentBatch];
  }, [session?.isActive, session?.batchProgress?.currentBatch, session?.batchProgress?.batchStatus]);

  // Early return if no active session or batch progress
  if (!session?.isActive || !session.batchProgress) {
    return null;
  }

  console.log('🎨 BatchProgressDisplay rendering with delayRemaining:', delayRemaining);

  // TODO: Load concurrent request setting from API route to avoid client-side database calls
  // For now, using default value of 2 - can be made configurable later via props or context

  return (
    <Card className={`relative overflow-hidden border-0 shadow-xl backdrop-blur-sm bg-white/95 dark:bg-slate-800/95 ${className}`}>
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br opacity-5 from-blue-500 via-purple-500 to-indigo-500" />

      <CardHeader className="relative pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl backdrop-blur-sm bg-gradient-to-r from-blue-500 to-indigo-500 shadow-lg">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg font-bold text-gray-900 dark:text-white">
              Batch Progress Monitor
            </CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Real-time batch processing with live status updates
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative space-y-6">
        {/* Live Status Banner */}
        <div className="p-4 rounded-xl border backdrop-blur-sm bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-500/10 dark:to-indigo-500/10 border-blue-200 dark:border-blue-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/20">
                <Zap className={`h-5 w-5 text-blue-600 dark:text-blue-400 ${currentBatch.length > 0 ? 'animate-pulse' : ''}`} />
              </div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-white">
                  {delayRemaining && delayRemaining > 0
                    ? `Next batch in ${delayRemaining}s`
                    : currentBatch.length > 0
                    ? `Processing ${currentBatch.length} items`
                    : 'Batch processing idle'
                  }
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {currentBatch.length > 0
                    ? `Current batch: ${currentBatch.slice(0, 3).join(', ')}${currentBatch.length > 3 ? '...' : ''}`
                    : 'Waiting for next batch'
                  }
                </div>
              </div>
            </div>
            {currentBatch.length > 0 && (
              <div className="text-right">
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {statusCounts.success}/{currentBatch.length}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Completed
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Current Batch - Live Badge Timeline */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-blue-500" />
              Batch Processing Timeline
            </h4>
            <div className="flex gap-2">
              {statusCounts.success > 0 && (
                <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                  ✓ {statusCounts.success}
                </Badge>
              )}
              {statusCounts.running > 0 && (
                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                  ⟳ {statusCounts.running}
                </Badge>
              )}
              {statusCounts.failed > 0 && (
                <Badge variant="outline" className="text-xs bg-red-50 text-red-700 border-red-200">
                  ✗ {statusCounts.failed}
                </Badge>
              )}
            </div>
          </div>

          {/* Responsive Grid Timeline - Center Processing, Expand Sides */}
          <div className="relative">
            <LayoutGroup>
              <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center min-h-[60px]">
                {/* Left Side - Completed Items */}
                <div className="flex justify-end gap-2 overflow-hidden">
                  <AnimatePresence mode="popLayout">
                    {completedBatches.slice(-6).map((completedItem, index) => (
                      <motion.div
                        key={completedItem.id}
                        layout
                        layoutId={`badge-${completedItem.id}`}
                        initial={{ opacity: 0, scale: 0.8, x: 20 }}
                        animate={{
                          opacity: animatingItems.has(completedItem.id) ? 0.7 : 1,
                          scale: animatingItems.has(completedItem.id) ? 0.9 : 1,
                          x: 0
                        }}
                        exit={{ opacity: 0, scale: 0.8, x: -20 }}
                        transition={{
                          duration: 0.8,
                          ease: "easeInOut",
                          delay: index * 0.05,
                          layout: { duration: 0.8, ease: "easeInOut" }
                        }}
                        className="flex-shrink-0"
                      >
                        <Badge
                          variant="outline"
                          className={`px-3 py-2 text-xs font-medium backdrop-blur-sm border-2 ${
                            completedItem.status === 'success'
                              ? 'bg-green-100 text-green-700 border-green-300 shadow-lg shadow-green-500/20'
                              : completedItem.status === 'failed'
                              ? 'bg-red-100 text-red-700 border-red-300 shadow-lg shadow-red-500/20'
                              : 'bg-gray-100 text-gray-600 border-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            {getStatusIcon(completedItem.status)}
                            {completedItem.id}
                          </div>
                        </Badge>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Center - Current Processing Items (Always Centered) */}
                <div className="flex justify-center gap-2">
                  <AnimatePresence mode="popLayout">
                    {currentBatch.map((itemId, index) => {
                      const status = batchStatus[itemId] || 'pending';
                      const retries = batchRetries[itemId] || 0;
                      const timeouts = batchTimeouts[itemId] || 0;
                      const isAnimating = animatingItems.has(itemId);

                      return (
                        <motion.div
                          key={itemId}
                          layout
                          layoutId={`badge-${itemId}`}
                          initial={{ opacity: 0, scale: 0.8, x: 20 }}
                          animate={{
                            opacity: 1,
                            scale: isAnimating ? 1.15 : 1.05,
                            x: 0,
                            transition: {
                              scale: { duration: 0.3, ease: "easeOut" }
                            }
                          }}
                          transition={{
                            duration: 0.6,
                            ease: "easeInOut",
                            delay: index * 0.08,
                            layout: { duration: 0.8, ease: "easeInOut" }
                          }}
                          className="relative flex-shrink-0 z-10"
                        >
                          <Badge
                            variant="outline"
                            className={`px-4 py-3 text-sm font-semibold backdrop-blur-sm border-3 hover:scale-110 transition-all duration-300 shadow-xl ${getStatusColor(status)} ${
                              status === 'running' ? 'ring-2 ring-blue-400 ring-opacity-50 animate-pulse' : ''
                            }`}
                          >
                            <div className="flex items-center gap-1">
                              {getStatusIcon(status)}
                              <span className="font-bold">{itemId}</span>
                            </div>
                          </Badge>

                          {/* Enhanced retry and timeout badges */}
                          <AnimatePresence>
                            {retries > 0 && (
                              <motion.div
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <Badge
                                  variant="outline"
                                  className="absolute -top-1 -right-1 text-xs px-1 py-0 bg-orange-500 text-white border-orange-500 shadow-md animate-pulse"
                                >
                                  {retries}
                                </Badge>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <AnimatePresence>
                            {timeouts > 0 && (
                              <motion.div
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <Badge
                                  variant="outline"
                                  className="absolute -bottom-1 -right-1 text-xs px-1 py-0 bg-yellow-500 text-white border-yellow-500 shadow-md"
                                >
                                  T{timeouts}
                                </Badge>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Success glow effect */}
                          {status === 'success' && (
                            <motion.div
                              className="absolute inset-0 rounded-md bg-green-400/30"
                              initial={{ scale: 1, opacity: 1 }}
                              animate={{
                                scale: [1, 1.3, 1],
                                opacity: [0.3, 0.6, 0.3]
                              }}
                              transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut"
                              }}
                            />
                          )}

                          {/* Processing indicator ring */}
                          {status === 'running' && (
                            <motion.div
                              className="absolute inset-0 rounded-md  border-blue-400"
                              initial={{ scale: 1, opacity: 0.5 }}
                              animate={{
                                scale: [1, 1.1, 1],
                                opacity: [0.5, 0.8, 0.5]
                              }}
                              transition={{
                                duration: 1.5,
                                repeat: Infinity,
                                ease: "easeInOut"
                              }}
                            />
                          )}
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* Right Side - Next Batch Preview (Expands based on available space) */}
                <div className="flex justify-start gap-2 overflow-hidden">
                  <AnimatePresence mode="popLayout">
                    {/* Combine real nextBatch with simulated nextBatch */}
                    {[...(nextBatch || []), ...simulatedNextBatch].slice(0, 12).map((itemId, index) => {
                      const isRealNextBatch = nextBatch?.includes(itemId) || false;

                      return (
                        <motion.div
                          key={`next-${itemId}`}
                          layout
                          layoutId={`badge-${itemId}`}
                          initial={{ opacity: 0, scale: 0.8, x: -20 }}
                          animate={{
                            opacity: isRealNextBatch ? 0.7 : 0.5,
                            scale: 1,
                            x: 0
                          }}
                          exit={{
                            opacity: 0,
                            scale: 0.8,
                            x: 20,
                            transition: { duration: 0.4, ease: "easeIn" }
                          }}
                          transition={{
                            duration: 0.6,
                            ease: "easeInOut",
                            delay: (completedBatches.length + currentBatch.length + index) * 0.06
                          }}
                          className="flex-shrink-0"
                        >
                          <Badge
                            variant="outline"
                            className={`px-3 py-2 text-xs font-medium transition-opacity border-dashed ${
                              isRealNextBatch
                                ? 'bg-gray-50 text-gray-500 border-gray-200 dark:bg-gray-800 dark:border-gray-600 opacity-70 hover:opacity-90'
                                : 'bg-gray-25 text-gray-400 border-gray-100 dark:bg-gray-900 dark:border-gray-700 opacity-40 hover:opacity-60'
                            }`}
                          >
                            <div className="flex items-center gap-1">
                              <Clock className={`w-3 h-3 ${isRealNextBatch ? 'text-gray-500' : 'text-gray-400'}`} />
                              {itemId}
                            </div>
                          </Badge>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {/* Show "+X more" if there are additional next batch items */}
                  {nextBatch && nextBatch.length > 12 && (
                    <motion.div
                      key="more-items"
                      layout
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 0.5, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                      className="flex-shrink-0"
                    >
                      <Badge
                        variant="outline"
                        className="px-3 py-2 text-xs font-medium bg-gray-25 text-gray-400 border-gray-100 dark:bg-gray-900 dark:border-gray-700 opacity-40 border-dashed"
                      >
                        +{(nextBatch.length - 12) + simulatedNextBatch.length} more
                      </Badge>
                    </motion.div>
                  )}
                </div>
              </div>
            </LayoutGroup>

            {/* Timeline indicator */}
            <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>← Completed</span>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                <span>Processing</span>
              </div>
              <span>Next →</span>
            </div>

            {/* Next batch info */}
            {nextBatch && nextBatch.length > 0 && (
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 text-center">
                Next batch: {nextBatch.length} items ready to process after current batch completes
              </div>
            )}
          </div>
        </div>

       
      </CardContent>
    </Card>
  );
});

BatchProgressDisplay.displayName = 'BatchProgressDisplay';