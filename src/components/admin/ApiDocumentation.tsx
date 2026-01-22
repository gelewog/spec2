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
  responses: Record<string, {
    description: string;
    example?: any;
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
    title: 'Scraper System',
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Scraper System Documentation</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Comprehensive data scraping tools for collecting device specifications from external sources with advanced dashboard features.
        </p>
      </div>

      {/* Dashboard Overview */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <Database className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Dashboard Features</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Real-time Scraping</h3>
            <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-300">
              <li>• Live device data extraction</li>
              <li>• Progress tracking with counters</li>
              <li>• Skeleton loading states</li>
              <li>• Auto-pause on tab inactivity</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Data Display</h3>
            <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-300">
              <li>• Typing animation effects</li>
              <li>• Color-coded success/error states</li>
              <li>• Modal data preview</li>
              <li>• Brand/model extraction</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Data Extraction Process */}
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <Zap className="w-6 h-6 text-green-600 dark:text-green-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Data Extraction Process</h2>
        </div>
        <div className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold">1</span>
                <span className="font-medium text-gray-900 dark:text-white">Source Analysis</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Parse HTML from phonedb.net, extract device specifications, and process complex tables.
              </p>
            </div>
            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <span className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-xs font-bold">2</span>
                <span className="font-medium text-gray-900 dark:text-white">Data Processing</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Extract brand and model from device names, categorize features, and format data.
              </p>
            </div>
            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <span className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-xs font-bold">3</span>
                <span className="font-medium text-gray-900 dark:text-white">Storage & Display</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Save to database, update UI with typing animations, and store API responses.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Brand/Model Extraction */}
      <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <Smartphone className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Brand & Model Extraction</h2>
        </div>
        <div className="space-y-4">
          <p className="text-purple-700 dark:text-purple-300">
            The scraper intelligently extracts brand and model information from device names using multiple strategies:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Primary Strategy</h4>
              <CodeBlock
                code={`// Extract from device name
"GiONEE W919 Dual SIM TD-LTE"
↓ Split by space
["GiONEE", "W919", "Dual", "SIM", "TD-LTE"]
↓ First word = Brand
Brand: "GiONEE"
Model: "W919 Dual SIM TD-LTE"`}
                language="javascript"
                showCopy={false}
              />
            </div>
            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Fallback Strategy</h4>
              <CodeBlock
                code={`// Use scrapedData.deviceName
scrapedData: {
  deviceName: "Samsung Galaxy S24 Ultra"
}
↓ Direct extraction
Brand: "Samsung"
Model: "Galaxy S24 Ultra"`}
                language="javascript"
                showCopy={false}
              />
            </div>
          </div>
        </div>
      </div>

      {/* UI Features */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <Eye className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">UI Features & Animations</h2>
        </div>
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Typing Animation</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                Device names appear with smooth typing effect using react-type-animation library.
              </p>
              <CodeBlock
                code={`<TypeAnimation
  sequence={[device.name]}
  wrapper="span"
  speed={50}
  className="text-green-700 font-medium"
  repeat={0}
  cursor={false}
/>`}
                language="tsx"
                showCopy={false}
              />
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">State-based Styling</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                Different colors and animations for success/error states.
              </p>
              <CodeBlock
                code={`// Success state
className="text-green-700 dark:text-green-300"

// Error state
className="text-red-700 dark:text-red-300"

// Database data
className="text-blue-700 dark:text-blue-300"`}
                language="css"
                showCopy={false}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modal System */}
      <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <ExternalLink className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Modal Data Preview</h2>
        </div>
        <div className="space-y-4">
          <p className="text-indigo-700 dark:text-indigo-300">
            Click "View" button to see complete scraped data in JSON format with stored API responses.
          </p>
          <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Stored API Response Structure</h4>
            <CodeBlock
              code={`{
  "success": true,
  "data": {
    "id": "18759f0b-ddb3-4168-9c01-7485bfffe83c",
    "deviceId": "12793",
    "name": "GiONEE W919 Dual SIM TD-LTE",
    "brand": "GiONEE",
    "model": "W919 Dual SIM TD-LTE",
    "scrapedData": {
      "deviceName": "GiONEE W919 Dual SIM TD-LTE",
      "mainImage": { "src": "img/gionee_w919.jpg" },
      "sections": [...],
      "features": [...]
    }
  }
}`}
              language="json"
              showCopy={false}
            />
          </div>
        </div>
      </div>

      {/* API Endpoints */}
      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <Terminal className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">API Endpoints</h2>
        </div>
        <div className="space-y-6">
          {endpoints.map(endpoint => (
            <ApiEndpointCard key={endpoint.id} endpoint={endpoint} />
          ))}
        </div>
      </div>

      {/* Technical Implementation */}
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <Settings className="w-6 h-6 text-red-600 dark:text-red-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Technical Implementation</h2>
        </div>
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Client-side Scraping</h4>
              <ul className="text-sm space-y-1 text-red-700 dark:text-red-300">
                <li>• BullMQ for job queuing</li>
                <li>• Real-time progress updates</li>
                <li>• Session ownership management</li>
                <li>• Auto-pause on tab inactivity</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Data Storage Strategy</h4>
              <ul className="text-sm space-y-1 text-red-700 dark:text-red-300">
                <li>• Store full API responses</li>
                <li>• Extract display fields on-the-fly</li>
                <li>• Preserve original scraped data</li>
                <li>• Support multiple data sources</li>
              </ul>
            </div>
          </div>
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
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
          >
            ▼
          </button>
        </div>

        <p className="text-gray-600 dark:text-gray-300 mt-3 mb-4">{endpoint.description}</p>

        {expanded && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
            {/* Parameters */}
            {endpoint.parameters && endpoint.parameters.length > 0 && (
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 dark:text-white mb-3">Parameters</h4>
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
          </div>
        )}
      </div>
    </div>
  );
}

export default function ApiDocumentation() {
  const [activeSection, setActiveSection] = useState('scraper-api');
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

// Placeholder components for other sections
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
    </div>
  );
}

function InteractivePlaygroundSection() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Interactive Playground</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Test API endpoints with interactive tools. Choose between Swagger UI and our custom API tester.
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
      </div>
    </div>
  );
}

function OpenAPISpecSection() {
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
        <p className="text-gray-600 dark:text-gray-300">
          Interactive OpenAPI documentation with Try It Out functionality.
        </p>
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
    </div>
  );
}

function PrismaGuideSection() {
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
      </div>
    </div>
  );
}

function AdminApiSection() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Admin API</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Administrative endpoints for system management, statistics, and monitoring.
        </p>
      </div>
    </div>
  );
}

function DevicesApiSection() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Devices API</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Access device specifications, search devices, and get detailed information.
        </p>
      </div>
    </div>
  );
}

function ErrorHandlingSection() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Error Handling</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Understand error responses and how to handle API errors gracefully.
        </p>
      </div>
    </div>
  );
}
