/**
 * Advanced Scraping Settings Manager
 * Handles loading, saving, and applying advanced scraping settings
 */

export interface AdvancedScrapingSettings {
  maxRetries: number;
  timeout: number; // in seconds
  concurrentRequests: number;
  enableCircuitBreaker: boolean;
  delay: number; // request delay in seconds
}

export interface ScrapingSettingsPreset {
  name: string;
  description: string;
  settings: AdvancedScrapingSettings;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
  performanceLevel: 'Slow' | 'Medium' | 'Fast';
}

// Default settings
export const DEFAULT_ADVANCED_SETTINGS: AdvancedScrapingSettings = {
  maxRetries: 3,
  timeout: 30,
  concurrentRequests: 1,
  enableCircuitBreaker: true,
  delay: 6
};

// Predefined presets for common use cases
export const SCRAPING_PRESETS: ScrapingSettingsPreset[] = [
  {
    name: 'Safe',
    description: 'Conservative settings for reliable scraping',
    settings: {
      maxRetries: 3,
      timeout: 30,
      concurrentRequests: 1,
      enableCircuitBreaker: true,
      delay: 8
    }
  },
  {
    name: 'Balanced',
    description: 'Good balance between speed and reliability',
    settings: {
      maxRetries: 3,
      timeout: 30,
      concurrentRequests: 2,
      enableCircuitBreaker: true,
      delay: 6
    }
  },
  {
    name: 'Fast',
    description: 'Prioritize speed over reliability',
    settings: {
      maxRetries: 2,
      timeout: 20,
      concurrentRequests: 3,
      enableCircuitBreaker: false,
      delay: 4
    }
  },
  {
    name: 'Aggressive',
    description: 'Maximum speed, higher risk of failures',
    settings: {
      maxRetries: 1,
      timeout: 15,
      concurrentRequests: 5,
      enableCircuitBreaker: false,
      delay: 2
    }
  }
];

export class ScrapingSettingsManager {
  private static instance: ScrapingSettingsManager;
  private currentSettings: AdvancedScrapingSettings = { ...DEFAULT_ADVANCED_SETTINGS };
  private settingsKey = 'advanced_scraping_settings';

  private constructor() {}

  static getInstance(): ScrapingSettingsManager {
    if (!ScrapingSettingsManager.instance) {
      ScrapingSettingsManager.instance = new ScrapingSettingsManager();
    }
    return ScrapingSettingsManager.instance;
  }

  /**
   * Load settings from database with corruption handling
   */
  async loadSettings(abortSignal?: AbortSignal): Promise<AdvancedScrapingSettings> {
    try {
      const response = await fetch('/api/admin/scraping-settings', {
        signal: abortSignal
      });

      if (abortSignal?.aborted) return this.currentSettings;

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data && data.data.length > 0) {
          const settingsRecord = data.data.find((item: any) =>
            item.setting_key === this.settingsKey
          );

          if (settingsRecord && settingsRecord.setting_value) {
            // Handle corrupted data that might be a mix of JSON string fragments and direct properties
            let parsedSettings: Partial<AdvancedScrapingSettings> = {};

            if (typeof settingsRecord.setting_value === 'object') {
              // Check if it's corrupted (has both string fragments and direct properties)
              const hasStringFragments = Object.keys(settingsRecord.setting_value).some(key =>
                !isNaN(Number(key)) || key.length === 1
              );
              const hasDirectProperties = ['maxRetries', 'timeout', 'concurrentRequests', 'enableCircuitBreaker', 'delay'].some(prop =>
                settingsRecord.setting_value.hasOwnProperty(prop)
              );

              if (hasStringFragments && hasDirectProperties) {
                console.warn('🔧 Detected corrupted settings data, extracting direct properties');
                // Extract only the direct properties, ignore all string fragments (numeric keys and single chars)
                const cleanData: any = {};
                for (const [key, value] of Object.entries(settingsRecord.setting_value)) {
                  // Keep only valid property names (not numeric strings or single characters that are likely fragments)
                  if (!/^\d+$/.test(key) && key.length > 1) {
                    cleanData[key] = value;
                  }
                }
                parsedSettings = cleanData;
                console.log('🧹 Cleaned corrupted data:', parsedSettings);
              } else {
                parsedSettings = settingsRecord.setting_value;
              }
            } else if (typeof settingsRecord.setting_value === 'string') {
              try {
                parsedSettings = JSON.parse(settingsRecord.setting_value);
              } catch {
                console.warn('Failed to parse settings JSON string');
                parsedSettings = {};
              }
            }

            // Validate and merge with defaults
            const validatedSettings = this.validateSettings(parsedSettings);
            if (validatedSettings.isValid) {
              this.currentSettings = {
                ...DEFAULT_ADVANCED_SETTINGS,
                ...parsedSettings
              };
            } else {
              console.warn('Loaded settings failed validation, using defaults:', validatedSettings.errors);
              this.currentSettings = { ...DEFAULT_ADVANCED_SETTINGS };
            }
          }
        }
      }
    } catch (error) {
      console.warn('Failed to load scraping settings from database:', error);
      // Fall back to default settings
    }

    return this.currentSettings;
  }

  /**
   * Save settings to database
   */
  async saveSettings(settings: AdvancedScrapingSettings): Promise<boolean> {
    try {
      console.log('🔄 ScrapingSettingsManager: Saving settings to database...', settings);

      const response = await fetch('/api/admin/scraping-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          setting_key: this.settingsKey,
          setting_value: settings
        })
      });

      console.log('🔄 ScrapingSettingsManager: API response status:', response.status);

      if (response.ok) {
        const result = await response.json();
        console.log('✅ ScrapingSettingsManager: Settings saved successfully:', result);
        this.currentSettings = { ...settings };
        return true;
      } else {
        const errorText = await response.text();
        console.error('❌ ScrapingSettingsManager: Failed to save settings:', response.status, errorText);
      }

      return false;
    } catch (error) {
      console.error('❌ ScrapingSettingsManager: Exception while saving settings:', error);
      return false;
    }
  }

  /**
   * Get current settings
   */
  getCurrentSettings(): AdvancedScrapingSettings {
    return { ...this.currentSettings };
  }

  /**
   * Update specific setting
   */
  async updateSetting<K extends keyof AdvancedScrapingSettings>(
    key: K,
    value: AdvancedScrapingSettings[K]
  ): Promise<boolean> {
    const newSettings = { ...this.currentSettings, [key]: value };
    return await this.saveSettings(newSettings);
  }

  /**
   * Apply preset
   */
  async applyPreset(presetName: string): Promise<boolean> {
    const preset = SCRAPING_PRESETS.find(p => p.name === presetName);
    if (!preset) {
      console.error(`Preset '${presetName}' not found`);
      return false;
    }

    return await this.saveSettings(preset.settings);
  }

  /**
   * Reset to defaults
   */
  async resetToDefaults(): Promise<boolean> {
    return await this.saveSettings(DEFAULT_ADVANCED_SETTINGS);
  }

  /**
   * Validate settings
   */
  validateSettings(settings: Partial<AdvancedScrapingSettings>): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (settings.maxRetries !== undefined) {
      if (!Number.isInteger(settings.maxRetries) || settings.maxRetries < 0 || settings.maxRetries > 10) {
        errors.push('maxRetries must be an integer between 0 and 10');
      }
    }

    if (settings.timeout !== undefined) {
      if (!Number.isInteger(settings.timeout) || settings.timeout < 10 || settings.timeout > 120) {
        errors.push('timeout must be an integer between 10 and 120 seconds');
      }
    }

    if (settings.concurrentRequests !== undefined) {
      if (!Number.isInteger(settings.concurrentRequests) || settings.concurrentRequests < 1 || settings.concurrentRequests > 5) {
        errors.push('concurrentRequests must be an integer between 1 and 5');
      }
    }

    if (settings.enableCircuitBreaker !== undefined) {
      if (typeof settings.enableCircuitBreaker !== 'boolean') {
        errors.push('enableCircuitBreaker must be a boolean');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Get settings summary for display
   */
  getSettingsSummary(settings?: AdvancedScrapingSettings): string {
    const s = settings || this.currentSettings;

    const riskLevel = this.getRiskLevel(s);
    const performanceLevel = this.getPerformanceLevel(s);

    return `${performanceLevel} performance, ${riskLevel} risk (${s.concurrentRequests} concurrent, ${s.maxRetries} retries, ${s.timeout}s timeout)`;
  }

  private getRiskLevel(settings: AdvancedScrapingSettings): string {
    const score = (settings.concurrentRequests * 2) + (settings.maxRetries * 1) + ((120 - settings.timeout) / 10);

    if (score <= 5) return 'Low';
    if (score <= 10) return 'Medium';
    return 'High';
  }

  private getPerformanceLevel(settings: AdvancedScrapingSettings): string {
    const score = settings.concurrentRequests + (settings.maxRetries / 2) + ((120 - settings.timeout) / 20);

    if (score <= 3) return 'Slow';
    if (score <= 6) return 'Medium';
    return 'Fast';
  }
}

// Singleton instance
export const scrapingSettingsManager = ScrapingSettingsManager.getInstance();