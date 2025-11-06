'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useTheme } from '@/lib/theme-context';
import {
  Search, TrendingUp, Clock, Eye, MessageCircle, Bookmark, Share2,
  Filter, Grid, List, ChevronRight, Calendar, User, Tag, Play,
  ThumbsUp, BookOpen, Zap, Sparkles, Crown, Award, Star,
  Menu, X, ArrowRight, ArrowLeft, BookmarkCheck, ExternalLink,
  BarChart3, TrendingDown, Users, Heart, BookText, Lightbulb,
  Smartphone, Laptop, Headphones, Camera, Cpu, Battery,
  Wifi, Bluetooth, Satellite, Radio, Check
} from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

// Enhanced Mock Data dengan lebih banyak metadata dan analytics
const news = [
  {
    id: 1,
    title: "iPhone 16 Pro Review: The Most Advanced Camera System Yet",
    excerpt: "Apple's latest flagship brings groundbreaking computational photography with AI-powered features that redefine mobile photography.",
    content: "Deep dive into the new camera system featuring advanced computational photography...",
    image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&h=600&fit=crop",
    category: "Reviews",
    author: {
      name: "Sarah Johnson",
      avatar: "https://i.pravatar.cc/150?img=1",
      bio: "Senior Tech Analyst with 10+ years in mobile technology",
      verified: true
    },
    date: "2024-10-30",
    views: 45000,
    comments: 128,
    readTime: 8,
    likes: 420,
    shares: 89,
    tags: ["iPhone", "Apple", "Camera", "Photography", "iOS"],
    featured: true,
    trending: true,
    premium: false,
    rating: 4.8,
    sentiment: "positive",
    readRatio: 0.78,
    engagement: 0.92,
    aiSummary: "iPhone 16 Pro sets new standards in computational photography with revolutionary AI features",
    related: [2, 3, 6],
    specs: {
      camera: "48MP Main + 12MP Ultra Wide + 12MP Telephoto",
      display: "6.7-inch Super Retina XDR",
      chipset: "A18 Pro Bionic",
      battery: "4323mAh"
    }
  },
  {
    id: 2,
    title: "Samsung Galaxy S24 Ultra: AI Features That Actually Matter",
    excerpt: "Samsung's AI integration goes beyond gimmicks, offering practical tools that enhance daily productivity and creativity.",
    content: "Comprehensive analysis of Galaxy AI features and their real-world applications...",
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&h=600&fit=crop",
    category: "Reviews",
    author: {
      name: "Michael Chen",
      avatar: "https://i.pravatar.cc/150?img=2",
      bio: "AI & Mobile Technology Expert",
      verified: true
    },
    date: "2024-10-29",
    views: 38000,
    comments: 95,
    readTime: 7,
    likes: 356,
    shares: 67,
    tags: ["Samsung", "Android", "AI", "Productivity", "Innovation"],
    featured: false,
    trending: true,
    premium: true,
    rating: 4.6,
    sentiment: "positive",
    readRatio: 0.82,
    engagement: 0.88,
    aiSummary: "Galaxy AI delivers practical productivity enhancements through intelligent features",
    related: [1, 4, 5],
    specs: {
      camera: "200MP Main + 50MP Periscope + 12MP Ultra Wide",
      display: "6.8-inch Dynamic AMOLED 2X",
      chipset: "Snapdragon 8 Gen 3",
      battery: "5000mAh"
    }
  },
  // ... (data lainnya dengan struktur serupa)
];

const categories = [
  { id: "all", name: "All", icon: Grid, count: 156 },
  { id: "reviews", name: "Reviews", icon: Star, count: 42 },
  { id: "news", name: "Breaking News", icon: Zap, count: 38 },
  { id: "comparisons", name: "Comparisons", icon: BarChart3, count: 24 },
  { id: "tutorials", name: "Tutorials", icon: BookOpen, count: 31 },
  { id: "analysis", name: "Deep Analysis", icon: Lightbulb, count: 18 },
  { id: "opinion", name: "Opinion", icon: MessageCircle, count: 15 }
];

const trendingTags = [
  { name: "AI", count: 45, trending: true },
  { name: "Camera", count: 38, trending: true },
  { name: "5G", count: 32, trending: false },
  { name: "Foldable", count: 28, trending: true },
  { name: "Battery", count: 25, trending: false },
  { name: "Sustainability", count: 22, trending: true }
];

const NewsPage = () => {
  const { isDark } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'magazine'>('magazine');
  const [sortBy, setSortBy] = useState('latest');
  const [savedArticles, setSavedArticles] = useState<number[]>([]);
  const [likedArticles, setLikedArticles] = useState<number[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [readingTime, setReadingTime] = useState<number | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [articlesPerPage] = useState(9);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Enhanced filtering dengan lebih banyak criteria
  const filteredNews = useMemo(() => {
    let filtered = news;

    // Category filter
    if (selectedCategory !== 'all') {
      const category = categories.find(cat => cat.id === selectedCategory);
      filtered = filtered.filter(item => item.category === category?.name);
    }

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        item.author.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Tag filter
    if (activeTag) {
      filtered = filtered.filter(item =>
        item.tags.some(tag => tag.toLowerCase() === activeTag.toLowerCase())
      );
    }

    // Sorting
    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.views - a.views;
        case 'commented':
          return b.comments - a.comments;
        case 'trending':
          return (b.engagement * 100) - (a.engagement * 100);
        case 'rating':
          return b.rating - a.rating;
        default:
          return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
    });
  }, [selectedCategory, searchQuery, sortBy, activeTag]);

  // Pagination
  const paginatedNews = useMemo(() => {
    const startIndex = (currentPage - 1) * articlesPerPage;
    return filteredNews.slice(startIndex, startIndex + articlesPerPage);
  }, [filteredNews, currentPage, articlesPerPage]);

  const totalPages = Math.ceil(filteredNews.length / articlesPerPage);

  const featuredArticle = news.find(item => item.featured);
  const trendingArticles = news.filter(item => item.trending).slice(0, 3);
  const premiumArticles = news.filter(item => item.premium);

  // Enhanced interaction functions
  const toggleSave = (id: number) => {
    setSavedArticles(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleLike = (id: number) => {
    setLikedArticles(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const shareArticle = async (article: any) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      // Show toast notification
    }
  };

  // Enhanced formatting functions
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: days > 365 ? 'numeric' : undefined
    });
  };

  const formatViews = (views: number) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
    return views.toString();
  };

  const calculateReadProgress = () => {
    if (!scrollContainerRef.current) return 0;
    const element = scrollContainerRef.current;
    const totalHeight = element.scrollHeight - element.clientHeight;
    const progress = (element.scrollTop / totalHeight) * 100;
    return Math.min(100, Math.max(0, progress));
  };

  // Scroll effect untuk header
  // useEffect(() => {
  //   const handleScroll = () => {
  //     setIsScrolled(window.scrollY > 100);
  //     setReadingTime(calculateReadProgress());
  //   };

  //   window.addEventListener('scroll', handleScroll);
  //   return () => window.removeEventListener('scroll', handleScroll);
  // }, []);

  // AI Recommendation Engine
  const getRecommendedArticles = (currentArticleId: number) => {
    const currentArticle = news.find(article => article.id === currentArticleId);
    if (!currentArticle) return [];

    return news
      .filter(article =>
        article.id !== currentArticleId &&
        (article.related.includes(currentArticleId) ||
         article.tags.some(tag => currentArticle.tags.includes(tag)))
      )
      .slice(0, 3);
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-400 bg-green-900/30 border border-green-700/50';
      case 'negative': return 'text-red-400 bg-red-900/30 border border-red-700/50';
      default: return 'text-gray-400 bg-gray-900/30 border border-gray-700/50';
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      <Header />



      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${isDark ? 'bg-gray-900' : 'bg-white'}`} ref={scrollContainerRef}>
        {/* Hero Section dengan AI-Powered Featured Article */}
        {featuredArticle && (
          <section className="mt-20 mb-16">
            <div className={`relative rounded-3xl overflow-hidden group ${isDark ? 'bg-gray-800' : 'bg-gray-900'}`}>
              {/* Background Image dengan Gradient Overlay */}
              <div className="absolute inset-0">
                <img
                  src={featuredArticle.image}
                  alt={featuredArticle.title}
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
              </div>

              {/* Content */}
              <div className="relative z-10 p-8 md:p-12 lg:p-16 min-h-[600px] flex flex-col justify-end">
                {/* Badges & Metadata */}
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <div className="flex items-center gap-3">
                    <span className="px-4 py-2 bg-red-500 text-white text-sm font-semibold rounded-full flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      <span>TRENDING</span>
                    </span>
                    <span className="px-4 py-2 bg-white/20 backdrop-blur-sm text-white text-sm font-medium rounded-full">
                      {featuredArticle.category}
                    </span>
                    {featuredArticle.premium && (
                      <span className="px-4 py-2 bg-yellow-500 text-white text-sm font-medium rounded-full flex items-center gap-2">
                        <Crown className="w-4 h-4" />
                        <span>PREMIUM</span>
                      </span>
                    )}
                  </div>

                  {/* AI Sentiment Indicator */}
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${getSentimentColor(featuredArticle.sentiment)}`}>
                    {featuredArticle.sentiment.toUpperCase()}
                  </div>
                </div>

                {/* Title & Excerpt */}
                <div className="max-w-4xl">
                  <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
                    {featuredArticle.title}
                  </h2>

                  <p className="text-xl text-gray-200 mb-8 max-w-3xl leading-relaxed">
                    {featuredArticle.excerpt}
                  </p>

                  {/* AI Summary */}
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 mb-8 border border-white/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-yellow-400" />
                      <span className="text-white font-semibold">AI Summary</span>
                    </div>
                    <p className="text-gray-200 text-sm">{featuredArticle.aiSummary}</p>
                  </div>
                </div>

                {/* Author & Actions */}
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    {/* Author Info */}
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img
                          src={featuredArticle.author.avatar}
                          alt={featuredArticle.author.name}
                          className="w-14 h-14 rounded-2xl ring-4 ring-white/30"
                        />
                        {featuredArticle.author.verified && (
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-white font-semibold text-lg">{featuredArticle.author.name}</p>
                        <p className="text-gray-300 text-sm">{featuredArticle.author.bio}</p>
                        <div className="flex items-center gap-4 mt-1 text-gray-300 text-sm">
                          <span>{formatDate(featuredArticle.date)}</span>
                          <span>•</span>
                          <span>{featuredArticle.readTime} min read</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stats & Actions */}
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    {/* Engagement Stats */}
                    <div className="flex items-center gap-6 text-white/80 text-sm">
                      <span className="flex items-center gap-2">
                        <Eye className="w-4 h-4" />
                        <span>{formatViews(featuredArticle.views)}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <MessageCircle className="w-4 h-4" />
                        <span>{featuredArticle.comments}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <ThumbsUp className="w-4 h-4" />
                        <span>{formatViews(featuredArticle.likes)}</span>
                      </span>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < Math.floor(featuredArticle.rating)
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-400'
                            }`}
                          />
                        ))}
                        <span className="ml-1">{featuredArticle.rating}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleSave(featuredArticle.id)}
                        className={`p-3 rounded-xl transition-all ${
                          savedArticles.includes(featuredArticle.id)
                            ? 'bg-blue-500 text-white'
                            : 'bg-white/20 text-white hover:bg-white/30'
                        }`}
                      >
                        <Bookmark className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => shareArticle(featuredArticle)}
                        className="p-3 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-all"
                      >
                        <Share2 className="w-5 h-5" />
                      </button>
                      <button className="px-6 py-3 bg-white text-gray-900 font-semibold rounded-xl hover:bg-gray-100 transition-all flex items-center gap-2 group">
                        <span>Read Analysis</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Trending Articles Carousel */}
        {trendingArticles.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-2xl font-bold flex items-center gap-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <TrendingUp className="w-6 h-6 text-orange-500" />
                Trending Now
                <span className={`text-sm font-normal ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  • Updated hourly
                </span>
              </h3>
              <button className={`text-sm font-medium hover:text-blue-500 transition-colors flex items-center gap-1 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                View all
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {trendingArticles.map((article, index) => (
                <div key={article.id} className={`group relative rounded-2xl overflow-hidden shadow-lg border hover:shadow-2xl transition-all duration-500 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                  {/* Ranking Badge */}
                  <div className="absolute top-4 left-4 z-10">
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                      #{index + 1}
                    </div>
                  </div>

                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  </div>

                  <div className="p-6">
                    <h4 className={`font-bold mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors ${isDark ? 'text-white' : 'text-gray-900'} ${isDark ? 'group-hover:text-blue-400' : 'group-hover:text-blue-600'}`}>
                      {article.title}
                    </h4>
                    <div className={`flex items-center justify-between text-sm mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      <span>{formatDate(article.date)}</span>
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        {formatViews(article.views)}
                      </span>
                    </div>
                    <button className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-900'}`}>
                      Read Article
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Enhanced Search & Filters */}
            <div className={`rounded-2xl shadow-lg border p-6 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
              {/* Search */}
              <div className="relative mb-4">
                <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-400'}`} />
                <input
                  type="text"
                  placeholder="Search articles, topics, specs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500'}`}
                />
              </div>

              {/* View Toggle */}
              <div className={`flex rounded-xl p-1 mb-4 ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <button
                  onClick={() => setViewMode('magazine')}
                  className={`flex-1 py-2 rounded-lg transition-all text-sm font-medium ${
                    viewMode === 'magazine'
                      ? `shadow-sm ${isDark ? 'bg-gray-700 text-white' : 'bg-white text-gray-900'}`
                      : `${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`
                  }`}
                >
                  Magazine
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`flex-1 py-2 rounded-lg transition-all text-sm font-medium ${
                    viewMode === 'grid'
                      ? `shadow-sm ${isDark ? 'bg-gray-700 text-white' : 'bg-white text-gray-900'}`
                      : `${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`
                  }`}
                >
                  Grid
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`flex-1 py-2 rounded-lg transition-all text-sm font-medium ${
                    viewMode === 'list'
                      ? `shadow-sm ${isDark ? 'bg-gray-700 text-white' : 'bg-white text-gray-900'}`
                      : `${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`
                  }`}
                >
                  List
                </button>
              </div>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4 transition-all duration-300 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
              >
                <option value="latest">Latest First</option>
                <option value="popular">Most Popular</option>
                <option value="trending">Trending</option>
                <option value="commented">Most Discussed</option>
                <option value="rating">Highest Rated</option>
              </select>

              {/* Trending Tags */}
              <div>
                <h4 className={`font-semibold mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  <Tag className="w-4 h-4" />
                  Trending Topics
                </h4>
                <div className="flex flex-wrap gap-2">
                  {trendingTags.map(tag => (
                    <button
                      key={tag.name}
                      onClick={() => setActiveTag(tag.name === activeTag ? null : tag.name)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        activeTag === tag.name
                          ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                          : tag.trending
                          ? `text-orange-700 dark:text-orange-400 ${isDark ? 'bg-orange-900/30' : 'bg-orange-100'}`
                          : `${isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'}`
                      }`}
                    >
                      #{tag.name}
                      <span className="ml-1 text-xs opacity-75">{tag.count}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Newsletter Subscription */}
            <div className={`rounded-2xl p-6 text-white relative overflow-hidden shadow-lg ${isDark ? 'bg-gradient-to-br from-gray-800 to-gray-700 border border-gray-700' : 'bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600'}`}>
              <div className="absolute inset-0 bg-grid-white/10"></div>
              <div className="relative z-10">
                <h4 className="font-bold text-lg mb-2">Tech Insights Pro</h4>
                <p className="text-blue-100 text-sm mb-4">
                  Get AI-curated tech analysis delivered weekly.
                </p>
                <div className="space-y-3">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full px-4 py-3 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50"
                  />
                  <button className="w-full py-3 bg-white text-blue-600 font-semibold rounded-xl hover:bg-gray-100 transition-colors">
                    Join Pro
                  </button>
                </div>
                <p className="text-blue-200 text-xs mt-3 text-center">
                  🛡️ No spam • Unsubscribe anytime
                </p>
              </div>
            </div>
          </div>

          {/* Articles Grid */}
          <div className="lg:col-span-3">
            {/* Category Tabs */}
            <div className={`flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-thin ${isDark ? 'scrollbar-dark' : 'scrollbar-light'}`}>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all ${
                    selectedCategory === category.id
                      ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                      : ` dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700 ${isDark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-800'}`
                  }`}
                >
                  <category.icon className="w-4 h-4" />
                  <span>{category.name}</span>
                  {category.count && (
                    <span className={`px-1.5 py-0.5 text-xs rounded-full ${
                      selectedCategory === category.id
                        ? 'bg-white/20 text-white'
                        : `${isDark ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-600'}`
                    }`}>
                      {category.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Articles Display */}
            <div className={`
              ${viewMode === 'magazine' ? 'grid grid-cols-1 md:grid-cols-2 gap-6' : ''}
              ${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : ''}
              ${viewMode === 'list' ? 'space-y-6' : ''}
            `}>
              {paginatedNews.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  viewMode={viewMode}
                  savedArticles={savedArticles}
                  likedArticles={likedArticles}
                  onSave={toggleSave}
                  onLike={toggleLike}
                  onShare={shareArticle}
                  formatDate={formatDate}
                  formatViews={formatViews}
                  isDark={isDark}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-12">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-xl border transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${isDark ? 'bg-gray-900 border-gray-800 hover:bg-gray-800 text-white' : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-900'}`}
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 rounded-xl font-medium transition-all ${
                        currentPage === page
                          ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                          : `${isDark ? 'bg-gray-900 border border-gray-800 text-gray-400 hover:bg-gray-800' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}

                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-xl border transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${isDark ? 'bg-gray-900 border-gray-800 hover:bg-gray-800 text-white' : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-900'}`}
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

// Enhanced Article Card Component
const ArticleCard = ({
  article,
  viewMode,
  savedArticles,
  likedArticles,
  onSave,
  onLike,
  onShare,
  formatDate,
  formatViews,
  isDark
}: any) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <article className={`
      group rounded-2xl overflow-hidden shadow-lg border hover:shadow-2xl transition-all duration-500 hover:scale-105
      ${viewMode === 'list' ? 'flex' : ''}
      ${viewMode === 'magazine' ? 'h-full' : ''}
      ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}
    `}>
      {/* Image Container */}
      <div className={`
        relative overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-gray-200'}
        ${viewMode === 'list' ? 'w-64 flex-shrink-0' : 'h-48'}
        ${viewMode === 'magazine' ? 'h-56' : ''}
      `}>
        <img
          src={article.image}
          alt={article.title}
          className={`w-full h-full object-cover transition-all duration-700 ${
            imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
          } group-hover:scale-105`}
          onLoad={() => setImageLoaded(true)}
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <span className={`px-3 py-1 backdrop-blur-sm text-xs font-semibold rounded-full ${isDark ? 'bg-gray-900/90 text-white' : 'bg-white/90 text-gray-900'}`}>
            {article.category}
          </span>
          {article.premium && (
            <span className="px-3 py-1 bg-yellow-500/90 backdrop-blur-sm text-xs font-semibold rounded-full text-white flex items-center gap-1">
              <Crown className="w-3 h-3" />
              Premium
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="absolute top-3 right-3 flex gap-2">
          <button
            onClick={() => onSave(article.id)}
            className={`p-2 rounded-full backdrop-blur-sm transition-all ${
              savedArticles.includes(article.id)
                ? 'bg-blue-500 text-white'
                : `hover:scale-110 ${isDark ? 'bg-gray-900/90 text-gray-400' : 'bg-white/90 text-gray-600'}`
            }`}
          >
            <Bookmark className="w-4 h-4" />
          </button>
          <button
            onClick={() => onShare(article)}
            className={`p-2 backdrop-blur-sm rounded-full hover:scale-110 transition-transform ${isDark ? 'bg-gray-900/90 text-gray-400' : 'bg-white/90 text-gray-600'}`}
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content Container */}
      <div className="p-6 flex-1">
        {/* Title */}
        <h3 className={`
          font-bold line-clamp-2 group-hover:text-blue-600 transition-colors
          ${viewMode === 'magazine' ? 'text-xl' : 'text-lg'}
          ${isDark ? 'text-white group-hover:text-blue-400' : 'text-gray-900 group-hover:text-blue-600'}
        `}>
          {article.title}
        </h3>

        {/* Excerpt */}
        <p className={`text-sm mb-4 line-clamp-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          {article.excerpt}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {article.tags.slice(0, 3).map((tag: string) => (
            <span
              key={tag}
              className={`px-2 py-1 text-xs rounded-lg hover:scale-105 transition-transform cursor-pointer ${isDark ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Author & Metadata */}
        <div className={`flex items-center justify-between pt-4 border-t ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
          <div className="flex items-center space-x-3">
            <img
              src={article.author.avatar}
              alt={article.author.name}
              className={`w-8 h-8 rounded-full ring-2 ${isDark ? 'ring-gray-700' : 'ring-gray-200'}`}
            />
            <div>
              <p className={`text-xs font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {article.author.name}
              </p>
              <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{formatDate(article.date)}</p>
            </div>
          </div>

          {/* Engagement Stats */}
          <div className={`flex items-center space-x-4 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            <span className="flex items-center space-x-1">
              <Eye className="w-3.5 h-3.5" />
              <span>{formatViews(article.views)}</span>
            </span>
            <span className="flex items-center space-x-1">
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{article.comments}</span>
            </span>
            <button
              onClick={() => onLike(article.id)}
              className={`flex items-center space-x-1 transition-colors ${likedArticles.includes(article.id) ? 'text-red-500' : ''}`}
            >
              <Heart className={`w-3.5 h-3.5 ${likedArticles.includes(article.id) ? 'fill-current' : ''}`} />
              <span>{article.likes}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default NewsPage;
