'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Play, Zap, Wrench, Clock, Activity, Shield, Key, Globe, Server, Database, Zap as ZapIcon, Terminal } from 'lucide-react';
import CodeBlock from '@/components/admin/CodeBlock';

// Interactive API Tester Component
const InteractiveTester = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState('');
  const [method, setMethod] = useState('GET');
  const [headers, setHeaders] = useState([
    { key: 'Content-Type', value: 'application/json', enabled: true },
    { key: 'Authorization', value: '', enabled: false }
  ]);
  const [body, setBody] = useState('');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [responseTime, setResponseTime] = useState(0);
  const [history, setHistory] = useState<any[]>([]);

  const endpoints = [
    { path: '/api/admin/stats', method: 'GET', desc: 'Dashboard Statistics' },
    { path: '/api/devices', method: 'GET', desc: 'List Devices' },
    { path: '/api/devices/[id]', method: 'GET', desc: 'Get Device by ID' },
    { path: '/api/scraper/devices', method: 'GET', desc: 'Scrape Device Data' },
    { path: '/api/admin/users', method: 'GET', desc: 'List Users' },
    { path: '/api/scraper/run', method: 'GET', desc: 'Run Scraper' },
    { path: '/api/scraper/stop', method: 'GET', desc: 'Stop Scraper' },
  ];

  const sendRequest = async () => {
    if (!selectedEndpoint) return;

    setLoading(true);
    const startTime = Date.now();

    try {
      const url = `http://localhost:3000${selectedEndpoint}`;
      const requestHeaders: any = {};

      headers.forEach(header => {
        if (header.enabled) {
          requestHeaders[header.key] = header.value;
        }
      });

      const fetchOptions: any = {
        method: method.toUpperCase(),
        headers: requestHeaders,
      };

      if (body && (method.toUpperCase() === 'POST' || method.toUpperCase() === 'PUT')) {
        fetchOptions.body = body;
      }

      const fetchResponse = await fetch(url, fetchOptions);
      const responseData = await fetchResponse.json();
      const endTime = Date.now();

      const requestLog = {
        endpoint: selectedEndpoint,
        method,
        status: fetchResponse.status,
        responseTime: endTime - startTime,
        timestamp: new Date(),
        response: responseData
      };

      setResponse(requestLog);
      setResponseTime(requestLog.responseTime);
      setHistory(prev => [requestLog, ...prev.slice(0, 9)]); // Keep 10 recent requests
    } catch (error) {
      setResponse({
        endpoint: selectedEndpoint,
        method,
        status: 0,
        responseTime: Date.now() - startTime,
        timestamp: new Date(),
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    setLoading(false);
  };

  const updateHeader = (index: number, field: string, value: any) => {
    const newHeaders = [...headers];
    newHeaders[index] = { ...newHeaders[index], [field]: value };
    setHeaders(newHeaders);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3 mb-6">
          <Wrench className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Interactive API Tester</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Endpoint
              </label>
              <select
                value={selectedEndpoint}
                onChange={(e) => {
                  setSelectedEndpoint(e.target.value);
                  const endpoint = endpoints.find(ep => ep.path === e.target.value);
                  if (endpoint) {
                    setMethod(endpoint.method);
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose an endpoint...</option>
                {endpoints.map((endpoint, index) => (
                  <option key={index} value={endpoint.path}>
                    {endpoint.method} {endpoint.path} - {endpoint.desc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                HTTP Method
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                {['GET', 'POST', 'PUT', 'DELETE'].map(method => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Request Headers
              </label>
              <div className="space-y-2">
                {headers.map((header, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={header.enabled}
                      onChange={(e) => updateHeader(index, 'enabled', e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Header Key"
                      value={header.key}
                      onChange={(e) => updateHeader(index, 'key', e.target.value)}
                      disabled={!header.enabled}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Header Value"
                      value={header.value}
                      onChange={(e) => updateHeader(index, 'value', e.target.value)}
                      disabled={!header.enabled}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ))}
              </div>
            </div>

            {(method === 'POST' || method === 'PUT') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Request Body (JSON)
                </label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder='{"key": "value"}'
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            <button
              onClick={sendRequest}
              disabled={!selectedEndpoint || loading}
              className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              <ZapIcon className="w-5 h-5" />
              <span>{loading ? 'Sending Request...' : 'Send Request'}</span>
            </button>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Activity className="w-5 h-5 text-blue-600" />
                <h3 className="font-medium text-gray-900 dark:text-white">Response</h3>
              </div>

              {response && (
                <div className="space-y-3">
                  <div className="flex items-center space-x-4 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      response.status === 200 ? 'bg-green-100 text-green-800' :
                      response.status >= 400 ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      Status: {response.status || 'Error'}
                    </span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{response.responseTime}ms</span>
                    </span>
                    <span className="text-gray-500">{response.timestamp.toLocaleTimeString()}</span>
                  </div>

                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg max-h-96 overflow-y-auto">
                    {response.error ? (
                      <div className="text-red-400">
                        <strong>Error:</strong> {response.error}
                      </div>
                    ) : (
                      <pre className="text-sm whitespace-pre-wrap">
                        {JSON.stringify(response.response, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              )}

              {!response && !loading && (
                <div className="text-gray-500 text-center py-8">
                  Send a request to see the response here
                </div>
              )}

              {loading && (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Request History */}
      {history.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3 mb-4">
            <Clock className="w-6 h-6 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Request History</h2>
          </div>

          <div className="space-y-2">
            {history.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    item.status === 200 ? 'bg-green-100 text-green-800' :
                    item.status >= 400 ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {item.method} {item.status}
                  </span>
                  <span className="text-sm font-medium">{item.endpoint}</span>
                  <span className="text-xs text-gray-500">{item.responseTime}ms</span>
                </div>
                <span className="text-xs text-gray-500">{item.timestamp.toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Environment Selector Component
const EnvironmentSelector = () => {
  const [environment, setEnvironment] = useState('development');

  const environments = [
    { id: 'development', name: 'Development', url: 'http://localhost:3000', icon: Database },
    { id: 'staging', name: 'Staging', url: 'https://api-staging.spec2.com', icon: Wrench },
    { id: 'production', name: 'Production', url: 'https://api.spec2.com', icon: Shield }
  ];

  const currentEnv = environments.find(env => env.id === environment) || environments[0];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Globe className="w-5 h-5 text-blue-600" />
          <span className="font-medium text-gray-900 dark:text-white">Environment</span>
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={environment}
            onChange={(e) => setEnvironment(e.target.value)}
            className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500"
          >
            {environments.map(env => (
              <option key={env.id} value={env.id}>{env.name}</option>
            ))}
          </select>
          <div className="flex items-center space-x-1 text-sm">
            <currentEnv.icon className="w-4 h-4 text-gray-600" />
            <span className="text-gray-600 dark:text-gray-400">{currentEnv.url}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Dynamically import Swagger UI to avoid SSR issues
const SwaggerUI = dynamic(() => import('swagger-ui-react'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  )
});

// Import swagger styles
import 'swagger-ui-react/swagger-ui.css';

export default function ApiPlaygroundPage() {
  const [swaggerSpec, setSwaggerSpec] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('swagger');
  const router = useRouter();

  useEffect(() => {
    const fetchSwaggerSpec = async () => {
      try {
        const response = await fetch('/api/docs/swagger');
        const spec = await response.json();
        setSwaggerSpec(spec);
      } catch (error) {
        console.error('Failed to load swagger spec:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSwaggerSpec();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading API Playground...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>API Playground - Spec2 Admin</title>
        <meta name="description" content="Interactive API playground with Try It Out functionality for Spec2 platform" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => router.push('/admin/docs')}
                  className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  title="Back to Documentation"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                    <Play className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">API Playground</h1>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Interactive testing environment with advanced features</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-2 rounded-lg">
                  <Zap className="w-4 h-4" />
                  <span className="text-sm font-medium">Live API</span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  http://localhost:3000
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="px-6 py-3 border-t border-gray-200 dark:border-gray-700">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('swagger')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'swagger'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Swagger UI
              </button>
              <button
                onClick={() => setActiveTab('tester')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'tester'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                API Tester
              </button>
            </nav>
          </div>
        </div>

        {/* Environment Selector */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <EnvironmentSelector />
        </div>

        {/* Main Content */}
        <div className="flex-1 px-6 py-6">
          {activeTab === 'swagger' && swaggerSpec && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Swagger UI</h2>
                <p className="text-gray-600 dark:text-gray-300">Interactive API documentation with Try It Out functionality</p>
              </div>

              <SwaggerUI
                spec={swaggerSpec}
                tryItOutEnabled={true}
                requestInterceptor={(req: any) => {
                  console.log('API Request:', req);
                  return req;
                }}
                responseInterceptor={(res: any) => {
                  console.log('API Response:', res);
                  return res;
                }}
                docExpansion="list"
                persistAuthorization={true}
                displayRequestDuration={true}
                filter={true}
                showExtensions={true}
                showCommonExtensions={true}
              />
            </div>
          )}

          {activeTab === 'tester' && (
            <InteractiveTester />
          )}
        </div>
      </div>
    </>
  );
}

// Custom styles for Swagger UI to match the design
const customStyles = `
  .swagger-ui .topbar { display: none !important; }
  .swagger-ui .info .title { color: #1f2937 !important; }
  .swagger-ui .scheme-container { background: #f9fafb !important; }
  .swagger-ui .opblock-tag { font-size: 16px !important; font-weight: 600 !important; }
  .swagger-ui .opblock { border-left: 4px solid #3b82f6 !important; }
  .swagger-ui .btn.authorize { color: #2563eb !important; border-color: #2563eb !important; }
  .swagger-ui .btn.authorize:hover { background-color: #2563eb !important; color: white !important; }
  .swagger-ui .try-out__btn { background-color: #059669 !important; border-color: #059669 !important; }
  .swagger-ui .try-out__btn:hover { background-color: #047857 !important; }
`;

// Inject custom styles
if (typeof window !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.type = "text/css";
  styleSheet.innerText = customStyles;
  document.head.appendChild(styleSheet);
}
