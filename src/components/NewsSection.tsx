'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '@/lib/theme-context';
import {
  Newspaper,
  Clock,
  Eye,
  MessageSquare,
  TrendingUp,
  Bookmark,
  Share2,
  ArrowRight,
  Filter,
  Search,
  ChevronRight,
  Zap,
  Video,
  FileText,
  Award,
  ExternalLink,
  ThumbsUp,
  Play,
  Menu,
  X,
  Bell,
  User,
  Settings,
  Moon,
  Sun
} from 'lucide-react';

const NewsSection = () => {
  const { isDark } = useTheme();

  // Enhanced mock data with more properties
  const news = [
    {
      id: 1,
      title: 'iPhone 16 Pro Max: Everything We Know So Far',
      excerpt: 'Apple\'s next flagship is rumored to feature groundbreaking camera technology and a revolutionary design. Here\'s what to expect.',
      image: 'https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=800&q=80',
      category: 'Rumors',
      author: 'John Smith',
      authorAvatar: 'https://i.pravatar.cc/150?img=12',
      date: '2 hours ago',
      readTime: '5 min read',
      views: '12.5K',
      comments: 234,
      likes: 456,
      trending: true,
      featured: true,
      type: 'article',
      tags: ['Apple', 'iPhone', 'Rumors', '2024'],
      popularity: 95,
      readingProgress: 0
    },
    {
      id: 2,
      title: 'Samsung Galaxy S25 Ultra Review: The New Camera King',
      excerpt: 'After weeks of testing, we finally have our verdict on Samsung\'s latest flagship. The camera system is simply unmatched.',
      image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&q=80',
      category: 'Reviews',
      author: 'Sarah Johnson',
      authorAvatar: 'https://i.pravatar.cc/150?img=5',
      date: '5 hours ago',
      readTime: '8 min read',
      views: '28.3K',
      comments: 567,
      likes: 892,
      trending: true,
      featured: false,
      type: 'review',
      tags: ['Samsung', 'Camera', 'Review', 'Android'],
      popularity: 92,
      readingProgress: 0
    },
    // ... other news items with enhanced properties
  ];

  const [state, setState] = useState({
    selectedCategory: 'all',
    searchQuery: '',
    savedArticles: [] as number[],
    likedArticles: [] as number[],
    readArticles: [] as number[],
    mobileMenuOpen: false,
    readingProgress: {} as Record<number, number>,
    viewMode: 'grid' as 'grid' | 'list',
    sortBy: 'latest' as 'latest' | 'popular' | 'trending',
    isLoading: false,
    currentPage: 1,
    articlesPerPage: 6
  });

  // Custom hooks simulation for state management
  const updateState = (updates: Partial<typeof state>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  // Enhanced categories with counts
  const categories = [
    { id: 'all', name: 'All News', icon: Newspaper, count: news.length },
    { id: 'reviews', name: 'Reviews', icon: Award, count: news.filter(n => n.category === 'Reviews').length },
    { id: 'rumors', name: 'Rumors', icon: Zap, count: news.filter(n => n.category === 'Rumors').length },
    { id: 'guides', name: 'Guides', icon: FileText, count: news.filter(n => n.type === 'guide').length },
    { id: 'videos', name: 'Videos', icon: Video, count: news.filter(n => n.type === 'video').length }
  ];

  // Advanced filtering system
  const filteredNews = news.filter(item => {
    const categoryMatch = state.selectedCategory === 'all' || 
                         item.category.toLowerCase() === state.selectedCategory ||
                         item.type === state.selectedCategory;
    
    const searchMatch = !state.searchQuery || 
                       item.title.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
                       item.excerpt.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
                       item.tags.some(tag => tag.toLowerCase().includes(state.searchQuery.toLowerCase()));
    
    return categoryMatch && searchMatch;
  });

  // Sorting system
  const sortedNews = [...filteredNews].sort((a, b) => {
    switch (state.sortBy) {
      case 'popular':
        return b.popularity - a.popularity;
      case 'trending':
        return (b.trending ? 1 : 0) - (a.trending ? 1 : 0);
      default:
        return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
  });

  const featuredArticle = sortedNews.find(item => item.featured);
  const regularNews = sortedNews.filter(item => !item.featured);

  // Enhanced interaction handlers
  const toggleSave = (id: number) => {
    updateState({
      savedArticles: state.savedArticles.includes(id)
        ? state.savedArticles.filter(i => i !== id)
        : [...state.savedArticles, id]
    });
  };

  const toggleLike = (id: number) => {
    updateState({
      likedArticles: state.likedArticles.includes(id)
        ? state.likedArticles.filter(i => i !== id)
        : [...state.likedArticles, id]
    });
  };

  const trackReadingProgress = (id: number, progress: number) => {
    updateState({
      readingProgress: {
        ...state.readingProgress,
        [id]: progress
      }
    });
  };

  // Advanced NewsCard Component with Micro-interactions
  const NewsCard = ({ newsItem, variant = 'default' }: { newsItem: any, variant?: 'default' | 'featured' }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const isSaved = state.savedArticles.includes(newsItem.id);
    const isLiked = state.likedArticles.includes(newsItem.id);
    const readingProgress = state.readingProgress[newsItem.id] || 0;

    if (variant === 'featured') {
      return (
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={`group relative ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-3xl overflow-hidden border ${isDark ? 'border-gray-700' : 'border-gray-200'} hover:border-blue-500 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/20 backdrop-blur-sm bg-opacity-90`}
        >
          <div className="grid lg:grid-cols-2 gap-0">
            {/* Enhanced Image Side */}
            <div className="relative aspect-[4/3] lg:aspect-auto overflow-hidden">
              {!imageLoaded && (
                <div className={`absolute inset-0 animate-pulse ${isDark ? 'bg-gradient-to-br from-gray-700 to-gray-600' : 'bg-gradient-to-br from-gray-200 to-gray-300'}`}></div>
              )}
              <img
                src={newsItem.image}
                alt={newsItem.title}
                onLoad={() => setImageLoaded(true)}
                className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
              
              {/* Enhanced Overlay System */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent lg:bg-gradient-to-r"></div>
              
              {/* Interactive Badges */}
              <div className="absolute top-6 left-6 flex flex-col gap-3">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-600 to-pink-600 rounded-full text-white font-bold text-sm shadow-lg backdrop-blur-sm">
                  <Zap className="w-4 h-4" />
                  FEATURED
                </div>
                {newsItem.trending && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-full text-white font-bold text-sm shadow-lg animate-pulse">
                    <TrendingUp className="w-4 h-4" />
                    TRENDING
                  </div>
                )}
              </div>

              {/* Progress Indicator */}
              {readingProgress > 0 && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-500"
                    style={{ width: `${readingProgress}%` }}
                  ></div>
                </div>
              )}
            </div>

            {/* Enhanced Content Side */}
            <div className="p-8 lg:p-12 flex flex-col justify-center">
              {/* Category and Stats */}
              <div className="flex items-center justify-between mb-4">
                <div className="inline-flex items-center gap-2">
                  <div className={`px-4 py-1.5 rounded-full text-sm font-semibold backdrop-blur-sm ${isDark ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-700'}`}>
                    {newsItem.category}
                  </div>
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>•</span>
                  <div className={`flex items-center gap-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    <Clock className="w-4 h-4" />
                    {newsItem.readTime}
                  </div>
                </div>

                {/* Engagement Stats */}
                <div className={`flex items-center gap-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  <button 
                    onClick={() => toggleLike(newsItem.id)}
                    className={`flex items-center gap-1 transition-all ${
                      isLiked ? 'text-red-500 scale-110' : 'hover:text-red-500'
                    }`}
                  >
                    <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                    {newsItem.likes}
                  </button>
                </div>
              </div>

              {/* Enhanced Title with Gradient Text */}
              <h3 className={`text-3xl lg:text-4xl font-bold bg-gradient-to-r ${isDark ? 'from-white to-blue-200' : 'from-gray-900 to-blue-900'} bg-clip-text text-transparent mb-4 leading-tight group-hover:from-blue-600 group-hover:to-purple-600 transition-all duration-500`}>
                {newsItem.title}
              </h3>

              {/* Improved Excerpt */}
              <p className={`text-lg mb-6 line-clamp-3 leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                {newsItem.excerpt}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-6">
                {newsItem.tags.slice(0, 3).map((tag: any, index: any) => (
                  <span
                    key={index}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'}`}
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Enhanced Author & Stats */}
              <div className={`flex items-center justify-between mb-6 pb-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={newsItem.authorAvatar}
                      alt={newsItem.author}
                      className="w-12 h-12 rounded-full ring-2 ring-blue-500 transition-all group-hover:ring-4"
                    />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div>
                <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {newsItem.author}
                </div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  {newsItem.date}
                </div>
                  </div>
                </div>

                <div className={`flex items-center gap-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  <div className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    {newsItem.views}
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    {newsItem.comments}
                  </div>
                </div>
              </div>

              {/* Enhanced Actions */}
              <div className="flex gap-3">
                <button 
                  onClick={() => trackReadingProgress(newsItem.id, 10)}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 group"
                >
                  Read Full Article
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => toggleSave(newsItem.id)}
                  className={`px-4 py-4 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                    isSaved
                      ? `bg-blue-100 text-blue-600 ${isDark ? 'bg-blue-900/30' : ''}`
                      : `bg-gray-100 hover:bg-gray-200 ${isDark ? 'bg-gray-700 hover:bg-gray-600' : ''}`
                  }`}
                >
                  <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                </button>
                <button className={`px-4 py-4 rounded-xl transition-all duration-300 transform hover:scale-105 ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-gray-400' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}>
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Regular card variant with enhanced features
    return (
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-2xl overflow-hidden border ${isDark ? 'border-gray-700' : 'border-gray-200'} hover:border-blue-500 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-2 backdrop-blur-sm bg-opacity-90`}
      >
        {/* Enhanced Image with Loading */}
        <div className={`relative aspect-[16/10] overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
          {!imageLoaded && (
            <div className={`absolute inset-0 animate-pulse ${isDark ? 'bg-gradient-to-br from-gray-700 to-gray-600' : 'bg-gradient-to-br from-gray-200 to-gray-300'}`}></div>
          )}
          <img
            src={newsItem.image}
            alt={newsItem.title}
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          
          {/* Enhanced Overlay System */}
          <div className={`absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : 'opacity-60'
          }`}></div>

          {/* Enhanced Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            <div className="px-3 py-1 bg-gradient-to-r from-blue-600 to-blue-700 rounded-full text-white text-xs font-semibold backdrop-blur-sm">
              {newsItem.category}
            </div>
            {newsItem.trending && (
              <div className="px-3 py-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full text-white text-xs font-semibold flex items-center gap-1 backdrop-blur-sm">
                <TrendingUp className="w-3 h-3" />
                TRENDING
              </div>
            )}
          </div>

          {/* Enhanced Action Buttons */}
          <div className={`absolute top-3 right-3 flex gap-2 transition-all duration-300 ${
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
          }`}>
            <button 
              onClick={() => toggleSave(newsItem.id)}
              className={`w-8 h-8 backdrop-blur-md rounded-full flex items-center justify-center transition-all duration-300 ${
                isSaved 
                  ? 'bg-blue-500 text-white scale-110' 
                  : 'bg-white/90 hover:bg-white text-gray-700 hover:scale-110'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
            <button className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300">
              <Share2 className="w-4 h-4 text-gray-700" />
            </button>
          </div>

          {/* Progress Indicator */}
          {readingProgress > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-600">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                style={{ width: `${readingProgress}%` }}
              ></div>
            </div>
          )}
        </div>

        {/* Enhanced Content */}
        <div className="p-5">
          {/* Title with Gradient */}
          <h3 className={`text-lg font-bold bg-gradient-to-r ${isDark ? 'from-white to-gray-300' : 'from-gray-900 to-gray-700'} bg-clip-text text-transparent mb-2 line-clamp-2 group-hover:from-blue-600 group-hover:to-purple-600 transition-all duration-300 leading-tight`}>
            {newsItem.title}
          </h3>

          {/* Improved Excerpt */}
          <p className={`text-sm mb-4 line-clamp-2 leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            {newsItem.excerpt}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-4">
            {newsItem.tags.slice(0, 2).map((tag: any, index: any) => (
              <span
                key={index}
                className={`px-2 py-1 rounded-full text-xs ${isDark ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-600'}`}
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Enhanced Author & Stats */}
          <div className={`flex items-center justify-between pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center gap-2">
              <div className="relative">
                <img
                  src={newsItem.authorAvatar}
                  alt={newsItem.author}
                  className="w-8 h-8 rounded-full ring-2 ring-blue-500/20 transition-all group-hover:ring-blue-500/40"
                />
                <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-green-500 rounded-full border border-white"></div>
              </div>
              <div>
                <div className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {newsItem.author}
                </div>
                <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  {newsItem.date}
                </div>
              </div>
            </div>

            <div className={`flex items-center gap-3 text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              <button 
                onClick={() => toggleLike(newsItem.id)}
                className={`flex items-center gap-1 transition-all ${
                  isLiked ? 'text-red-500' : 'hover:text-red-500'
                }`}
              >
                <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                {newsItem.likes}
              </button>
              <div className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {newsItem.views}
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Read More Overlay */}
        <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
          <button
            onClick={() => trackReadingProgress(newsItem.id, 10)}
            className={`relative px-6 py-3 rounded-xl font-semibold shadow-2xl flex items-center gap-2 transform scale-90 group-hover:scale-100 transition-all duration-300 hover:bg-blue-600 hover:text-white ${isDark ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}
          >
            Read Article
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gradient-to-br from-white via-blue-50/30 to-purple-50/20'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Enhanced Header with Controls */}
        <div className="mb-12 pt-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                  <Newspaper className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <h2 className={`text-4xl lg:text-5xl font-bold bg-gradient-to-r ${isDark ? 'from-white to-blue-200' : 'from-gray-900 to-blue-900'} bg-clip-text text-transparent`}>
                  Tech News Hub
                </h2>
                <p className={`text-lg mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Cutting-edge smartphone insights and analysis
                </p>
              </div>
            </div>

            {/* Enhanced Controls */}
            <div className="flex flex-col sm:flex-row gap-4">
              {/* View Controls */}
              <div className={`flex items-center gap-2 ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl p-1 border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                <button
                  onClick={() => updateState({ viewMode: 'grid' })}
                  className={`p-2 rounded-lg transition-all ${
                    state.viewMode === 'grid'
                      ? 'bg-blue-500 text-white shadow-lg'
                      : `${isDark ? 'text-gray-400' : 'text-gray-600'} hover:text-blue-500`
                  }`}
                >
                  <div className="w-4 h-4 grid grid-cols-2 gap-0.5">
                    <div className="bg-current rounded-sm"></div>
                    <div className="bg-current rounded-sm"></div>
                    <div className="bg-current rounded-sm"></div>
                    <div className="bg-current rounded-sm"></div>
                  </div>
                </button>
                <button
                  onClick={() => updateState({ viewMode: 'list' })}
                  className={`p-2 rounded-lg transition-all ${
                    state.viewMode === 'list'
                      ? 'bg-blue-500 text-white shadow-lg'
                      : `${isDark ? 'text-gray-400' : 'text-gray-600'} hover:text-blue-500`
                  }`}
                >
                  <div className="w-4 h-4 flex flex-col gap-0.5">
                    <div className="bg-current h-1 rounded-sm"></div>
                    <div className="bg-current h-1 rounded-sm"></div>
                    <div className="bg-current h-1 rounded-sm"></div>
                  </div>
                </button>
              </div>

              {/* Sort Controls */}
              <select
                value={state.sortBy}
                onChange={(e) => updateState({ sortBy: e.target.value as 'latest' | 'popular' | 'trending' })}
                className={`px-4 py-2 ${isDark ? 'bg-gray-800' : 'bg-white'} border ${isDark ? 'border-gray-700' : 'border-gray-200'} rounded-xl ${isDark ? 'text-white' : 'text-gray-900'} focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="latest">Latest</option>
                <option value="popular">Most Popular</option>
                <option value="trending">Trending</option>
              </select>

              {/* Enhanced Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search articles, tags..."
                  value={state.searchQuery}
                  onChange={(e) => updateState({ searchQuery: e.target.value })}
                  className={`w-full sm:w-64 px-5 py-2.5 pl-12 ${isDark ? 'bg-gray-800' : 'bg-white'} border ${isDark ? 'border-gray-700' : 'border-gray-200'} rounded-xl ${isDark ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-500'} focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>

          {/* Enhanced Category Filters */}
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => updateState({ selectedCategory: category.id })}
                className={`flex items-center gap-3 px-6 py-3 rounded-xl font-semibold transition-all duration-300 group ${
                  state.selectedCategory === category.id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/30 scale-105'
                    : `${isDark ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700'} border ${isDark ? 'border-gray-700' : 'border-gray-200'} hover:border-blue-500 hover:scale-105`
                }`}
              >
                <category.icon className="w-5 h-5" />
                {category.name}
                <span className={`text-sm px-2 py-1 rounded-full ${
                  state.selectedCategory === category.id
                    ? 'bg-white/20 text-white'
                    : `${isDark ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-600'}`
                }`}>
                  {category.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        {state.isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className={`rounded-2xl h-80 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Featured Article */}
            {featuredArticle && (
              <div className="mb-12">
                <NewsCard newsItem={featuredArticle} variant="featured" />
              </div>
            )}

            {/* Regular News Grid/List */}
            <div className={`mb-12 ${
              state.viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
                : 'flex flex-col gap-6'
            }`}>
              {regularNews.map((newsItem) => (
                <NewsCard key={newsItem.id} newsItem={newsItem} />
              ))}
            </div>

            {/* Enhanced Trending Topics */}
            <div className={`rounded-2xl p-8 border mb-12 backdrop-blur-sm ${isDark ? 'bg-blue-900/20 border-blue-800' : 'bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200'}`}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Trending Topics
                    </h3>
                    <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      What the community is talking about
                    </p>
                  </div>
                </div>
                <div className={`flex items-center gap-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  Live Updates
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                {['iPhone 16 Pro', 'Samsung Galaxy S25', 'Foldable Phones', 'Camera Comparisons', 'Battery Life', '5G Technology', 'AI Features', 'Gaming Phones'].map((topic, idx) => (
                  <button
                    key={idx}
                    className={`group px-4 py-3 border rounded-xl text-sm font-medium transition-all hover:scale-105 hover:border-blue-500 hover:shadow-lg flex items-center gap-2 ${isDark ? 'bg-gray-800 hover:bg-blue-900/30 text-gray-300 border-gray-700' : 'bg-white hover:bg-blue-100 text-gray-700 border-gray-200'}`}
                  >
                    <div className="w-2 h-2 bg-blue-500 rounded-full group-hover:scale-150 transition-transform"></div>
                    #{topic}
                    <span className="text-xs text-gray-400 group-hover:text-blue-500">
                      {Math.floor(Math.random() * 1000) + 100}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Enhanced Newsletter */}
            <div className="mt-16 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 rounded-3xl p-12 text-center text-white relative overflow-hidden backdrop-blur-sm">
              {/* Animated Background */}
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-0 right-0 w-64 h-64 bg-purple-500 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
              </div>
              
              <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl mb-6 shadow-2xl">
                  <Bell className="w-8 h-8" />
                </div>
                <h3 className="text-3xl font-bold mb-4">Stay Ahead of the Curve</h3>
                <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
                  Get exclusive insights, early access to reviews, and personalized recommendations delivered to your inbox
                </p>
                <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 px-6 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                  <button className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2">
                    <Bell className="w-5 h-5" />
                    Subscribe
                  </button>
                </div>
                <p className="text-sm text-gray-400 mt-4">
                  Join 50,000+ tech enthusiasts. Unsubscribe at any time.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default NewsSection;
