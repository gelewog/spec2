/**
 * Custom query hooks without external dependencies
 * Replaces TanStack Query with simple React hooks implementation
 */

import { useState, useEffect, useCallback, useRef } from 'react';

// Simple query client for backward compatibility
export const useQueryClient = () => {
  const cacheRef = useRef(new Map<string, any>());

  return {
    invalidateQueries: (queryKey: string[]) => {
      const key = JSON.stringify(queryKey);
      cacheRef.current.delete(key);
    },
    setQueryData: (queryKey: string[], data: any) => {
      const key = JSON.stringify(queryKey);
      cacheRef.current.set(key, data);
    },
    getQueryData: (queryKey: string[]) => {
      const key = JSON.stringify(queryKey);
      return cacheRef.current.get(key);
    },
    clear: () => cacheRef.current.clear(),
  };
};

// Utility function to check if scrapingLogs array exists and has length
function hasValidLength(data: any): boolean {
  return data && Array.isArray(data) && data.length >= 0;
}

// Custom useQuery implementation without external dependencies
export function useQuery(options: {
  queryKey: string[];
  queryFn: (context?: { signal?: AbortSignal }) => Promise<any>;
  staleTime?: number;
  gcTime?: number;
  refetchInterval?: number | false;
  refetchOnWindowFocus?: boolean;
  refetchOnMount?: boolean;
  retry?: number | ((failureCount: number, error: any) => boolean);
  enabled?: boolean;
}) {
  const {
    queryKey,
    queryFn,
    staleTime = 1000 * 60 * 10, // 10 minutes default
    refetchInterval = false,
    refetchOnWindowFocus = false,
    refetchOnMount = true,
    retry = 3,
    enabled = true,
  } = options;

  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<any>(null);
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const lastFetchTimeRef = useRef<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const queryKeyString = JSON.stringify(queryKey);

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    if (!enabled) return;

    try {
      setIsLoading(true);
      setError(null);
      setIsError(false);

      // Cancel previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      const combinedSignal = signal || abortControllerRef.current.signal;

      const result = await queryFn({ signal: combinedSignal });

      // Check if the request was aborted after completion
      if (combinedSignal.aborted) {
        throw new Error('Request was aborted');
      }

      setData(result);
      setIsSuccess(true);
      lastFetchTimeRef.current = Date.now();

    } catch (error: any) {
      // If the error is due to abortion, don't set error state
      if (error.name === 'AbortError' || error.message === 'Request was aborted') {
        return;
      }

      setError(error);
      setIsError(true);
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  }, [queryFn, enabled]);

  // Initial fetch and refetch on mount
  useEffect(() => {
    if (refetchOnMount && enabled) {
      fetchData();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchData, refetchOnMount, enabled]);

  // Refetch interval
  useEffect(() => {
    if (refetchInterval && typeof refetchInterval === 'number') {
      intervalRef.current = setInterval(() => {
        if (enabled) {
          fetchData();
        }
      }, refetchInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [fetchData, refetchInterval, enabled]);

  // Refetch on window focus
  useEffect(() => {
    if (!refetchOnWindowFocus) return;

    const handleFocus = () => {
      const now = Date.now();
      const timeSinceLastFetch = now - lastFetchTimeRef.current;

      if (timeSinceLastFetch > staleTime && enabled) {
        fetchData();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchData, refetchOnWindowFocus, staleTime, enabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    data,
    isLoading,
    error,
    isError,
    isSuccess,
    refetch: () => fetchData(),
  };
}

// Custom useMutation implementation without external dependencies
export function useMutation<TData = any, TVariables = any>(options: {
  mutationFn: (variables: TVariables) => Promise<TData>;
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: any, variables: TVariables) => void;
  onSettled?: (data: TData | undefined, error: any, variables: TVariables) => void;
}) {
  const { mutationFn, onSuccess, onError, onSettled } = options;

  const [data, setData] = useState<TData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<any>(null);
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const mutate = useCallback(async (variables: TVariables) => {
    try {
      setIsLoading(true);
      setError(null);
      setIsError(false);
      setIsSuccess(false);

      const result = await mutationFn(variables);

      setData(result);
      setIsSuccess(true);

      if (onSuccess) {
        onSuccess(result, variables);
      }

      if (onSettled) {
        onSettled(result, null, variables);
      }

      return result;
    } catch (error: any) {
      setError(error);
      setIsError(true);
      setIsSuccess(false);

      if (onError) {
        onError(error, variables);
      }

      if (onSettled) {
        onSettled(undefined, error, variables);
      }

      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [mutationFn, onSuccess, onError, onSettled]);

  const mutateAsync = mutate; // Alias for backward compatibility

  return {
    mutate,
    mutateAsync,
    data,
    isLoading,
    error,
    isError,
    isSuccess,
  };
}

// Utility function to create AbortController-aware fetch functions
export function createAbortableQueryFn<T>(
  fetchFn: (signal?: AbortSignal) => Promise<T>
) {
  return ({ signal }: { signal?: AbortSignal } = {}) => fetchFn(signal);
}

// Custom hook for dashboard stats polling with AbortController to prevent race conditions
export function useDashboardStatsPolling(endpoint: string, intervalMs: number = 60000) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<any>(null);
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  // Function to fetch dashboard stats with AbortController
  const fetchDashboardStats = useCallback(async (signal?: AbortSignal) => {
    try {
      // Cancel any previous request to prevent race conditions
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      const combinedSignal = signal || abortControllerRef.current.signal;

      setIsLoading(true);
      setError(null);
      setIsError(false);

      console.log('= Fetching dashboard stats from:', endpoint);

      const response = await fetch(endpoint, {
        headers: {
          'Content-Type': 'application/json',
        },
        signal: combinedSignal,
      });

      // Check if request was aborted
      if (combinedSignal.aborted) {
        console.log('=Ñ Dashboard stats fetch was aborted');
        return;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      // Double-check abortion after JSON parsing
      if (combinedSignal.aborted) {
        console.log('=Ñ Dashboard stats fetch was aborted after JSON parsing');
        return;
      }

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch dashboard stats');
      }

      if (isMountedRef.current) {
        setData(result.data);
        setIsSuccess(true);
        console.log(' Dashboard stats fetched successfully');
      }

    } catch (error: any) {
      // Don't set error state if request was aborted
      if (error.name === 'AbortError' || error.message?.includes('aborted')) {
        console.log('=Ñ Dashboard stats fetch was aborted');
        return;
      }

      console.error('L Failed to fetch dashboard stats:', error);

      if (isMountedRef.current) {
        setError(error);
        setIsError(true);
        setIsSuccess(false);
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [endpoint]);

  // Manual refresh function
  const refresh = useCallback(async () => {
    console.log('= Manual refresh triggered for dashboard stats');
    await fetchDashboardStats();
  }, [fetchDashboardStats]);

  // Start polling function
  const startPolling = useCallback(() => {
    console.log(`ð Starting dashboard stats polling every ${intervalMs}ms`);

    // Clear existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // Initial fetch
    fetchDashboardStats();

    // Set up polling interval
    intervalRef.current = setInterval(() => {
      if (isMountedRef.current) {
        fetchDashboardStats();
      }
    }, intervalMs);
  }, [fetchDashboardStats, intervalMs]);

  // Stop polling function
  const stopPolling = useCallback(() => {
    console.log('ø Stopping dashboard stats polling');

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  // Effect to handle component mount/unmount
  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      stopPolling();
    };
  }, [stopPolling]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    data,
    isLoading,
    error,
    isError,
    isSuccess,
    refresh,
    startPolling,
    stopPolling,
  };
}

// Query client utilities (maintained for backward compatibility)
// Note: These should be used within React components/hooks
export const useQueryClientUtils = () => {
  const client = useQueryClient();
  return {
    invalidateQueries: (queryKey: string[]) => client.invalidateQueries(queryKey),
    setQueryData: (queryKey: string[], data: any) => client.setQueryData(queryKey, data),
    getQueryData: (queryKey: string[]) => client.getQueryData(queryKey),
    clear: () => client.clear(),
  };
};
