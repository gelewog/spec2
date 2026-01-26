'use client';

import React, { useEffect, useDeferredValue, useCallback, useMemo, memo, useRef } from 'react';
import { motion, AnimatePresence, useSpring, useMotionValueEvent, useReducedMotion } from 'framer-motion';

// OPTIMIZED: Utility function for debouncing with performance optimization
function debounce<T extends (...args: any[]) => void>(func: T, delay: number): T {
  let timeoutId: NodeJS.Timeout | null = null;
  return ((...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
      timeoutId = null;
    }, delay);
  }) as T;
}

// OPTIMIZED: Throttle function for high-frequency events
function throttle<T extends (...args: any[]) => void>(func: T, limit: number): T {
  let inThrottle: boolean = false;
  return ((...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  }) as T;
}

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Settings, Zap, Shield, Loader2, AlertCircle, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { AdvancedScrapingSettings, ValidationResult, DEFAULT_ADVANCED_SETTINGS } from '@/lib/scraping-settings-manager';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { toast } from 'react-toastify';

interface AdvancedSettingsSectionProps {
  isDark: boolean;
  showAdvanced: boolean;
  setShowAdvanced: (show: boolean) => void;
  settings: AdvancedScrapingSettings;
  setDelay: (value: number) => void;
  settingsValidation: ValidationResult | null;
  isRunning: boolean;
  handleResetToBalanced: () => void;
  setShowMoreSettingsDialog: (show: boolean) => void;
  showMoreSettingsDialog: boolean;
  maxRetries: number;
  setMaxRetries: (value: number) => void;
  timeout: number;
  setTimeoutValue: (value: number) => void;
  concurrentRequests: number;
  setConcurrentRequests: (value: number) => void;
  enableCircuitBreaker: boolean;
  setEnableCircuitBreaker: (value: boolean) => void;
  isSavingSettings?: boolean;
  lastSettingsSaved?: Date | null;
  handleApplySettings?: () => Promise<void>;
  handleResetToDefault?: () => void;
  isApplyingSettings?: boolean;
}

// OPTIMIZED: Memoized MetricCard component with GPU acceleration
const MetricCard = memo(({ 
  label, 
  value, 
  icon: Icon, 
  isDark 
}: { 
  label: string; 
  value: string | number; 
  icon: any; 
  isDark: boolean;
}) => (
  <div 
    className="flex items-center gap-1.5"
    style={{ transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
  >
    <div className={`p-0.5 rounded transform-gpu ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
      <Icon className="h-2.5 w-2.5 text-gray-600 dark:text-gray-400" />
    </div>
    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
      {value}
    </span>
  </div>
));
MetricCard.displayName = 'MetricCard';

// OPTIMIZED: PresetButton with GPU accelerated animations and reduced paint operations
const PresetButton = memo(({
  preset,
  index,
  isSelected,
  isDark,
  onClick
}: {
  preset: { name: string; icon: string; desc: string; onClick: () => void };
  index: number;
  isSelected: boolean;
  isDark: boolean;
  onClick: () => void;
}) => {
  const delayClass = `delay-${200 + (index * 100)}`;

  return (
    <button
      onClick={onClick}
      className={`
        p-3 rounded-lg border text-left relative overflow-hidden group
        transition-all duration-300 ease-out will-change-transform
        transform-gpu hover:scale-105 active:scale-95
        ${delayClass}
        ${isSelected
          ? isDark
            ? 'border-blue-500/50 bg-blue-900/20'
            : 'border-blue-500/50 bg-blue-50'
          : isDark
            ? 'bg-gray-800/50 border-gray-700 hover:bg-gray-700/50'
            : 'bg-gray-50 border-gray-200 hover:bg-gray-100/50'
        }
      `}
      style={{ transform: 'translateZ(0)' }}
    >
      {/* Optimized background effects using CSS only */}
      <div className={`
        absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10
        transition-opacity duration-300
        ${isSelected ? 'opacity-100' : 'opacity-0'}
      `} />
      
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      {/* Selection indicator - CSS only animation */}
      {isSelected && (
        <div className="absolute top-2 right-2">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
        </div>
      )}
      
      {/* Icon with GPU transform */}
      <div className="text-2xl mb-2 relative z-10 transition-transform duration-300 transform-gpu group-hover:scale-110">
        {preset.icon}
      </div>
      
      {/* Text content with minimal reflows */}
      <div className={`
        font-medium mb-1 relative z-10 transition-colors duration-200
        ${isSelected 
          ? isDark ? 'text-blue-400' : 'text-blue-600'
          : 'text-gray-900 dark:text-gray-100'
        }
      `}>
        {preset.name}
      </div>
      
      <div className={`
        text-xs relative z-10 transition-colors duration-200
        ${isSelected 
          ? isDark ? 'text-blue-300' : 'text-blue-500'
          : 'text-gray-500 dark:text-gray-400'
        }
      `}>
        {preset.desc}
      </div>
    </button>
  );
});
PresetButton.displayName = 'PresetButton';

// OPTIMIZED: SliderControl with throttled updates
const SliderControl = memo(({ 
  title,
  description,
  value,
  onChange,
  min,
  max,
  step,
  formatValue,
  colorClass,
  labels,
  delay = 0
}: {
  title: string;
  description: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  formatValue: (val: number) => string;
  colorClass: string;
  labels: { left: string; center: string; right: string };
  delay?: number;
}) => {
  const delayClass = delay > 0 ? `delay-${delay}` : '';
  const throttledOnChange = useMemo(
    () => throttle(onChange, 16), // Throttle to ~60fps
    [onChange]
  );
  
  return (
    <div className={`space-y-4 transform-gpu will-change-transform ${delayClass}`}>
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium text-gray-900 dark:text-gray-100">{title}</h4>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>
        </div>
        <div className={`px-3 py-1 rounded-full font-medium text-sm ${colorClass} transition-all duration-200`}>
          {formatValue(value)}
        </div>
      </div>
      <div>
        <Slider
          value={[value]}
          onValueChange={([val]) => throttledOnChange(val)}
          min={min}
          max={max}
          step={step}
          className="py-4"
        />
      </div>
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 px-1">
        <span>{labels.left}</span>
        <span className="text-blue-600 dark:text-blue-400">{labels.center}</span>
        <span>{labels.right}</span>
      </div>
    </div>
  );
});
SliderControl.displayName = 'SliderControl';

const AdvancedSettingsSection: React.FC<AdvancedSettingsSectionProps> = ({
  isDark,
  showAdvanced,
  setShowAdvanced,
  settings,
  setDelay,
  settingsValidation,
  isRunning,
  handleResetToBalanced,
  setShowMoreSettingsDialog,
  showMoreSettingsDialog,
  maxRetries,
  setMaxRetries,
  timeout,
  setTimeoutValue,
  concurrentRequests,
  setConcurrentRequests,
  enableCircuitBreaker,
  setEnableCircuitBreaker,
  isSavingSettings,
  lastSettingsSaved,
  handleApplySettings,
  handleResetToDefault,
  isApplyingSettings
}) => {
  // OPTIMIZED: Respect user's motion preferences
  const shouldReduceMotion = useReducedMotion();
  
  // OPTIMIZED: Use refs to avoid unnecessary re-renders
  const animationFrameRef = useRef<number | null>(null);

  // OPTIMIZED: Optimized spring config for smooth animations
  const springConfig = useMemo(() => ({
    stiffness: shouldReduceMotion ? 400 : 80, // Softer spring for smoother motion
    damping: shouldReduceMotion ? 40 : 20,    // Less damping for more fluid motion
    mass: 0.8,                               // Lighter mass for quicker response
    restDelta: 0.001,                        // Higher precision
    restSpeed: 0.001,                        // Slower rest speed for smooth stops
  }), [shouldReduceMotion]);

  // OPTIMIZED: Initialize springs with optimized config
  const delaySpring = useSpring(settings.delay, springConfig);
  const maxRetriesSpring = useSpring(maxRetries, springConfig);
  const timeoutSpring = useSpring(timeout, springConfig);
  const concurrentRequestsSpring = useSpring(concurrentRequests, springConfig);

  // Throttled setters for main sliders (outside dialog) - 60 FPS throttling
  const throttledSetDelay = useMemo(() => throttle((val: number) => {
    if (shouldReduceMotion) {
      setDelay(val); // langsung update state tanpa spring
    } else {
      delaySpring.set(val);
    }
  }, 16), [delaySpring, setDelay, shouldReduceMotion]);

  // OPTIMIZED: Local state for animated values with batching
  const [animatedValues, setAnimatedValues] = React.useState({
    delay: settings.delay,
    maxRetries,
    timeout,
    concurrentRequests,
  });

  // OPTIMIZED: Single animation state to prevent race conditions
  const [isAnimating, setIsAnimating] = React.useState(false);

  // OPTIMIZED: Batch update function for animated values
  const updateAnimatedValues = useCallback((newValues: Partial<typeof animatedValues>) => {
    setAnimatedValues(prev => ({ ...prev, ...newValues }));
  }, []);

  // OPTIMIZED: Debounced setters with requestAnimationFrame
  const debouncedUpdate = useMemo(() => {
    return debounce((key: keyof typeof animatedValues, value: number) => {
      requestAnimationFrame(() => {
        updateAnimatedValues({ [key]: value });
      });
    }, shouldReduceMotion ? 0 : 16); // Match 60fps
  }, [shouldReduceMotion, updateAnimatedValues]);

  // OPTIMIZED: Motion value listeners with throttling
  useMotionValueEvent(delaySpring, "change", 
    useCallback((latest) => debouncedUpdate('delay', latest), [debouncedUpdate])
  );
  
  useMotionValueEvent(maxRetriesSpring, "change", 
    useCallback((latest) => debouncedUpdate('maxRetries', latest), [debouncedUpdate])
  );
  
  useMotionValueEvent(timeoutSpring, "change", 
    useCallback((latest) => debouncedUpdate('timeout', latest), [debouncedUpdate])
  );
  
  useMotionValueEvent(concurrentRequestsSpring, "change", 
    useCallback((latest) => debouncedUpdate('concurrentRequests', latest), [debouncedUpdate])
  );

  // OPTIMIZED: Animation completion handlers with cleanup
  useEffect(() => {
    const handleAnimationComplete = () => {
      // Batch all final updates together
      requestAnimationFrame(() => {
        setDelay(delaySpring.get());
        setMaxRetries(maxRetriesSpring.get());
        setTimeoutValue(timeoutSpring.get());
        setConcurrentRequests(concurrentRequestsSpring.get());
      });
    };

    const unsubDelay = delaySpring.on("animationComplete", handleAnimationComplete);
    const unsubRetries = maxRetriesSpring.on("animationComplete", handleAnimationComplete);
    const unsubTimeout = timeoutSpring.on("animationComplete", handleAnimationComplete);
    const unsubConcurrent = concurrentRequestsSpring.on("animationComplete", handleAnimationComplete);

    return () => {
      unsubDelay();
      unsubRetries();
      unsubTimeout();
      unsubConcurrent();
    };
  }, [delaySpring, maxRetriesSpring, timeoutSpring, concurrentRequestsSpring, setDelay, setMaxRetries, setTimeoutValue, setConcurrentRequests]);

  // OPTIMIZED: Batch animation function with RAF batching
  const animateToValues = useCallback((targetValues: {
    delay: number;
    maxRetries: number;
    timeout: number;
    concurrentRequests: number;
  }) => {
    if (isAnimating || shouldReduceMotion) {
      // Skip animation for reduced motion or if already animating
      setDelay(targetValues.delay);
      setMaxRetries(targetValues.maxRetries);
      setTimeoutValue(targetValues.timeout);
      setConcurrentRequests(targetValues.concurrentRequests);
      return;
    }

    setIsAnimating(true);

    // OPTIMIZED: Batch all animations in single RAF
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    animationFrameRef.current = requestAnimationFrame(() => {
      // Use React.startTransition for non-urgent updates
      React.startTransition(() => {
        delaySpring.set(targetValues.delay);
        maxRetriesSpring.set(targetValues.maxRetries);
        timeoutSpring.set(targetValues.timeout);
        concurrentRequestsSpring.set(targetValues.concurrentRequests);
      });

      // Set timeout for animation completion
      const animationDuration = shouldReduceMotion ? 100 : 500; // Reduced duration
      setTimeout(() => {
        setIsAnimating(false);
      }, animationDuration);
    });
  }, [isAnimating, shouldReduceMotion, delaySpring, maxRetriesSpring, timeoutSpring, concurrentRequestsSpring, setDelay, setMaxRetries, setTimeoutValue, setConcurrentRequests]);

  // OPTIMIZED: Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      // Stop all spring animations
      delaySpring.stop();
      maxRetriesSpring.stop();
      timeoutSpring.stop();
      concurrentRequestsSpring.stop();
    };
  }, [delaySpring, maxRetriesSpring, timeoutSpring, concurrentRequestsSpring]);

  // OPTIMIZED: Memoized default animation
  const animateToDefault = useCallback(() => {
    if (isAnimating) return;

    if (shouldReduceMotion) {
      // Skip animation for reduced motion users
      setDelay(DEFAULT_ADVANCED_SETTINGS.delay);
      setMaxRetries(DEFAULT_ADVANCED_SETTINGS.maxRetries);
      setTimeoutValue(DEFAULT_ADVANCED_SETTINGS.timeout);
      setConcurrentRequests(DEFAULT_ADVANCED_SETTINGS.concurrentRequests);
      setEnableCircuitBreaker(DEFAULT_ADVANCED_SETTINGS.enableCircuitBreaker);
      return;
    }

    animateToValues({
      delay: DEFAULT_ADVANCED_SETTINGS.delay,
      maxRetries: DEFAULT_ADVANCED_SETTINGS.maxRetries,
      timeout: DEFAULT_ADVANCED_SETTINGS.timeout,
      concurrentRequests: DEFAULT_ADVANCED_SETTINGS.concurrentRequests,
    });
    setEnableCircuitBreaker(DEFAULT_ADVANCED_SETTINGS.enableCircuitBreaker);
  }, [isAnimating, shouldReduceMotion, animateToValues, setDelay, setMaxRetries, setTimeoutValue, setConcurrentRequests, setEnableCircuitBreaker]);

  // OPTIMIZED: Memoized preset handler with animation batching
  const handlePresetSelect = useCallback((preset: 'safe' | 'balanced' | 'fast' | 'aggressive') => {
    const presetConfigs = {
      safe: { maxRetries: 1, timeout: 20, concurrentRequests: 1, delay: 8 },
      balanced: { maxRetries: 3, timeout: 30, concurrentRequests: 3, delay: 6 }, // Default balanced settings
      fast: { maxRetries: 2, timeout: 15, concurrentRequests: 3, delay: 4 },
      aggressive: { maxRetries: 5, timeout: 45, concurrentRequests: 5, delay: 2 },
    };

    const config = presetConfigs[preset];

    animateToValues({
      delay: config.delay,
      maxRetries: config.maxRetries,
      timeout: config.timeout,
      concurrentRequests: config.concurrentRequests,
    });

    // Set circuit breaker based on preset
    setEnableCircuitBreaker(preset === 'safe');

    toast.success(`Applied ${preset.charAt(0).toUpperCase() + preset.slice(1)} preset`);
  }, [animateToValues, setEnableCircuitBreaker]);

  // OPTIMIZED: Memoized current preset name with useMemo
  const currentPresetName = useMemo(() => {
    const { maxRetries, timeout, concurrentRequests, delay } = settings;

    // Exact matches for presets
    if (maxRetries === 1 && timeout === 20 && concurrentRequests === 1 && delay === 8) return 'Safe';
    if (maxRetries === 2 && timeout === 15 && concurrentRequests === 3 && delay === 4) return 'Fast';
    if (maxRetries === 3 && timeout === 30 && concurrentRequests === 3 && delay === 6) return 'Balanced';
    if (maxRetries === 5 && timeout === 45 && concurrentRequests === 5 && delay === 2) return 'Aggressive';

    return 'Custom';
  }, [settings]);

  // OPTIMIZED: Memoized presets array
  const presets = useMemo(() => [
    { name: "Safe", icon: "🛡️", desc: "Maximum reliability", onClick: () => handlePresetSelect('safe') },
    { name: "Balanced", icon: "⚖️", desc: "Recommended default", onClick: () => handlePresetSelect('balanced') },
    { name: "Fast", icon: "⚡", desc: "Optimized speed", onClick: () => handlePresetSelect('fast') },
    { name: "Aggressive", icon: "💪", desc: "Maximum throughput", onClick: () => handlePresetSelect('aggressive') }
  ], [handlePresetSelect]);

  // OPTIMIZED: Memoized color classes with useMemo
  const delayColorClass = useMemo(() => {
    const delay = animatedValues.delay;
    if (delay <= 4) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    if (delay <= 8) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
  }, [animatedValues.delay]);

  const retriesColorClass = useMemo(() => {
    const maxRetries = animatedValues.maxRetries;
    if (maxRetries <= 2) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    if (maxRetries <= 5) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
  }, [animatedValues.maxRetries]);

  const timeoutColorClass = useMemo(() => {
    const timeout = animatedValues.timeout;
    if (timeout <= 30) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    if (timeout <= 60) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
  }, [animatedValues.timeout]);

  const concurrentColorClass = useMemo(() => {
    const concurrentRequests = animatedValues.concurrentRequests;
    if (concurrentRequests <= 2) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    if (concurrentRequests <= 3) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
  }, [animatedValues.concurrentRequests]);

  // OPTIMIZED: Deferred values for non-critical updates
  const deferredValues = useDeferredValue(animatedValues);

  return (
    <div className="transform-gpu will-change-transform" style={{ transform: 'translateZ(0)' }}>
      <Card className="border-0 shadow-modern rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg">
        <CardHeader
          className={`
            pb-6 cursor-pointer transition-all duration-300 group relative overflow-hidden
            transform-gpu
            ${isDark
              ? 'bg-gradient-to-br from-gray-900 via-gray-900 to-blue-900/20 border-b border-gray-800'
              : 'bg-gradient-to-br from-white via-gray-50 to-blue-50/50 border-b border-gray-200'
            }
          `}
          onClick={() => setShowAdvanced(!showAdvanced)}
          style={{ backfaceVisibility: 'hidden' }}
        >
          {/* Optimized gradient background */}
          <div className={`
            absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500
            ${isDark
              ? 'bg-gradient-to-r from-blue-900/10 via-indigo-900/10 to-purple-900/10'
              : 'bg-gradient-to-r from-blue-100/30 via-indigo-100/20 to-purple-100/20'
            }
          `} />

          {/* Border animation */}
          <div className={`
            absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500
            transform origin-left transition-transform duration-300 ease-out
            ${showAdvanced ? 'scale-x-100' : 'scale-x-0'}
          `} />

          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* Icon container with GPU acceleration */}
                <div 
                  className={`
                    relative p-2 rounded-xl transition-all duration-300
                    transform-gpu will-change-transform
                    ${isDark 
                      ? 'bg-gradient-to-br from-blue-900/30 to-indigo-900/30' 
                      : 'bg-gradient-to-br from-blue-100 to-indigo-100'
                    }
                  `}
                  style={{ transform: 'translateZ(0)' }}
                >
                  <Settings className={`
                    h-5 w-5 relative transition-transform duration-300
                    ${showAdvanced ? 'rotate-90 text-blue-400' : 'text-blue-600 dark:text-blue-400'}
                  `} />
                </div>

                {/* Title */}
                <div className="space-y-1">
                  <CardTitle className="text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100 transition-colors duration-200">
                    Advanced Settings
                    <span className="ml-2 text-xs font-normal text-blue-500 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-0.5 rounded-full">
                      BETA
                    </span>
                  </CardTitle>
                  <CardDescription className="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-200">
                    Fine-tune performance and security parameters
                  </CardDescription>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Current Settings Badge */}
                <div className={`
                  hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-300
                  transform-gpu
                  ${isDark
                    ? 'bg-gray-800/50 border-gray-700'
                    : 'bg-white/80 border-gray-300/50 shadow-sm'
                  }
                `}>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        settings.delay < 6 ? 'bg-green-500' : 
                        settings.delay < 10 ? 'bg-yellow-500' : 
                        'bg-red-500'
                      }`} />
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                        {Math.round(settings.delay)}s
                      </span>
                    </div>
                    
                    <div className="h-3 w-px bg-gray-300 dark:bg-gray-700" />
                    <MetricCard label="Retries" value={settings.maxRetries} icon={RefreshCw} isDark={isDark} />
                    
                    <div className="h-3 w-px bg-gray-300 dark:bg-gray-700" />
                    <MetricCard label="Concurrent" value={settings.concurrentRequests} icon={Zap} isDark={isDark} />
                  </div>
                </div>

                {/* Toggle icon */}
                <div className={`
                  relative p-2 rounded-lg transition-all duration-300
                  transform-gpu
                  ${showAdvanced 
                    ? isDark 
                      ? 'bg-blue-900/30 ring-1 ring-blue-700/50' 
                      : 'bg-blue-100 ring-1 ring-blue-300'
                    : isDark 
                      ? 'bg-gray-800/50' 
                      : 'bg-gray-100'
                  }
                `}>
                  <svg
                    className={`
                      h-4 w-4 relative transition-all duration-500 ease-out
                      ${showAdvanced 
                        ? 'rotate-180 text-blue-600 dark:text-blue-400' 
                        : 'text-gray-500 dark:text-gray-400'
                      }
                    `}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                  
                  {/* Pulsing dot for activity */}
                  {isRunning && (
                    <div className="absolute -top-1 -right-1">
                      <div className="h-2 w-2 bg-amber-500 rounded-full animate-pulse" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Status indicator */}
            {isRunning && (
              <div className="mt-4 flex items-center gap-2 text-xs">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300">
                  <div className="h-1.5 w-1.5 bg-amber-500 rounded-full animate-pulse" />
                  <span className="font-medium">Active Session</span>
                  <span className="text-amber-600 dark:text-amber-400">• Settings locked</span>
                </div>
              </div>
            )}
          </div>
        </CardHeader>

        <AnimatePresence mode="wait">
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0.1 : 0.3,
                ease: shouldReduceMotion ? "linear" : [0.4, 0, 0.2, 1]
              }}
              className="overflow-hidden transform-gpu"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <CardContent className="space-y-6 pt-0">
                {/* Request Delay */}
                <div className="space-y-5 mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100">Request Delay</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                        Adjust time between requests to avoid rate limiting
                      </p>
                    </div>
                    <div className={`px-3 py-1.5 rounded-full font-medium ${delayColorClass} transition-all duration-200`}>
                      {Math.round(deferredValues.delay)}s
                    </div>
                  </div>

                  <div className="py-2">
                    <Slider
                      value={[deferredValues.delay]}
                      onValueChange={([value]) => throttledSetDelay(value)}
                      min={2}
                      max={15}
                      step={1}
                      disabled={isRunning || isAnimating}
                      className="py-6"
                    />
                    <div className="flex justify-between mt-2 px-1">
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Fast</span>
                      <span className="text-xs font-medium text-blue-600 dark:text-blue-400">Recommended</span>
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Safe</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs text-gray-500 dark:text-gray-400">
                    <div className={`p-2 rounded-lg transition-all duration-200 ${settings.delay === 2 ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : ''}`}>
                      <div className="font-medium">2s</div>
                      <div className="mt-0.5">Aggressive</div>
                    </div>
                    <div className={`p-2 rounded-lg transition-all duration-200 ${settings.delay === 6 ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : ''}`}>
                      <div className="font-medium">6-8s</div>
                      <div className="mt-0.5">Balanced</div>
                    </div>
                    <div className={`p-2 rounded-lg transition-all duration-200 ${settings.delay === 15 ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : ''}`}>
                      <div className="font-medium">15s</div>
                      <div className="mt-0.5">Conservative</div>
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div className={`h-px ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`} />

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    className={`h-11 gap-2 font-medium rounded-lg transition-all duration-300 hover:-translate-y-0.5 ${
                      isDark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-50'
                    }`}
                    disabled={isRunning || isAnimating}
                    onClick={() => {
                      animateToDefault();
                      handleResetToBalanced();
                    }}
                  >
                    <RefreshCw className="h-4 w-4" />
                    Reset to Default
                  </Button>
                  <Button
                    variant="outline"
                    className={`h-11 gap-2 font-medium rounded-lg transition-all duration-300 hover:-translate-y-0.5 ${
                      isDark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => setShowMoreSettingsDialog(true)}
                  >
                    <Shield className="h-4 w-4" />
                    Security Settings
                  </Button>
                </div>

                {/* Status Indicator */}
                <div className={`
                  p-3 rounded-lg flex items-center gap-3 transition-all duration-300
                  ${isRunning
                    ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300'
                    : 'bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400'
                  }
                `}>
                  <div className={`h-2 w-2 rounded-full ${isRunning ? 'animate-pulse bg-amber-500' : 'bg-green-500'}`} />
                  <span className="text-sm font-medium">
                    {isRunning ? 'Settings locked during active session' : 'All settings are adjustable'}
                  </span>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* OPTIMIZED: MORE SETTINGS DIALOG */}
      <AnimatePresence mode="wait">
        {showMoreSettingsDialog && (
          <Dialog open={showMoreSettingsDialog} onOpenChange={setShowMoreSettingsDialog}>
            <DialogContent className={`rounded-xl max-w-lg p-0 overflow-hidden ${isDark ? 'bg-gray-900' : 'bg-white'} shadow-2xl transform-gpu`}>
              <motion.div
                initial={{ scale: shouldReduceMotion ? 1 : 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: shouldReduceMotion ? 1 : 0.95, opacity: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.1 : 0.2,
                  ease: shouldReduceMotion ? "linear" : "easeOut"
                }}
                style={{ transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
              >
                {/* Header */}
                <div className={`p-6 border-b ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                  <div className="flex items-start gap-3">
                    <div className={`p-2.5 rounded-lg ${isDark ? 'bg-blue-900/40' : 'bg-blue-50'}`}>
                      <Shield className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <DialogTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                          Advanced Configuration
                        </DialogTitle>
                        {isSavingSettings !== undefined && (
                          <div className="flex items-center gap-2">
                            {isSavingSettings ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-yellow-500" />
                                <span className="text-xs text-yellow-600 dark:text-yellow-400">Saving...</span>
                              </>
                            ) : lastSettingsSaved ? (
                              <>
                                <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  Saved <span className="font-medium">{lastSettingsSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </span>
                              </>
                            ) : (
                              <>
                                <Settings className="h-3.5 w-3.5 text-gray-400" />
                                <span className="text-xs text-gray-500 dark:text-gray-400">Ready</span>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                      <DialogDescription className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Fine-tune scraping parameters for optimal performance and reliability
                      </DialogDescription>
                    </div>
                  </div>
                </div>

                <div className="max-h-[70vh] overflow-y-auto custom-scrollbar">
                  {/* Quick Presets */}
                  <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                    <h3 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-4">
                      QUICK PRESETS
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-3">
                      {presets.map((preset, index) => (
                        <PresetButton
                          key={preset.name}
                          preset={preset}
                          index={index}
                          isSelected={preset.name === currentPresetName}
                          isDark={isDark}
                          onClick={preset.onClick}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Advanced Settings */}
                  <div className="p-6 space-y-8">
                    {/* Max Retries */}
                    <SliderControl
                      title="Max Retries"
                      description="Number of retry attempts for failed requests"
                      value={deferredValues.maxRetries}
                      onChange={(val) => maxRetriesSpring.set(val)}
                      min={0}
                      max={10}
                      step={1}
                      formatValue={(val) => `${Math.round(val)} ${Math.round(val) === 1 ? 'retry' : 'retries'}`}
                      colorClass={retriesColorClass}
                      labels={{
                        left: '0 (No retry)',
                        center: '3-5 (Recommended)',
                        right: '10 (Persistent)'
                      }}
                      delay={350}
                    />

                    {/* Request Timeout */}
                    <SliderControl
                      title="Request Timeout"
                      description="Maximum wait time per request"
                      value={deferredValues.timeout}
                      onChange={(val) => timeoutSpring.set(val)}
                      min={10}
                      max={120}
                      step={5}
                      formatValue={(val) => `${Math.round(val)}s`}
                      colorClass={timeoutColorClass}
                      labels={{
                        left: '10s (Fast)',
                        center: '30-45s (Balanced)',
                        right: '120s (Slow)'
                      }}
                      delay={400}
                    />

                    {/* Concurrent Requests */}
                    <SliderControl
                      title="Concurrent Requests"
                      description="Simultaneous requests (higher = faster)"
                      value={deferredValues.concurrentRequests}
                      onChange={(val) => concurrentRequestsSpring.set(val)}
                      min={1}
                      max={5}
                      step={1}
                      formatValue={(val) => `${Math.round(val)} concurrent`}
                      colorClass={concurrentColorClass}
                      labels={{
                        left: '1 (Safe)',
                        center: '3 (Balanced)',
                        right: '5 (Aggressive)'
                      }}
                      delay={450}
                    />

                    {/* Circuit Breaker */}
                    <div className={`
                      p-4 rounded-xl border transition-all duration-300
                      ${isDark ? 'border-gray-800 bg-gray-800/30' : 'border-gray-200 bg-gray-50'}
                    `}>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            <h4 className="font-medium text-gray-900 dark:text-gray-100">Circuit Breaker</h4>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Automatically pause scraping when multiple consecutive requests fail
                          </p>
                        </div>
                        <Switch
                          checked={enableCircuitBreaker}
                          onCheckedChange={setEnableCircuitBreaker}
                          className={`ml-4 transition-all duration-200 ${enableCircuitBreaker ? 'bg-blue-600 ring-2 ring-blue-200/50 dark:ring-blue-800/50' : ''}`}
                        />
                      </div>
                    </div>

                    {/* Settings Summary */}
                    {settingsValidation && (
                      <div className={`
                        p-4 rounded-xl border transition-all duration-300
                        ${settingsValidation.isValid
                          ? isDark ? 'border-green-800/50 bg-green-900/20' : 'border-green-200/50 bg-green-50/50'
                          : isDark ? 'border-red-800/50 bg-red-900/20' : 'border-red-200/50 bg-red-50/50'
                        }
                      `}>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            {settingsValidation.isValid ? (
                              <CheckCircle className={`h-5 w-5 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
                            ) : (
                              <AlertTriangle className={`h-5 w-5 ${isDark ? 'text-red-400' : 'text-red-600'}`} />
                            )}
                            <h4 className={`font-semibold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                              Settings Summary
                            </h4>
                          </div>
                          <Badge
                            variant={settingsValidation.isValid ? "default" : "destructive"}
                            className={`px-3 py-1 ${
                              settingsValidation.isValid
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                            }`}
                          >
                            {settingsValidation.isValid ? 'Valid' : 'Invalid'}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className={`p-3 rounded-lg ${isDark ? 'bg-gray-800/50' : 'bg-white/70'}`}>
                            <div className="flex items-center gap-2 mb-1">
                              <Shield className={`h-4 w-4 ${
                                settingsValidation.riskLevel === 'Low' ? 'text-green-500' :
                                settingsValidation.riskLevel === 'Medium' ? 'text-yellow-500' : 'text-red-500'
                              }`} />
                              <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Risk Level
                              </span>
                            </div>
                            <div className={`text-lg font-bold ${
                              settingsValidation.riskLevel === 'Low' ? 'text-green-600 dark:text-green-400' :
                              settingsValidation.riskLevel === 'Medium' ? 'text-yellow-600 dark:text-yellow-400' :
                              'text-red-600 dark:text-red-400'
                            }`}>
                              {settingsValidation.riskLevel}
                            </div>
                          </div>

                          <div className={`p-3 rounded-lg ${isDark ? 'bg-gray-800/50' : 'bg-white/70'}`}>
                            <div className="flex items-center gap-2 mb-1">
                              <Zap className={`h-4 w-4 ${
                                settingsValidation.performanceLevel === 'Fast' ? 'text-green-500' :
                                settingsValidation.performanceLevel === 'Medium' ? 'text-blue-500' : 'text-orange-500'
                              }`} />
                              <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Performance
                              </span>
                            </div>
                            <div className={`text-lg font-bold ${
                              settingsValidation.performanceLevel === 'Fast' ? 'text-green-600 dark:text-green-400' :
                              settingsValidation.performanceLevel === 'Medium' ? 'text-blue-600 dark:text-blue-400' :
                              'text-orange-600 dark:text-orange-400'
                            }`}>
                              {settingsValidation.performanceLevel}
                            </div>
                          </div>
                        </div>

                        {!settingsValidation.isValid && (
                          <div className="mt-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                            <div className="flex items-start gap-2">
                              <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                              <div>
                                <h5 className="text-sm font-medium text-red-800 dark:text-red-300 mb-1">
                                  Configuration Issues
                                </h5>
                                <ul className="text-sm text-red-700 dark:text-red-400 space-y-1">
                                  {settingsValidation.errors.map((error: string, index: number) => (
                                    <li key={index}>• {error}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        )}

                        {settingsValidation.isValid && (
                          <div className="mt-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                              <span className="text-sm font-medium text-green-800 dark:text-green-300">
                                All settings are within acceptable ranges. Ready to scrape!
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className={`
                  p-6 border-t
                  ${isDark ? 'border-gray-800 bg-gray-900/50' : 'border-gray-100 bg-gray-50/50'}
                `}>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      <span className="font-medium">Current profile:</span>
                      <span className={`
                        ml-2 px-2 py-1 rounded text-xs font-medium transition-all duration-200
                        ${maxRetries <= 2 && timeout <= 30 && concurrentRequests <= 2 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                          : maxRetries <= 5 && timeout <= 45 && concurrentRequests <= 3 
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' 
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                        }
                      `}>
                        {currentPresetName}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {handleResetToDefault && (
                        <Button
                          variant="outline"
                          onClick={() => {
                            animateToDefault();
                            handleResetToDefault();
                          }}
                          disabled={isRunning || isApplyingSettings || isAnimating}
                          className="font-medium transition-all duration-300 hover:-translate-y-0.5"
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Reset
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        onClick={handleApplySettings ? handleApplySettings : () => setShowMoreSettingsDialog(false)}
                        disabled={isRunning || isApplyingSettings}
                        className="font-medium transition-all duration-300 hover:-translate-y-0.5"
                      >
                        {isApplyingSettings ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Applying...
                          </>
                        ) : (
                          'Apply Settings'
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdvancedSettingsSection;