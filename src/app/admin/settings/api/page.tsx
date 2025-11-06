"use client";
import { useState } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Code, Key, Copy, Trash2, Plus } from 'lucide-react';

export default function APISettings() {
  const { isDark } = useTheme();
  const [saving, setSaving] = useState(false);
  const [apiKeys, setApiKeys] = useState([
    {
      id: "1",
      name: "Mobile App",
      key: "dh_api_key_1234567890abcdef",
      created: "2025-10-01",
      lastUsed: "2025-11-01"
    }
  ]);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSaving(false);
  };

  const generateApiKey = () => {
    const newKey = {
      id: Date.now().toString(),
      name: "New API Key",
      key: `dh_api_key_${Math.random().toString(36).substr(2, 16)}`,
      created: new Date().toISOString().split('T')[0],
      lastUsed: "Never"
    };
    setApiKeys(prev => [...prev, newKey]);
  };

  const deleteApiKey = (id: string) => {
    setApiKeys(prev => prev.filter(key => key.id !== id));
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
              <Code className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            API Settings
          </CardTitle>
          <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            Configure REST API access and rate limiting
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                defaultChecked
                className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2 backdrop-blur-sm`}
              />
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Enable REST API</label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                defaultChecked
                className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2 backdrop-blur-sm`}
              />
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Enable Rate Limiting</label>
            </div>
          </div>

          <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>API Keys</h4>
              <Button
                onClick={generateApiKey}
                size="sm"
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white backdrop-blur-sm"
              >
                <Plus className="w-4 h-4" />
                Generate New Key
              </Button>
            </div>

            <div className="space-y-3">
              {apiKeys.map((apiKey) => (
                <div key={apiKey.id} className={`flex items-center justify-between p-4 rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'border border-gray-700 bg-gray-800/30'
                    : 'border border-gray-200 bg-gray-50/50'
                }`}>
                  <div className="space-y-1">
                    <div className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{apiKey.name}</div>
                    <div className={`text-sm font-mono ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{apiKey.key}</div>
                    <div className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                      Created: {apiKey.created} | Last used: {apiKey.lastUsed}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className={`gap-1 backdrop-blur-sm ${
                        isDark
                          ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                          : 'border-gray-300 bg-white hover:bg-gray-100'
                      }`}
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteApiKey(apiKey.id)}
                      className={`gap-1 text-red-600 hover:text-red-700 backdrop-blur-sm ${
                        isDark
                          ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                          : 'border-gray-300 bg-white hover:bg-gray-100'
                      }`}
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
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
