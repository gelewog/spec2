'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Database, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/lib/theme-context';

interface DatabaseStatus {
  isConnected: boolean;
  latency: number;
  timestamp: string;
  message: string;
  error?: string;
}

export default function DatabaseConnectionBanner() {
  const { isDark } = useTheme();
  const [status, setStatus] = useState<DatabaseStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  const checkConnection = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/database-status');
      const result = await response.json();

      if (result.success) {
        setStatus(result.data);
        setIsVisible(!result.data.isConnected);
      } else {
        setStatus({
          isConnected: false,
          latency: 0,
          timestamp: new Date().toISOString(),
          message: result.data?.message || 'Database connection check failed',
          error: result.data?.error
        });
        setIsVisible(true);
      }
    } catch (error: any) {
      setStatus({
        isConnected: false,
        latency: 0,
        timestamp: new Date().toISOString(),
        message: 'Unable to check database connection',
        error: error.message
      });
      setIsVisible(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Initial check
    checkConnection();

    // Check every 30 seconds
    const interval = setInterval(checkConnection, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleRetry = () => {
    // Set loading immediately for better UX
    setIsLoading(true);
    checkConnection();
  };

  const handleDismiss = () => {
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
            duration: 0.4
          }}
          className={`fixed top-22 left-1/2 transform -translate-x-1/2 z-50 max-w-3xl border-2 border-red-500/80 bg-red-500/10 dark:bg-red-500/5 backdrop-blur-md rounded-lg shadow-xl`}
        >
          <div className="p-4 bg-gradient-to-r from-red-50/80 to-red-100/80 dark:from-red-950/80 dark:to-red-900/80 backdrop-blur-sm rounded-md">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3 flex-1">
                <div className="flex-shrink-0 mt-0.5">
                  <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 drop-shadow-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <Database className="h-4 w-4 text-red-600 dark:text-red-400 drop-shadow-sm" />
                    <p className="text-sm font-semibold text-red-800 dark:text-red-200 drop-shadow-sm">
                      Database Connection Error
                    </p>
                  </div>
                  <p className="text-sm text-red-700 dark:text-red-300 mt-1 drop-shadow-sm">
                    {status?.message || 'Unable to connect to database'}
                    {status?.error && (
                      <span className="block text-xs text-red-600 dark:text-red-400 mt-1 font-mono bg-red-100/80 dark:bg-red-900/80 px-2 py-1 rounded backdrop-blur-sm border border-red-200/50 dark:border-red-800/50">
                        {status.error}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-red-600 dark:text-red-400 mt-2 drop-shadow-sm">
                    Please check your database configuration and restart the server.
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2 ml-4">
                <motion.div
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRetry}
                    disabled={isLoading}
                    className="border-red-300/80 text-red-700 hover:bg-red-50/80 hover:border-red-400/80 dark:border-red-600/80 dark:text-red-300 dark:hover:bg-red-900/80 backdrop-blur-sm shadow-sm"
                  >
                    <motion.div
                      animate={{ rotate: isLoading ? 360 : 0 }}
                      transition={{ duration: 0.5, ease: "linear", repeat: isLoading ? Infinity : 0 }}
                    >
                      <RefreshCw className="h-3 w-3 mr-1" />
                    </motion.div>
                    Retry
                  </Button>
                </motion.div>
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDismiss}
                    className="text-red-600 hover:text-red-800 hover:bg-red-100/80 dark:text-red-400 dark:hover:bg-red-900/80 backdrop-blur-sm"
                  >
                    ✕
                  </Button>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}