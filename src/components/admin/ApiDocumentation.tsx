'use client';

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Code,
  FileText,
  Zap,
  Shield,
  Globe,
  ChevronRight,
  ExternalLink,
  Server,
  Settings,
  Activity,
  Users,
  Smartphone,
  Search,
  Database,
  ArrowLeft,
  Menu,
  X,
  Eye,
  Edit,
  CheckCircle,
  AlertCircle,
  Home,
  List,
  Play,
  Info,
  Lightbulb,
  Key,
  Terminal
} from 'lucide-react';
import CodeBlock from './CodeBlock';
import dynamic from 'next/dynamic';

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

interface DocSection {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  content: React.ComponentType<any>;
}

interface Endpoint {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  title: string;
  description: string;
  requiresAuth: boolean;
  parameters?: Array<{
    name: string;
    type: string;
    required: boolean;
    description: string;
    example?: string;
  }>;
  requestBody?: {
    contentType: string;
    schema: any;
    example: any;
  };
  responses: Record<string, {
    description: string;
    schema?: any;
    example?: any;
  }>;
  examples?: Array<{
    title: string;
    request: any;
    response: any;
  }>;
}

// Table of contents sections
const docSections: DocSection[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    description: 'Get started with the Spec2 API',
    icon: Home,
    content: () => <IntroductionSection />
  },
  {
    id: 'interactive-playground',
    title: 'Interactive Playground',
    description: 'Test API endpoints with interactive tools',
    icon: Play,
    content: () => <InteractivePlaygroundSection />
  },
  {
    id: 'openapi-spec',
    title: 'OpenAPI Specification',
    description: 'Complete API specification and documentation',
    icon: FileText,
    content: () => <OpenAPISpecSection />
  },
  {
    id: 'authentication',
    title: 'Authentication',
    description: 'Learn how to authenticate API requests',
    icon: Key,
    content: () => <AuthenticationSection />
  },
  {
    id: 'prisma-guide',
    title: 'Prisma Guide',
    description: 'Learn how to use Prisma for database operations',
    icon: Database,
    content: () => <PrismaGuideSection />
  },
  {
    id: 'admin-api',
    title: 'Admin API',
    description: 'Administrator endpoints for system management',
    icon: Settings,
    content: () => <AdminApiSection />
  },
  {
    id: 'devices-api',
    title: 'Devices API',
    description: 'Device information and specifications',
    icon: Smartphone,
    content: () => <DevicesApiSection />
  },
  {
    id: 'scraper-api',
    title: 'Scraper API',
    description: 'Data scraping and collection tools',
    icon: Database,
    content: () => <ScraperApiSection />
  },
  {
    id: 'errors',
    title: 'Error Handling',
    description: 'Understand error responses and troubleshooting',
    icon: AlertCircle,
    content: () => <ErrorHandlingSection />
  }
];

export default function ApiDocumentation() {
  const [activeSection, setActiveSection] = useState('introduction');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const ActiveComponent = docSections.find(section => section.id === activeSection)?.content || docSections[0].content;

  // Close sidebar on mobile when clicking a link
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={`fixed lg:static inset-y-0 left-0 z-40 w-80 bg-white dark:bg-gray-800 shadow-xl lg:shadow-none border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}>

        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Spec2 API Docs</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">Version 1.0.0</p>
            </div>
          </div>

          {/* Search */}
          <div className="mt-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search documentation..."
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-6">
          <ul className="space-y-2">
            {docSections.map((section) => {
              const Icon = section.icon;
              return (
                <li key={section.id}>
                  <button
                    onClick={() => {
                      setActiveSection(section.id);
                      setSearchQuery('');
                      if (window.innerWidth < 1024) {
                        setSidebarOpen(false);
                      }
                    }}
                    className={`w-full flex items-start space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeSection === section.id
                        ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mt-0.5 ${
                      activeSection === section.id
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-gray-500 dark:text-gray-400'
                    }`} />
                    <div className="flex-1">
                      <div className={`font-medium ${
                        activeSection === section.id
                          ? 'text-blue-700 dark:text-blue-300'
                          : 'text-gray-900 dark:text-white'
                      }`}>
                        {section.title}
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        {section.description}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* API Reference Links */}
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-600">
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">API Reference</h3>
            <div className="space-y-2">
              <a
                href="#interactive-docs"
                className="flex items-center space-x-3 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
              >
                <Play className="w-4 h-4 text-gray-500 group-hover:text-blue-600 dark:text-gray-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Interactive Playground</span>
              </a>
              <a
                href="/api/docs/swagger"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
              >
                <FileText className="w-4 h-4 text-gray-500 group-hover:text-blue-600 dark:text-gray-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">OpenAPI Specification</span>
              </a>
            </div>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:pl-0">
        <div className="max-w-4xl mx-auto px-6 py-8 lg:px-12">
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 min-h-screen">
            <div className="p-8 lg:p-12">
              <ActiveComponent />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Documentation Section Components

function InteractivePlaygroundSection() {
  const [swaggerSpec, setSwaggerSpec] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Interactive Playground</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Test Spec2 API endpoints with interactive tools. Choose between Swagger UI and our custom API tester.
        </p>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <Play className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Interactive Testing Tools</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Swagger UI</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
              Standard OpenAPI documentation with Try It Out functionality.
            </p>
            <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-300">
              <li>• Visual API exploration</li>
              <li>• Auto-generated forms</li>
              <li>• Request/response inspection</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">API Tester</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
              Advanced testing with history, environment switching, and performance metrics.
            </p>
            <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-300">
              <li>• Live request testing</li>
              <li>• Response analysis</li>
              <li>• Performance monitoring</li>
            </ul>
          </div>
        </div>

        <div className="text-center">
          <a
            href="/admin/docs/playground"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Play className="w-5 h-5" />
            <span>Open Full Playground</span>
          </a>
        </div>
      </div>

      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <Zap className="w-6 h-6 text-green-600" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Quick Start</h2>
        </div>
        <div className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className="w-5 h-5 text-green-600" />
                <span className="font-medium text-gray-900 dark:text-white">1. Authentication</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Get JWT token for authenticated endpoints
              </p>
            </div>
            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Play className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-gray-900 dark:text-white">2. Choose Endpoint</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Select API endpoint to test
              </p>
            </div>
            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Zap className="w-5 h-5 text-yellow-600" />
                <span className="font-medium text-gray-900 dark:text-white">3. Send Request</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Execute and analyze response
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Available Endpoints</h2>
          <p className="text-gray-600 dark:text-gray-300">Quick overview of testable endpoints</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">GET</span>
              <span className="font-medium text-gray-900 dark:text-white">Admin Stats</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">/api/admin/stats</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">GET</span>
              <span className="font-medium text-gray-900 dark:text-white">List Devices</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">/api/devices</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">GET</span>
              <span className="font-medium text-gray-900 dark:text-white">Scrape Device</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">/api/scraper/devices</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function OpenAPISpecSection() {
  const [swaggerSpec, setSwaggerSpec] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [activeTab, setActiveTab] = React.useState('ui');

  React.useEffect(() => {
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">OpenAPI Specification</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Complete API specification following OpenAPI 3.0 standard. View the interactive documentation or download the raw JSON specification.
        </p>
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <FileText className="w-6 h-6 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">API Specification</h2>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('ui')}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === 'ui'
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                : 'bg-white dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-500'
            }`}
          >
            Interactive UI
          </button>
          <button
            onClick={() => setActiveTab('json')}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === 'json'
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                : 'bg-white dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-500'
            }`}
          >
            Raw JSON
          </button>
          <button
            onClick={() => window.open('/api/docs/swagger')}
            className="ml-auto px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            View in New Tab
          </button>
        </div>

        {/* Content */}
        {activeTab === 'json' && swaggerSpec && (
          <div className="bg-gray-900 text-gray-100 p-6 rounded-lg max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">OpenAPI 3.0 Specification</h3>
              <button
                onClick={() => navigator.clipboard.writeText(JSON.stringify(swaggerSpec, null, 2))}
                className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Copy JSON
              </button>
            </div>
            <pre className="text-sm">
              <code>{JSON.stringify(swaggerSpec, null, 2)}</code>
            </pre>
          </div>
        )}

        {activeTab === 'ui' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 p-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Loading OpenAPI specification...</span>
              </div>
            ) : swaggerSpec ? (
              <div style={{ maxHeight: '600px', overflow: 'auto' }}>
                <SwaggerUI
                  spec={swaggerSpec}
                  docExpansion="list"
                  persistAuthorization={true}
                  filter={true}
                  showExtensions={true}
                  showCommonExtensions={true}
                />
              </div>
            ) : (
              <div className="text-center py-12 text-gray-600">
                Failed to load OpenAPI specification
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-700 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Key Features</h3>
          <ul className="space-y-2 text-gray-600 dark:text-gray-300">
            <li className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Complete endpoint documentation</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Request/response schemas</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Authentication requirements</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Interactive testing capabilities</span>
            </li>
          </ul>
        </div>

        <div className="bg-white dark:bg-gray-700 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">API Versions</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">Current Version</span>
              <code className="bg-blue-100 text-blue-800 px-2 py-1 rounded">v1.0.0</code>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">OpenAPI Version</span>
              <code className="bg-green-100 text-green-800 px-2 py-1 rounded">3.0.0</code>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">Last Updated</span>
              <span className="text-sm text-gray-500">{new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function IntroductionSection() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Introduction</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Welcome to the Spec2 API documentation. This comprehensive API provides access to device specifications,
          scraping tools, and administrative functionality for the Spec2 device catalog platform.
        </p>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 p-8 rounded-xl">
        <div className="flex items-center space-x-3 mb-4">
          <Info className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Getting Started</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">Base URL</h3>
            <code className="bg-white dark:bg-gray-600 px-3 py-1 rounded text-sm">
              https://your-domain.com/api
            </code>
          </div>
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">Content Type</h3>
            <code className="bg-white dark:bg-gray-600 px-3 py-1 rounded text-sm">
              application/json
            </code>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="text-center p-6 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
          <Settings className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Admin API</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            System management, statistics, and administrative controls.
          </p>
        </div>
        <div className="text-center p-6 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
          <Smartphone className="w-12 h-12 text-green-600 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Devices API</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Access device specifications, search, and detailed information.
          </p>
        </div>
        <div className="text-center p-6 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
          <Database className="w-12 h-12 text-purple-600 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Scraper API</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Data scraping tools for collecting device specifications.
          </p>
        </div>
      </div>
    </div>
  );
}

function PrismaGuideSection() {
  const prismaExamples = [
    {
      title: 'Create a Device',
      language: 'typescript',
      code: `import { devicesPrisma } from '@/lib/database';

const newDevice = await devicesPrisma.device.create({
  data: {
    name: 'iPhone 15 Pro',
    brand: 'Apple',
    model: 'iPhone 15 Pro',
    deviceId: 'apple_iphone_15_pro',
    specs: 'Advanced specifications...',
    imageUrl: 'https://example.com/image.jpg'
  }
});

console.log('Created device:', newDevice);`
    },
    {
      title: 'Find Devices with Filtering',
      language: 'typescript',
      code: `import { devicesPrisma } from '@/lib/database';

const devices = await devicesPrisma.device.findMany({
  where: {
    brand: 'Apple',
    model: {
      contains: 'Pro'
    }
  },
  select: {
    id: true,
    name: true,
    brand: true,
    model: true,
    createdAt: true
  },
  orderBy: {
    createdAt: 'desc'
  },
  take: 10
});

console.log('Found devices:', devices.length);`
    },
    {
      title: 'Count Devices by Brand',
      language: 'typescript',
      code: `import { devicesPrisma } from '@/lib/database';

const brandStats = await devicesPrisma.device.groupBy({
  by: ['brand'],
  _count: {
    brand: true
  },
  orderBy: {
    _count: {
      brand: 'desc'
    }
  }
});

console.log('Brand statistics:', brandStats);`
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Prisma Guide</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Learn how to use Prisma Client for database operations. Below are practical examples for common operations.
        </p>
      </div>

      <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <Database className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Using Prisma in Your Code</h2>
        </div>
        <div className="space-y-4">
          <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">Import Prisma Client</h3>
            <CodeBlock
              code={`import { devicesPrisma, websitePrisma } from '@/lib/database';`}
              language="typescript"
              showCopy={false}
            />
          </div>

          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">Available Connections</h3>
            <ul className="text-sm space-y-1 text-purple-700 dark:text-purple-300">
              <li>• <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">devicesPrisma</code> - Device specifications database</li>
              <li>• <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">websitePrisma</code> - Website data and activities</li>
            </ul>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Code Examples</h2>
        <div className="grid gap-6">
          {prismaExamples.map((example, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                <h3 className="font-semibold text-gray-900 dark:text-white">{example.title}</h3>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                    {example.language}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <CodeBlock
                  code={example.code}
                  language={example.language}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-6 rounded-lg">
        <div className="flex items-start space-x-3">
          <Lightbulb className="w-6 h-6 text-yellow-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Best Practices</h3>
            <ul className="text-yellow-700 dark:text-yellow-300 space-y-1 text-sm">
              <li>• Always handle errors when using Prisma operations</li>
              <li>• Use transactions for multiple related operations</li>
              <li>• Leverage TypeScript for better development experience</li>
              <li>• Use 'select' to optimize queries and reduce data transfer</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthenticationSection() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Authentication</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Learn how to authenticate your API requests using JWT tokens.
        </p>
      </div>

      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-6 rounded-lg">
        <div className="flex items-start space-x-3">
          <Shield className="w-6 h-6 text-yellow-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Important</h3>
            <p className="text-yellow-700 dark:text-yellow-300">
              Most admin and scraper endpoints require authentication. Always include your JWT token in the Authorization header.
            </p>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Bearer Token</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Include your JWT token in the Authorization header of your request:
        </p>

        <CodeBlock
          code='Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
          language="bash"
          title="Authorization Header"
        />
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Example Request</h2>
        <CodeBlock
          code={`curl -X GET "https://api.spec2.com/api/admin/stats" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -H "Content-Type: application/json"`}
          language="bash"
          title="cURL Example"
        />
      </div>
    </div>
  );
}

function AdminApiSection() {
  const endpoints: Endpoint[] = [
    {
      id: 'admin-stats',
      method: 'GET',
      path: '/api/admin/stats',
      title: 'Dashboard Statistics',
      description: 'Retrieve comprehensive dashboard statistics including device counts, user metrics, and trending data.',
      requiresAuth: true,
      responses: {
        '200': {
          description: 'Statistics retrieved successfully',
          example: {
            success: true,
            data: {
              totalDevices: { current: 1200, previous: 1150, change: 4.35 },
              totalBrands: { current: 45, previous: 42, change: 7.14 },
              popularDevices: [
                { id: 'iphone-16', name: 'iPhone 16', views: 1250, trend: 'up' }
              ]
            }
          }
        },
        '401': {
          description: 'Unauthorized - Authentication required'
        },
        '500': {
          description: 'Internal server error'
        }
      }
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Admin API</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Administrative endpoints for system management, statistics, and monitoring.
        </p>
      </div>

      <div className="space-y-6">
        {endpoints.map(endpoint => (
          <ApiEndpointCard key={endpoint.id} endpoint={endpoint} />
        ))}
      </div>
    </div>
  );
}

function DevicesApiSection() {
  const endpoints: Endpoint[] = [
    {
      id: 'devices-list',
      method: 'GET',
      path: '/api/devices',
      title: 'List Devices',
      description: 'Retrieve a paginated list of devices with optional sorting and filtering.',
      requiresAuth: false,
      parameters: [
        {
          name: 'limit',
          type: 'integer',
          required: false,
          description: 'Number of devices to retrieve (1-100)',
          example: '10'
        },
        {
          name: 'sortBy',
          type: 'string',
          required: false,
          description: 'Field to sort by',
          example: 'name'
        },
        {
          name: 'sortOrder',
          type: 'string',
          required: false,
          description: 'Sort order (asc or desc)',
          example: 'desc'
        }
      ],
      responses: {
        '200': {
          description: 'Devices retrieved successfully',
          example: {
            success: true,
            devices: [
              {
                id: '550e8400-e29b-41d4-a716-446655440000',
                name: 'iPhone 15 Pro',
                brand: 'Apple',
                model: 'iPhone 15 Pro',
                deviceId: 'apple_iphone_15_pro',
                createdAt: '2024-01-15T10:30:00Z',
                updatedAt: '2024-01-15T10:30:00Z'
              }
            ],
            count: 1
          }
        },
        '400': {
          description: 'Invalid query parameters'
        },
        '500': {
          description: 'Internal server error'
        }
      }
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Devices API</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Access device specifications, search devices, and get detailed information.
        </p>
      </div>

      <div className="space-y-6">
        {endpoints.map(endpoint => (
          <ApiEndpointCard key={endpoint.id} endpoint={endpoint} />
        ))}
      </div>
    </div>
  );
}

function ScraperApiSection() {
  const endpoints: Endpoint[] = [
    {
      id: 'scraper-devices',
      method: 'GET',
      path: '/api/scraper/devices',
      title: 'Scrape Device Data',
      description: 'Scrape device specifications from external sources and optionally save to database.',
      requiresAuth: true,
      parameters: [
        {
          name: 'deviceId',
          type: 'string',
          required: false,
          description: 'Device identifier from phonedb.net',
          example: '7750'
        },
        {
          name: 'saveToDatabase',
          type: 'boolean',
          required: false,
          description: 'Whether to save scraped data to database',
          example: 'true'
        }
      ],
      responses: {
        '200': {
          description: 'Device scraping completed successfully',
          example: {
            success: true,
            message: 'Device specifications scraping completed successfully',
            data: {
              deviceId: '7750',
              deviceName: 'iPhone 15 Pro',
              featuresCount: 8,
              sectionsCount: 15,
              savedToDatabase: true
            }
          }
        },
        '500': {
          description: 'Scraping failed'
        }
      }
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Scraper API</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Data scraping tools for collecting device specifications from external sources.
        </p>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-6 rounded-lg mb-6">
        <div className="flex items-start space-x-3">
          <Info className="w-6 h-6 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Scraper Capabilities</h3>
            <ul className="text-blue-700 dark:text-blue-300 space-y-1 text-sm">
              <li>• Extract device specifications from phonedb.net</li>
              <li>• Parse complex HTML tables and sections</li>
              <li>• Save to database or return JSON/CSV data</li>
              <li>• Handle image URLs and feature icons</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {endpoints.map(endpoint => (
          <ApiEndpointCard key={endpoint.id} endpoint={endpoint} />
        ))}
      </div>
    </div>
  );
}

function ErrorHandlingSection() {
  const errorCodes = [
    { code: '200', description: 'Success - Request completed successfully', type: 'success' },
    { code: '400', description: 'Bad Request - Invalid parameters or request body', type: 'error' },
    { code: '401', description: 'Unauthorized - Authentication required or failed', type: 'error' },
    { code: '403', description: 'Forbidden - Insufficient permissions', type: 'error' },
    { code: '404', description: 'Not Found - Resource does not exist', type: 'error' },
    { code: '429', description: 'Too Many Requests - Rate limit exceeded', type: 'warning' },
    { code: '500', description: 'Internal Server Error - Server encountered an error', type: 'error' }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Error Handling</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Understand error responses and how to handle API errors gracefully.
        </p>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">HTTP Status Codes</h2>
        <div className="grid gap-4">
          {errorCodes.map(error => (
            <div
              key={error.code}
              className={`p-4 rounded-lg border ${
                error.type === 'success'
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                  : error.type === 'warning'
                  ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                  : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {error.type === 'success' && <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />}
                  {error.type === 'warning' && <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />}
                  {error.type === 'error' && <X className="w-5 h-5 text-red-600 dark:text-red-400" />}
                  <code className="text-lg font-mono font-bold">{error.code}</code>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {error.type.charAt(0).toUpperCase() + error.type.slice(1)}
                </span>
              </div>
              <p className="text-gray-700 dark:text-gray-300 mt-2">{error.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Error Response Format</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          All error responses follow a consistent format:
        </p>

        <div className="bg-gray-900 dark:bg-gray-800 text-gray-100 p-6 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Error Response Schema</span>
            <button className="text-blue-400 hover:text-blue-300 text-sm">Copy</button>
          </div>
          <pre className="text-sm overflow-x-auto">
            <code>{JSON.stringify({
              success: false,
              message: "Error description",
              error: "Error code or details",
              timestamp: "2024-01-15T10:30:00Z"
            }, null, 2)}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}

function ApiEndpointCard({ endpoint }: { endpoint: Endpoint }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <span className={`px-3 py-1 rounded text-sm font-mono font-semibold ${
              endpoint.method === 'GET' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
              endpoint.method === 'POST' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
              endpoint.method === 'PUT' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
              'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
            }`}>
              {endpoint.method}
            </span>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">{endpoint.title}</h3>
              <code className="text-sm text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-600 px-2 py-1 rounded">
                {endpoint.path}
              </code>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {endpoint.requiresAuth && (
              <div className="flex items-center space-x-1">
                <Shield className="w-4 h-4 text-orange-500" />
                <span className="text-xs text-orange-600 dark:text-orange-400">Auth required</span>
              </div>
            )}
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
            >
              <ChevronRight className={`w-5 h-5 transform transition-transform ${
                expanded ? 'rotate-90' : ''
              }`} />
            </button>
          </div>
        </div>

        <p className="text-gray-600 dark:text-gray-300 mt-3 mb-4">{endpoint.description}</p>

        {/* Parameters */}
        {endpoint.parameters && endpoint.parameters.length > 0 && (
          <div className="mt-4">
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Parameters</h4>
            <div className="space-y-2">
              {endpoint.parameters.map(param => (
                <div key={param.name} className="flex items-center space-x-4 text-sm">
                  <code className="bg-gray-100 dark:bg-gray-600 px-2 py-1 rounded">{param.name}</code>
                  <span className={`px-2 py-1 rounded text-xs ${
                    param.type === 'string' ? 'bg-blue-100 text-blue-800' :
                    param.type === 'integer' ? 'bg-green-100 text-green-800' :
                    param.type === 'boolean' ? 'bg-purple-100 text-purple-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {param.type}
                  </span>
                  {param.required && (
                    <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs">Required</span>
                  )}
                  <span className="flex-1 text-gray-600 dark:text-gray-400">{param.description}</span>
                  {param.example && (
                    <span className="text-gray-500 text-xs">Example: {param.example}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {expanded && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
            {/* Request Body */}
            {endpoint.requestBody && (
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 dark:text-white mb-3">Request Body</h4>
                <div className="bg-gray-900 dark:bg-gray-800 text-gray-100 p-4 rounded-lg">
                  <div className="mb-2">
                    <span className="text-sm font-medium text-gray-400">Content-Type:</span>
                    <code className="ml-2">{endpoint.requestBody.contentType}</code>
                  </div>
                  <pre className="text-sm overflow-x-auto">
                    <code>{JSON.stringify(endpoint.requestBody.example, null, 2)}</code>
                  </pre>
                </div>
              </div>
            )}

            {/* Responses */}
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-3">Responses</h4>
              <div className="space-y-4">
                {Object.entries(endpoint.responses).map(([code, response]) => (
                  <div key={code} className="border border-gray-300 dark:border-gray-500 rounded-lg">
                    <div className={`px-4 py-3 border-b border-gray-300 dark:border-gray-500 flex items-center ${
                      code === '200'
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200'
                        : code.startsWith('4') || code.startsWith('5')
                        ? 'bg-red-50 dark:bg-red-900/20 border-red-200'
                        : 'bg-gray-50 dark:bg-gray-700'
                    }`}>
                      <code className="text-lg font-mono font-bold">{code}</code>
                      <span className="ml-3 text-sm">{response.description}</span>
                    </div>
                    {response.example && (
                      <div className="p-4">
                        <pre className="text-xs bg-gray-900 dark:bg-gray-800 text-gray-100 p-3 rounded overflow-x-auto">
                          <code>{JSON.stringify(response.example, null, 2)}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Examples */}
            {endpoint.examples && endpoint.examples.length > 0 && (
              <div className="mt-6">
                <h4 className="font-medium text-gray-900 dark:text-white mb-3">Examples</h4>
                <div className="space-y-4">
                  {endpoint.examples.map((example, index) => (
                    <div key={index} className="border border-gray-300 dark:border-gray-500 rounded-lg">
                      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-300 dark:border-gray-500">
                        <h5 className="font-medium">{example.title}</h5>
                      </div>
                      <div className="p-4 space-y-4">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Request</div>
                          <pre className="text-xs bg-gray-900 dark:bg-gray-800 text-gray-100 p-3 rounded overflow-x-auto">
                            <code>{JSON.stringify(example.request, null, 2)}</code>
                          </pre>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Response</div>
                          <pre className="text-xs bg-gray-900 dark:bg-gray-800 text-gray-100 p-3 rounded overflow-x-auto">
                            <code>{JSON.stringify(example.response, null, 2)}</code>
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
