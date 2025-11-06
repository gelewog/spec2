"use client";
import { useState } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Shield, Lock, Clock } from 'lucide-react';

export default function SecuritySettings() {
  const { isDark } = useTheme();
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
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
              <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            Security Settings
          </CardTitle>
          <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            Configure security and access control settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                defaultChecked
                className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2 backdrop-blur-sm`}
              />
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Force HTTPS</label>
            </div>
          </div>

          <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

          <div className="space-y-4">
            <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Login Protection</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Login Attempts Limit</label>
                <Input
                  type="number"
                  defaultValue="5"
                  className={`backdrop-blur-sm ${
                    isDark
                      ? 'bg-gray-800 border-gray-700 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
              </div>
              <div className="space-y-2">
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Lockout Duration (minutes)</label>
                <Input
                  type="number"
                  defaultValue="30"
                  className={`backdrop-blur-sm ${
                    isDark
                      ? 'bg-gray-800 border-gray-700 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
              </div>
            </div>
          </div>

          <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

          <div className="space-y-4">
            <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Two-Factor Authentication</h4>
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>2FA Requirement</label>
              <Select defaultValue="optional">
                <SelectTrigger className={`backdrop-blur-sm w-48 ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <SelectItem value="disabled" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Disabled</SelectItem>
                  <SelectItem value="optional" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Optional for users</SelectItem>
                  <SelectItem value="required" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Required for all users</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

          <div className="space-y-4">
            <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Session Management</h4>
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Session Timeout (minutes)</label>
              <Input
                type="number"
                defaultValue="60"
                className={`backdrop-blur-sm w-48 ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
          </div>

          <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

          <div className="space-y-4">
            <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>IP Restrictions</h4>
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Admin Access IP Whitelist</label>
              <Input
                placeholder="192.168.1.1, 10.0.0.1"
                className={`backdrop-blur-sm ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Comma-separated list of allowed IP addresses</p>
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
