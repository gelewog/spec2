import { useState, useEffect, useCallback } from 'react';

interface DatabaseStatus {
  isConnected: boolean;
  latency: number;
  timestamp: string;
  message: string;
  error?: string;
}

export function useDatabaseStatus(intervalMs: number = 30000) {
  const [status, setStatus] = useState<DatabaseStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkStatus = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/database-status');
      const result = await response.json();
      setLastChecked(new Date());

      if (result.success) {
        setStatus(result.data);
      } else {
        setStatus({
          isConnected: false,
          latency: 0,
          timestamp: new Date().toISOString(),
          message: result.data?.message || 'Database connection check failed',
          error: result.data?.error
        });
      }
    } catch (error: any) {
      setStatus({
        isConnected: false,
        latency: 0,
        timestamp: new Date().toISOString(),
        message: 'Unable to check database connection',
        error: error.message
      });
      setLastChecked(new Date());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial check
    checkStatus();

    // Set up interval
    const interval = setInterval(checkStatus, intervalMs);

    return () => clearInterval(interval);
  }, [checkStatus, intervalMs]);

  const retry = () => {
    checkStatus();
  };

  return {
    status,
    isLoading,
    lastChecked,
    retry
  };
}