"use client";
import { useState } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Upload, Download, FileText, Database } from 'lucide-react';

export default function ImportExportSettings() {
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
              <Upload className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            Import/Export Settings
          </CardTitle>
          <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            Import and export data for devices, news, and full database
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Import Devices</h4>
              <div className="space-y-4">
                <div className={`flex items-center gap-3 p-4 border-2 border-dashed rounded-lg backdrop-blur-sm ${
                  isDark
                    ? 'border-gray-600 bg-gray-800/50'
                    : 'border-gray-300 bg-gray-50/50'
                }`}>
                  <FileText className={`w-8 h-8 ${isDark ? 'text-gray-400' : 'text-gray-400'}`} />
                  <div>
                    <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Upload CSV/Excel file</p>
                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Supported formats: CSV, XLSX, XLS</p>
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
                    Choose File
                  </Button>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2 backdrop-blur-sm`}
                  />
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Skip duplicate entries</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2 backdrop-blur-sm`}
                  />
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Update existing records</label>
                </div>
                <Button className="gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white backdrop-blur-sm">
                  <Upload className="w-4 h-4" />
                  Start Import
                </Button>
              </div>
            </div>

            <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

            <div className="space-y-4">
              <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Export Devices</h4>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Export Format</label>
                    <Select defaultValue="csv">
                      <SelectTrigger className={`backdrop-blur-sm ${
                        isDark
                          ? 'bg-gray-800 border-gray-700 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <SelectItem value="csv" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>CSV</SelectItem>
                        <SelectItem value="excel" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Excel</SelectItem>
                        <SelectItem value="json" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>JSON</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Date Range</label>
                    <Select defaultValue="all">
                      <SelectTrigger className={`backdrop-blur-sm ${
                        isDark
                          ? 'bg-gray-800 border-gray-700 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Time</SelectItem>
                        <SelectItem value="week" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Last Week</SelectItem>
                        <SelectItem value="month" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Last Month</SelectItem>
                        <SelectItem value="year" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Last Year</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Select Fields to Export</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {['Name', 'Brand', 'Price', 'Release Date', 'Specifications', 'Images', 'Reviews'].map((field) => (
                      <div key={field} className="flex items-center space-x-2">
                        <Checkbox
                          defaultChecked
                          className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2 backdrop-blur-sm`}
                        />
                        <label className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{field}</label>
                      </div>
                    ))}
                  </div>
                </div>
                <Button
                  variant="outline"
                  className={`gap-2 border-2 backdrop-blur-sm ${
                    isDark
                      ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                      : 'border-gray-300 bg-white hover:bg-gray-100'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  Export Devices
                </Button>
              </div>
            </div>

            <Separator className={isDark ? 'bg-gray-800' : 'bg-gray-200'} />

            <div className="space-y-4">
              <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Full Database Export</h4>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    defaultChecked
                    className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2 backdrop-blur-sm`}
                  />
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Include media files</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    defaultChecked
                    className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2 backdrop-blur-sm`}
                  />
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Include user data</label>
                </div>
                <div className="space-y-2">
                  <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Export Format</label>
                  <Select defaultValue="sql">
                    <SelectTrigger className={`backdrop-blur-sm w-48 ${
                      isDark
                        ? 'bg-gray-800 border-gray-700 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                      <SelectItem value="sql" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>SQL Dump</SelectItem>
                      <SelectItem value="json" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>JSON</SelectItem>
                      <SelectItem value="csv" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>CSV Bundle</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="outline"
                  className={`gap-2 border-2 backdrop-blur-sm ${
                    isDark
                      ? 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                      : 'border-gray-300 bg-white hover:bg-gray-100'
                  }`}
                >
                  <Database className="w-4 h-4" />
                  Export Full Database
                </Button>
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
