'use client';
import React, { useMemo, useEffect, useState, useRef, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, CheckCircle, XCircle, RefreshCw, Timer, TrendingUp, Zap } from 'lucide-react';
import { useScrapingContext } from '../ScrapingContext';

interface BadgeItem {
  id: string;
  status: 'pending' | 'running' | 'success' | 'failed' | 'retrying' | 'timeout';
  zone: 'completed' | 'active' | 'next';
  retries?: number;
  timeouts?: number;
}

interface BatchProgressDisplayProps {
  className?: string;
}

export const BatchProgressDisplay = React.memo(function BatchProgressDisplay({ className }: BatchProgressDisplayProps) {
  const { state } = useScrapingContext();
  const { session } = state;
  
  const [badgeStates, setBadgeStates] = useState<Map<string, { 
    isEntering: boolean; 
    isExiting: boolean;
    timestamp: number;
  }>>(new Map());
  
  const previousIdsRef = useRef<Set<string>>(new Set());
  const timeoutsRef = useRef<Map<string, number>>(new Map());

  // Extract all needed values from session to fix React Compiler warning
  const isActive = session?.isActive ?? false;
  const batchProgress = session?.batchProgress;
  const currentBatch = batchProgress?.currentBatch ?? [];
  const batchStatus = batchProgress?.batchStatus ?? {};
  const batchRetries = batchProgress?.batchRetries ?? {};
  const batchTimeouts = batchProgress?.batchTimeouts ?? {};
  const delayRemaining = batchProgress?.delayRemaining;
  const nextBatch = batchProgress?.nextBatch ?? [];

  // Convert to string for stable comparison
  const currentBatchStr = useMemo(() => 
    currentBatch.map(id => String(id)).sort(),
    [currentBatch]
  );
  
  const nextBatchStr = useMemo(() => 
    nextBatch.map(id => String(id)).sort(),
    [nextBatch]
  );

  // Fix: Use session directly as dependency to satisfy React Compiler
  const badges = useMemo<BadgeItem[]>(() => {
    if (!isActive || !batchProgress) return [];

    const allBadges: BadgeItem[] = [];

    // Completed zone
    currentBatchStr.forEach(id => {
      const numId = parseInt(id);
      const status = (batchStatus[numId] || 'pending') as BadgeItem['status'];
      if (status === 'success' || status === 'failed') {
        allBadges.push({
          id,
          status,
          zone: 'completed',
          retries: batchRetries[numId] || 0,
          timeouts: batchTimeouts[numId] || 0,
        });
      }
    });

    // Active zone
    currentBatchStr.forEach(id => {
      const numId = parseInt(id);
      const status = (batchStatus[numId] || 'pending') as BadgeItem['status'];
      if (status !== 'success' && status !== 'failed') {
        allBadges.push({
          id,
          status,
          zone: 'active',
          retries: batchRetries[numId] || 0,
          timeouts: batchTimeouts[numId] || 0,
        });
      }
    });

    // Next zone
    nextBatchStr.forEach(id => {
      allBadges.push({
        id,
        status: 'pending',
        zone: 'next',
        retries: 0,
        timeouts: 0,
      });
    });

    return allBadges;
  }, [isActive, batchProgress, currentBatchStr, nextBatchStr, batchStatus, batchRetries, batchTimeouts]);

  const currentIds = useMemo(() => new Set(badges.map(b => b.id)), [badges]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach(timeout => clearTimeout(timeout));
      timeoutsRef.current.clear();
    };
  }, []);

  // Optimized animation logic dengan proper cleanup
  useEffect(() => {
    const prevIds = previousIdsRef.current;
    const entering = [...currentIds].filter(id => !prevIds.has(id));
    const exiting = [...prevIds].filter(id => !currentIds.has(id));

    if (entering.length === 0 && exiting.length === 0) return;

    const now = Date.now();

    setBadgeStates(prev => {
      const next = new Map(prev);
      
      entering.forEach(id => {
        // Clear any existing timeout for this id
        const existingTimeout = timeoutsRef.current.get(`enter-${id}`);
        if (existingTimeout) clearTimeout(existingTimeout);
        
        next.set(id, { isEntering: true, isExiting: false, timestamp: now });
        
        // Set new timeout
        const timeoutId = window.setTimeout(() => {
          setBadgeStates(s => {
            const updated = new Map(s);
            const st = updated.get(id);
            if (st?.isEntering && st.timestamp === now) {
              updated.set(id, { ...st, isEntering: false });
            }
            return updated;
          });
          timeoutsRef.current.delete(`enter-${id}`);
        }, 600);
        
        timeoutsRef.current.set(`enter-${id}`, timeoutId);
      });

      exiting.forEach(id => {
        const existingTimeout = timeoutsRef.current.get(`exit-${id}`);
        if (existingTimeout) clearTimeout(existingTimeout);
        
        next.set(id, { isEntering: false, isExiting: true, timestamp: now });
        
        const timeoutId = window.setTimeout(() => {
          setBadgeStates(s => {
            const updated = new Map(s);
            updated.delete(id);
            return updated;
          });
          timeoutsRef.current.delete(`exit-${id}`);
        }, 600);
        
        timeoutsRef.current.set(`exit-${id}`, timeoutId);
      });

      return next;
    });

    previousIdsRef.current = currentIds;
  }, [currentIds]);

  // Memoize functions
  const getStatusIcon = useCallback((status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-slate-400" />;
      case 'running': return <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      case 'failed': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'retrying': return <RefreshCw className="w-4 h-4 text-orange-600 animate-pulse" />;
      case 'timeout': return <Timer className="w-4 h-4 text-amber-600" />;
      default: return <Clock className="w-4 h-4 text-slate-400" />;
    }
  }, []);

  const getBadgeStyle = useCallback((status: string, zone: string) => {
    const base = "relative px-4 py-3 text-sm font-semibold border-2 transition-all duration-300 rounded-lg";
    if (zone === 'next') {
      return `${base} bg-purple-50 text-purple-700 border-purple-300 opacity-75`;
    }
    switch (status) {
      case 'pending': return `${base} bg-slate-50 text-slate-600 border-slate-200`;
      case 'running': return `${base} bg-blue-50 text-blue-700 border-blue-300`;
      case 'success': return `${base} bg-emerald-50 text-emerald-700 border-emerald-300`;
      case 'failed': return `${base} bg-red-50 text-red-700 border-red-300`;
      case 'retrying': return `${base} bg-orange-50 text-orange-700 border-orange-300`;
      case 'timeout': return `${base} bg-amber-50 text-amber-700 border-amber-300`;
      default: return `${base} bg-slate-50 text-slate-600 border-slate-200`;
    }
  }, []);

  // Computed values
  const completedBadges = useMemo(() => badges.filter(b => b.zone === 'completed'), [badges]);
  const activeBadges = useMemo(() => badges.filter(b => b.zone === 'active'), [badges]);
  const nextBadges = useMemo(() => badges.filter(b => b.zone === 'next'), [badges]);

  // Render badge component - memoized to prevent recreation
  const renderBadge = useCallback((badge: BadgeItem, keyPrefix: string) => {
    const state = badgeStates.get(badge.id);
    
    // CSS animations lebih smooth dari animate.css
    const animationClass = state?.isEntering 
      ? 'animate-slide-in' 
      : state?.isExiting 
      ? 'animate-slide-out' 
      : '';

    return (
      <div key={`${keyPrefix}-${badge.id}`} className={animationClass}>
        <Badge className={getBadgeStyle(badge.status, badge.zone)}>
          <div className="flex items-center gap-2">
            {getStatusIcon(badge.status)}
            <span className="font-mono font-bold">#{badge.id}</span>
          </div>
          {(badge.retries || 0) > 0 && (
            <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-orange-500 text-white text-xs flex items-center justify-center">
              {badge.retries}
            </div>
          )}
          {(badge.timeouts || 0) > 0 && (
            <div className="absolute -bottom-2 -right-2 w-5 h-5 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center">
              T{badge.timeouts}
            </div>
          )}
        </Badge>
      </div>
    );
  }, [badgeStates, getBadgeStyle, getStatusIcon]);

  if (!isActive || !batchProgress) return null;

  const activeCount = activeBadges.length;
  const isBatchComplete = activeCount === 0 && completedBadges.length > 0;

  return (
    <>
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px) scale(0.9);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }
        
        @keyframes slideOut {
          from {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
          to {
            opacity: 0;
            transform: translateX(-20px) scale(0.9);
          }
        }
        
        .animate-slide-in {
          animation: slideIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        
        .animate-slide-out {
          animation: slideOut 0.6s cubic-bezier(0.36, 0, 0.66, -0.56);
        }
      `}</style>
      
      <Card className={`border shadow-lg bg-white dark:bg-slate-900 ${className}`}>
        <CardHeader className="pb-4 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500 shadow-lg">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-xl font-bold text-blue-600">
                Batch Processing Timeline
              </CardTitle>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Real-time monitor: Completed ← Active → Next
              </p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6 pt-6">
          {/* Status Banner */}
          <div className="p-4 rounded-xl border bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500 shadow-lg">
                  <Zap className={`h-5 w-5 text-white ${activeCount > 0 ? 'animate-pulse' : ''}`} />
                </div>
                <div>
                  <div className="font-bold text-slate-900 dark:text-white text-lg">
                    {delayRemaining && delayRemaining > 0
                      ? `Next batch in ${delayRemaining}s`
                      : activeCount > 0
                      ? `Processing ${activeCount} items`
                      : isBatchComplete
                      ? 'Batch completed'
                      : 'Ready'}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    {activeBadges.length > 0
                      ? `Active: ${currentBatchStr.slice(0, 3).join(', ')}${currentBatchStr.length > 3 ? '...' : ''}`
                      : 'No active items'}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {completedBadges.filter(b => b.status === 'success').length > 0 && (
                  <Badge className="bg-emerald-500 text-white border-0">
                    ✓ {completedBadges.filter(b => b.status === 'success').length}
                  </Badge>
                )}
                {completedBadges.filter(b => b.status === 'failed').length > 0 && (
                  <Badge className="bg-red-500 text-white border-0">
                    ✗ {completedBadges.filter(b => b.status === 'failed').length}
                  </Badge>
                )}
                {activeCount > 0 && (
                  <Badge className="bg-blue-500 text-white border-0 animate-pulse">
                    ⟳ {activeCount}
                  </Badge>
                )}
                {nextBadges.length > 0 && (
                  <Badge className="bg-purple-500 text-white border-0">
                    → {nextBadges.length}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Three Zones Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* LEFT: Completed */}
            <div className="space-y-3">
              <div className="text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                COMPLETED ({completedBadges.length})
              </div>
              <div className="min-h-[100px] p-5 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/50 flex flex-wrap gap-2 content-start">
                {completedBadges.map(badge => renderBadge(badge, 'comp'))}
              </div>
            </div>

            {/* CENTER: Active */}
            <div className="space-y-3">
              <div className="text-center text-xs font-semibold text-blue-600 dark:text-blue-400">
                ACTIVE ({activeBadges.length})
              </div>
              <div className="min-h-[100px] p-6 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 flex flex-wrap gap-2 justify-center content-start">
                {activeBadges.map(badge => renderBadge(badge, 'act'))}
              </div>
            </div>

            {/* RIGHT: Next */}
            <div className="space-y-3">
              <div className="text-center text-xs font-semibold text-purple-600 dark:text-purple-400">
                NEXT QUEUE ({nextBadges.length})
              </div>
              <div className="min-h-[100px] p-5 rounded-xl bg-purple-50/40 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/50 flex flex-wrap gap-2 content-start justify-end">
                {nextBadges.map(badge => renderBadge(badge, 'next'))}
              </div>
            </div>
          </div>

          {/* Summary line */}
          {nextBadges.length > 0 && delayRemaining && (
            <div className="text-center text-sm text-slate-500 dark:text-slate-400 pt-2">
              Next batch starts in <span className="font-bold text-blue-600">{delayRemaining}s</span>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
});

BatchProgressDisplay.displayName = 'BatchProgressDisplay';