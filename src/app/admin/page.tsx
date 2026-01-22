'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '@/lib/theme-context';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminNavbar } from '@/components/admin/AdminNavbar';
import DatabaseConnectionBanner from '@/components/admin/DatabaseConnectionBanner';
import DashboardPage from './dashboard/page';
import EnhancedBrandsManagementPage from './brands/page';
import EnhancedDeviceManagementPage from './devices/page';
import WebScraperManagementPage from './scraper/page';
import NewsManagementPage from './news/page';
import GlossaryManagementPage from './glossary/page';
import CommentsManagement from './comments/page';
import ModernUserManagement from './users/page';
import MediaLibrary from './media/page';
import SettingsPage from './settings/page';

export default function AdminPage() {
  const { isDark, toggleDarkMode } = useTheme();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const handleRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleNavigation = (page: string) => {
    setActivePage(page);
  };

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'brands':
        return <EnhancedBrandsManagementPage />;
      case 'devices':
        return <EnhancedDeviceManagementPage />;
      case 'scraper':
        return <WebScraperManagementPage />;
      case 'analytics':
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">Analytics Dashboard</h2>
            <p className="text-gray-600 dark:text-gray-400">Advanced analytics features coming soon...</p>
          </div>
        );
      case 'news':
        return <NewsManagementPage />;
      case 'glossary':
        return <GlossaryManagementPage />;
      case 'comments':
        return <CommentsManagement />;
      case 'users':
        return <ModernUserManagement />;
      case 'media':
        return <MediaLibrary />;
      case 'settings':
        return <SettingsPage />;
      case 'content':
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">Content Management</h2>
            <p className="text-gray-600 dark:text-gray-400">Content management features coming soon...</p>
          </div>
        );
      case 'billing':
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">Billing & Payments</h2>
            <p className="text-gray-600 dark:text-gray-400">Billing management features coming soon...</p>
          </div>
        );
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
      
      <div className="flex">
        <AdminSidebar
          mobileSidebarOpen={mobileSidebarOpen}
          setMobileSidebarOpen={setMobileSidebarOpen}
          desktopSidebarCollapsed={desktopSidebarCollapsed}
          setDesktopSidebarCollapsed={setDesktopSidebarCollapsed}
          darkMode={isDark}
          toggleDarkMode={toggleDarkMode}
          activePage={activePage}
          onNavigate={handleNavigation}
        />
        <div className="flex-1 min-w-0">
          <AdminNavbar
            mobileSidebarOpen={mobileSidebarOpen}
            setMobileSidebarOpen={setMobileSidebarOpen}
            desktopSidebarCollapsed={desktopSidebarCollapsed}
            setDesktopSidebarCollapsed={setDesktopSidebarCollapsed}
            darkMode={isDark}
            onRefresh={handleRefresh}
            refreshing={refreshing}
          />
          <main className="w-full mx-auto">
            <DatabaseConnectionBanner />
            {renderActivePage()}
          </main>
        </div>
      </div>
    </div>
  );
}