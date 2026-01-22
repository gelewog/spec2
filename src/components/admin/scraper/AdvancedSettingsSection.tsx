'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence, useSpring, useMotionValueEvent } from 'framer-motion';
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

   // Springs for animated values with smoother config (lower stiffness, higher damping for less bounce)
   const delaySpring = useSpring(settings.delay, { stiffness: 150, damping: 30 });
   const maxRetriesSpring = useSpring(maxRetries, { stiffness: 150, damping: 30 });
   const timeoutSpring = useSpring(timeout, { stiffness: 150, damping: 30 });
   const concurrentRequestsSpring = useSpring(concurrentRequests, { stiffness: 150, damping: 30 });

   // Animated states for re-rendering during spring animation
   const [animatedDelay, setAnimatedDelay] = React.useState(settings.delay);
   const [animatedMaxRetries, setAnimatedMaxRetries] = React.useState(maxRetries);
   const [animatedTimeout, setAnimatedTimeout] = React.useState(timeout);
   const [animatedConcurrentRequests, setAnimatedConcurrentRequests] = React.useState(concurrentRequests);

   const [isAnimating, setIsAnimating] = React.useState(false);

   // Listen to spring changes and update animated states for re-render
   useMotionValueEvent(delaySpring, "change", (value) => setAnimatedDelay(value));
   useMotionValueEvent(maxRetriesSpring, "change", (value) => setAnimatedMaxRetries(value));
   useMotionValueEvent(timeoutSpring, "change", (value) => setAnimatedTimeout(value));
   useMotionValueEvent(concurrentRequestsSpring, "change", (value) => setAnimatedConcurrentRequests(value));

   // Update actual settings when animation completes
   useEffect(() => {
     const unsubDelay = delaySpring.on("animationComplete", () => setDelay(delaySpring.get()));
     const unsubRetries = maxRetriesSpring.on("animationComplete", () => setMaxRetries(maxRetriesSpring.get()));
     const unsubTimeout = timeoutSpring.on("animationComplete", () => setTimeoutValue(timeoutSpring.get()));
     const unsubConcurrent = concurrentRequestsSpring.on("animationComplete", () => setConcurrentRequests(concurrentRequestsSpring.get()));

     return () => {
       unsubDelay();
       unsubRetries();
       unsubTimeout();
       unsubConcurrent();
     };
   }, [delaySpring, maxRetriesSpring, timeoutSpring, concurrentRequestsSpring, setDelay, setMaxRetries, setTimeoutValue, setConcurrentRequests]);

   // Animate all values simultaneously when preset is selected
   const animateToValues = (targetValues: {
     delay: number;
     maxRetries: number;
     timeout: number;
     concurrentRequests: number;
   }) => {
     if (isAnimating) return;

     setIsAnimating(true);

     // Start smooth spring animations
     delaySpring.set(targetValues.delay);
     maxRetriesSpring.set(targetValues.maxRetries);
     timeoutSpring.set(targetValues.timeout);
     concurrentRequestsSpring.set(targetValues.concurrentRequests);

     // isAnimating will be reset after animations complete (use timeout as fallback)
     setTimeout(() => setIsAnimating(false), 1000);
   };

   // Animate to default values
   const animateToDefault = () => {
     if (isAnimating) return;

     setIsAnimating(true);

     // Start smooth spring animations to default values
     delaySpring.set(DEFAULT_ADVANCED_SETTINGS.delay);
     maxRetriesSpring.set(DEFAULT_ADVANCED_SETTINGS.maxRetries);
     timeoutSpring.set(DEFAULT_ADVANCED_SETTINGS.timeout);
     concurrentRequestsSpring.set(DEFAULT_ADVANCED_SETTINGS.concurrentRequests);

     // Update circuit breaker
     setEnableCircuitBreaker(DEFAULT_ADVANCED_SETTINGS.enableCircuitBreaker);

     // Update actual settings values to ensure they persist
     setDelay(DEFAULT_ADVANCED_SETTINGS.delay);
     setMaxRetries(DEFAULT_ADVANCED_SETTINGS.maxRetries);
     setTimeoutValue(DEFAULT_ADVANCED_SETTINGS.timeout);
     setConcurrentRequests(DEFAULT_ADVANCED_SETTINGS.concurrentRequests);

     // isAnimating will be reset after animations complete (use timeout as fallback)
     setTimeout(() => setIsAnimating(false), 1000);
   };


   // Helper functions to add to your component
const handlePresetSelect = (preset: 'safe' | 'balanced' | 'fast' | 'aggressive') => {
    if (isAnimating) return; // Prevent multiple animations

    const targetValues = {
      delay: delaySpring.get(),
      maxRetries: maxRetriesSpring.get(),
      timeout: timeoutSpring.get(),
      concurrentRequests: concurrentRequestsSpring.get()
    };

    switch (preset) {
     case 'safe':
       targetValues.maxRetries = 1;
       targetValues.timeout = 20;
       targetValues.concurrentRequests = 1;
       targetValues.delay = 8;
       setEnableCircuitBreaker(true);
       break;
     case 'balanced':
       // For balanced, use the reset function which will update settings
       handleResetToBalanced();
       return; // Don't animate, let the reset function handle it
     case 'fast':
       targetValues.maxRetries = 2;
       targetValues.timeout = 15;
       targetValues.concurrentRequests = 3;
       targetValues.delay = 4;
       setEnableCircuitBreaker(false);
       break;
     case 'aggressive':
       targetValues.maxRetries = 5;
       targetValues.timeout = 45;
       targetValues.concurrentRequests = 5;
       targetValues.delay = 2;
       setEnableCircuitBreaker(false);
       break;
   }

   // Start animation
   animateToValues(targetValues);

   toast.success(`Applied ${preset.charAt(0).toUpperCase() + preset.slice(1)} preset`);
};

const getCurrentPresetName = () => {
  if (maxRetries === 1 && timeout === 20 && concurrentRequests === 1) return 'Safe';
  if (maxRetries === 2 && timeout === 15 && concurrentRequests === 3) return 'Fast';
  if (maxRetries === 5 && timeout === 45 && concurrentRequests === 5) return 'Aggressive';
  // Balanced as catch-all for moderate values
  if (maxRetries >= 3 && maxRetries <= 4 && timeout >= 25 && timeout <= 40 && concurrentRequests >= 2 && concurrentRequests <= 3) return 'Balanced';
  return 'Custom';
};


  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
      <CardHeader
  className={`pb-6 cursor-pointer transition-all duration-300 group relative overflow-hidden ${
    isDark
      ? 'bg-gradient-to-br from-gray-900 via-gray-900 to-blue-900/20 border-b border-gray-800 hover:border-blue-700/50'
      : 'bg-gradient-to-br from-white via-gray-50 to-blue-50/50 border-b border-gray-200 hover:border-blue-300'
  }`}
  onClick={() => setShowAdvanced(!showAdvanced)}
>
  {/* Animated gradient background */}
  <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
    isDark
      ? 'bg-gradient-to-r from-blue-900/10 via-indigo-900/10 to-purple-900/10'
      : 'bg-gradient-to-r from-blue-100/30 via-indigo-100/20 to-purple-100/20'
  }`} />

  {/* Subtle border animation */}
  <div className={`absolute bottom-0 left-0 right-0 h-0.5  bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transform origin-left transition-transform duration-300 ${
    showAdvanced ? 'scale-x-100' : 'scale-x-0'
  }`} />

  <div className="relative z-10">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        {/* Animated icon container */}
        <div className={`relative p-2 rounded-xl transition-all duration-300 group-hover:scale-110 ${
          isDark 
            ? 'bg-gradient-to-br from-blue-900/30 to-indigo-900/30 backdrop-blur-sm' 
            : 'bg-gradient-to-br from-blue-100 to-indigo-100 shadow-sm'
        }`}>
          <div className={` absolute inset-0 rounded-xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
          <Settings className={`h-5 w-5 relative transition-transform duration-300 ${
            showAdvanced ? 'rotate-90 text-blue-400' : 'text-blue-600 dark:text-blue-400'
          }`} />
        </div>

        {/* Title with subtle animation */}
        <div className="space-y-1">
          <CardTitle className="text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
            Advanced Settings
            <span className="ml-2 text-xs font-normal text-blue-500 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-0.5 rounded-full">
              BETA
            </span>
          </CardTitle>
          <CardDescription className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors duration-200">
            Fine-tune performance and security parameters
          </CardDescription>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Current Settings Badge */}
        <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg backdrop-blur-sm border transition-all duration-300 ${
          isDark
            ? 'bg-gray-800/50 border-gray-700 group-hover:border-blue-700/50'
            : 'bg-white/80 border-gray-300/50 group-hover:border-blue-300 shadow-sm'
        }`}>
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
            
            <div className="flex items-center gap-1.5">
              <div className={`p-0.5 rounded ${
                isDark ? 'bg-gray-700' : 'bg-gray-200'
              }`}>
                <svg className="h-2.5 w-2.5 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                {settings.maxRetries}
              </span>
            </div>
            
            <div className="h-3 w-px bg-gray-300 dark:bg-gray-700" />
            
            <div className="flex items-center gap-1.5">
              <div className={`p-0.5 rounded ${
                isDark ? 'bg-gray-700' : 'bg-gray-200'
              }`}>
                <svg className="h-2.5 w-2.5 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                {settings.concurrentRequests}
              </span>
            </div>
          </div>
        </div>

        {/* Animated toggle icon */}
        <div className={`relative p-2 rounded-lg transition-all duration-300 ${
          showAdvanced 
            ? isDark 
              ? 'bg-blue-900/30 ring-1 ring-blue-700/50' 
              : 'bg-blue-100 ring-1 ring-blue-300'
            : isDark 
              ? 'bg-gray-800/50 hover:bg-gray-700/50' 
              : 'bg-gray-100 hover:bg-gray-200'
        }`}>
          <div className={`absolute inset-0 rounded-lg bg-gradient-to-br from-blue-500/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
          <svg
            className={`h-4 w-4 relative transition-all duration-500 ${
              showAdvanced 
                ? 'rotate-180 text-blue-600 dark:text-blue-400 scale-110' 
                : 'text-gray-500 dark:text-gray-400'
            }`}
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
              <div className="h-2 w-2 bg-amber-500 rounded-full animate-pulse ring-2 ring-amber-500/30" />
            </div>
          )}
        </div>
      </div>
    </div>

    {/* Status indicator for running operations */}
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

      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: 0.3,
              ease: [0.4, 0, 0.2, 1]
            }}
            className="overflow-hidden"
          >
            <CardContent className="space-y-6 pt-0">
              {/* Request Delay Section */}
              <motion.div
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.3 }}
                className="space-y-5 mt-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100">Request Delay</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                      Adjust time between requests to avoid rate limiting
                    </p>
                  </div>
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className={`px-3 py-1.5 rounded-full font-medium ${
                      animatedDelay <= 4 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                      animatedDelay <= 8 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                    }`}
                  >
                    <motion.span
                      key={Math.round(animatedDelay)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {Math.round(animatedDelay)}s
                    </motion.span>
                  </motion.div>
                </div>

                <div className="py-2">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.3 }}
                  >
                    <Slider
                      value={[animatedDelay]}
                      onValueChange={([value]) => {
                        delaySpring.set(value); // Now animate on user change for smoother feel
                      }}
                      min={2}
                      max={15}
                      step={1}
                      disabled={isRunning}
                      className="py-6"
                    />
                  </motion.div>
                  <div className="flex justify-between mt-2 px-1">
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Fast</span>
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">Recommended</span>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Safe</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs text-gray-500 dark:text-gray-400">
                  <div className={`p-2 rounded-lg ${settings.delay === 2 ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : ''}`}>
                    <div className="font-medium">2s</div>
                    <div className="mt-0.5">Aggressive</div>
                  </div>
                  <div className={`p-2 rounded-lg ${settings.delay === 6 ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : ''}`}>
                    <div className="font-medium">6-8s</div>
                    <div className="mt-0.5">Balanced</div>
                  </div>
                  <div className={`p-2 rounded-lg ${settings.delay === 15 ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : ''}`}>
                    <div className="font-medium">15s</div>
                    <div className="mt-0.5">Conservative</div>
                  </div>
                </div>
              </motion.div>

              {/* Divider */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className={`h-px origin-left ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}
              />

              {/* Action Buttons */}
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.3 }}
                className="grid grid-cols-2 gap-3"
              >
                <Button
                  variant="outline"
                  className={`h-11 gap-2 font-medium rounded-lg transition-all ${
                    isDark
                      ? 'border-gray-700 hover:bg-gray-800'
                      : 'border-gray-300 hover:bg-gray-50'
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
                  className={`h-11 gap-2 font-medium rounded-lg transition-all ${
                    isDark
                      ? 'border-gray-700 hover:bg-gray-800'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                  onClick={() => setShowMoreSettingsDialog(true)}
                >
                  <Shield className="h-4 w-4" />
                  Security Settings
                </Button>
              </motion.div>

              {/* Status Indicator */}
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.3 }}
                className={`p-3 rounded-lg flex items-center gap-3 ${
                  isRunning
                    ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300'
                    : 'bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400'
                }`}
              >
                <div className={`h-2 w-2 rounded-full ${
                  isRunning ? 'animate-pulse bg-amber-500' : 'bg-green-500'
                }`} />
                <span className="text-sm font-medium">
                  {isRunning
                    ? 'Settings locked during active session'
                    : 'All settings are adjustable'
                  }
                </span>
              </motion.div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
      </Card>

     {/* MORE SETTINGS DIALOG */}
<AnimatePresence mode="wait">
  {showMoreSettingsDialog && (
    <Dialog open={showMoreSettingsDialog} onOpenChange={setShowMoreSettingsDialog}>
      <DialogContent className={`rounded-xl max-w-lg p-0 overflow-hidden ${isDark ? 'bg-gray-900' : 'bg-white'} shadow-2xl`}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{
            duration: 0.25,
            ease: [0.16, 1, 0.3, 1],
            opacity: { duration: 0.2 }
          }}
        >
          {/* Header */}
          <motion.div
            className={`p-6 border-b ${isDark ? 'border-gray-800' : 'border-gray-100'}`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.2 }}
          >
            <div className="flex items-start gap-3">
              <motion.div
                className={`p-2.5 rounded-lg ${isDark ? 'bg-blue-900/40' : 'bg-blue-50'}`}
                initial={{ scale: 0.8, rotate: -5 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
              >
                <Shield className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </motion.div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <DialogTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Advanced Configuration
                  </DialogTitle>
                  {isSavingSettings !== undefined && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3, duration: 0.2 }}
                      className="flex items-center gap-2"
                    >
                      {isSavingSettings ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-yellow-500" />
                          <span className="text-xs text-yellow-600 dark:text-yellow-400">
                            Saving...
                          </span>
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
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            Ready
                          </span>
                        </>
                      )}
                    </motion.div>
                  )}
                </div>
                <DialogDescription className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Fine-tune scraping parameters for optimal performance and reliability
                </DialogDescription>
              </div>
            </div>
          </motion.div>

          <div className="max-h-[70vh] overflow-y-auto">
            {/* Quick Presets Section */}
<motion.div 
  className="p-6 border-b border-gray-100 dark:border-gray-800"
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.3 }}
>
  <motion.h3 
    className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-4"
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ 
      delay: 0.15,
      duration: 0.4,
      ease: [0.16, 1, 0.3, 1]
    }}
  >
    QUICK PRESETS
  </motion.h3>
  
  <div className="grid grid-cols-2 gap-3">
    {[
      {
        name: "Safe",
        icon: "🛡️",
        desc: "Maximum reliability",
        onClick: () => handlePresetSelect('safe')
      },
      {
        name: "Balanced",
        icon: "⚖️",
        desc: "Recommended default",
        onClick: () => handlePresetSelect('balanced')
      },
      {
        name: "Fast",
        icon: "⚡",
        desc: "Optimized speed",
        onClick: () => handlePresetSelect('fast')
      },
      {
        name: "Aggressive",
        icon: "💪",
        desc: "Maximum throughput",
        onClick: () => handlePresetSelect('aggressive')
      }
    ].map((preset, index) => {
      const isSelected = preset.name === getCurrentPresetName();
      
      return (
        <motion.button
          key={preset.name}
          onClick={preset.onClick}
          initial={{ 
            opacity: 0, 
            scale: 0.9, 
            y: 15,
            rotateY: -10
          }}
          animate={{ 
            opacity: 1, 
            scale: 1, 
            y: 0,
            rotateY: 0
          }}
          whileHover={{ 
            scale: 1.03,
            y: -2,
            transition: {
              duration: 0.2,
              ease: "easeOut"
            }
          }}
          whileTap={{ 
            scale: 0.97,
            transition: {
              duration: 0.1,
              ease: "easeIn"
            }
          }}
          transition={{
            delay: 0.2 + (index * 0.08),
            duration: 0.4,
            ease: [0.16, 1, 0.3, 1],
            scale: { 
              type: "spring", 
              stiffness: 400,
              damping: 15
            },
            y: { 
              type: "spring", 
              stiffness: 300,
              damping: 12
            }
          }}
          className={`p-3 rounded-lg border transition-colors duration-200 text-left relative overflow-hidden group ${
            isSelected
              ? isDark
                ? 'border-blue-500/50 bg-blue-900/20'
                : 'border-blue-500/50 bg-blue-50'
              : isDark
                ? 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
                : 'bg-gray-50 border-gray-200 hover:border-gray-300'
          }`}
        >
          {/* Background glow effect for selected state */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10"
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: isSelected ? 1 : 0,
              scale: isSelected ? 1 : 0.8
            }}
            transition={{ 
              duration: 0.3,
              ease: "easeOut"
            }}
          />
          
          {/* Subtle background animation on hover */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0"
            whileHover={{ 
              opacity: 1,
              transition: { duration: 0.3 }
            }}
          />
          
          {/* Selection indicator with animation */}
          <motion.div
            className="absolute top-2 right-2"
            initial={{ scale: 0 }}
            animate={{ 
              scale: isSelected ? [0, 1.2, 1] : 0,
              rotate: isSelected ? [0, 360] : 0
            }}
            transition={{ 
              duration: 0.5,
              ease: "easeOut",
              times: isSelected ? [0, 0.7, 1] : undefined
            }}
          >
            <div className="relative">
              <motion.div
                className="w-2 h-2 rounded-full bg-blue-500"
                animate={{
                  scale: isSelected ? [1, 1.3, 1] : 1,
                  boxShadow: isSelected 
                    ? [
                        '0 0 0 0 rgba(59, 130, 246, 0)',
                        '0 0 0 6px rgba(59, 130, 246, 0.3)',
                        '0 0 0 0 rgba(59, 130, 246, 0)'
                      ]
                    : '0 0 0 0 rgba(59, 130, 246, 0)'
                }}
                transition={{
                  duration: 2,
                  repeat: isSelected ? Infinity : 0,
                  ease: "easeInOut"
                }}
              />
            </div>
          </motion.div>
          
          {/* Icon animation */}
          <motion.div 
            className="text-2xl mb-2 relative z-10"
            whileHover={{ 
              rotate: [0, -3, 3, 0],
              transition: {
                duration: 0.5,
                times: [0, 0.25, 0.75, 1]
              }
            }}
            animate={{
              y: isSelected ? [0, -2, 0] : 0,
              transition: isSelected ? {
                duration: 0.6,
                repeat: Infinity,
                repeatDelay: 1
              } : {}
            }}
          >
            {preset.icon}
          </motion.div>
          
          {/* Text content */}
          <motion.div 
            className="font-medium text-gray-900 dark:text-gray-100 mb-1 relative z-10"
            animate={{
              color: isSelected 
                ? isDark 
                  ? '#60a5fa' 
                  : '#2563eb' 
                : isDark 
                  ? '#f3f4f6' 
                  : '#111827'
            }}
            transition={{ duration: 0.2 }}
          >
            {preset.name}
          </motion.div>
          
          <motion.div 
            className="text-xs text-gray-500 dark:text-gray-400 relative z-10"
            animate={{
              color: isSelected 
                ? isDark 
                  ? '#93c5fd' 
                  : '#3b82f6' 
                : isDark 
                  ? '#9ca3af' 
                  : '#6b7280'
            }}
            transition={{ duration: 0.2 }}
          >
            {preset.desc}
          </motion.div>
          
          {/* Ripple effect on click */}
          <motion.div
            className="absolute inset-0 bg-blue-500/20 rounded-lg"
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
        </motion.button>
      );
    })}
  </div>
</motion.div>

            {/* Advanced Settings */}
            <motion.div 
              className="p-6 space-y-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.3 }}
            >
              {/* Max Retries */}
              <motion.div 
                className="space-y-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">Max Retries</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Number of retry attempts for failed requests</p>
                  </div>
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className={`px-3 py-1 rounded-full font-medium text-sm ${
                      animatedMaxRetries <= 2 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                      animatedMaxRetries <= 5 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                    }`}
                  >
                    <motion.span
                      key={Math.round(animatedMaxRetries)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {Math.round(animatedMaxRetries)} {Math.round(animatedMaxRetries) === 1 ? 'retry' : 'retries'}
                    </motion.span>
                  </motion.div>
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                >
                  <Slider
                    value={[animatedMaxRetries]}
                    onValueChange={([value]) => {
                      maxRetriesSpring.set(value); // Now animate on user change
                    }}
                    min={0}
                    max={10}
                    step={1}
                    className="py-4"
                  />
                </motion.div>
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 px-1">
                  <span>0 (No retry)</span>
                  <span className="text-blue-600 dark:text-blue-400">3-5 (Recommended)</span>
                  <span>10 (Persistent)</span>
                </div>
              </motion.div>

              {/* Request Timeout */}
              <motion.div 
                className="space-y-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">Request Timeout</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Maximum wait time per request</p>
                  </div>
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className={`px-3 py-1 rounded-full font-medium text-sm ${
                      animatedTimeout <= 30 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                      animatedTimeout <= 60 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                    }`}
                  >
                    <motion.span
                      key={Math.round(animatedTimeout)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {Math.round(animatedTimeout)}s
                    </motion.span>
                  </motion.div>
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                >
                  <Slider
                    value={[animatedTimeout]}
                    onValueChange={([value]) => {
                      timeoutSpring.set(value); // Now animate on user change
                    }}
                    min={10}
                    max={120}
                    step={5}
                    className="py-4"
                  />
                </motion.div>
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 px-1">
                  <span>10s (Fast)</span>
                  <span className="text-blue-600 dark:text-blue-400">30-45s (Balanced)</span>
                  <span>120s (Slow)</span>
                </div>
              </motion.div>

              {/* Concurrent Requests */}
              <motion.div 
                className="space-y-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">Concurrent Requests</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Simultaneous requests (higher = faster)</p>
                  </div>
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className={`px-3 py-1 rounded-full font-medium text-sm ${
                      animatedConcurrentRequests <= 2 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                      animatedConcurrentRequests <= 3 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                    }`}
                  >
                    <motion.span
                      key={Math.round(animatedConcurrentRequests)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {Math.round(animatedConcurrentRequests)} concurrent
                    </motion.span>
                  </motion.div>
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                >
                  <Slider
                    value={[animatedConcurrentRequests]}
                    onValueChange={([value]) => {
                      concurrentRequestsSpring.set(value); // Now animate on user change
                    }}
                    min={1}
                    max={5}
                    step={1}
                    className="py-4"
                  />
                </motion.div>
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 px-1">
                  <span>1 (Safe)</span>
                  <span className="text-blue-600 dark:text-blue-400">3 (Balanced)</span>
                  <span>5 (Aggressive)</span>
                </div>
              </motion.div>

              {/* Circuit Breaker Toggle */}
              <motion.div 
                className={`p-4 rounded-xl border transition-colors ${
                  isDark
                    ? 'border-gray-800 bg-gray-800/30'
                    : 'border-gray-200 bg-gray-50'
                }`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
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
                    className={`ml-4 transition-all duration-300 ${
                      enableCircuitBreaker 
                        ? 'bg-blue-600 ring-4 ring-blue-200/50 dark:ring-blue-800/50' 
                        : ''
                    }`}
                  />
                </div>
              </motion.div>

              {/* Settings Summary with Animation */}
              <AnimatePresence mode="wait">
                {settingsValidation && (
                  <motion.div
                    key={`${settingsValidation.isValid}-${settingsValidation.riskLevel}-${settingsValidation.performanceLevel}-${maxRetries}-${timeout}-${concurrentRequests}`}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{
                      duration: 0.4,
                      ease: [0.16, 1, 0.3, 1],
                      type: "spring",
                      stiffness: 200,
                      damping: 20
                    }}
                    className={`p-4 rounded-xl border ${
                      settingsValidation.isValid
                        ? isDark ? 'border-green-800/50 bg-green-900/20' : 'border-green-200/50 bg-green-50/50'
                        : isDark ? 'border-red-800/50 bg-red-900/20' : 'border-red-200/50 bg-red-50/50'
                    }`}
                  >
                    <motion.div
                      className="flex items-center justify-between mb-3"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1, duration: 0.3 }}
                    >
                      <div className="flex items-center gap-2">
                        <motion.div
                          animate={{
                            rotate: settingsValidation.isValid ? [0, -5, 5, 0] : [0, -10, 10, 0],
                            scale: settingsValidation.isValid ? [1, 1.1, 1] : [1, 0.9, 1]
                          }}
                          transition={{ duration: 0.5, delay: 0.2 }}
                        >
                          {settingsValidation.isValid ? (
                            <CheckCircle className={`h-5 w-5 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
                          ) : (
                            <AlertTriangle className={`h-5 w-5 ${isDark ? 'text-red-400' : 'text-red-600'}`} />
                          )}
                        </motion.div>
                        <h4 className={`font-semibold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                          Settings Summary
                        </h4>
                      </div>
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.3, duration: 0.3, type: "spring", stiffness: 200 }}
                      >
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
                      </motion.div>
                    </motion.div>

                    <motion.div
                      className="grid grid-cols-2 gap-4"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4, duration: 0.4 }}
                    >
                      <motion.div
                        className={`p-3 rounded-lg ${
                          isDark ? 'bg-gray-800/50' : 'bg-white/70'
                        }`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5, duration: 0.3 }}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Shield className={`h-4 w-4 ${
                            settingsValidation.riskLevel === 'Low' ? 'text-green-500' :
                            settingsValidation.riskLevel === 'Medium' ? 'text-yellow-500' : 'text-red-500'
                          }`} />
                          <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Risk Level
                          </span>
                        </div>
                        <motion.div
                          key={settingsValidation.riskLevel}
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: "spring", stiffness: 300 }}
                          className={`text-lg font-bold ${
                            settingsValidation.riskLevel === 'Low' ? 'text-green-600 dark:text-green-400' :
                            settingsValidation.riskLevel === 'Medium' ? 'text-yellow-600 dark:text-yellow-400' :
                            'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {settingsValidation.riskLevel}
                        </motion.div>
                      </motion.div>

                      <motion.div
                        className={`p-3 rounded-lg ${
                          isDark ? 'bg-gray-800/50' : 'bg-white/70'
                        }`}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6, duration: 0.3 }}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Zap className={`h-4 w-4 ${
                            settingsValidation.performanceLevel === 'Fast' ? 'text-green-500' :
                            settingsValidation.performanceLevel === 'Medium' ? 'text-blue-500' : 'text-orange-500'
                          }`} />
                          <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Performance
                          </span>
                        </div>
                        <motion.div
                          key={settingsValidation.performanceLevel}
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: "spring", stiffness: 300 }}
                          className={`text-lg font-bold ${
                            settingsValidation.performanceLevel === 'Fast' ? 'text-green-600 dark:text-green-400' :
                            settingsValidation.performanceLevel === 'Medium' ? 'text-blue-600 dark:text-blue-400' :
                            'text-orange-600 dark:text-orange-400'
                          }`}
                        >
                          {settingsValidation.performanceLevel}
                        </motion.div>
                      </motion.div>
                    </motion.div>

                    {!settingsValidation.isValid && (
                      <motion.div
                        className="mt-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8, duration: 0.4 }}
                      >
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <h5 className="text-sm font-medium text-red-800 dark:text-red-300 mb-1">
                              Configuration Issues
                            </h5>
                            <ul className="text-sm text-red-700 dark:text-red-400 space-y-1">
                              {settingsValidation.errors.map((error: string, index: number) => (
                                <motion.li
                                  key={index}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.9 + index * 0.1, duration: 0.3 }}
                                >
                                  • {error}
                                </motion.li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {settingsValidation.isValid && (
                      <motion.div
                        className="mt-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8, duration: 0.4 }}
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                          <span className="text-sm font-medium text-green-800 dark:text-green-300">
                            All settings are within acceptable ranges. Ready to scrape!
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            className={`p-6 border-t ${isDark ? 'border-gray-800 bg-gray-900/50' : 'border-gray-100 bg-gray-50/50'}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
          >
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                <span className="font-medium">Current profile:</span>
                <motion.span
                  key={`${maxRetries}-${timeout}-${concurrentRequests}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
                    maxRetries <= 2 && timeout <= 30 && concurrentRequests <= 2 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                    maxRetries <= 5 && timeout <= 45 && concurrentRequests <= 3 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                    'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                  }`}
                >
                  {maxRetries <= 2 && timeout <= 30 && concurrentRequests <= 2 ? 'Safe' :
                   maxRetries <= 5 && timeout <= 45 && concurrentRequests <= 3 ? 'Balanced' : 'Custom'}
                </motion.span>
              </div>
              <div className="flex items-center gap-3">
                {handleResetToDefault && (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant="outline"
                      onClick={() => {
                        animateToDefault();
                        handleResetToDefault();
                      }}
                      disabled={isRunning || isApplyingSettings || isAnimating}
                      className="font-medium"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Reset
                    </Button>
                  </motion.div>
                )}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="outline"
                    onClick={handleApplySettings ? handleApplySettings : () => setShowMoreSettingsDialog(false)}
                    disabled={isRunning || isApplyingSettings}
                    className="font-medium"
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
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </DialogContent>
    </Dialog>
  )}
</AnimatePresence>
    </motion.div>
  );
};

export default AdvancedSettingsSection;