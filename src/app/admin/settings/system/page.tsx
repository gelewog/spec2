"use client";
import { useState } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Monitor, Cpu, HardDrive, Activity, RefreshCw } from 'lucide-react';

export default function SystemSettings() {
  const { isDark } = useTheme();
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSaving(false);
  };

  const systemInfo = {
    version: "1.2.3",
    phpVersion: "8.2.0",
    database: "MySQL 8.0.34",
    server: "Apache 2.4.54",
    uptime: "7 days, 14 hours",
    memory: "512 MB / 1 GB",
    disk: "45 GB / 100 GB"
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
              <Monitor className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            System Settings
          </CardTitle>
          <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            System information and maintenance settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>System Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className={`flex justify-between items-center p-3 rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800/50 border border-gray-700'
                    : 'bg-gray-50/50 border border-gray-200'
                }`}>
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Version</span>
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{systemInfo.version}</span>
                </div>
                <div className={`flex justify-between items-center p-3 rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800/50 border border-gray-700'
                    : 'bg-gray-50/50 border border-gray-200'
                }`}>
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>PHP Version</span>
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{systemInfo.phpVersion}</span>
                </div>
                <div className={`flex justify-between items-center p-3 rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800/50 border border-gray-700'
                    : 'bg-gray-50/50 border border-gray-200'
                }`}>
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Database</span>
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{systemInfo.database}</span>
                </div>
                <div className={`flex justify-between items-center p-3 rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800/50 border border-gray-700'
                    : 'bg-gray-50/50 border border-gray-200'
                }`}>
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Web Server</span>
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{systemInfo.server}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className={`flex justify-between items-center p-3 rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800/50 border border-gray-700'
                    : 'bg-gray-50/50 border border-gray-200'
                }`}>
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Uptime</span>
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{systemInfo.uptime}</span>
                </div>
                <div className={`flex justify-between items-center p-3 rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800/50 border border-gray-700'
                    : 'bg-gray-50/50 border border-gray-200'
                }`}>
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Memory Usage</span>
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{systemInfo.memory}</span>
                </div>
                <div className={`flex justify-between items-center p-3 rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800/50 border border-gray-700'
                    : 'bg-gray-50/50 border border-gray-200'
                }`}>
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Disk Usage</span>
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{systemInfo.disk}</span>
                </div>
                <div className={`flex justify-between items-center p-3 rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800/50 border border-gray-700'
                    : 'bg-gray-50/50 border border-gray-200'
                }`}>
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Status</span>
                  <span className="text-sm text-green-600 font-medium">Online</span>
                </div>
              </div>
            </div>
          </div>

          <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

          <div className="space-y-4">
            <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Maintenance</h4>
            <div className="space-y-4">
              <div className={`flex items-center justify-between p-4 rounded-lg backdrop-blur-sm ${
                isDark
                  ? 'border border-gray-700 bg-gray-800/30'
                  : 'border border-gray-200 bg-gray-50/50'
              }`}>
                <div>
                  <div className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Clear Cache</div>
                  <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Clear all cached data to improve performance</div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className={`gap-2 backdrop-blur-sm ${
                    isDark
                      ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                      : 'border-gray-300 bg-white hover:bg-gray-100'
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                  Clear Cache
                </Button>
              </div>
              <div className={`flex items-center justify-between p-4 rounded-lg backdrop-blur-sm ${
                isDark
                  ? 'border border-gray-700 bg-gray-800/30'
                  : 'border border-gray-200 bg-gray-50/50'
              }`}>
                <div>
                  <div className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Optimize Database</div>
                  <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Optimize database tables for better performance</div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className={`gap-2 backdrop-blur-sm ${
                    isDark
                      ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                      : 'border-gray-300 bg-white hover:bg-gray-100'
                  }`}
                >
                  <Activity className="w-4 h-4" />
                  Optimize
                </Button>
              </div>
              <div className={`flex items-center justify-between p-4 rounded-lg backdrop-blur-sm ${
                isDark
                  ? 'border border-gray-700 bg-gray-800/30'
                  : 'border border-gray-200 bg-gray-50/50'
              }`}>
                <div>
                  <div className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Rebuild Search Index</div>
                  <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Rebuild search index for better search results</div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className={`gap-2 backdrop-blur-sm ${
                    isDark
                      ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                      : 'border-gray-300 bg-white hover:bg-gray-100'
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                  Rebuild
                </Button>
              </div>
            </div>
          </div>

          <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

          <div className="space-y-4">
            <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>System Configuration</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Timezone</label>
                <Select defaultValue="asia-bangkok">
                  <SelectTrigger className={`backdrop-blur-sm ${
                    isDark
                      ? 'bg-gray-800 border-gray-700 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <SelectItem value="utc" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>UTC</SelectItem>
                    <SelectItem value="asia-bangkok" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Asia/Bangkok</SelectItem>
                    <SelectItem value="america-new_york" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>America/New York</SelectItem>
                    <SelectItem value="europe-london" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Europe/London</SelectItem>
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
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Max Upload Size</label>
                <Input
                  type="number"
                  defaultValue="50"
                  className={`backdrop-blur-sm ${
                    isDark
                      ? 'bg-gray-800 border-gray-700 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>MB</p>
              </div>
              <div className="space-y-2">
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Session Timeout</label>
                <Input
                  type="number"
                  defaultValue="1440"
                  className={`backdrop-blur-sm ${
                    isDark
                      ? 'bg-gray-800 border-gray-700 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Minutes</p>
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
