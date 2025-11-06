"use client";
import { useState } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Settings, Globe, Search, Mail, Share2, Zap, Shield,
  Database, Upload, Monitor, Save, RefreshCw, Loader2, Bell, AlertTriangle, Eye, Code
} from 'lucide-react';

// Import modular settings components
import GeneralSettings from './general/page';
import FrontendSettings from './frontend/page';
import SEOSettings from './seo/page';
import EmailSettings from './email/page';
import SocialSettings from './social/page';
import PerformanceSettings from './performance/page';
import BackupSettings from './backup/page';
import SecuritySettings from './security/page';
import APISettings from './api/page';
import ImportExportSettings from './import-export/page';
import SystemSettings from './system/page';
import NotificationsSettings from './notifications/page';

export default function SettingsPage() {
  const { isDark } = useTheme();
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [showPassword, setShowPassword] = useState(false);
  const [testEmailStatus, setTestEmailStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const handleSave = async () => {
    setSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSaving(false);
  };

  const handleTestEmail = async () => {
    setTestEmailStatus('sending');
    // Simulate email test
    await new Promise(resolve => setTimeout(resolve, 2000));
    setTestEmailStatus('success');
    setTimeout(() => setTestEmailStatus('idle'), 3000);
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-white'} p-6`}>
      <div className="max-w-8xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-2xl shadow-lg backdrop-blur-sm ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}`}>
                <Settings className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h1 className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Settings
                </h1>
                <p className={`text-lg mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Configure your application settings</p>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className={`gap-2 border-2 shadow-sm backdrop-blur-sm ${
                isDark
                  ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                  : 'border-gray-300 bg-white hover:bg-gray-100'
              }`}
            >
              <RefreshCw className="w-4 h-4" />
              Reset to Defaults
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg backdrop-blur-sm"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </div>

        {/* Settings Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className={`grid w-full grid-cols-6 lg:grid-cols-12 h-auto p-1 rounded-2xl backdrop-blur-sm border ${
            isDark
              ? 'bg-gray-800/50 border-gray-700'
              : 'bg-white/50 border-gray-200'
          }`}>
            <TabsTrigger
              value="general"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-600/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span className="hidden lg:inline">General</span>
            </TabsTrigger>
            <TabsTrigger
              value="frontend"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span className="hidden lg:inline">Frontend</span>
            </TabsTrigger>
            <TabsTrigger
              value="seo"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Search className="w-4 h-4" />
              <span className="hidden lg:inline">SEO</span>
            </TabsTrigger>
            <TabsTrigger
              value="email"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span className="hidden lg:inline">Email</span>
            </TabsTrigger>
            <TabsTrigger
              value="social"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden lg:inline">Social</span>
            </TabsTrigger>
            <TabsTrigger
              value="performance"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span className="hidden lg:inline">Performance</span>
            </TabsTrigger>
            <TabsTrigger
              value="backup"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Database className="w-4 h-4" />
              <span className="hidden lg:inline">Backup</span>
            </TabsTrigger>
            <TabsTrigger
              value="security"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span className="hidden lg:inline">Security</span>
            </TabsTrigger>
            <TabsTrigger
              value="api"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Code className="w-4 h-4" />
              <span className="hidden lg:inline">API</span>
            </TabsTrigger>
            <TabsTrigger
              value="import-export"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span className="hidden lg:inline">Import/Export</span>
            </TabsTrigger>
            <TabsTrigger
              value="maintenance"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span className="hidden lg:inline">Maintenance</span>
            </TabsTrigger>
            <TabsTrigger
              value="notifications"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span className="hidden lg:inline">Notifications</span>
            </TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general" className="space-y-6 mt-6">
            <GeneralSettings />
          </TabsContent>

          {/* Frontend Settings */}
          <TabsContent value="frontend" className="space-y-6 mt-6">
            <FrontendSettings />
          </TabsContent>

          {/* SEO Settings */}
          <TabsContent value="seo" className="space-y-6 mt-6">
            <SEOSettings />
          </TabsContent>

          {/* Email Settings */}
          <TabsContent value="email" className="space-y-6 mt-6">
            <EmailSettings />
          </TabsContent>

          {/* Social Settings */}
          <TabsContent value="social" className="space-y-6 mt-6">
            <SocialSettings />
          </TabsContent>

          {/* Performance Settings */}
          <TabsContent value="performance" className="space-y-6 mt-6">
            <PerformanceSettings />
          </TabsContent>

          {/* Backup Settings */}
          <TabsContent value="backup" className="space-y-6 mt-6">
            <BackupSettings />
          </TabsContent>

          {/* Security Settings */}
          <TabsContent value="security" className="space-y-6 mt-6">
            <SecuritySettings />
          </TabsContent>

          {/* API Settings */}
          <TabsContent value="api" className="space-y-6 mt-6">
            <APISettings />
          </TabsContent>

          {/* Import/Export Settings */}
          <TabsContent value="import-export" className="space-y-6 mt-6">
            <ImportExportSettings />
          </TabsContent>

          {/* System Settings */}
          <TabsContent value="maintenance" className="space-y-6 mt-6">
            <SystemSettings />
          </TabsContent>

          {/* Notifications Settings */}
          <TabsContent value="notifications" className="space-y-6 mt-6">
            <NotificationsSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
