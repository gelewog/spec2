// Custom hook for smart API polling
// Addresses performance issues with inefficient polling identified in audit

import { useState, useEffect, useCallback, useRef } from 'react';
import { UseApiPollingReturn } from '../types';

export function useApiPolling(): UseApiPollingReturn {
  const [data, setData] = useState<any>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentInterval, setCurrentInterval] = useState<number>(6000); // Default 6 seconds
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const urlRef = useRef<string>('');

  const pollApi = useCallback(async (url: string) => {
    try {
      setError(null);
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      setData(result);
    } catch (err: any) {
      setError(err.message || 'Polling failed');
      console.warn('Polling error:', err);
    }
  }, []);

  const startPolling = useCallback((url: string, interval: number = 6000) => {
    // Stop existing polling
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    urlRef.current = url;
    setCurrentInterval(interval);
    setIsPolling(true);
    setError(null);

    // Immediate first poll
    pollApi(url);

    // Set up interval polling
    intervalRef.current = setInterval(() => {
      pollApi(url);
    }, interval);

    console.log(`Started polling ${url} every ${interval}ms`);
  }, [pollApi]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPolling(false);
    setError(null);
    urlRef.current = '';
    console.log('Stopped polling');
  }, []);

  const updateInterval = useCallback((interval: number) => {
    if (!isPolling || !urlRef.current) return;

    // Stop current polling
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // Start new polling with updated interval
    setCurrentInterval(interval);
    intervalRef.current = setInterval(() => {
      pollApi(urlRef.current);
    }, interval);

    console.log(`Updated polling interval to ${interval}ms`);
  }, [isPolling, pollApi]);

  // Smart interval adjustment based on polling state
  useEffect(() => {
    if (!isPolling) return;

    // If there's an error, increase interval to reduce load
    if (error && currentInterval < 30000) { // Max 30 seconds
      const newInterval = Math.min(currentInterval * 2, 30000);
      updateInterval(newInterval);
    }
    // If polling is successful and interval was increased due to error, gradually reduce it
    else if (!error && currentInterval > 6000) {
      const newInterval = Math.max(currentInterval * 0.8, 6000);
      updateInterval(newInterval);
    }
  }, [error, currentInterval, isPolling, updateInterval]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    data,
    isPolling,
    error,
    startPolling,
    stopPolling,
    updateInterval
  };
}
