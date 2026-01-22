import { scrapingSettingsDB } from '@/lib/database';

/**
 * Advanced Settings Database Operations
 * Provides functions to retrieve scraping settings from the database
 */

export interface ScrapingSettingData {
  id?: number;
  user_id?: string;
  setting_key: string;
  setting_value: any;
  created_at?: string;
  updated_at?: string;
}

/**
 * Get all scraping settings from the database
 * @param userId Optional user ID to filter settings (null for global settings)
 * @returns Array of scraping settings
 */
export async function getAllScrapingSettings(userId?: string): Promise<ScrapingSettingData[]> {
  try {
    return await scrapingSettingsDB.getAllSettings(userId);
  } catch (error) {
    console.error('Error getting all scraping settings:', error);
    return [];
  }
}

/**
 * Get a specific scraping setting by key
 * @param settingKey The setting key to retrieve
 * @param userId Optional user ID to filter settings
 * @returns The setting data or null if not found
 */
export async function getScrapingSetting(settingKey: string, userId?: string): Promise<ScrapingSettingData | null> {
  try {
    return await scrapingSettingsDB.getSettings(settingKey, userId);
  } catch (error) {
    console.error(`Error getting scraping setting ${settingKey}:`, error);
    return null;
  }
}

/**
 * Get scraping settings as a flattened key-value object
 * @param userId Optional user ID to filter settings
 * @returns Flattened object with setting values directly as properties
 */
export async function getScrapingSettingsAsObject(userId?: string): Promise<Record<string, any>> {
  try {
    const settings = await getAllScrapingSettings(userId);
    const result: Record<string, any> = {};

    settings.forEach(setting => {
      // Parse JSON strings back to objects, or keep as-is if not JSON
      let parsedValue: any;
      try {
        if (typeof setting.setting_value === 'string') {
          parsedValue = JSON.parse(setting.setting_value);
        } else {
          parsedValue = setting.setting_value;
        }
      } catch {
        // If parsing fails, keep the original value
        parsedValue = setting.setting_value;
      }

      // If the parsed value is an object, flatten it into the result
      if (parsedValue && typeof parsedValue === 'object' && !Array.isArray(parsedValue)) {
        Object.assign(result, parsedValue);
      } else {
        // Otherwise, use the setting key as the property name
        result[setting.setting_key] = parsedValue;
      }
    });

    return result;
  } catch (error) {
    console.error('Error getting scraping settings as object:', error);
    return {};
  }
}

/**
 * Get a specific setting value by key
 * @param settingKey The setting key to retrieve
 * @param userId Optional user ID to filter settings
 * @returns The setting value or null if not found
 */
export async function getScrapingSettingValue(settingKey: string, userId?: string): Promise<any> {
  try {
    const setting = await getScrapingSetting(settingKey, userId);
    if (!setting) return null;

    // Parse JSON strings back to objects, or keep as-is if not JSON
    try {
      if (typeof setting.setting_value === 'string') {
        return JSON.parse(setting.setting_value);
      } else {
        return setting.setting_value;
      }
    } catch {
      // If parsing fails, keep the original value
      return setting.setting_value;
    }
  } catch (error) {
    console.error(`Error getting scraping setting value for ${settingKey}:`, error);
    return null;
  }
}
