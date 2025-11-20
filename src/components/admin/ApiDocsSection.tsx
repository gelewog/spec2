'use client';

import React, { useState } from 'react';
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
  ArrowLeft
} from 'lucide-react';

interface ApiEndpoint {
  id: string;
  name: string;
  description: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  category: 'admin' | 'devices' | 'scraper' | 'status';
  requiresAuth: boolean;
  documentationUrl: string;
}

const apiEndpoints: ApiEndpoint[] = [
  // Admin endpoints
  {
    id: 'admin-stats',
    name: 'Dashboard Statistics',
    description: 'Get comprehensive dashboard statistics including device counts, user metrics, and trending data',
    method: 'GET',
    path: '/api/admin/stats',
    category: 'admin',
    requiresAuth: true,
    documentationUrl: '/admin/docs#/Admin/get_api/admin/stats'
  },
  {
    id: 'admin-users',
    name: 'User Management',
    description: 'Retrieve and manage user accounts and permissions',
    method: 'GET',
    path: '/api/admin/users',
    category: 'admin',
    requiresAuth: true,
    documentationUrl: '/admin/docs#/Admin/get_api/admin/users'
  },
  {
    id: 'admin-devices',
    name: 'Device Management',
    description: 'Admin endpoints for managing device inventory and specifications',
    method: 'GET',
    path: '/api/admin/devices',
    category: 'admin',
    requiresAuth: true,
    documentationUrl: '/admin/docs#/Admin/get_api/admin/devices'
  },
  {
    id: 'admin-activities',
    name: 'Activity Logs',
    description: 'View system activity logs and user actions',
    method: 'GET',
    path: '/api/admin/activities',
    category: 'admin',
    requiresAuth: true,
    documentationUrl: '/admin/docs#/Admin/get_api/admin/activities'
  },

  // Device endpoints
  {
    id: 'devices-list',
    name: 'Device List',
    description: 'Retrieve paginated list of devices with sorting and filtering options',
    method: 'GET',
    path: '/api/devices',
    category: 'devices',
    requiresAuth: false,
    documentationUrl: '/admin/docs#/Devices/get_api/devices'
  },
  {
    id: 'device-details',
    name: 'Device Details',
    description: 'Get detailed specifications for a specific device by ID',
    method: 'GET',
    path: '/api/devices/[id]',
    category: 'devices',
    requiresAuth: false,
    documentationUrl: '/admin/docs#/Devices/get_api/devices/%7Bid%7D'
  },

  // Scraper endpoints
  {
    id: 'scraper-devices',
    name: 'Device Scraper',
    description: 'Scrape device specifications from external sources (phonedb.net) and optionally save to database',
    method: 'GET',
    path: '/api/scraper/devices',
    category: 'scraper',
    requiresAuth: true,
    documentationUrl: '/admin/docs#/Scraper/get_api/scraper/devices'
  },
  {
    id: 'scraper-run',
    name: 'Run Scraper',
    description: 'Execute automated scraping operations for multiple devices',
    method: 'GET',
    path: '/api/scraper/run',
    category: 'scraper',
    requiresAuth: true,
    documentationUrl: '/admin/docs#/Scraper/get_api/scraper/run'
  },
  {
    id: 'scraper-stop',
    name: 'Stop Scraper',
    description: 'Stop ongoing scraping operations',
    method: 'GET',
    path: '/api/scraper/stop',
    category: 'scraper',
    requiresAuth: true,
    documentationUrl: '/admin/docs#/Scraper/get_api/scraper/stop'
  },

  // Status endpoints
  {
    id: 'status-connection',
    name: 'Connection Status',
    description: 'Check database and external service connection status',
    method: 'GET',
    path: '/api/status/connection',
    category: 'status',
    requiresAuth: false,
    documentationUrl: '/admin/docs#/Status/get_api/status/connection'
  }
];

const categoryIcons = {
  admin: Settings,
  devices: Smartphone,
  scraper: Database,
  status: Activity
};

const categoryColors = {
  admin: 'bg-purple-100 text-purple-800 border-purple-200',
  devices: 'bg-blue-100 text-blue-800 border-blue-200',
  scraper: 'bg-green-100 text-green-800 border-green-200',
  status: 'bg-orange-100 text-orange-800 border-orange-200'
};

const methodColors = {
  GET: 'bg-green-100 text-green-800 border-green-200',
  POST: 'bg-blue-100 text-blue-800 border-blue-200',
  PUT: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  DELETE: 'bg-red-100 text-red-800 border-red-200'
};

export default function ApiDocsSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEndpoints = apiEndpoints.filter(endpoint => {
    const matchesCategory = selectedCategory === 'all' || endpoint.category === selectedCategory;
    const matchesSearch = endpoint.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         endpoint.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         endpoint.path.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
        <div className="px-6 py-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                  <BookOpen className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">Spec2 API Documentation</h1>
                  <p className="text-blue-100 text-lg mt-1">Complete API reference for the Spec2 device platform</p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
                  <div className="flex items-center space-x-2">
                    <Server className="w-5 h-5" />
                    <span className="text-sm">API Version 1.0.0</span>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
                  <div className="flex items-center space-x-2">
                    <Globe className="w-5 h-5" />
                    <span className="text-sm">http://localhost:3000</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Total Endpoints</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{apiEndpoints.length}</p>
              </div>
              <Code className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Categories</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">4</p>
              </div>
              <FileText className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Auth Required</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{apiEndpoints.filter(e => e.requiresAuth).length}</p>
              </div>
              <Shield className="w-8 h-8 text-orange-600" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Method Types</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{new Set(apiEndpoints.map(e => e.method)).size}</p>
              </div>
              <Zap className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Filter and Search */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search endpoints..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                    : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                All Categories
              </button>
              {(['admin', 'devices', 'scraper', 'status'] as const).map(category => {
                const Icon = categoryIcons[category];
                return (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                      selectedCategory === category
                        ? categoryColors[category]
                        : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* API Endpoints Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredEndpoints.map(endpoint => {
            const Icon = categoryIcons[endpoint.category];
            return (
              <div
                key={endpoint.id}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${categoryColors[endpoint.category].split(' ')[0]}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {endpoint.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${methodColors[endpoint.method]}`}>
                          {endpoint.method}
                        </span>
                        <code className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                          {endpoint.path}
                        </code>
                      </div>
                    </div>
                  </div>

                  {endpoint.requiresAuth && (
                    <Shield className="w-5 h-5 text-orange-500" title="Authentication Required" />
                  )}
                </div>

                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  {endpoint.description}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Category:
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full ${categoryColors[endpoint.category]}`}>
                      {endpoint.category}
                    </span>
                  </div>

                  <a
                    href={endpoint.documentationUrl}
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium transition-colors"
                  >
                    View Details
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {filteredEndpoints.length === 0 && (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No endpoints found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Try adjusting your search terms or category filters
            </p>
          </div>
        )}

        {/* Getting Started Section */}
        <div className="mt-12 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-xl p-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mb-6">
              <Zap className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
              Explore our interactive API documentation to test endpoints, view detailed specifications,
              and integrate seamlessly with your applications. All endpoints support "Try it out" functionality.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/admin/docs"
                className="inline-flex items-center justify-center px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm transition-colors"
              >
                <BookOpen className="w-5 h-5 mr-2" />
                Open Full Documentation
              </a>
              <a
                href="http://localhost:3000/api/docs/swagger"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-3 bg-white hover:bg-gray-50 text-gray-900 font-medium rounded-lg border border-gray-300 shadow-sm transition-colors"
              >
                <FileText className="w-5 h-5 mr-2" />
                Raw OpenAPI Spec
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
