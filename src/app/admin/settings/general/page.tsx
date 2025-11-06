"use client";
import { useState } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { FileImage, Upload } from 'lucide-react';

export default function GeneralSettings() {
  const { isDark } = useTheme();
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <Card className={`border-0 shadow-lg backdrop-blur-sm ${
        isDark
          ? 'bg-gray-800/50 border-gray-700'
          : 'bg-white border-gray-200'
      }`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <div className={`w-5 h-5 rounded flex items-center justify-center backdrop-blur-sm ${
              isDark
                ? 'bg-blue-900/20 border border-blue-800'
                : 'bg-blue-100 border border-blue-200'
            }`}>
              <span className="text-blue-600 dark:text-blue-400 text-xs">🌐</span>
            </div>
            General Settings
          </CardTitle>
          <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            Basic configuration for your application
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Site Title</label>
              <Input
                defaultValue="DeviceHub"
                className={`backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Site Tagline</label>
              <Input
                defaultValue="Your Ultimate Device Comparison Platform"
                className={`backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Admin Email</label>
              <Input
                type="email"
                defaultValue="admin@devicehub.com"
                className={`backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Timezone</label>
              <Select defaultValue="Asia/Bangkok">
                <SelectTrigger className={`backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <SelectItem value="UTC" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>UTC</SelectItem>
                  <SelectItem value="Asia/Bangkok" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Asia/Bangkok (GMT+7)</SelectItem>
                  <SelectItem value="America/New_York" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>America/New_York (EST)</SelectItem>
                  <SelectItem value="Europe/London" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Europe/London (GMT)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Language</label>
              <Select defaultValue="en">
                <SelectTrigger className={`backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <SelectItem value="en" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>English</SelectItem>
                  <SelectItem value="es" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Spanish</SelectItem>
                  <SelectItem value="fr" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>French</SelectItem>
                  <SelectItem value="de" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>German</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Default Currency</label>
              <Select defaultValue="USD">
                <SelectTrigger className={`backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <SelectItem value="USD" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>USD ($)</SelectItem>
                  <SelectItem value="EUR" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>EUR (€)</SelectItem>
                  <SelectItem value="GBP" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>GBP (£)</SelectItem>
                  <SelectItem value="JPY" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>JPY (¥)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Items Per Page</label>
              <Input
                type="number"
                defaultValue="20"
                className={`backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
          </div>

          <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

          <div className="space-y-4">
            <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Site Assets</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Site Logo</label>
                <div className={`flex items-center gap-3 p-4 border-2 border-dashed rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'border-gray-600 bg-gray-800/50'
                    : 'border-gray-300 bg-gray-50/50'
                }`}>
                  <FileImage className={`w-8 h-8 ${isDark ? 'text-gray-400' : 'text-gray-400'}`} />
                  <div>
                    <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Upload Logo</p>
                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>PNG, JPG up to 2MB</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className={`ml-auto backdrop-blur-sm ${
                      isDark
                        ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                        : 'border-gray-300 bg-white hover:bg-gray-100'
                    }`}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Favicon</label>
                <div className={`flex items-center gap-3 p-4 border-2 border-dashed rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'border-gray-600 bg-gray-800/50'
                    : 'border-gray-300 bg-gray-50/50'
                }`}>
                  <FileImage className={`w-8 h-8 ${isDark ? 'text-gray-400' : 'text-gray-400'}`} />
                  <div>
                    <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Upload Favicon</p>
                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>ICO, PNG up to 1MB</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className={`ml-auto backdrop-blur-sm ${
                      isDark
                        ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                        : 'border-gray-300 bg-white hover:bg-gray-100'
                    }`}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          className={`border-2 backdrop-blur-sm ${
            isDark
              ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
              : 'border-gray-300 bg-white hover:bg-gray-100'
          }`}
        >
          Reset to Defaults
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg backdrop-blur-sm"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </div>
  );
}
