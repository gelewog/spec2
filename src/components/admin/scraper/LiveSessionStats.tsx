'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Activity, Clock, Zap, TrendingUp,
  CheckCircle, XCircle, Target,
  PlayCircle, PauseCircle,
  Users, Database, Shield, Cpu,
  AlertCircle, Loader2, Timer
} from 'lucide-react';

// ==================== TYPES ====================

interface LiveSessionStatsProps {
  session: {
    sessionId: string;
    isActive: boolean;
    isPaused: boolean;
    isPausing?: boolean;
    totalItems: number;
    processedItems: number;
    successfulItems: number;
    failedItems: number;
    currentItemId: number | null;
    startTime: number;
    endTime?: number;
    type: string;
    concurrentRequests: number;
    activeWorkers: number;
    settings?: {
      concurrentRequests: number;
      maxRetries: number;
      timeout: number;
      delay: number;
      enableCircuitBreaker: boolean;
    };
  };
  delay: number;
  isDark?: boolean;
}

interface StatBoxProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  isDark: boolean;
  animationDelay?: string;
}

interface ConfigItemProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  isDark: boolean;
  animationDelay?: string;
}

// ==================== MEMOIZED COMPONENTS ====================

// 1. OPTIMIZED: StatBox with CSS animations
const StatBox = React.memo<StatBoxProps>(({ label, value, icon, color, isDark, animationDelay = '0s' }) => (
  <div 
    className={`
      p-4 rounded-lg border smooth-transition hover-lift
      ${isDark ? 'bg-gray-800/30 border-gray-700' : 'bg-white border-gray-200'}
      animate-initial-up-scale-small animate-fade-in-up-scale-small
    `}
    style={{ animationDelay }}
  >
    <div className="flex items-center gap-2 mb-2">
      <div className={`${color} smooth-transition group-hover:scale-110`}>
        {icon}
      </div>
      <span className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        {label}
      </span>
    </div>
    <div className={`text-2xl font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
      {value}
    </div>
  </div>
));

StatBox.displayName = 'StatBox';

// 2. OPTIMIZED: ConfigItem with CSS animations
const ConfigItem = React.memo<ConfigItemProps>(({ label, value, icon, isDark, animationDelay = '0s' }) => (
  <div 
    className="space-y-2 animate-initial-right-small animate-fade-in-right-small"
    style={{ animationDelay }}
  >
    <div className="flex items-center gap-2">
      <div className={isDark ? 'text-gray-500' : 'text-gray-600'}>
        {icon}
      </div>
      <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        {label}
      </span>
    </div>
    <div className={`text-lg font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
      {value}
    </div>
  </div>
));

ConfigItem.displayName = 'ConfigItem';

// 3. OPTIMIZED: WorkerIndicator with pure CSS animation
const WorkerIndicator = React.memo<{ 
  total: number; 
  active: number; 
  isDark: boolean;
}>(({ total, active, isDark }) => (
  <div className="flex gap-1">
    {Array.from({ length: total }, (_, i) => (
      <div 
        key={i}
        className={`
          h-2 flex-1 rounded smooth-transition
          ${i < active ? 'bg-blue-500 scale-y-100' : isDark ? 'bg-gray-700' : 'bg-gray-300'}
          animate-initial-scale-y-bars animate-scale-y-bars
        `}
        style={{ 
          animationDelay: `${i * 0.05}s`,
          transformOrigin: 'bottom'
        }}
      />
    ))}
  </div>
));

WorkerIndicator.displayName = 'WorkerIndicator';

// 4. OPTIMIZED: PausingIndicator with staggered animations
const PausingIndicator = React.memo<{ isDark: boolean }>(({ isDark }) => {
  const steps = [
    { label: 'Completing requests', delay: '0ms' },
    { label: 'Validating data', delay: '300ms' },
    { label: 'Preparing state', delay: '600ms' }
  ];

  return (
    <div className="flex items-center gap-4 mt-3">
      {steps.map((step, idx) => (
        <div 
          key={idx}
          className="flex items-center gap-2 animate-initial-left animate-fade-in-left"
          style={{ animationDelay: step.delay }}
        >
          <div 
            className="h-2 w-2 rounded-full bg-amber-500 animate-pulse"
            style={{ animationDelay: step.delay }}
          />
          <span className="text-xs">{step.label}</span>
        </div>
      ))}
    </div>
  );
});

PausingIndicator.displayName = 'PausingIndicator';

// ==================== UTILITY FUNCTIONS ====================

// 5. OPTIMIZED: Memoized time formatting
const formatElapsedTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

// 6. OPTIMIZED: Memoized ETA calculation
const calculateETA = (
  isActive: boolean,
  isPaused: boolean,
  processedItems: number,
  totalItems: number,
  elapsedMs: number
): string => {
  if (!isActive || isPaused || processedItems === 0) return '--';

  const remainingItems = totalItems - processedItems;
  const avgTimePerItem = elapsedMs / processedItems;
  const remainingMs = remainingItems * avgTimePerItem;
  const etaMinutes = Math.ceil(remainingMs / (1000 * 60));

  if (etaMinutes < 60) {
    return `${etaMinutes} min`;
  }

  const etaHours = Math.floor(etaMinutes / 60);
  const remainingMins = etaMinutes % 60;
  return `${etaHours}h ${remainingMins}m`;
};

// 7. OPTIMIZED: Status configuration with memo
const getSessionStatus = (session: LiveSessionStatsProps['session']) => {
  if (session.isPausing) {
    return {
      label: 'Pausing Session',
      description: 'Completing active operations safely',
      icon: Loader2,
      color: 'text-amber-600',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/30',
      statusColor: 'bg-amber-500',
      pulse: true
    };
  }
  
  if (session.isPaused) {
    return {
      label: 'Session Paused',
      description: 'Ready to resume processing',
      icon: PauseCircle,
      color: 'text-amber-600',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/30',
      statusColor: 'bg-amber-500',
      pulse: false
    };
  }
  
  if (session.isActive) {
    return {
      label: 'Processing Active',
      description: 'Items are being processed',
      icon: Activity,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/30',
      statusColor: 'bg-emerald-500',
      pulse: true
    };
  }
  
  return {
    label: 'Session Completed',
    description: 'All items processed',
    icon: CheckCircle,
    color: 'text-blue-600',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    statusColor: 'bg-blue-500',
    pulse: false
  };
};

// ==================== MAIN COMPONENT ====================

const LiveSessionStats: React.FC<LiveSessionStatsProps> = React.memo(({
  session,
  delay,
  isDark = false
}) => {
  // 8. OPTIMIZED: Local state for real-time updates
  const [currentTime, setCurrentTime] = useState(Date.now());

  // 9. OPTIMIZED: Update time every second with cleanup
  useEffect(() => {
    if (!session.isActive || session.isPaused) return;

    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [session.isActive, session.isPaused]);

  // 10. OPTIMIZED: Memoized stats calculation
  const stats = useMemo(() => {
    const elapsedMs = currentTime - session.startTime;
    const elapsedSeconds = Math.floor(elapsedMs / 1000);
    
    const progressPercent = session.totalItems > 0
      ? Math.round((session.processedItems / session.totalItems) * 100)
      : 0;
    
    const successRate = session.processedItems > 0
      ? Math.round((session.successfulItems / session.processedItems) * 100)
      : 0;

    const etaText = calculateETA(
      session.isActive,
      session.isPaused,
      session.processedItems,
      session.totalItems,
      elapsedMs
    );

    const itemsPerMinute = elapsedSeconds > 0
      ? Math.round((session.processedItems / elapsedSeconds) * 60)
      : 0;

    const elapsedText = formatElapsedTime(elapsedSeconds);

    return {
      progressPercent,
      successRate,
      etaText,
      itemsPerMinute,
      elapsedText,
      elapsedSeconds
    };
  }, [currentTime, session]);

  // 11. OPTIMIZED: Memoized status
  const status = useMemo(() => getSessionStatus(session), [
    session.isPausing,
    session.isPaused,
    session.isActive
  ]);

  const StatusIcon = status.icon;

  return (
    <div className="animate-initial-hidden animate-fade-in-up-scale">
      <Card className={`
        border shadow-modern rounded-2xl overflow-hidden backdrop-blur-sm
        ${isDark ? 'bg-gray-900/95 border-gray-800/70' : 'bg-white/95 border-gray-200/70'}
      `}>
        {/* Status Header */}
        <div className={`
          px-6 py-4 border-b ${status.borderColor} ${status.bgColor}
          animate-initial-down animate-fade-in-down delay-100
        `}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${status.bgColor} animate-initial-scale animate-scale-spring delay-200`}>
                <StatusIcon className={`h-5 w-5 ${status.color} ${status.pulse ? 'animate-pulse' : ''}`} />
              </div>
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Live Session Dashboard</h2>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Real-time processing statistics and metrics
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 animate-initial-right animate-fade-in-right delay-300">
              <div className={`
                flex items-center gap-2 px-3 py-1.5 rounded-full border
                ${status.bgColor} ${status.borderColor}
              `}>
                <div className={`h-2 w-2 rounded-full ${status.statusColor} ${status.pulse ? 'animate-pulse' : ''}`} />
                <span className={`text-sm font-medium ${status.color}`}>{status.label}</span>
              </div>
              <Badge variant="outline" className="font-mono text-xs">
                {session.type}
              </Badge>
            </div>
          </div>
        </div>

        <CardContent className="p-6">
          <div className="space-y-6">
            {/* Progress Overview */}
            <div className={`
              p-5 rounded-xl border
              ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'}
              animate-initial-up-scale-small animate-fade-in-up-scale-small delay-400
            `}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    Processing Progress
                  </h3>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
                    {session.processedItems} of {session.totalItems} items processed
                  </p>
                </div>
                <div className="text-2xl font-bold">
                  {stats.progressPercent}%
                </div>
              </div>

              <Progress 
                value={stats.progressPercent} 
                className="h-3 rounded-full bg-gray-200 dark:bg-gray-700"
              />

              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-blue-500" />
                    <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {stats.elapsedText}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-amber-500" />
                    <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      ETA: {stats.etaText}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-emerald-500" />
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {stats.itemsPerMinute} items/min
                  </span>
                </div>
              </div>
            </div>

            {/* Performance Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Success Rate Card */}
              <div className={`
                p-4 rounded-xl border smooth-transition hover-lift
                ${isDark ? 'bg-emerald-900/20 border-emerald-800/30' : 'bg-emerald-50 border-emerald-200'}
                animate-initial-scale animate-scale-spring delay-500
              `}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                    <span className={`text-sm font-medium ${isDark ? 'text-emerald-300' : 'text-emerald-800'}`}>
                      Success Rate
                    </span>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0">
                    {stats.successRate}%
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Successful Items</span>
                    <span className="font-medium">{session.successfulItems}</span>
                  </div>
                  <Progress 
                    value={stats.successRate} 
                    className="h-2 bg-gray-200 dark:bg-gray-700"
                  />
                </div>
              </div>

              {/* Active Workers Card */}
              <div className={`
                p-4 rounded-xl border smooth-transition hover-lift
                ${isDark ? 'bg-blue-900/20 border-blue-800/30' : 'bg-blue-50 border-blue-200'}
                animate-initial-scale animate-scale-spring delay-600
              `}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className={`text-sm font-medium ${isDark ? 'text-blue-300' : 'text-blue-800'}`}>
                      Active Workers
                    </span>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-0">
                    {session.activeWorkers} active
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Concurrent Capacity</span>
                    <span className="font-medium">{session.concurrentRequests}</span>
                  </div>
                  <WorkerIndicator 
                    total={session.concurrentRequests}
                    active={session.activeWorkers}
                    isDark={isDark}
                  />
                </div>
              </div>

              {/* Current Processing Card */}
              <div className={`
                p-4 rounded-xl border smooth-transition hover-lift
                ${isDark ? 'bg-purple-900/20 border-purple-800/30' : 'bg-purple-50 border-purple-200'}
                animate-initial-scale animate-scale-spring delay-700
              `}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-purple-600" />
                    <span className={`text-sm font-medium ${isDark ? 'text-purple-300' : 'text-purple-800'}`}>
                      Current Item
                    </span>
                  </div>
                  <div className={`
                    px-2 py-1 rounded text-xs font-mono
                    ${isDark ? 'bg-purple-800/50 text-purple-300' : 'bg-purple-100 text-purple-700'}
                  `}>
                    ID {session.currentItemId || '--'}
                  </div>
                </div>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Processed</span>
                    <span className="font-medium">{session.processedItems}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Remaining</span>
                    <span className="font-medium">{session.totalItems - session.processedItems}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Statistics */}
            <div className={`
              p-5 rounded-xl border
              ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'}
              animate-initial-up-scale-small animate-fade-in-up-scale-small delay-800
            `}>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Target className="h-4 w-4" />
                Performance Statistics
              </h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatBox
                  label="Total Items"
                  value={session.totalItems}
                  icon={<Database className="h-4 w-4" />}
                  color="text-blue-600"
                  isDark={isDark}
                  animationDelay="0.85s"
                />
                <StatBox
                  label="Successful"
                  value={session.successfulItems}
                  icon={<CheckCircle className="h-4 w-4" />}
                  color="text-emerald-600"
                  isDark={isDark}
                  animationDelay="0.90s"
                />
                <StatBox
                  label="Failed"
                  value={session.failedItems}
                  icon={<XCircle className="h-4 w-4" />}
                  color="text-red-600"
                  isDark={isDark}
                  animationDelay="0.95s"
                />
                <StatBox
                  label="Processing Rate"
                  value={`${stats.itemsPerMinute}/min`}
                  icon={<Zap className="h-4 w-4" />}
                  color="text-amber-600"
                  isDark={isDark}
                  animationDelay="1.00s"
                />
              </div>
            </div>

            {/* Session Configuration */}
            {session.settings && (
              <div className={`
                p-5 rounded-xl border
                ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'}
                animate-initial-up-scale-small animate-fade-in-up-scale-small delay-1000
              `}>
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Session Configuration
                </h3>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <ConfigItem
                    label="Concurrent Requests"
                    value={session.settings.concurrentRequests}
                    icon={<Users className="h-3 w-3" />}
                    isDark={isDark}
                    animationDelay="1.05s"
                  />
                  <ConfigItem
                    label="Delay Between"
                    value={`${session.settings.delay}s`}
                    icon={<Timer className="h-3 w-3" />}
                    isDark={isDark}
                    animationDelay="1.10s"
                  />
                  <ConfigItem
                    label="Max Retries"
                    value={session.settings.maxRetries}
                    icon={<AlertCircle className="h-3 w-3" />}
                    isDark={isDark}
                    animationDelay="1.15s"
                  />
                  <ConfigItem
                    label="Request Timeout"
                    value={`${session.settings.timeout}s`}
                    icon={<Clock className="h-3 w-3" />}
                    isDark={isDark}
                    animationDelay="1.20s"
                  />
                </div>
                
                {session.settings.enableCircuitBreaker && (
                  <div className={`
                    mt-4 p-3 rounded-lg
                    ${isDark ? 'bg-amber-900/20 border border-amber-800/30' : 'bg-amber-50 border border-amber-200'}
                    animate-initial-left animate-fade-in-left delay-1200
                  `}>
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-amber-600" />
                      <span className={`text-sm font-medium ${isDark ? 'text-amber-300' : 'text-amber-800'}`}>
                        Circuit Breaker Enabled
                      </span>
                    </div>
                    <p className={`text-xs ${isDark ? 'text-amber-400' : 'text-amber-700'} mt-1`}>
                      Automatic protection against service failures
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Status Notifications */}
            {(session.isPausing || session.isPaused) && (
              <div className={`
                p-5 rounded-xl border
                ${session.isPausing
                  ? isDark ? 'bg-amber-900/20 border-amber-800/50' : 'bg-amber-50 border-amber-300'
                  : isDark ? 'bg-blue-900/20 border-blue-800/50' : 'bg-blue-50 border-blue-300'
                }
                animate-initial-scale animate-scale-spring delay-500
              `}>
                <div className="flex items-start gap-3">
                  <div className={`
                    p-2 rounded-full
                    ${session.isPausing 
                      ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
                      : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    }
                  `}>
                    {session.isPausing ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <PauseCircle className="h-5 w-5" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold">
                      {session.isPausing ? 'Safe Pause in Progress' : 'Session Paused'}
                    </h4>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      {session.isPausing 
                        ? 'Completing all active operations before pause. This ensures data integrity and prevents partial updates.'
                        : 'All operations have been safely completed. Session can be resumed from the current state.'
                      }
                    </p>
                    {session.isPausing && <PausingIndicator isDark={isDark} />}
                  </div>
                </div>
              </div>
            )}

            {/* Session Information Footer */}
            <div className="pt-4 border-t border-gray-200 dark:border-gray-800 animate-initial-up-small animate-fade-in-up-small delay-1200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div>
                    <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>Session ID</span>
                    <code className={`
                      block text-xs font-mono mt-1 px-2 py-1 rounded
                      ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'}
                    `}>
                      {session.sessionId.slice(0, 8)}...{session.sessionId.slice(-8)}
                    </code>
                  </div>
                  <Separator orientation="vertical" className="h-8" />
                  <div>
                    <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>Started</span>
                    <div className="text-sm font-medium mt-1">
                      {new Date(session.startTime).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                
                <div className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                  Last updated: {new Date(currentTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
});

LiveSessionStats.displayName = 'LiveSessionStats';

export default LiveSessionStats;