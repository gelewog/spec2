// Custom hook for device data management
// Addresses device data handling and state management issues identified in audit

import { useState, useCallback, useMemo, useEffect } from 'react';
import { Device, UseDeviceDataReturn, DeviceApiResponse } from '../types';
import { toast } from 'react-toastify';

const MAX_DEVICES_IN_MEMORY = 1000; // Limit to prevent memory issues

export function useDeviceData(): UseDeviceDataReturn {
  const [devices, setDevices] = useState<Device[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load recent devices on mount
  useEffect(() => {
    const loadRecentDevices = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Load last 10 recently scraped devices from database
        const response = await fetch('/api/devices?limit=5&sortBy=updatedAt&sortOrder=desc');
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.devices && Array.isArray(data.devices)) {
            // Convert database devices to our Device format - API already returns enhanced data with features/sections
            const recentDevices: Device[] = data.devices.map((dbDevice: any) => ({
              id: parseInt(dbDevice.deviceId) || 0,
              deviceId: parseInt(dbDevice.deviceId) || 0,
              name: dbDevice.name || `Device ${dbDevice.deviceId}`,
              deviceName: dbDevice.deviceName || dbDevice.name || `Device ${dbDevice.deviceId}`,
              status: dbDevice.status || 'database',
              brand: dbDevice.brand || 'Unknown',
              model: dbDevice.model || '',
              featuresCount: dbDevice.featuresCount || dbDevice.features?.length || 0,
              sectionsCount: dbDevice.sectionsCount || dbDevice.sections?.length || 0,
              galleryCount: dbDevice.galleryCount || dbDevice.gallery?.images?.length || 0,
              savedToDatabase: dbDevice.savedToDatabase !== false,
              savedToFiles: dbDevice.savedToFiles || false,
              mainImage: dbDevice.mainImage || { src: dbDevice.imageUrl || '', alt: dbDevice.name || 'Device' },
              features: Array.isArray(dbDevice.features) ? dbDevice.features : [],
              sections: Array.isArray(dbDevice.sections) ? dbDevice.sections : [],
              gallery: dbDevice.gallery || {},
              createdAt: dbDevice.createdAt
            }));

            setDevices(recentDevices);
            console.log(`Loaded ${recentDevices.length} recent devices from database`);
          }
        }
      } catch (error) {
        console.warn('Failed to load recent devices:', error);
        setError('Failed to load recent devices');
      } finally {
        setIsLoading(false);
      }
    };

    loadRecentDevices();
  }, []);

  const updateDevice = useCallback((
    deviceId: number,
    status: 'start' | 'success' | 'error',
    deviceData?: any,
    apiResponseData?: any
  ) => {
    setDevices(prevDevices => {
      if (status === 'start') {
        // Add skeleton row at the top
        const skeletonDevice: Device = {
          id: deviceId,
          deviceId: deviceId,
          name: `Scraping Device ${deviceId}...`,
          deviceName: `Scraping Device ${deviceId}...`,
          status: 'scraping',
          brand: 'Loading...',
          model: 'Loading...',
          featuresCount: 0,
          sectionsCount: 0,
          galleryCount: 0,
          savedToDatabase: false,
          savedToFiles: false,
          mainImage: { src: '', alt: '' },
          features: [],
          sections: [],
          gallery: {},
          isSkeleton: true,
          isRetry: false
        };
        return [skeletonDevice, ...prevDevices];
      } else if (status === 'success' || status === 'error') {
        // Handle error case first
        if (status === 'error' || !deviceData || typeof deviceData === 'string') {
          const errorDevice: Device = {
            id: deviceId,
            deviceId: deviceId,
            name: status === 'error' ? `Device ${deviceId} - Error` : `Device ${deviceId}`,
            deviceName: status === 'error' ? `Device ${deviceId} - Error` : `Device ${deviceId}`,
            status: 'error',
            brand: 'N/A',
            model: 'N/A',
            featuresCount: 0,
            sectionsCount: 0,
            galleryCount: 0,
            savedToDatabase: false,
            savedToFiles: false,
            mainImage: { src: '', alt: '' },
            features: [],
            sections: [],
            gallery: {},
            rowClass: 'scraping-error',
            isSkeleton: false,
            isRetry: false
          };
          return prevDevices.map(device =>
            device.deviceId === deviceId ? errorDevice : device
          );
        }

        // Try multiple paths to find the device data
        const actualData = deviceData?.device || deviceData?.data || deviceData || {};

        // Validate that we have actual device data
        if (!actualData || typeof actualData !== 'object') {
          console.warn('Invalid device data received:', actualData);
          const errorDevice: Device = {
            id: deviceId,
            deviceId: deviceId,
            name: `Device ${deviceId} - Invalid Data`,
            deviceName: `Device ${deviceId} - Invalid Data`,
            status: 'error',
            brand: 'N/A',
            model: 'N/A',
            featuresCount: 0,
            sectionsCount: 0,
            galleryCount: 0,
            savedToDatabase: false,
            savedToFiles: false,
            mainImage: { src: '', alt: '' },
            features: [],
            sections: [],
            gallery: {},
            rowClass: 'scraping-error',
            isSkeleton: false,
            isRetry: false
          };
          return prevDevices.map(device =>
            device.deviceId === deviceId ? errorDevice : device
          );
        }

        // Extract brand and model from device data
        let brand = actualData?.brand || 'Unknown';
        let model = actualData?.model || '';
        let deviceName = actualData?.name || `Device ${deviceId}`;

        // Fallback to scrapedData if database fields are missing
        if (brand === 'Unknown' && actualData?.scrapedData?.deviceName) {
          const nameParts = actualData.scrapedData.deviceName.trim().split(' ');
          if (nameParts.length >= 2) {
            brand = nameParts[0];
            model = nameParts.slice(1).join(' ');
            deviceName = actualData.scrapedData.deviceName;
          }
        }

        const updatedDevice: Device = {
          id: deviceId,
          deviceId: deviceId,
          name: deviceName,
          deviceName: deviceName,
          status: status,
          brand: brand,
          model: model,
          featuresCount: actualData?.sections?.length ? actualData.sections.length : (actualData?.features?.length || 0),
          features: Array.isArray(actualData?.features) ? actualData.features : [],
          sections: Array.isArray(actualData?.sections) ? actualData.sections : [],
          gallery: actualData?.gallery || {},
          rowClass: status === 'success' ? 'scraping-success' : 'scraping-error',
          isSkeleton: false,
          isRetry: false,
          apiResponseData: status === 'success' ? apiResponseData : undefined
        };

        return prevDevices.map(device =>
          device.deviceId === deviceId ? updatedDevice : device
        );
      }

      return prevDevices;
    });
  }, []);

  const retryDevice = useCallback(async (deviceId: number) => {
    try {
      setError(null);

      // Add skeleton row for the retrying device
      const retrySkeletonDevice: Device = {
        id: deviceId,
        deviceId: deviceId,
        name: `Retrying Device ${deviceId}...`,
        deviceName: `Retrying Device ${deviceId}...`,
        status: 'scraping',
        brand: 'Loading...',
        model: 'Loading...',
        featuresCount: 0,
        sectionsCount: 0,
        galleryCount: 0,
        savedToDatabase: false,
        savedToFiles: false,
        mainImage: { src: '', alt: '' },
        features: [],
        sections: [],
        gallery: {},
        isSkeleton: true,
        isRetry: true
      };

      // Replace the error row with skeleton
      setDevices(prev => prev.map(device =>
        device.deviceId === deviceId ? retrySkeletonDevice : device
      ));

      // Call the scraper API for this specific device
      const apiUrl = `/api/scraper/devices?deviceId=${deviceId}&saveToDatabase=true`;
      console.log(`Retrying device ID ${deviceId}...`);

      const response = await fetch(apiUrl);
      const result = await response.json();

      console.log(`Retry API Response for device ${deviceId}:`, result);

      // Check for new columns and show toast notification
      if (result && result.success && result.metadata && result.metadata.newColumns && result.metadata.newColumns.length > 0) {
        const newColumns = result.metadata.newColumns;
        const totalNewColumns = newColumns.length;

        // Group columns by table for better display
        const columnsByTable = newColumns.reduce((acc: any, col: any) => {
          if (!acc[col.table]) {
            acc[col.table] = [];
          }
          acc[col.table].push(`${col.column} (${col.type})`);
          return acc;
        }, {});

        // Create detailed message with table names, column names, and types
        const tableDetails = Object.entries(columnsByTable)
          .map(([tableName, columns]) => {
            return `${tableName}: ${(columns as string[]).join(', ')}`;
          })
          .join('; ');

        toast.info(`New database columns detected! ${totalNewColumns} column${totalNewColumns > 1 ? 's' : ''} added: ${tableDetails}`, {
          autoClose: 8000,
        });
      }

      let retryDevice: Device;
      if (result && result.success && result.device) {
        // Use the actual API response data from result.device
        const deviceData = result.device;
        const metadata = result.metadata || {};

        retryDevice = {
          id: metadata.deviceId || deviceId,
          deviceId: metadata.deviceId || deviceId,
          name: deviceData.device_name || `Device ${deviceId}`,
          deviceName: deviceData.device_name || `Device ${deviceId}`,
          status: 'success',
          brand: metadata.brand || 'Unknown Brand',
          model: metadata.model || deviceData.device_name || `Model ${deviceId}`,
          featuresCount: metadata.featuresCount || deviceData.features?.length || 0,
          sectionsCount: metadata.sectionsCount || deviceData.sections?.length || 0,
          galleryCount: metadata.galleryCount || deviceData.gallery?.images?.length || 0,
          savedToDatabase: metadata.savedToDatabase || true,
          savedToFiles: metadata.savedToFiles || false,
          mainImage: deviceData.main_image || { src: '', alt: '' },
          features: Array.isArray(deviceData.features) ? deviceData.features : [],
          sections: Array.isArray(deviceData.sections) ? deviceData.sections : [],
          gallery: deviceData.gallery || {},
          rowClass: 'scraping-success',
          isSkeleton: false,
          isRetry: false
        };

        console.log(`Successfully retried device ${deviceId}:`, retryDevice.name);
        toast.success(`Device ${deviceId} scraped successfully!`, {
          autoClose: 3000,
        });
      } else {
        // Device not found or API error
        retryDevice = {
          id: deviceId,
          deviceId: deviceId,
          name: `Device ${deviceId} - Not Found`,
          deviceName: `Device ${deviceId} - Not Found`,
          status: 'error',
          brand: 'N/A',
          model: 'N/A',
          featuresCount: 0,
          sectionsCount: 0,
          galleryCount: 0,
          savedToDatabase: false,
          savedToFiles: false,
          mainImage: { src: '', alt: '' },
          features: [],
          sections: [],
          gallery: {},
          rowClass: 'scraping-error',
          isSkeleton: false,
          isRetry: false
        };

        console.log(`Retry failed for device ${deviceId}`);
        toast.error(`Failed to scrape device ${deviceId}`, {
          autoClose: 5000,
        });
      }

      // Replace the skeleton with the result
      setDevices(prev => prev.map(device =>
        device.deviceId === deviceId && device.isRetry ? retryDevice : device
      ));

    } catch (error: any) {
      console.error(`Error retrying device ${deviceId}:`, error);
      setError(`Network error while retrying device ${deviceId}`);

      // Show error state
      const errorDevice: Device = {
        id: deviceId,
        deviceId: deviceId,
        name: `Device ${deviceId} - Error`,
        deviceName: `Device ${deviceId} - Error`,
        status: 'error',
        brand: 'N/A',
        model: 'N/A',
        featuresCount: 0,
        sectionsCount: 0,
        galleryCount: 0,
        savedToDatabase: false,
        savedToFiles: false,
        mainImage: { src: '', alt: '' },
        features: [],
        sections: [],
        gallery: {},
        rowClass: 'scraping-error',
        isSkeleton: false,
        isRetry: false
      };

      // Replace the skeleton with error state
      setDevices(prev => prev.map(device =>
        device.deviceId === deviceId && device.isRetry ? errorDevice : device
      ));

      toast.error(`Network error while retrying device ${deviceId}`, {
        autoClose: 5000,
      });
    }
  }, []);

  const clearDevices = useCallback(() => {
    setDevices([]);
    setError(null);
  }, []);

  const removeSkeletonRows = useCallback(() => {
    setDevices(prev => prev.filter(device => !device.isSkeleton));
  }, []);

  // Memoized computed values
  const deviceStats = useMemo(() => {
    const total = devices.length;
    const successful = devices.filter(d => d.status === 'success').length;
    const errors = devices.filter(d => d.status === 'error').length;
    const skeletons = devices.filter(d => d.isSkeleton).length;

    return { total, successful, errors, skeletons };
  }, [devices]);

  return {
    devices,
    isLoading,
    error,
    updateDevice,
    retryDevice,
    clearDevices,
    removeSkeletonRows,
    // Additional computed values
    deviceStats
  };
}
