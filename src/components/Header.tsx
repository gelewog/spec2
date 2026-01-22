'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck

import { useState, useEffect, useRef } from 'react';
import { useTheme } from '@/lib/theme-context';
import {
  Home,
  Building2,
  Smartphone,
  Scale,
  Newspaper,
  BookOpen,
  ChevronDown,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  TrendingUp,
  Award,
  Zap,
  Globe,
  Users,
  FileText,
  Video,
  MessageSquare,
  Star,
  ArrowRight,
  SmartphoneIcon,
  Camera,
  Cpu,
  Battery
} from 'lucide-react';

const Header = () => {
  const { isDark, toggleDarkMode } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isMegaMenuVisible, setIsMegaMenuVisible] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
      if (megaMenuRef.current && !megaMenuRef.current.contains(event.target as Node) &&
          menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
        setIsMegaMenuVisible(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      console.log('Search:', searchQuery);
      setSearchQuery('');
      setIsSearchFocused(false);
    }
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleMenuHover = (menuName: string) => {
    setActiveMenu(menuName);
    setIsMegaMenuVisible(true);
  };

  const handleMenuLeave = () => {
    // Delay hiding to allow for mouse movement to mega menu
    setTimeout(() => {
      if (!megaMenuRef.current?.matches(':hover')) {
        setActiveMenu(null);
        setIsMegaMenuVisible(false);
      }
    }, 100);
  };

  const handleMegaMenuLeave = () => {
    setTimeout(() => {
      if (!menuRef.current?.matches(':hover')) {
        setActiveMenu(null);
        setIsMegaMenuVisible(false);
      }
    }, 100);
  };

  // Enhanced menu structure with more professional content
  const menuStructure = {
    home: {
      name: 'Home',
      icon: Home,
      href: '/',
      hasSubmenu: false
    },
    brands: {
      name: 'Brands',
      icon: Building2,
      href: '/brands',
      hasSubmenu: true,
      submenu: {
        featured: [
          { 
            name: 'Apple', 
            logo: '🍎', 
            description: 'Innovation & Ecosystem', 
            href: '/brands/apple',
            devices: 'iPhone, iPad, Mac',
            flagship: 'iPhone 15 Pro'
          },
          { 
            name: 'Samsung', 
            logo: '📱', 
            description: 'Display & Innovation', 
            href: '/brands/samsung',
            devices: 'Galaxy, Fold, Flip',
            flagship: 'Galaxy S24 Ultra'
          },
          { 
            name: 'Google', 
            logo: '🔍', 
            description: 'AI & Software', 
            href: '/brands/google',
            devices: 'Pixel, Nest',
            flagship: 'Pixel 8 Pro'
          },
          { 
            name: 'Xiaomi', 
            logo: '⚡', 
            description: 'Value & Innovation', 
            href: '/brands/xiaomi',
            devices: 'Mi, Redmi, Poco',
            flagship: 'Xiaomi 14'
          },
        ],
        categories: [
          { name: 'Premium Flagships', icon: Award, href: '/brands/premium', count: '24 brands' },
          { name: 'Mid-Range Excellence', icon: TrendingUp, href: '/brands/midrange', count: '18 brands' },
          { name: 'Budget Champions', icon: Zap, href: '/brands/budget', count: '32 brands' },
          { name: 'Innovation Leaders', icon: Globe, href: '/brands/innovation', count: '15 brands' },
        ],
        stats: {
          totalBrands: 89,
          newThisYear: 12,
          upcoming: 8
        }
      }
    },
    phones: {
      name: 'Phones',
      icon: Smartphone,
      href: '/phones',
      hasSubmenu: true,
      submenu: {
        latest: [
          { 
            name: 'Just Announced', 
            icon: Zap, 
            count: '15 new', 
            href: '/phones/announced',
            highlight: 'Samsung S24 Series'
          },
          { 
            name: 'Coming Soon', 
            icon: TrendingUp, 
            count: '28 phones', 
            href: '/phones/coming-soon',
            highlight: 'iPhone 16 Pro'
          },
          { 
            name: 'Editor\'s Choice', 
            icon: Star, 
            count: 'Top Picks', 
            href: '/phones/editors-choice',
            highlight: 'Best of 2024'
          },
        ],
        categories: [
          { 
            name: 'Flagship Phones', 
            description: 'Premium performance & features', 
            href: '/phones/flagship',
            icon: Award,
            count: '45 devices'
          },
          { 
            name: 'Camera Masters', 
            description: 'Best photography experience', 
            href: '/phones/camera',
            icon: Camera,
            count: '38 devices'
          },
          { 
            name: 'Gaming Phones', 
            description: 'High performance for gaming', 
            href: '/phones/gaming',
            icon: Cpu,
            count: '22 devices'
          },
          { 
            name: 'Battery Champions', 
            description: 'All-day battery life', 
            href: '/phones/battery',
            icon: Battery,
            count: '31 devices'
          },
          { 
            name: 'Foldable & Innovative', 
            description: 'Next-gen form factors', 
            href: '/phones/foldable',
            icon: SmartphoneIcon,
            count: '18 devices'
          },
          { 
            name: '5G & Future Tech', 
            description: 'Cutting-edge connectivity', 
            href: '/phones/5g',
            icon: Zap,
            count: '67 devices'
          },
        ]
      }
    },
    compare: {
      name: 'Compare',
      icon: Scale,
      href: '/compare',
      hasSubmenu: true,
      submenu: {
        tools: [
          { 
            name: 'Phone Comparison', 
            icon: Scale, 
            description: 'Compare up to 4 devices side by side', 
            href: '/compare/phones',
            usage: '1.2M comparisons'
          },
          { 
            name: 'Spec Finder', 
            icon: Search, 
            description: 'Find phones by specifications', 
            href: '/compare/spec-finder',
            usage: '850K searches'
          },
          { 
            name: 'Price Analysis', 
            icon: TrendingUp, 
            description: 'Track prices and get alerts', 
            href: '/compare/prices',
            usage: 'Daily updates'
          },
        ],
        popular: [
          { 
            name: 'iPhone 15 Pro vs Galaxy S24 Ultra', 
            href: '/compare/iphone-15-vs-galaxy-s24',
            specs: 'Camera, Performance, Display'
          },
          { 
            name: 'Pixel 8 Pro vs OnePlus 12', 
            href: '/compare/pixel-8-vs-oneplus-12',
            specs: 'AI Features, Value'
          },
          { 
            name: 'Best Flagships 2024 Comparison', 
            href: '/compare/flagships-2024',
            specs: 'Top 10 Compared'
          },
        ]
      }
    },
    news: {
      name: 'News & Reviews',
      icon: Newspaper,
      href: '/news',
      hasSubmenu: true,
      submenu: {
        sections: [
          { 
            name: 'Latest News', 
            icon: Newspaper, 
            count: 'Updated hourly', 
            href: '/news/latest',
            articles: '15,000+'
          },
          { 
            name: 'In-Depth Reviews', 
            icon: Star, 
            count: 'Expert analysis', 
            href: '/news/reviews',
            articles: '2,400+'
          },
          { 
            name: 'Rumors & Leaks', 
            icon: MessageSquare, 
            count: 'Future insights', 
            href: '/news/rumors',
            articles: '3,100+'
          },
          { 
            name: 'Video Content', 
            icon: Video, 
            count: 'Visual reviews', 
            href: '/news/videos',
            articles: '850+ videos'
          },
        ],
        trending: [
          { 
            title: 'iPhone 16 Pro Max Camera Revolution', 
            time: '2 hours ago',
            category: 'Rumors'
          },
          { 
            title: 'Samsung Unpacked Event Confirmed', 
            time: '5 hours ago',
            category: 'News'
          },
          { 
            title: 'Best Camera Phones 2024 Ranking', 
            time: '1 day ago',
            category: 'Reviews'
          },
        ]
      }
    },
    resources: {
      name: 'Resources',
      icon: BookOpen,
      href: '/resources',
      hasSubmenu: true,
      submenu: {
        learn: [
          { 
            name: 'Tech Glossary', 
            icon: BookOpen, 
            description: 'Comprehensive terminology guide', 
            href: '/glossary',
            entries: '500+ terms'
          },
          { 
            name: 'Buying Guides', 
            icon: FileText, 
            description: 'Expert recommendations', 
            href: '/guides/buying',
            guides: '25+ categories'
          },
          { 
            name: 'Specs Explained', 
            icon: Zap, 
            description: 'Understand technical details', 
            href: '/guides/specs',
            topics: '40+ specs'
          },
          { 
            name: 'Community Forum', 
            icon: Users, 
            description: 'Join expert discussions', 
            href: '/community',
            members: '250K+'
          },
        ]
      }
    }
  };

  const MegaMenu = ({ menu }: { menu: any }): React.ReactElement | null => {
    if (!menu || !isMegaMenuVisible) return null;

    const renderBrandsMenu = () => (
      <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border-t`}>
        <div className="max-w-7xl mx-auto px-8 py-12">
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className={`text-heading ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Smartphone Brands
                </h3>
                <div className={`flex gap-6 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  <div>
                    <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{menu.submenu.stats.totalBrands}+</div>
                    <div>Total Brands</div>
                  </div>
                  <div>
                    <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{menu.submenu.stats.newThisYear}</div>
                    <div>New This Year</div>
                  </div>
                  <div>
                    <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{menu.submenu.stats.upcoming}</div>
                    <div>Upcoming</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {menu.submenu.featured.map((brand: any) => (
                  <a
                    key={brand.name}
                    href={brand.href}
                    className={`group flex items-center p-6 rounded-2xl transition-all duration-300 border shadow-lg ${
                      isDark
                        ? 'bg-gradient-to-br from-gray-800 to-gray-700 hover:from-gray-700 hover:to-gray-600 border-gray-700 hover:border-blue-500/30 hover:shadow-blue-500/10'
                        : 'bg-gradient-to-br from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 border-blue-100 hover:border-blue-200 hover:shadow-blue-500/10'
                    }`}
                  >
                    <div className="text-4xl mr-6">{brand.logo}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`font-bold text-xl transition-colors ${
                          isDark
                            ? 'text-white group-hover:text-blue-100'
                            : 'text-gray-900 group-hover:text-blue-600'
                        }`}>
                          {brand.name}
                        </div>
                        <div className={`text-xs px-2 py-1 rounded-full ${
                          isDark
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {brand.flagship}
                        </div>
                      </div>
                      <div className={`mb-2 transition-colors ${
                        isDark
                          ? 'text-gray-400 group-hover:text-gray-300'
                          : 'text-gray-600 group-hover:text-gray-700'
                      }`}>{brand.description}</div>
                      <div className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{brand.devices}</div>
                    </div>
                    <ArrowRight className={`w-5 h-5 group-hover:translate-x-1 transition-all ${
                      isDark
                        ? 'text-gray-400 group-hover:text-blue-300'
                        : 'text-gray-400 group-hover:text-blue-600'
                    }`} />
                  </a>
                ))}
              </div>
            </div>

            <div className={`col-span-4 border-l pl-8 ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
              <h3 className={`text-lg font-semibold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Browse Categories
              </h3>
              <div className="space-y-4">
                {menu.submenu.categories.map((category: any) => (
                  <a
                    key={category.name}
                    href={category.href}
                    className={`group flex items-center justify-between p-4 rounded-xl transition-colors border ${
                      isDark
                        ? 'bg-gray-800 hover:bg-gray-750 border-gray-700 hover:border-blue-500/50'
                        : 'bg-gray-50 hover:bg-gray-100 border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className={`p-2 rounded-lg transition-colors duration-300 ${
                        isDark
                          ? 'bg-gray-700 group-hover:bg-blue-500/20'
                          : 'bg-blue-50 group-hover:bg-blue-100'
                      }`}>
                        <category.icon className={`w-4 h-4 transition-colors ${
                          isDark
                            ? 'text-blue-400 group-hover:text-blue-300'
                            : 'text-blue-600 group-hover:text-blue-700'
                        }`} />
                      </div>
                      <div className="ml-4">
                        <div className={`font-semibold transition-colors ${
                          isDark
                            ? 'text-white group-hover:text-blue-100'
                            : 'text-gray-900 group-hover:text-blue-600'
                        }`}>{category.name}</div>
                        <div className={`text-sm transition-colors ${
                          isDark
                            ? 'text-gray-400 group-hover:text-gray-300'
                            : 'text-gray-500 group-hover:text-gray-600'
                        }`}>{category.count}</div>
                      </div>
                    </div>
                    <ArrowRight className={`w-4 h-4 opacity-0 group-hover:opacity-100 transition-all ${
                      isDark
                        ? 'group-hover:text-blue-300'
                        : 'group-hover:text-blue-600'
                    }`} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );

    const renderPhonesMenu = () => (
      <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border-t`}>
        <div className="max-w-7xl mx-auto px-8 py-12">
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-4">
              <h3 className={`text-subheading mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Latest Updates
              </h3>
              <div className="space-y-4">
                {menu.submenu.latest.map((item: any) => (
                  <a
                    key={item.name}
                    href={item.href}
                    className={`group block p-6 rounded-2xl transition-all duration-300 border shadow-lg ${
                      isDark
                        ? 'bg-gradient-to-br from-gray-800 to-gray-700 hover:from-gray-700 hover:to-gray-600 border-gray-700 hover:border-blue-500/30 hover:shadow-blue-500/10'
                        : 'bg-gradient-to-br from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 border-blue-100 hover:border-blue-200 hover:shadow-blue-500/10'
                    }`}
                  >
                    <div className="flex items-center mb-3">
                      <item.icon className={`w-5 h-5 mr-3 transition-colors ${
                        isDark
                          ? 'text-blue-400 group-hover:text-blue-300'
                          : 'text-blue-600 group-hover:text-blue-700'
                      }`} />
                      <div className={`font-semibold transition-colors ${
                        isDark
                          ? 'text-white group-hover:text-blue-100'
                          : 'text-gray-900 group-hover:text-blue-600'
                      }`}>
                        {item.name}
                      </div>
                    </div>
                    <div className={`text-sm mb-2 transition-colors ${
                      isDark
                        ? 'text-gray-400 group-hover:text-gray-300'
                        : 'text-gray-600 group-hover:text-gray-700'
                    }`}>
                      {item.count}
                    </div>
                    <div className={`text-xs font-medium transition-colors ${
                      isDark
                        ? 'text-blue-400 group-hover:text-blue-300'
                        : 'text-blue-600 group-hover:text-blue-700'
                    }`}>
                      {item.highlight}
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div className={`col-span-8 border-l pl-8 ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
              <h3 className={`text-2xl font-bold mb-8 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Phone Categories
              </h3>
              <div className="grid grid-cols-2 gap-6">
                {menu.submenu.categories.map((category: any) => (
                  <a
                    key={category.name}
                    href={category.href}
                    className={`group p-6 rounded-2xl transition-all duration-300 border shadow-lg ${
                      isDark
                        ? 'bg-gray-800 hover:bg-gray-750 border-gray-700 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/5'
                        : 'bg-white hover:bg-gray-50 border-gray-200 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/5'
                    }`}
                  >
                    <div className="flex items-center mb-4">
                      <div className={`p-3 rounded-xl transition-colors duration-300 ${
                        isDark
                          ? 'bg-gray-700 group-hover:bg-blue-500/20'
                          : 'bg-blue-50 group-hover:bg-blue-100'
                      }`}>
                        <category.icon className={`w-6 h-6 transition-colors ${
                          isDark
                            ? 'text-blue-400 group-hover:text-blue-300'
                            : 'text-blue-600 group-hover:text-blue-700'
                        }`} />
                      </div>
                    </div>
                    <div className={`font-semibold text-lg mb-2 transition-colors ${
                      isDark
                        ? 'text-white group-hover:text-blue-100'
                        : 'text-gray-900 group-hover:text-blue-600'
                    }`}>
                      {category.name}
                    </div>
                    <div className={`mb-3 transition-colors ${
                      isDark
                        ? 'text-gray-400 group-hover:text-gray-300'
                        : 'text-gray-600 group-hover:text-gray-700'
                    }`}>
                      {category.description}
                    </div>
                    <div className={`text-sm font-medium transition-colors ${
                      isDark
                        ? 'text-blue-400 group-hover:text-blue-300'
                        : 'text-blue-600 group-hover:text-blue-700'
                    }`}>
                      {category.count}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );

    const renderCompareMenu = () => (
      <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border-t`}>
        <div className="max-w-7xl mx-auto px-8 py-12">
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-7">
              <h3 className={`text-heading mb-8 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Comparison Tools
              </h3>
              <div className="grid gap-6">
                {menu.submenu.tools.map((tool: any) => (
                  <a
                    key={tool.name}
                    href={tool.href}
                    className={`group flex items-center p-6 rounded-2xl transition-all duration-300 border shadow-lg ${
                      isDark
                        ? 'bg-gray-800 hover:bg-gray-750 border-gray-700 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/5'
                        : 'bg-white hover:bg-gray-50 border-gray-200 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/5'
                    }`}
                  >
                    <div className={`p-4 rounded-xl transition-colors duration-300 ${
                      isDark
                        ? 'bg-gray-700 group-hover:bg-blue-500/20'
                        : 'bg-blue-50 group-hover:bg-blue-100'
                    }`}>
                      <tool.icon className={`w-8 h-8 transition-colors ${
                        isDark
                          ? 'text-blue-400 group-hover:text-blue-300'
                          : 'text-blue-600 group-hover:text-blue-700'
                      }`} />
                    </div>
                    <div className="ml-6 flex-1">
                      <div className={`font-bold text-xl mb-2 transition-colors ${
                        isDark
                          ? 'text-white group-hover:text-blue-100'
                          : 'text-gray-900 group-hover:text-blue-600'
                      }`}>
                        {tool.name}
                      </div>
                      <div className={`mb-3 transition-colors ${
                        isDark
                          ? 'text-gray-400 group-hover:text-gray-300'
                          : 'text-gray-600 group-hover:text-gray-700'
                      }`}>{tool.description}</div>
                      <div className={`text-sm transition-colors ${
                        isDark
                          ? 'text-blue-400 group-hover:text-blue-300'
                          : 'text-blue-600 group-hover:text-blue-700'
                      }`}>{tool.usage}</div>
                    </div>
                    <ArrowRight className={`w-6 h-6 group-hover:translate-x-2 transition-all ${
                      isDark
                        ? 'text-gray-400 group-hover:text-blue-300'
                        : 'text-gray-400 group-hover:text-blue-600'
                    }`} />
                  </a>
                ))}
              </div>
            </div>

            <div className={`col-span-5 border-l pl-8 ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
              <h3 className={`text-lg font-semibold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Popular Comparisons
              </h3>
              <div className="space-y-4">
                {menu.submenu.popular.map((comparison: any) => (
                  <a
                    key={comparison.name}
                    href={comparison.href}
                    className={`group block p-4 rounded-xl transition-colors border ${
                      isDark
                        ? 'bg-gray-800 hover:bg-gray-750 border-gray-700 hover:border-blue-500/50'
                        : 'bg-gray-50 hover:bg-gray-100 border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className={`font-semibold mb-2 transition-colors ${
                      isDark
                        ? 'text-white group-hover:text-blue-100'
                        : 'text-gray-900 group-hover:text-blue-600'
                    }`}>
                      {comparison.name}
                    </div>
                    <div className={`text-sm transition-colors ${
                      isDark
                        ? 'text-gray-400 group-hover:text-gray-300'
                        : 'text-gray-500 group-hover:text-gray-600'
                    }`}>{comparison.specs}</div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );

    const renderNewsMenu = () => (
      <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border-t`}>
        <div className="max-w-7xl mx-auto px-8 py-12">
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-8">
              <h3 className={`text-heading mb-8 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                News & Reviews
              </h3>
              <div className="grid grid-cols-2 gap-6">
                {menu.submenu.sections.map((section: any) => (
                  <a
                    key={section.name}
                    href={section.href}
                    className={`group p-6 rounded-2xl transition-all duration-300 border shadow-lg ${
                      isDark
                        ? 'bg-gray-800 hover:bg-gray-750 border-gray-700 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/5'
                        : 'bg-white hover:bg-gray-50 border-gray-200 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/5'
                    }`}
                  >
                    <div className="flex items-center mb-4">
                      <section.icon className={`w-8 h-8 mr-4 transition-colors ${
                        isDark
                          ? 'text-blue-400 group-hover:text-blue-300'
                          : 'text-blue-600 group-hover:text-blue-700'
                      }`} />
                      <div>
                        <div className={`font-bold text-lg transition-colors ${
                          isDark
                            ? 'text-white group-hover:text-blue-100'
                            : 'text-gray-900 group-hover:text-blue-600'
                        }`}>{section.name}</div>
                        <div className={`text-sm transition-colors ${
                          isDark
                            ? 'text-gray-400 group-hover:text-gray-300'
                            : 'text-gray-500 group-hover:text-gray-600'
                        }`}>{section.count}</div>
                      </div>
                    </div>
                    <div className={`text-sm font-medium transition-colors ${
                      isDark
                        ? 'text-blue-400 group-hover:text-blue-300'
                        : 'text-blue-600 group-hover:text-blue-700'
                    }`}>
                      {section.articles} articles
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div className={`col-span-4 border-l pl-8 ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
              <h3 className={`text-lg font-semibold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Trending Now
              </h3>
              <div className="space-y-6">
                {menu.submenu.trending.map((article: any, idx: any) => (
                  <div key={idx} className="group cursor-pointer">
                    <div className="flex items-start gap-3 mb-2">
                      <div className={`w-2 h-2 mt-2 rounded-full ${isDark ? 'bg-blue-400' : 'bg-blue-600'}`}></div>
                      <div className={`font-semibold transition-colors leading-tight ${
                        isDark
                          ? 'text-white group-hover:text-blue-100'
                          : 'text-gray-900 group-hover:text-blue-600'
                      }`}>
                        {article.title}
                      </div>
                    </div>
                    <div className={`flex items-center gap-3 text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      <span>{article.time}</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        isDark ? 'bg-gray-700' : 'bg-gray-100'
                      }`}>
                        {article.category}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );

    const renderResourcesMenu = () => (
      <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border-t`}>
        <div className="max-w-7xl mx-auto px-8 py-12">
          <div className="text-center mb-12">
            <h3 className={`text-display mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Learning Resources
            </h3>
            <p className={`text-body max-w-2xl mx-auto ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Comprehensive guides and tools to help you make informed decisions about your next smartphone.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8">
            {menu.submenu.learn.map((resource: any) => (
              <a
                key={resource.name}
                href={resource.href}
                className={`group flex items-start p-8 rounded-2xl transition-all duration-300 border shadow-lg ${
                  isDark
                    ? 'bg-gray-800 hover:bg-gray-750 border-gray-700 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/5'
                    : 'bg-white hover:bg-gray-50 border-gray-200 hover:border-purple-300 hover:shadow-xl hover:shadow-purple-500/5'
                }`}
              >
                <div className={`p-4 rounded-xl transition-colors duration-300 ${
                  isDark
                    ? 'bg-gray-700 group-hover:bg-purple-500/20'
                    : 'bg-purple-50 group-hover:bg-purple-100'
                }`}>
                  <resource.icon className={`w-8 h-8 transition-colors ${
                    isDark
                      ? 'text-purple-400 group-hover:text-purple-300'
                      : 'text-purple-600 group-hover:text-purple-700'
                  }`} />
                </div>
                <div className="ml-6 flex-1">
                  <div className={`font-bold text-xl mb-3 transition-colors ${
                    isDark
                      ? 'text-white group-hover:text-purple-100'
                      : 'text-gray-900 group-hover:text-purple-600'
                  }`}>
                    {resource.name}
                  </div>
                  <div className={`mb-4 transition-colors ${
                    isDark
                      ? 'text-gray-400 group-hover:text-gray-300'
                      : 'text-gray-600 group-hover:text-gray-700'
                  }`}>{resource.description}</div>
                  <div className={`text-sm font-medium transition-colors ${
                    isDark
                      ? 'text-purple-400 group-hover:text-purple-300'
                      : 'text-purple-600 group-hover:text-purple-700'
                  }`}>
                    {resource.entries || resource.guides || resource.topics || resource.members}
                  </div>
                </div>
                <ArrowRight className={`w-6 h-6 group-hover:translate-x-2 transition-all mt-2 ${
                  isDark
                    ? 'text-gray-400 group-hover:text-purple-300'
                    : 'text-gray-400 group-hover:text-purple-600'
                }`} />
              </a>
            ))}
          </div>
        </div>
      </div>
    );

    switch (menu.name) {
      case 'Brands':
        return renderBrandsMenu();
      case 'Phones':
        return renderPhonesMenu();
      case 'Compare':
        return renderCompareMenu();
      case 'News & Reviews':
        return renderNewsMenu();
      case 'Resources':
        return renderResourcesMenu();
      default:
        return null;
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 smooth-transition ${
          scrolled
            ? isDark
              ? 'bg-gray-900/98 backdrop-blur-2xl shadow-2xl shadow-black/30 border-b border-gray-800/60'
              : 'bg-white/98 backdrop-blur-2xl shadow-2xl shadow-black/10 border-b border-gray-200/60'
            : isDark
              ? 'bg-gray-900 border-b border-gray-800'
              : 'bg-white border-b border-gray-200'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo & Mobile Menu */}
            <div className="flex items-center gap-6">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`lg:hidden p-3 rounded-2xl transition-all duration-300 border ${
                  isDark
                    ? 'text-gray-400 hover:text-white hover:bg-gray-800 border-gray-800 hover:border-gray-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 border-gray-300 hover:border-gray-400'
                }`}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

              <a href="/" className="flex items-center gap-4 group">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-xl group-hover:shadow-purple-500/30 smooth-transition group-hover:scale-105 group-hover:rotate-3">
                    <span className="text-white font-bold text-xl">S2</span>
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className={`text-heading bg-gradient-to-r ${isDark ? 'from-blue-400 to-purple-400' : 'from-blue-500 to-purple-500'} bg-clip-text text-transparent`}>
                    Spec2
                  </span>
                  <span className={`text-caption -mt-1 font-medium tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    SMARTPHONE ANALYTICS
                  </span>
                </div>
              </a>
            </div>

            {/* Desktop Navigation */}
            <nav ref={menuRef} className="hidden lg:flex items-center gap-1">
              {Object.values(menuStructure).map((menu) => (
                <div key={menu.name} className="relative">
                  <a
                    href={menu.href}
                    onMouseEnter={() => menu.hasSubmenu && handleMenuHover(menu.name)}
                    onMouseLeave={handleMenuLeave}
                    className={`flex items-center gap-3 px-5 py-3 rounded-2xl font-semibold transition-all duration-300 border-transparent ${
                      activeMenu === menu.name
                        ? 'text-white bg-gradient-to-r from-blue-500/20 to-purple-500/20 shadow-lg shadow-blue-500/20 border-blue-500/30'
                        : isDark
                          ? 'text-gray-400 hover:text-white hover:bg-gray-800 hover:border-gray-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 hover:border-gray-300'
                    }`}
                  >
                    <menu.icon className="w-5 h-5" />
                    <span>{menu.name}</span>
                    {menu.hasSubmenu && (
                      <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${activeMenu === menu.name ? 'rotate-180' : ''}`} />
                    )}
                  </a>
                </div>
              ))}
            </nav>

            {/* Search & Actions */}
            <div className="flex items-center gap-4">
              <div ref={searchRef} className="relative hidden md:block">
                <div>
                  <input
                    type="text"
                    placeholder="Search phones, brands, specs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onKeyPress={handleSearchKeyPress}
                    className={`px-5 py-3 pl-12 rounded-2xl border-2 focus:outline-none smooth-transition ${
                      isSearchFocused
                        ? isDark
                          ? 'w-96 border-blue-500/50 bg-gray-700 shadow-lg shadow-blue-500/10'
                          : 'w-96 border-blue-500/50 bg-white shadow-lg shadow-blue-500/10'
                        : isDark
                          ? 'w-80 border-gray-700 hover:border-gray-600 bg-gray-800 text-white placeholder-gray-400'
                          : 'w-80 border-gray-300 hover:border-gray-400 bg-gray-100 text-gray-900 placeholder-gray-500'
                    }`}
                  />
                  <button onClick={handleSearch} className="absolute left-4 top-1/2 -translate-y-1/2">
                    <Search className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                  </button>
                </div>

                {isSearchFocused && searchQuery && (
                  <div className={`absolute top-full mt-3 w-full rounded-2xl shadow-2xl border-2 overflow-hidden ${
                    isDark
                      ? 'bg-gray-800 shadow-black/50 border-gray-700'
                      : 'bg-white shadow-black/20 border-gray-200'
                  }`}>
                    <div className={`p-4 border-b ${
                      isDark
                        ? 'bg-gray-900/80 border-gray-700'
                        : 'bg-gray-50 border-gray-200'
                    }`}>
                      <p className={`text-sm font-semibold ${
                        isDark ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Quick Results
                      </p>
                    </div>
                    <div className={`p-3 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
                      {['iPhone 15 Pro Max', 'Samsung Galaxy S24 Ultra', 'Google Pixel 8 Pro', 'Xiaomi 14', 'Camera Comparison'].map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => {
                            setSearchQuery(suggestion);
                            setIsSearchFocused(false);
                          }}
                          className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 flex items-center gap-3 border border-transparent ${
                            isDark
                              ? 'text-gray-300 hover:text-white hover:bg-gray-700 hover:border-gray-600'
                              : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100 hover:border-gray-300'
                          }`}
                        >
                          <Search className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={toggleDarkMode}
                className={`p-3.5 rounded-2xl transition-all duration-300 hover:scale-105 border shadow-lg ${
                  isDark
                    ? 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 border-gray-700 hover:border-gray-600 shadow-black/20'
                    : 'bg-gray-100 text-gray-600 hover:text-gray-900 hover:bg-gray-200 border-gray-300 hover:border-gray-400 shadow-black/10'
                }`}
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className={`lg:hidden py-6 border-t ${
            isDark
              ? 'border-gray-800 bg-gray-900'
              : 'border-gray-200 bg-white'
          }`}>
            <nav className="space-y-2 px-4">
              {Object.values(menuStructure).map((menu) => (
                <a
                  key={menu.name}
                  href={menu.href}
                  className={`flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 font-semibold border border-transparent ${
                    isDark
                      ? 'text-gray-400 hover:text-white hover:bg-gray-800 hover:border-gray-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 hover:border-gray-300'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <menu.icon className="w-6 h-6" />
                  <span>{menu.name}</span>
                </a>
              ))}
            </nav>
          </div>
        )}
</header>

      {/* Mega Menu Overlay */}
      {isMegaMenuVisible && activeMenu && (
        <div 
          ref={megaMenuRef}
          onMouseLeave={handleMegaMenuLeave}
          className="fixed top-20 left-0 right-0 z-40 animate-in slide-in-from-top-5 duration-300"
        >
          <MegaMenu menu={Object.values(menuStructure).find(m => m.name === activeMenu)} />
        </div>
      )}
    </>
  );
};

export default Header;
