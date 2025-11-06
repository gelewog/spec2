"use client";
import { useState } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Database, Download, RefreshCw } from 'lucide-react';

export default function BackupSettings() {
  const { isDark } = useTheme();
  const [saving, setSaving] = useState(false);
  const [backupRunning, setBackupRunning] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSaving(false);
  };

  const handleManualBackup = async () => {
    setBackupRunning(true);
    await new Promise(resolve => setTimeout(resolve, 3000));
    setBackupRunning(false);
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
              <Database className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            Backup Settings
          </CardTitle>
          <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            Configure automatic backups and restore options
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Auto Backup Frequency</label>
              <Select defaultValue="daily">
                <SelectTrigger className={`backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <SelectItem value="hourly" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Hourly</SelectItem>
                  <SelectItem value="daily" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Daily</SelectItem>
                  <SelectItem value="weekly" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Weekly</SelectItem>
                  <SelectItem value="monthly" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Retention Count</label>
              <Select defaultValue="7">
                <SelectTrigger className={`backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <SelectItem value="3" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>3 backups</SelectItem>
                  <SelectItem value="7" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>7 backups</SelectItem>
                  <SelectItem value="14" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>14 backups</SelectItem>
                  <SelectItem value="30" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>30 backups</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Backup Location</label>
              <Select defaultValue="local">
                <SelectTrigger className={`backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <SelectItem value="local" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Local Storage</SelectItem>
                  <SelectItem value="cloud" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Cloud Storage</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

          <div className="space-y-4">
            <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Backup Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={`p-4 rounded-lg backdrop-blur-sm ${
                isDark
                  ? 'bg-gray-800/50 border border-gray-700'
                  : 'bg-gray-50/50 border border-gray-200'
              }`}>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Last Backup</div>
                <div className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>2025-11-01 10:00:00</div>
              </div>
              <div className={`p-4 rounded-lg backdrop-blur-sm ${
                isDark
                  ? 'bg-gray-800/50 border border-gray-700'
                  : 'bg-gray-50/50 border border-gray-200'
              }`}>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Backup Size</div>
                <div className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>2.4 GB</div>
              </div>
            </div>
          </div>

          <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

          <div className="space-y-4">
            <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Manual Actions</h4>
            <div className="flex gap-3">
              <Button
                onClick={handleManualBackup}
                disabled={backupRunning}
                className="gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white backdrop-blur-sm"
              >
                {backupRunning ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Database className="w-4 h-4" />
                )}
                {backupRunning ? 'Creating Backup...' : 'Create Manual Backup'}
              </Button>
              <Button
                variant="outline"
                className={`gap-2 border-2 backdrop-blur-sm ${
                  isDark
                    ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                    : 'border-gray-300 bg-white hover:bg-gray-100'
                }`}
              >
                <Download className="w-4 h-4" />
                Download Latest Backup
              </Button>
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
