'use client';

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Prism from 'prismjs';
import 'prismjs/components/prism-json';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, CheckCircle, XCircle, Loader2, RefreshCw, Code, Download, Copy, Database, Layers, Zap, Activity, AlertTriangle } from 'lucide-react';
import { toast } from 'react-toastify';
import { ScrapingTypeConfig } from './types';

// JSONViewer Component with PrismJS highlighting
interface JSONViewerProps {
  data: any;
  isDark: boolean;
}

const JSONViewer: React.FC<JSONViewerProps> = ({ data, isDark }) => {
  const jsonString = JSON.stringify(data, null, 2);

  // Use PrismJS to highlight the JSON
  const highlightedCode = Prism.highlight(jsonString, Prism.languages.json, 'json');

  return (
    <div className={`relative ${isDark ? 'dark' : ''}`}>
      <pre className={`overflow-auto max-h-96 rounded-lg ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <code
          className="language-json block p-4 text-sm font-mono leading-relaxed"
          dangerouslySetInnerHTML={{ __html: highlightedCode }}
        />
      </pre>
    </div>
  );
};

// Helper functions
const calculateObjectDepth = (obj: unknown): number => {
  const getDepth = (obj: unknown, depth = 0): number => {
    if (typeof obj !== 'object' || obj === null) return depth;
    if (Array.isArray(obj)) {
      return Math.max(...obj.map(item => getDepth(item, depth + 1)), depth);
    }
    return Math.max(...Object.values(obj as Record<string, unknown>).map(value => getDepth(value, depth + 1)), depth);
  };
  return getDepth(obj);
};

const getLineCount = (data: unknown): number => {
  return JSON.stringify(data, null, 2).split('\n').length;
};

const getDataTypeLabel = (data: unknown): string => {
  if (Array.isArray(data)) {
    return `${data.length} items`;
  }
  if (typeof data === 'object' && data !== null) {
    const keys = Object.keys(data as Record<string, unknown>);
    return `${keys.length} properties`;
  }
  return typeof data;
};

const downloadJSON = (data: unknown, filename: string): void => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// MetricCard Component
interface MetricCardProps {
  label: string;
  value: string | number;
  icon: any;
  variant: 'success' | 'blue' | 'purple' | 'amber' | 'destructive';
}

function MetricCard({ label, value, icon: Icon, variant }: MetricCardProps) {
  const variantStyles = {
    success: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    amber: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    destructive: 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  };

  return (
    <div className={`p-3 rounded-lg border ${variantStyles[variant]}`}>
      <div className="flex items-center justify-between mb-1.5">
        <Icon className="h-4 w-4 opacity-80" />
        <Badge variant="outline" className="text-[10px] h-5 px-1.5">
          {label}
        </Badge>
      </div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}

interface QuickTestSectionProps {
  isDark: boolean;
  selectedScrapingType: ScrapingTypeConfig;
  singleDeviceTestId: string;
  setSingleDeviceTestId: (id: string) => void;
  isTestingDevice: boolean;
  isRunning: boolean;
  handleTestSingleDevice: () => void;
  testResult: {
    success: boolean;
    message: string;
    data?: any;
    timestamp: Date;
    type?: string;
    typeLabel?: string;
    testId?: number;
  } | null;
  showApiDataDialog: boolean;
  setShowApiDataDialog: (show: boolean) => void;
}

const QuickTestSection: React.FC<QuickTestSectionProps> = ({
  isDark,
  selectedScrapingType,
  singleDeviceTestId,
  setSingleDeviceTestId,
  isTestingDevice,
  isRunning,
  handleTestSingleDevice,
  testResult,
  showApiDataDialog,
  setShowApiDataDialog
}) => {
  const testPlaceholder = useMemo(() =>
    `Test ${selectedScrapingType.label.toLowerCase().slice(0, -1)} ID`,
    [selectedScrapingType.label]
  );

  return (
    <div className="space-y-3 pt-2">
      <Label className="text-sm font-semibold flex items-center gap-2">
        <FileText className="h-4 w-4" />
        Single Item Test
      </Label>
      <div className="flex gap-2">
        <Input
          type="number"
          placeholder={testPlaceholder}
          value={singleDeviceTestId}
          onChange={(e) => setSingleDeviceTestId(e.target.value)}
          disabled={isRunning || isTestingDevice}
          className="flex-1 rounded-lg h-11"
        />
        <Button
          variant="secondary"
          onClick={handleTestSingleDevice}
          disabled={isTestingDevice || isRunning}
          className="shrink-0 h-11 px-6 rounded-lg"
        >
          {isTestingDevice ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Testing...
            </>
          ) : (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              Test
            </>
          )}
        </Button>
      </div>

      {/* MODERN TEST RESULT DISPLAY */}
      <AnimatePresence mode="wait">
        {isTestingDevice ? (
          <motion.div
            key="testing-state"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="mt-6"
          >
            <Card className="border border-blue-200/50 dark:border-blue-800/30 bg-gradient-to-br from-blue-50/50 to-white dark:from-gray-900/50 dark:to-gray-900 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  {/* Animated Icon */}
                  <motion.div
                    className="relative flex-shrink-0"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  >
                    <div className="relative w-10 h-10">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full blur-sm opacity-30" />
                      <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-600 to-blue-500 rounded-full">
                        <Loader2 className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  </motion.div>

                  <div className="flex-1 space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                          <span>Testing Connection</span>
                          <motion.span
                            className="inline-flex items-center"
                            animate={{ opacity: [0.4, 1, 0.4] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          >
                            <span className="w-1 h-1 bg-blue-500 rounded-full mx-0.5" />
                            <span className="w-1 h-1 bg-blue-500 rounded-full mx-0.5" />
                            <span className="w-1 h-1 bg-blue-500 rounded-full mx-0.5" />
                          </motion.span>
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                          Validating {selectedScrapingType.label} configuration
                        </p>
                      </div>
                      <Badge variant="outline" className="font-mono text-xs border-blue-200 dark:border-blue-800">
                        {singleDeviceTestId.substring(0, 8)}
                      </Badge>
                    </div>

                    {/* Progress Visualization */}
                    <div className="space-y-3">
                      {/* Progress Bar */}
                      <div className="overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800 h-2">
                        <motion.div
                          className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
                          initial={{ width: "0%" }}
                          animate={{ width: "65%" }}
                          transition={{ duration: 1.5, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
                        />
                      </div>

                      {/* Status Indicators */}
                      <div className="grid grid-cols-3 gap-3">
                        {['Connection', 'Authentication', 'Data Extraction'].map((step, index) => (
                          <motion.div
                            key={step}
                            className="text-center"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <div className="relative mx-auto w-6 h-6 mb-1.5">
                              <div className="absolute inset-0 bg-blue-100 dark:bg-blue-900/30 rounded-full" />
                              <motion.div
                                className="absolute inset-1 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full"
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 1.5, delay: index * 0.3, repeat: Infinity }}
                              />
                            </div>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{step}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Detailed Status */}
                    <div className="pt-3 border-t border-gray-200 dark:border-gray-800">
                      <div className="flex items-center justify-between text-sm">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                            <span className="text-gray-600 dark:text-gray-400">Current Operation:</span>
                            <span className="font-medium text-gray-900 dark:text-white">
                              Fetching {selectedScrapingType.label.toLowerCase()} metadata...
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />
                            <span className="text-gray-600 dark:text-gray-400">Estimated Time:</span>
                            <span className="font-medium text-gray-900 dark:text-white">~2-5 seconds</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-xs text-gray-500 dark:text-gray-400">Started</div>
                          <div className="font-mono text-sm font-medium text-gray-900 dark:text-white">
                            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : testResult ? (
          <motion.div
            key="test-result"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="mt-6"
          >
            <Card className={`
              border shadow-md overflow-hidden
              ${testResult.success
                ? 'border-emerald-200/50 dark:border-emerald-800/30 bg-gradient-to-br from-emerald-50/30 to-white dark:from-gray-900/50 dark:to-gray-900'
                : 'border-rose-200/50 dark:border-rose-800/30 bg-gradient-to-br from-rose-50/30 to-white dark:from-gray-900/50 dark:to-gray-900'
              }
            `}>
              {/* Result Header */}
              <div className={`
                px-5 py-4 border-b
                ${testResult.success
                  ? 'bg-gradient-to-r from-emerald-50 to-emerald-100/50 dark:from-emerald-900/20 dark:to-emerald-900/10 border-emerald-100 dark:border-emerald-800/20'
                  : 'bg-gradient-to-r from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-900/10 border-rose-100 dark:border-rose-800/20'
                }
              `}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`
                      w-10 h-10 rounded-lg flex items-center justify-center
                      ${testResult.success
                        ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400'
                      }
                    `}>
                      {testResult.success ? (
                        <CheckCircle className="h-6 w-6" />
                      ) : (
                        <XCircle className="h-6 w-6" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {testResult.success ? 'Test Completed Successfully' : 'Test Failed'}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {testResult.timestamp.toLocaleDateString()} • {testResult.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  <Badge
    variant="outline"
    className={`
      text-xs
      ${testResult.success
        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
        : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-300'
      }
    `}
  >
    {testResult.success ? 'PASS' : 'FAIL'}
  </Badge>
                </div>
              </div>

              <CardContent className="p-5">
                {/* Summary */}
                <motion.div
                  className="mb-5"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 0.94] }}
                >
                  <motion.div
                    className="flex items-center justify-between mb-3"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1, duration: 0.3 }}
                  >
                    <h5 className="font-medium text-gray-700 dark:text-gray-300">Test Summary</h5>
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2, duration: 0.3, type: "spring", stiffness: 200 }}
                    >
                      <Badge variant="outline" className="text-xs border-gray-300 dark:border-gray-700">
                        {testResult.typeLabel || testResult.type}
                      </Badge>
                    </motion.div>
                  </motion.div>
                  <motion.p
                    className="text-gray-600 dark:text-gray-400 leading-relaxed"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.3 }}
                  >
                    {testResult.message}
                  </motion.p>
                </motion.div>

                {/* Metrics Grid */}
                {testResult.data && (
                  <motion.div
                    className="space-y-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.4, ease: [0.25, 0.1, 0.25, 0.94] }}
                  >
                    <motion.h5
                      className="font-medium text-gray-700 dark:text-gray-300"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5, duration: 0.3 }}
                    >
                      Performance Metrics
                    </motion.h5>
                    <motion.div
                      className="grid grid-cols-2 md:grid-cols-4 gap-3"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.6, duration: 0.4, ease: [0.25, 0.1, 0.25, 0.94] }}
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7, duration: 0.3 }}
                      >
                        <MetricCard
                          label="Status"
                          value={testResult.data.status || 'Unknown'}
                          icon={Activity}
                          variant={testResult.data.status === 'dry-run' ? 'blue' : 'success'}
                        />
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.75, duration: 0.3 }}
                      >
                        <MetricCard
                          label="Database"
                          value={testResult.data.savedToDatabase ? 'Synced' : 'Not Saved'}
                          icon={Database}
                          variant={testResult.data.savedToDatabase ? 'success' : 'blue'}
                        />
                      </motion.div>
                      {testResult.data.sectionsCount !== undefined && (
                        <motion.div
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.8, duration: 0.3 }}
                        >
                          <MetricCard
                            label="Sections"
                            value={testResult.data.sectionsCount}
                            icon={Layers}
                            variant="purple"
                          />
                        </motion.div>
                      )}
                      {testResult.data.featuresCount !== undefined && (
                        <motion.div
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.85, duration: 0.3 }}
                        >
                          <MetricCard
                            label="Features"
                            value={testResult.data.featuresCount}
                            icon={Zap}
                            variant="amber"
                          />
                        </motion.div>
                      )}
                    </motion.div>

                    {/* Warning for missing or zero sections */}
                    {(testResult.data.sectionsCount === undefined || testResult.data.sectionsCount === 0) && (
                      <motion.div
                        className="pt-4 border-t border-gray-200 dark:border-gray-800"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.9, duration: 0.4, ease: [0.25, 0.1, 0.25, 0.94] }}
                      >
                        <Alert variant="destructive">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            <strong>Data tidak tersedia:</strong> {testResult.data.sectionsCount === undefined
                              ? 'Section data tidak ditemukan dalam respons API'
                              : 'Section count adalah 0 - tidak ada data yang dapat di-scrape'}
                          </AlertDescription>
                        </Alert>
                      </motion.div>
                    )}

                    {/* Device Info */}
                    {testResult.data.name && (
                      <motion.div
                        className="pt-4 border-t border-gray-200 dark:border-gray-800"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.9, duration: 0.4, ease: [0.25, 0.1, 0.25, 0.94] }}
                      >
                        <div className="flex items-center justify-between">
                          <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 1.0, duration: 0.3 }}
                          >
                            <p className="text-sm text-gray-500 dark:text-gray-400">{selectedScrapingType.label} Name</p>
                            <p className="font-medium text-gray-900 dark:text-white">{testResult.data.name}</p>
                          </motion.div>
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 1.1, duration: 0.3, type: "spring", stiffness: 200 }}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setShowApiDataDialog(true)}
                              className="gap-2"
                            >
                              <Code className="h-3.5 w-3.5" />
                              View API Response
                            </Button>
                          </motion.div>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* Action Buttons */}
                <motion.div
                  className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200 dark:border-gray-800"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2, duration: 0.4, ease: [0.25, 0.1, 0.25, 0.94] }}
                >
                  <motion.div
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.3, duration: 0.3 }}
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => {
                        if (testResult?.testId) {
                          setSingleDeviceTestId(testResult.testId.toString());
                          handleTestSingleDevice();
                        }
                      }}
                      disabled={isTestingDevice || isRunning}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Test Again
                    </Button>
                  </motion.div>
                  {testResult.success && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 1.4, duration: 0.3, type: "spring", stiffness: 200 }}
                    >
                      <Button size="sm" className="gap-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Proceed to Scraping
                      </Button>
                    </motion.div>
                  )}
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* API DATA DIALOG - MODERN PROFESSIONAL */}
      <Dialog open={showApiDataDialog} onOpenChange={setShowApiDataDialog}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0">
          <div className={`flex flex-col h-full ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
            {/* HEADER SECTION */}
            <div className={`px-6 py-4 border-b ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <DialogHeader className="sr-only">
                <DialogTitle>API Response Data</DialogTitle>
              </DialogHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-900/30' : 'bg-blue-50'}`}>
                    <FileText className={`h-5 w-5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                  </div>
                  <div>
                    <h2 className="font-semibold text-lg">
                      API Response Data
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-sm px-2 py-0.5 rounded-full ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                        {testResult?.typeLabel}
                      </span>
                      <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        ID: {testResult?.testId}
                      </span>
                      {testResult?.timestamp && (
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          • {new Date(testResult.timestamp).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={testResult?.success ? 'default' : 'destructive'}>
                    {testResult?.success ? 'success' : 'failed'}
                  </Badge>
                </div>
              </div>
            </div>

            {/* CONTENT SECTION */}
            <div className="flex-1 overflow-hidden p-6">
              <div className="flex flex-col h-full">
                {/* DATA SUMMARY BAR */}
                {testResult?.data && (
                  <div className={`mb-4 p-3 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-white border border-gray-200'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Database className={`h-4 w-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                          <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Data Size: {JSON.stringify(testResult.data).length} characters
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Layers className={`h-4 w-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                          <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Depth: {calculateObjectDepth(testResult.data)} levels
                          </span>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500">
                        {getDataTypeLabel(testResult.data)}
                      </div>
                    </div>
                  </div>
                )}

                {/* DATA VISUALIZATION AREA */}
                <div className="flex-1 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                  {testResult?.data ? (
                    <div className="relative h-full">
                      <JSONViewer data={testResult.data} isDark={isDark} />

                      {/* FLOATING ACTIONS */}
                      <div className="absolute top-4 right-4 flex flex-col gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="shadow-lg backdrop-blur-sm"
                          onClick={() => {
                            if (testResult?.data) {
                              navigator.clipboard.writeText(JSON.stringify(testResult.data, null, 2));
                              toast.success('JSON copied to clipboard');
                            }
                          }}
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          Copy
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="shadow-lg backdrop-blur-sm"
                          onClick={() => downloadJSON(testResult.data, `api-response-${testResult.testId}.json`)}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center p-8">
                      <div className={`p-4 rounded-full ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                        <FileText className={`h-12 w-12 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
                      </div>
                      <h3 className="mt-4 text-lg font-medium">No Data Available</h3>
                      <p className={`mt-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        No API response data was recorded for this test.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* FOOTER SECTION */}
            <div className={`px-6 py-4 border-t ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isDark ? 'bg-green-500' : 'bg-green-600'}`} />
                    <span className="text-xs text-gray-500">Valid JSON</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowApiDataDialog(false)}
                    className="px-6"
                  >
                    Close
                  </Button>
                  <Button
                    onClick={() => {
                      if (testResult?.data) {
                        // Action for analyzing data
                        toast.info('Data analysis initiated');
                      }
                    }}
                    className="px-6"
                  >
                    Analyze Data
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QuickTestSection;