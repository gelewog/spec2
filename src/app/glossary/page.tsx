'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useTheme } from '@/lib/theme-context';
import {
  Search, Filter, BookOpen, TrendingUp, Bookmark, Share2, ChevronDown,
  Grid, List, Eye, X, Star, Zap, Clock, BarChart3, Users, Target,
  Play, Pause, Volume2, Download, Upload, Settings, User, Bell,
  Heart, MessageCircle, Award, Crown, Coffee, Rocket, Sparkles
} from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

// Enhanced Mock Data dengan lebih banyak properti
const glossaryTerms = [
  {
    id: '1',
    term: '5G',
    shortDefinition: 'Fifth generation mobile network technology',
    fullDefinition: 'Fifth-generation wireless technology that delivers higher multi-Gbps peak data speeds, ultra-low latency, more reliability, massive network capacity, increased availability, and a more uniform user experience.',
    category: 'Network',
    subcategory: 'Wireless Technology',
    relatedTerms: ['LTE', '4G', 'mmWave', 'NR', 'Sub-6'],
    examples: ['iPhone 15 Pro supports 5G', 'Samsung Galaxy S24 Ultra with 5G', '5G mmWave speeds up to 4Gbps'],
    popularity: 95,
    difficulty: 'Intermediate',
    lastUpdated: '2024-10-15',
    readTime: 3,
    expertLevel: 'Advanced',
    tags: ['wireless', 'speed', 'latency', 'next-gen'],
    author: 'Tech Committee',
    rating: 4.8,
    reviews: 142,
    featured: true,
    learningPath: ['4G', 'LTE Advanced', '5G', '6G']
  },
  {
    id: '2',
    term: 'AMOLED',
    shortDefinition: 'Active Matrix Organic Light Emitting Diode display',
    fullDefinition: 'A display technology that uses organic compounds to emit light when electricity is applied. Offers deeper blacks, higher contrast ratios, and better color reproduction than LCD. AMOLED displays are more power-efficient when displaying dark content.',
    category: 'Display',
    subcategory: 'Screen Technology',
    relatedTerms: ['OLED', 'LCD', 'Super AMOLED', 'Dynamic AMOLED', 'LTPO'],
    examples: ['Samsung Galaxy displays', 'Google Pixel screens', 'OnePlus Pro series displays'],
    popularity: 88,
    difficulty: 'Beginner',
    lastUpdated: '2024-09-20',
    readTime: 2,
    expertLevel: 'Basic',
    tags: ['display', 'colors', 'power-efficient', 'samsung'],
    author: 'Display Experts',
    rating: 4.6,
    reviews: 89,
    featured: false,
    learningPath: ['LCD', 'OLED', 'AMOLED', 'Foldable Displays']
  },
  {
    id: '3',
    term: 'Snapdragon',
    shortDefinition: 'Qualcomm mobile processor platform',
    fullDefinition: 'A suite of system-on-chip (SoC) semiconductor products designed by Qualcomm for mobile devices, combining CPU, GPU, DSP, and modem on a single chip. Snapdragon processors are known for their AI capabilities, gaming performance, and 5G integration.',
    category: 'Platform',
    subcategory: 'Processor',
    relatedTerms: ['Processor', 'SoC', 'Chipset', 'Exynos', 'Tensor', 'Mediatek'],
    examples: ['Snapdragon 8 Gen 3', 'Snapdragon 888', 'Snapdragon 7 series for mid-range'],
    popularity: 92,
    difficulty: 'Intermediate',
    lastUpdated: '2024-10-01',
    readTime: 4,
    expertLevel: 'Intermediate',
    tags: ['processor', 'qualcomm', 'performance', 'ai'],
    author: 'Hardware Team',
    rating: 4.7,
    reviews: 156,
    featured: true,
    learningPath: ['Mobile CPUs', 'SoC Architecture', 'Snapdragon Series', 'Benchmarking']
  },
  {
    id: '4',
    term: 'Biometric Authentication',
    shortDefinition: 'Security using biological characteristics',
    fullDefinition: 'Authentication method that uses unique biological characteristics like fingerprints, facial features, iris patterns, or voice to verify user identity. Provides enhanced security compared to traditional passwords and is increasingly used in mobile devices.',
    category: 'Sensors',
    subcategory: 'Security',
    relatedTerms: ['Fingerprint Scanner', 'Face ID', 'Security', 'Under-display Scanner', '3D Face Unlock'],
    examples: ['Face ID on iPhone', 'In-display fingerprint sensors', 'Samsung Ultrasonic Fingerprint'],
    popularity: 85,
    difficulty: 'Beginner',
    lastUpdated: '2024-08-15',
    readTime: 3,
    expertLevel: 'Basic',
    tags: ['security', 'authentication', 'biometrics', 'privacy'],
    author: 'Security Labs',
    rating: 4.5,
    reviews: 78,
    featured: false,
    learningPath: ['Password Security', '2FA', 'Biometrics', 'Advanced Authentication']
  },
  {
    id: '5',
    term: 'Fast Charging',
    shortDefinition: 'Rapid battery charging technology',
    fullDefinition: 'Technology that enables batteries to charge at higher wattages, significantly reducing charging time. Common standards include USB Power Delivery, Quick Charge, and proprietary solutions like VOOC and Warp Charge. Modern fast charging incorporates intelligent thermal management and battery health optimization.',
    category: 'Battery',
    subcategory: 'Charging Technology',
    relatedTerms: ['Battery', 'USB-PD', 'Quick Charge', 'Wireless Charging', 'Reverse Charging'],
    examples: ['65W SuperVOOC', '45W Samsung Fast Charging', 'Apple MagSafe', 'Google 30W Charging'],
    popularity: 90,
    difficulty: 'Beginner',
    lastUpdated: '2024-09-10',
    readTime: 2,
    expertLevel: 'Basic',
    tags: ['battery', 'charging', 'power', 'efficiency'],
    author: 'Power Team',
    rating: 4.4,
    reviews: 134,
    featured: true,
    learningPath: ['Battery Basics', 'Charging Standards', 'Fast Charging', 'Wireless Future']
  }
];

const CATEGORIES = ['All', 'Network', 'Display', 'Platform', 'Camera', 'Battery', 'Connectivity', 'Sensors', 'Software', 'Hardware'];
const DIFFICULTY_LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const SORT_OPTIONS = [
  { value: 'alphabetical', label: 'Alphabetical', icon: BookOpen },
  { value: 'popularity', label: 'Popularity', icon: TrendingUp },
  { value: 'recent', label: 'Recently Updated', icon: Clock },
  { value: 'rating', label: 'Highest Rated', icon: Star },
  { value: 'difficulty', label: 'Difficulty', icon: Target }
];

const ModernGlossary = () => {
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'visual'>('grid');
  const [sortBy, setSortBy] = useState('alphabetical');
  const [bookmarkedTerms, setBookmarkedTerms] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [learningProgress, setLearningProgress] = useState<{[key: string]: number}>({});
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [audioPlaying, setAudioPlaying] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const alphabet = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));

  // Enhanced search with AI-like suggestions
  useEffect(() => {
    if (searchQuery.length > 1) {
      const suggestions = glossaryTerms
        .filter(term => 
          term.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
          term.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        .map(term => term.term)
        .slice(0, 5);
      setSearchSuggestions(suggestions);
      setShowSuggestions(true);
    } else {
      setSearchSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  // Click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Enhanced filtering and sorting
  const filteredTerms = useMemo(() => {
    let terms = glossaryTerms;

    if (searchQuery) {
      terms = terms.filter(term =>
        term.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
        term.shortDefinition.toLowerCase().includes(searchQuery.toLowerCase()) ||
        term.fullDefinition.toLowerCase().includes(searchQuery.toLowerCase()) ||
        term.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    if (selectedCategory !== 'All') {
      terms = terms.filter(term => term.category === selectedCategory);
    }

    if (selectedDifficulty !== 'All') {
      terms = terms.filter(term => term.difficulty === selectedDifficulty);
    }

    // Enhanced sorting
    switch (sortBy) {
      case 'alphabetical':
        return terms.sort((a, b) => a.term.localeCompare(b.term));
      case 'popularity':
        return terms.sort((a, b) => b.popularity - a.popularity);
      case 'recent':
        return terms.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
      case 'rating':
        return terms.sort((a, b) => b.rating - a.rating);
      case 'difficulty':
        const difficultyOrder = { 'Beginner': 0, 'Intermediate': 1, 'Advanced': 2 };
        return terms.sort((a, b) => difficultyOrder[a.difficulty as keyof typeof difficultyOrder] - difficultyOrder[b.difficulty as keyof typeof difficultyOrder]);
      default:
        return terms;
    }
  }, [searchQuery, selectedCategory, selectedDifficulty, sortBy]);

  // Enhanced grouping with multiple view modes
  const groupedTerms = useMemo(() => {
    if (viewMode === 'visual') {
      // Group by category for visual mode
      const grouped: { [key: string]: typeof glossaryTerms } = {};
      filteredTerms.forEach(term => {
        if (!grouped[term.category]) {
          grouped[term.category] = [];
        }
        grouped[term.category].push(term);
      });
      return grouped;
    } else {
      // Group by first letter for list/grid modes
      const grouped: { [key: string]: typeof glossaryTerms } = {};
      filteredTerms.forEach(term => {
        const letter = term.term[0].toUpperCase();
        if (!grouped[letter]) {
          grouped[letter] = [];
        }
        grouped[letter].push(term);
      });
      return grouped;
    }
  }, [filteredTerms, viewMode]);

  // Enhanced scroll to section
  const scrollToSection = (section: string) => {
    const element = document.getElementById(`section-${section}`);
    if (element) {
      const offset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // Enhanced category colors with gradients
  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      Network: 'from-blue-500 to-cyan-500',
      Display: 'from-purple-500 to-pink-500',
      Platform: 'from-green-500 to-emerald-500',
      Camera: 'from-orange-500 to-red-500',
      Battery: 'from-yellow-500 to-orange-500',
      Connectivity: 'from-indigo-500 to-blue-500',
      Sensors: 'from-gray-600 to-gray-800',
      Software: 'from-teal-500 to-blue-500',
      Hardware: 'from-rose-500 to-pink-500'
    };
    return colors[category] || 'from-gray-500 to-gray-700';
  };

  // Enhanced difficulty colors
  const getDifficultyColor = (difficulty: string) => {
    const colors = {
      Beginner: isDark
        ? 'bg-green-900/50 text-green-300 border-green-700'
        : 'bg-green-100 text-green-800 border-green-200',
      Intermediate: isDark
        ? 'bg-yellow-900/50 text-yellow-300 border-yellow-700'
        : 'bg-yellow-100 text-yellow-800 border-yellow-200',
      Advanced: isDark
        ? 'bg-red-900/50 text-red-300 border-red-700'
        : 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[difficulty as keyof typeof colors] || colors.Beginner;
  };

  // Enhanced bookmark functionality
  const toggleBookmark = (termId: string) => {
    setBookmarkedTerms(prev =>
      prev.includes(termId) ? prev.filter(id => id !== termId) : [...prev, termId]
    );
  };

  // Enhanced term expansion with progress tracking
  const handleTermExpand = (termId: string) => {
    setExpandedTerm(expandedTerm === termId ? null : termId);
    
    // Track learning progress
    if (!learningProgress[termId]) {
      setLearningProgress(prev => ({
        ...prev,
        [termId]: 25 // Initial progress when opened
      }));
    }

    // Add to recently viewed
    if (!recentlyViewed.includes(termId)) {
      setRecentlyViewed(prev => [termId, ...prev].slice(0, 10));
    }
  };

  // Enhanced share functionality
  const handleShare = async (term: any) => {
    const shareData = {
      title: `${term.term} - Tech Glossary`,
      text: term.shortDefinition,
      url: window.location.href + `#term-${term.id}`
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${term.term}: ${term.shortDefinition}`);
      // You could add a toast notification here
    }
  };

  // Audio pronunciation simulation
  const handleAudioPlay = (termId: string) => {
    setAudioPlaying(termId);
    // Simulate audio playback
    setTimeout(() => setAudioPlaying(null), 2000);
  };

  // Progress tracking
  const updateLearningProgress = (termId: string, progress: number) => {
    setLearningProgress(prev => ({
      ...prev,
      [termId]: Math.max(progress, prev[termId] || 0)
    }));
  };

  // Enhanced search handler
  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
  };

  // Calculate overall progress
  const overallProgress = useMemo(() => {
    const totalTerms = glossaryTerms.length;
    const completedTerms = Object.values(learningProgress).filter(progress => progress >= 100).length;
    return Math.round((completedTerms / totalTerms) * 100);
  }, [learningProgress]);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark
        ? 'bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 text-white'
        : 'bg-gradient-to-br from-gray-50 via-white to-blue-50 text-gray-900'
    }`}>
      <Header />

      {/* Enhanced Header with Stats */}
      <div className={`mt-20 relative overflow-hidden ${
        isDark
          ? 'bg-gradient-to-r from-gray-800 via-gray-900 to-black text-white'
          : 'bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 text-white'
      }`}>
        <div className={`absolute inset-0 ${isDark ? 'bg-black/40' : 'bg-black/20'}`}></div>
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, ${
            isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.2)'
          } 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                <BookOpen className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-4xl font-bold">Tech Glossary Pro</h1>
                <p className="text-blue-100">Master smartphone technology</p>
              </div>
            </div>
            

          </div>

          {/* Enhanced Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div className="text-center p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
              <div className="text-2xl font-bold">{glossaryTerms.length}</div>
              <div className="text-sm text-blue-100">Total Terms</div>
            </div>
            <div className="text-center p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
              <div className="text-2xl font-bold">{CATEGORIES.length - 1}</div>
              <div className="text-sm text-blue-100">Categories</div>
            </div>
            <div className="text-center p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
              <div className="text-2xl font-bold">{overallProgress}%</div>
              <div className="text-sm text-blue-100">Mastered</div>
            </div>
            <div className="text-center p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
              <div className="text-2xl font-bold">{bookmarkedTerms.length}</div>
              <div className="text-sm text-blue-100">Bookmarked</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span>Learning Progress</span>
              <span>{overallProgress}%</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-400 to-cyan-400 rounded-full transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Search and Controls */}
        <div className="mb-8 space-y-6">
          {/* AI-Powered Search */}
          <div ref={searchRef} className="relative">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Ask about any tech term... (Try '5G' or 'AMOLED')"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setShowSuggestions(true)}
                className={`w-full pl-12 pr-12 py-4 rounded-2xl border-2 ${isDark ? 'border-gray-700 bg-gray-800 text-white placeholder-gray-400' : 'border-gray-200 bg-white text-black placeholder-gray-500'} focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-lg hover:shadow-xl`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              )}
            </div>

            {/* AI Search Suggestions */}
            {showSuggestions && searchSuggestions.length > 0 && (
              <div className={`absolute top-full left-0 right-0 mt-2 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-2xl border shadow-2xl z-50 overflow-hidden`}>
                {searchSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className={`w-full px-4 py-3 text-left transition-colors flex items-center gap-3 ${isDark ? 'hover:bg-gray-700' : 'hover:bg-blue-50'}`}
                  >
                    <Sparkles className="w-4 h-4 text-blue-500" />
                    <span className="font-medium">{suggestion}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Enhanced Control Bar */}
          <div className="flex flex-wrap gap-4 items-center justify-between">
            {/* View Mode Toggle */}
            <div className={`flex gap-1 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-2xl border-2 p-1 shadow-sm`}>
              {[
                { mode: 'grid', icon: Grid, label: 'Grid' },
                { mode: 'list', icon: List, label: 'List' },
                { mode: 'visual', icon: BarChart3, label: 'Visual' }
              ].map(({ mode, icon: Icon, label }) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode as any)}
                  className={`p-3 rounded-xl transition-all flex items-center gap-2 ${
                    viewMode === mode
                      ? 'bg-blue-500 text-white shadow-md'
                      : `text-gray-300 ${isDark ? ' hover:bg-gray-700' : 'hover:bg-gray-100 text-gray-700'}`
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{label}</span>
                </button>
              ))}
            </div>

            {/* Sort Options */}
            <div className="flex gap-2 flex-wrap">
              {SORT_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setSortBy(value)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                    sortBy === value
                      ? 'bg-blue-500 text-white shadow-md'
                      : `${isDark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 border-gray-700' : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'} border`
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-6 py-3 ${isDark ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'} border-2 rounded-xl transition-all flex items-center gap-2 shadow-sm hover:shadow-md`}
            >
              <Filter className="w-5 h-5" />
              Advanced Filters
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Enhanced Advanced Filters */}
          {showFilters && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border-2 border-gray-200 dark:border-gray-700 p-6 shadow-2xl space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Category Filter */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    Categories
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(category => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          selectedCategory === category
                            ? 'bg-blue-500 text-white shadow-md scale-105'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty Filter */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Difficulty Level
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {DIFFICULTY_LEVELS.map(difficulty => (
                      <button
                        key={difficulty}
                        onClick={() => setSelectedDifficulty(difficulty)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          selectedDifficulty === difficulty
                            ? 'bg-blue-500 text-white shadow-md scale-105'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        {difficulty}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Additional Filters */}
              <div className="grid md:grid-cols-3 gap-4">
                <button className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                  <Star className="w-4 h-4 inline mr-2" />
                  Featured Only
                </button>
                <button className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                  <Bookmark className="w-4 h-4 inline mr-2" />
                  Not Learned
                </button>
                <button className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                  <Rocket className="w-4 h-4 inline mr-2" />
                  Quick Learn
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Quick Stats */}
        <div className={`mb-8 ${isDark ? 'bg-gradient-to-r from-gray-900 to-gray-800 border-gray-700' : 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-100'} rounded-2xl p-6 border shadow-sm`}>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Showing</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">{filteredTerms.length}</span>
                <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>of {glossaryTerms.length} terms</span>
              </div>

              {bookmarkedTerms.length > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <Bookmark className="w-4 h-4 text-yellow-500" fill="currentColor" />
                  <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                    {bookmarkedTerms.length} bookmarked
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Beginner</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Intermediate</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Advanced</span>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Alphabetical Navigation */}
        {sortBy === 'alphabetical' && viewMode !== 'visual' && (
          <div className={`mb-8 sticky top-20 ${isDark ? 'bg-gray-900/80 border-gray-700' : 'bg-white/80 border-gray-200'} backdrop-blur-lg z-20 py-4 rounded-2xl border shadow-lg`}>
            <div className="flex flex-wrap justify-center gap-1 px-4">
              {alphabet.map(letter => {
                const hasTerms = Object.keys(groupedTerms).includes(letter);
                return (
                  <button
                    key={letter}
                    onClick={() => scrollToSection(letter)}
                    disabled={!hasTerms}
                    className={`w-10 h-10 rounded-xl text-sm font-bold transition-all transform hover:scale-110 ${
                      hasTerms
                        ? 'bg-gradient-to-br from-blue-500 to-purple-500 text-white hover:shadow-lg shadow-md'
                        : `${isDark ? 'bg-gray-800 text-gray-600' : 'bg-gray-100 text-gray-300'} cursor-not-allowed`
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Enhanced Terms Display */}
        <div className="space-y-12">
          {Object.entries(groupedTerms).map(([section, terms]) => (
            <div key={section} id={`section-${section}`} className="scroll-mt-32">
              {/* Enhanced Section Header */}
              <div className="flex items-center gap-6 mb-8">
                {viewMode === 'visual' ? (
                  <>
                    <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${getCategoryColor(section)} flex items-center justify-center text-white text-2xl font-bold shadow-xl`}>
                      {section.charAt(0)}
                    </div>
                    <div>
                      <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>
                        {section}
                      </h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {terms.length} {terms.length === 1 ? 'term' : 'terms'} in this category
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                      {section}
                    </div>
                    <div>
                      <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>
                        {section}
                      </h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {terms.length} {terms.length === 1 ? 'term' : 'terms'}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Enhanced Terms Grid/List */}
              <div className={
                viewMode === 'grid' ? 'grid md:grid-cols-2 xl:grid-cols-3 gap-6' : 
                viewMode === 'visual' ? 'grid md:grid-cols-2 gap-6' : 'space-y-4'
              }>
                {terms.map(term => (
                  <div
                    key={term.id}
                    id={`term-${term.id}`}
                    className={`group relative ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-2xl border-2 hover:border-blue-500 dark:hover:border-blue-500 transition-all duration-500 overflow-hidden shadow-lg hover:shadow-2xl`}
                  >
                    {/* Progress Indicator */}
                    {learningProgress[term.id] && (
                      <div className="absolute top-4 right-4 z-10">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg">
                          {learningProgress[term.id]}%
                        </div>
                      </div>
                    )}

                    {/* Featured Badge */}
                    {term.featured && (
                      <div className="absolute top-4 left-4 z-10">
                        <div className="px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full text-white text-xs font-bold flex items-center gap-1 shadow-lg">
                          <Star className="w-3 h-3" fill="currentColor" />
                          Featured
                        </div>
                      </div>
                    )}

                    <div className="p-6">
                      {/* Enhanced Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1 pr-4">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className={`text-2xl font-bold ${isDark ? 'text-white group-hover:text-blue-400' : 'text-black group-hover:text-blue-600'} transition-colors`}>
                              {term.term}
                            </h3>

                            {/* Audio Pronunciation */}
                            <button
                              onClick={() => handleAudioPlay(term.id)}
                              className={`p-2 rounded-full ${isDark ? 'bg-gray-700 hover:bg-blue-900' : 'bg-gray-100 hover:bg-blue-100'} transition-colors`}
                            >
                              {audioPlaying === term.id ? (
                                <Pause className="w-4 h-4 text-blue-500" />
                              ) : (
                                <Volume2 className="w-4 h-4 text-gray-500" />
                              )}
                            </button>
                          </div>
                          
                          {/* Category and Difficulty */}
                          <div className="flex flex-wrap gap-2 mb-3">
                            <span className={`px-3 py-1 text-xs font-bold rounded-full bg-gradient-to-r ${getCategoryColor(term.category)} text-white shadow-sm`}>
                              {term.category}
                            </span>
                            <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getDifficultyColor(term.difficulty)} shadow-sm`}>
                              {term.difficulty}
                            </span>
                            {term.expertLevel && (
                              <span className="px-3 py-1 text-xs font-bold rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-sm">
                                {term.expertLevel}
                              </span>
                            )}
                          </div>

                          {/* Enhanced Popularity Bar */}
                          <div className="flex items-center gap-3 mb-4">
                            <div className="flex items-center gap-1">
                              <Eye className="w-4 h-4 text-gray-400" />
                              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                {term.popularity}%
                              </span>
                            </div>
                            <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all"
                                style={{ width: `${term.popularity}%` }}
                              ></div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-500" fill="currentColor" />
                              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                {term.rating}
                              </span>
                            </div>
                          </div>

                          <p className={`leading-relaxed text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            {term.shortDefinition}
                          </p>
                        </div>
                      </div>

                      {/* Enhanced Action Buttons */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => toggleBookmark(term.id)}
                            className={`p-3 rounded-xl transition-all ${
                              bookmarkedTerms.includes(term.id)
                                ? 'bg-yellow-500 text-white shadow-md'
                                : `${isDark ? 'bg-gray-700 text-gray-400 hover:bg-yellow-900' : 'bg-gray-100 text-gray-600 hover:bg-yellow-100'}`
                            }`}
                          >
                            <Bookmark className="w-4 h-4" fill={bookmarkedTerms.includes(term.id) ? 'currentColor' : 'none'} />
                          </button>
                          <button
                            onClick={() => handleShare(term)}
                            className={`${isDark ? 'bg-gray-700 text-gray-400 hover:bg-blue-900 hover:text-blue-400' : 'bg-gray-100 text-gray-600 hover:bg-blue-100 hover:text-blue-600'} p-3 rounded-xl transition-all`}
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                          <button className={`${isDark ? 'bg-gray-700 text-gray-400 hover:bg-green-900 hover:text-green-400' : 'bg-gray-100 text-gray-600 hover:bg-green-100 hover:text-green-600'} p-3 rounded-xl transition-all`}>
                            <Heart className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Read Time */}
                        <div className={`flex items-center gap-1 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          <Clock className="w-3 h-3" />
                          {term.readTime} min read
                        </div>
                      </div>

                      {/* Enhanced Expand Button */}
                      <button
                        onClick={() => handleTermExpand(term.id)}
                        className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-medium rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group/expand"
                      >
                        {expandedTerm === term.id ? 'Show Less' : 'Learn More'}
                        <ChevronDown className={`w-4 h-4 transition-transform ${expandedTerm === term.id ? 'rotate-180' : ''} group-hover/expand:scale-110`} />
                      </button>

                      {/* Enhanced Expanded Content */}
                      {expandedTerm === term.id && (
                        <div className="mt-6 pt-6 border-t-2 border-gray-200 dark:border-gray-700 space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
                          {/* Full Definition */}
                          <div>
                            <h4 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-black'} mb-3 flex items-center gap-2`}>
                              <BookOpen className="w-5 h-5 text-blue-500" />
                              Detailed Explanation
                            </h4>
                            <p className={`leading-relaxed ${isDark ? 'text-gray-300 bg-gray-900 border-gray-700' : 'text-gray-700 bg-gray-50 border-gray-200'} p-4 rounded-xl border`}>
                              {term.fullDefinition}
                            </p>
                          </div>

                          {/* Learning Path */}
                          {term.learningPath && (
                            <div>
                              <h4 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-black'} mb-3 flex items-center gap-2`}>
                                <Rocket className="w-5 h-5 text-green-500" />
                                Learning Path
                              </h4>
                              <div className="flex items-center gap-2 flex-wrap">
                                {term.learningPath.map((step, index) => (
                                  <div key={index} className="flex items-center gap-2">
                                    <span className={`px-3 py-2 bg-gradient-to-r ${isDark ? 'from-green-900 to-blue-900 text-green-200' : 'from-green-100 to-blue-100 text-green-800'} rounded-lg text-sm font-medium`}>
                                      {step}
                                    </span>
                                    {index < term.learningPath.length - 1 && (
                                      <ChevronDown className="w-4 h-4 text-gray-400 rotate-90" />
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Related Terms */}
                          {term.relatedTerms && term.relatedTerms.length > 0 && (
                            <div>
                              <h4 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-black'} mb-3`}>Related Terms</h4>
                              <div className="flex flex-wrap gap-2">
                                {term.relatedTerms.map(relatedTerm => (
                                  <span
                                    key={relatedTerm}
                                    className={`px-4 py-2 bg-gradient-to-r ${isDark ? 'from-gray-700 to-gray-600 text-gray-300' : 'from-gray-100 to-gray-200 text-gray-700'} rounded-lg text-sm font-medium hover:shadow-md transition-all cursor-pointer hover:scale-105`}
                                  >
                                    {relatedTerm}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Examples */}
                          {term.examples && term.examples.length > 0 && (
                            <div>
                              <h4 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-black'} mb-3`}>Real-world Examples</h4>
                              <div className="space-y-3">
                                {term.examples.map((example, index) => (
                                  <div key={index} className={`flex items-start gap-3 ${isDark ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-100'} p-4 rounded-xl border`}>
                                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                                      {index + 1}
                                    </span>
                                    <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>{example}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Tags */}
                          {term.tags && (
                            <div>
                              <h4 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-black'} mb-3`}>Tags</h4>
                              <div className="flex flex-wrap gap-2">
                                {term.tags.map(tag => (
                                  <span
                                    key={tag}
                                    className={`px-3 py-1 bg-gradient-to-r ${isDark ? 'from-purple-900 to-pink-900 text-purple-200' : 'from-purple-100 to-pink-100 text-purple-800'} rounded-full text-xs font-medium`}
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Enhanced Meta Information */}
                          <div className={`pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'} flex items-center justify-between text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            <div className="flex items-center gap-4">
                              <span>By {term.author}</span>
                              <span>•</span>
                              <span>Updated: {term.lastUpdated}</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                {term.popularity}%
                              </span>
                              <span className="flex items-center gap-1">
                                <Star className="w-3 h-3" />
                                {term.rating} ({term.reviews})
                              </span>
                            </div>
                          </div>

                          {/* Progress Tracking */}
                          <div className={`pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                            <div className="flex items-center justify-between mb-2">
                              <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Your Progress
                              </span>
                              <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                {learningProgress[term.id] || 0}%
                              </span>
                            </div>
                            <div className={`h-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-full overflow-hidden`}>
                              <div
                                className="h-full bg-gradient-to-r from-green-400 to-cyan-400 rounded-full transition-all duration-500"
                                style={{ width: `${learningProgress[term.id] || 0}%` }}
                              ></div>
                            </div>
                            <div className="flex gap-2 mt-3">
                              <button
                                onClick={() => updateLearningProgress(term.id, 50)}
                                className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
                              >
                                Mark Half Done
                              </button>
                              <button
                                onClick={() => updateLearningProgress(term.id, 100)}
                                className="flex-1 px-3 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
                              >
                                Mark Complete
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Enhanced No Results */}
        {filteredTerms.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-3xl font-bold text-gray-700 dark:text-gray-300 mb-3">
              No matching terms found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
              We couldn't find any terms matching your search criteria. Try adjusting your filters or search terms.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedDifficulty('All');
                }}
                className="px-8 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all shadow-md hover:shadow-lg font-medium"
              >
                Reset All Filters
              </button>
              <button
                onClick={() => setShowFilters(true)}
                className="px-8 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all border border-gray-200 dark:border-gray-700 font-medium"
              >
                Adjust Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Back to Top Button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-8 right-8 p-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full shadow-2xl hover:shadow-3xl transition-all hover:scale-110 z-50 group"
      >
        <ChevronDown className="w-6 h-6 rotate-180 group-hover:-translate-y-1 transition-transform" />
      </button>

      <Footer />
    </div>
  );
};

export default ModernGlossary;
