// Enhanced API polling hook with visibility detection and smart intervals
// Addresses performance issues with inefficient polling

import { useState, useEffect, useCallback, useRef } from 'react';
import { UseApiPollingReturn } from '../types';

export function useApiPolling(): UseApiPollingReturn {
  const [data, setData] = useState<any>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentInterval, setCurrentInterval] = useState<number>(30000); // Default 30 seconds
  const [isVisible, setIsVisible] = useState<boolean>(true); // Track page visibility

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const urlRef = useRef<string>('');
  const lastPollTimeRef = useRef<number>(0);

  const pollApi = useCallback(async (url: string) => {
    try {
      setError(null);
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      setData(result);
      lastPollTimeRef.current = Date.now();
    } catch (err: any) {
      setError(err.message || 'Polling failed');
      console.warn('Polling error:', err);
    }
  }, []);

  const startPolling = useCallback((url: string, interval: number = 30000) => {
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
      // Only poll if page is visible
      if (isVisible) {
        pollApi(url);
      }
    }, interval);

    console.log(`Started smart polling ${url} every ${interval}ms (visibility-aware)`);
  }, [pollApi, isVisible]);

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
      if (isVisible) {
        pollApi(urlRef.current);
      }
    }, interval);

    console.log(`Updated polling interval to ${interval}ms`);
  }, [isPolling, pollApi, isVisible]);

  // Manual refresh function
  const refresh = useCallback(async () => {
    if (urlRef.current) {
      console.log('Manual refresh triggered');
      await pollApi(urlRef.current);
    }
  }, [pollApi]);

  // Smart interval adjustment based on polling state and visibility
  useEffect(() => {
    if (!isPolling) return;

    let newInterval = currentInterval;

    // If page is not visible, increase interval significantly
    if (!isVisible) {
      newInterval = Math.min(currentInterval * 3, 120000); // Max 2 minutes when hidden
    }
    // If there's an error, increase interval to reduce load
    else if (error && currentInterval < 60000) { // Max 1 minute on error
      newInterval = Math.min(currentInterval * 2, 60000);
    }
    // If polling is successful and interval was increased, gradually reduce it
    else if (!error && isVisible && currentInterval > 30000) {
      newInterval = Math.max(currentInterval * 0.9, 30000); // Gradually reduce to 30s minimum
    }

    if (newInterval !== currentInterval) {
      updateInterval(newInterval);
    }
  }, [error, currentInterval, isPolling, isVisible, updateInterval]);

  // Page visibility detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      const visible = !document.hidden;
      setIsVisible(visible);

      // If becoming visible and enough time has passed, do an immediate poll
      if (visible && isPolling && urlRef.current) {
        const timeSinceLastPoll = Date.now() - lastPollTimeRef.current;
        if (timeSinceLastPoll > 10000) { // If more than 10 seconds since last poll
          pollApi(urlRef.current);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Set initial visibility
    setIsVisible(!document.hidden);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isPolling, pollApi]);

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
    updateInterval,
    refresh,
    isVisible
  };
}
