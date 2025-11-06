'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Smartphone,
  Building2,
  Newspaper,
  Users,
  Home,
  BarChart,
  Layers,
  FileText,
  User,
  CreditCard,
  Settings,
  HelpCircle,
  LogOut,
  ChevronRight,
  X,
  Moon,
  Sun,
  Zap,
  BookOpen,
  MessageSquare,
  ImageIcon
} from 'lucide-react';

const navigationItems = [
  { name: 'Dashboard', icon: Home, key: 'dashboard', badge: null },
  { name: 'Analytics', icon: BarChart, key: 'analytics', badge: 'New' },
  { name: 'Devices', icon: Smartphone, key: 'devices', badge: null },
  { name: 'Scraper', icon: Zap, key: 'scraper', badge: null },
  { name: 'Brands', icon: Building2, key: 'brands', badge: null },
  { name: 'News', icon: Newspaper, key: 'news', badge: '12' },
  { name: 'Glossary', icon: BookOpen, key: 'glossary', badge: '4' },
  { name: 'Comments', icon: MessageSquare, key: 'comments', badge: '8' },
  { name: 'Users', icon: Users, key: 'users', badge: null },
  { name: 'Media', icon: ImageIcon, key: 'media', badge: null },
  { name: 'Settings', icon: Settings, key: 'settings', badge: null },
  { name: 'Billing', icon: CreditCard, key: 'billing', badge: null },
];

const secondaryNavigation = [
  { name: 'Settings', icon: Settings, key: 'settings' },
  { name: 'Help', icon: HelpCircle, key: 'help' },
  { name: 'Logout', icon: LogOut, key: 'logout' },
];

interface AdminSidebarProps {
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  desktopSidebarCollapsed: boolean;
  setDesktopSidebarCollapsed: (collapsed: boolean) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  activePage: string;
  onNavigate: (page: string) => void;
}

export function AdminSidebar({
  mobileSidebarOpen,
  setMobileSidebarOpen,
  desktopSidebarCollapsed,
  setDesktopSidebarCollapsed,
  darkMode,
  toggleDarkMode,
  activePage,
  onNavigate
}: AdminSidebarProps) {
  return (
    <>
      {/* Mobile Overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50
        transform transition-all duration-300 ease-in-out
        ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${desktopSidebarCollapsed ? 'lg:w-16' : 'lg:w-64'}
        w-64 flex flex-col
        ${darkMode ? 'bg-slate-900 border-r border-slate-700' : 'bg-white border-r border-gray-200'}
      `}>
        {/* Logo Section */}
        <div className={`flex items-center justify-between p-6 border-b ${
          darkMode ? 'border-slate-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <Smartphone className="h-6 w-6 text-white" />
            </div>
            {!desktopSidebarCollapsed && (
              <div>
                <h1 className={`text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent`}>
                  DeviceHub
                </h1>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Admin Dashboard</p>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.key;
            return (
              <button
                key={item.name}
                onClick={() => onNavigate(item.key)}
                className={`
                  w-full group flex items-center ${desktopSidebarCollapsed ? 'justify-center px-2' : 'px-3'} py-3 text-sm font-medium rounded-xl transition-all duration-200
                  ${isActive
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                    : darkMode
                      ? 'text-gray-300 hover:bg-slate-800 hover:text-white'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-blue-600'
                  }
                `}
                title={desktopSidebarCollapsed ? item.name : undefined}
              >
                <Icon className={`${desktopSidebarCollapsed ? '' : 'mr-3'} h-5 w-5 ${isActive ? 'text-white' : ''}`} />
                {!desktopSidebarCollapsed && (
                  <>
                    <span className="flex-1">{item.name}</span>
                    {item.badge && (
                      <Badge className={`
                        ml-2 px-2 py-1 text-xs
                        ${isActive
                          ? 'bg-white text-blue-600'
                          : darkMode
                            ? 'bg-blue-500 text-white'
                            : 'bg-blue-100 text-blue-700'
                        }
                      `}>
                        {item.badge}
                      </Badge>
                    )}
                    {!isActive && (
                      <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* Secondary Navigation */}
        <div className={`p-4 border-t ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}>
          {secondaryNavigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => onNavigate(item.key)}
                className={`
                  w-full flex items-center ${desktopSidebarCollapsed ? 'justify-center px-2' : 'px-3'} py-2 text-sm font-medium rounded-lg transition-colors
                  ${darkMode
                    ? 'text-gray-400 hover:text-white hover:bg-slate-800'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }
                `}
                title={desktopSidebarCollapsed ? item.name : undefined}
              >
                <Icon className={`${desktopSidebarCollapsed ? '' : 'mr-3'} h-4 w-4`} />
                {!desktopSidebarCollapsed && item.name}
              </button>
            );
          })}

          {/* Dark Mode Toggle */}
          {!desktopSidebarCollapsed && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
              <Button
                variant="ghost"
                className={`w-full justify-start ${
                  darkMode ? 'text-gray-300 hover:bg-slate-800' : 'text-gray-600 hover:bg-gray-100'
                }`}
                onClick={toggleDarkMode}
              >
                {darkMode ? (
                  <Sun className="mr-3 h-4 w-4" />
                ) : (
                  <Moon className="mr-3 h-4 w-4" />
                )}
                {darkMode ? 'Light Mode' : 'Dark Mode'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
