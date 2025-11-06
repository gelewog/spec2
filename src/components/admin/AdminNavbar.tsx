'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Menu,
  Search,
  Bell,
  Settings,
  RefreshCw,
  Calendar
} from 'lucide-react';

interface AdminNavbarProps {
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  desktopSidebarCollapsed: boolean;
  setDesktopSidebarCollapsed: (collapsed: boolean) => void;
  darkMode: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export function AdminNavbar({
  mobileSidebarOpen,
  setMobileSidebarOpen,
  desktopSidebarCollapsed,
  setDesktopSidebarCollapsed,
  darkMode,
  onRefresh,
  refreshing = false
}: AdminNavbarProps) {
  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    }
  };

  return (
    <nav className={`border-b sticky top-0 z-40 backdrop-blur-lg ${
      darkMode
        ? 'bg-slate-800/80 border-slate-700'
        : 'bg-white/80 border-gray-200'
    }`}>
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDesktopSidebarCollapsed(!desktopSidebarCollapsed)}
              className="hidden lg:flex"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div>
              <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Dashboard Overview
              </h2>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Monitor your platform performance in real-time
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Search Bar */}
            <div className={`hidden md:flex items-center rounded-xl px-4 py-2 w-64 transition-colors ${
              darkMode
                ? 'bg-slate-700 text-white placeholder-gray-400'
                : 'bg-gray-100 text-gray-900 placeholder-gray-500'
            }`}>
              <Search className="h-4 w-4 text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Search..."
                className={`bg-transparent border-none outline-none text-sm w-full ${
                  darkMode ? 'text-white' : 'text-gray-900'
                }`}
              />
            </div>

            {/* Action Buttons */}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={handleRefresh}
            >
              <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
            </Button>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="h-5 w-5" />
            </Button>

            {/* User Profile */}
            <div className="flex items-center space-x-2 pl-3 border-l border-gray-200 dark:border-slate-700">
              <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                AD
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
