'use client';

import { useState, useEffect, useRef } from 'react';
import { useTheme } from '@/lib/theme-context';
import { 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Star, 
  TrendingUp, 
  Zap,
  Camera,
  Cpu,
  Battery,
  Smartphone,
  ArrowRight,
  Eye,
  Heart,
  Share2,
  Shield,
  Award,
  Clock,
  CheckCircle,
  Video,
  BarChart3,
  Users,
  ShoppingCart,
  RotateCcw,
  Wifi,
  Satellite,
  CpuIcon,
  Scan
} from 'lucide-react';

const Hero = () => {
  const { isDark } = useTheme();

  // Enhanced mock data with more details
  const smartphones = [
    {
      id: 1,
      name: 'iPhone 15 Pro Max',
      brand: 'Apple',
      tagline: 'Titanium Revolution. Unmatched Performance.',
      description: 'The most powerful iPhone ever with aerospace-grade titanium design and groundbreaking A17 Pro chip.',
      image: 'https://images.unsplash.com/photo-1696446702811-1ff0ff535b47?w=800&q=80',
      video: '/videos/iphone-15-pro.mp4',
      price: '$1,199',
      originalPrice: '$1,399',
      rating: 4.9,
      reviews: 2847,
      badge: 'Editor\'s Choice',
      releaseDate: '2024-09-22',
      specs: {
        ram: '8GB',
        storage: '256GB',
        camera: '48MP Pro',
        processor: 'A17 Pro',
        battery: '4422 mAh',
        display: '6.7" Super Retina XDR',
        refreshRate: '120Hz',
        charging: '27W Fast Charge',
        weight: '221g',
        protection: 'Ceramic Shield'
      },
      colors: [
        { name: 'Natural Titanium', value: '#1d1d1f', available: true },
        { name: 'Blue Titanium', value: '#4a5d7a', available: true },
        { name: 'White Titanium', value: '#f5f5f7', available: true },
        { name: 'Black Titanium', value: '#2c2c2e', available: false }
      ],
      features: [
        { name: '5G Advanced', icon: Wifi, description: 'Next-gen connectivity' },
        { name: 'ProRAW Photography', icon: Camera, description: 'Professional editing' },
        { name: 'Action Button', icon: Zap, description: 'Customizable shortcut' },
        { name: 'USB-C 3.0', icon: CpuIcon, description: 'High-speed transfer' }
      ],
      performance: {
        benchmark: 2850,
        batteryLife: '28h',
        cameraScore: 98,
        valueScore: 87
      },
      offers: [
        'Free AirPods Pro',
        'Apple TV+ 1 year free',
        'Trade-in up to $800'
      ]
    },
    {
      id: 2,
      name: 'Samsung Galaxy S24 Ultra',
      brand: 'Samsung',
      tagline: 'AI-Powered Intelligence. Limitless Creativity.',
      description: 'Experience the future with Galaxy AI, revolutionary camera system, and the built-in S Pen.',
      image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&q=80',
      video: '/videos/galaxy-s24-ultra.mp4',
      price: '$1,299',
      originalPrice: '$1,499',
      rating: 4.8,
      reviews: 3421,
      badge: 'AI Innovation',
      releaseDate: '2024-01-31',
      specs: {
        ram: '12GB',
        storage: '512GB',
        camera: '200MP Adaptive',
        processor: 'Snapdragon 8 Gen 3',
        battery: '5000 mAh',
        display: '6.8" Dynamic AMOLED 2X',
        refreshRate: '120Hz',
        charging: '45W Super Fast',
        weight: '232g',
        protection: 'Armor Aluminum'
      },
      colors: [
        { name: 'Titanium Black', value: '#1a1a1a', available: true },
        { name: 'Titanium Gray', value: '#767676', available: true },
        { name: 'Titanium Violet', value: '#b8a9c9', available: true },
        { name: 'Titanium Yellow', value: '#f9dfbc', available: false }
      ],
      features: [
        { name: 'Galaxy AI', icon: Cpu, description: 'On-device intelligence' },
        { name: 'S Pen', icon: BarChart3, description: 'Precision input' },
        { name: 'Space Zoom', icon: Satellite, description: '100x magnification' },
        { name: 'Ray Tracing', icon: Video, description: 'Console-like gaming' }
      ],
      performance: {
        benchmark: 2920,
        batteryLife: '31h',
        cameraScore: 96,
        valueScore: 84
      },
      offers: [
        'Free Galaxy Buds2 Pro',
        'Samsung Care+ 50% off',
        'Trade-in up to $750'
      ]
    },
    {
      id: 3,
      name: 'Google Pixel 8 Pro',
      brand: 'Google',
      tagline: 'Smartest Camera. Most Helpful AI.',
      description: 'Powered by Google Tensor G3 with advanced AI features and 7 years of software updates.',
      image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&q=80',
      video: '/videos/pixel-8-pro.mp4',
      price: '$999',
      originalPrice: '$1,099',
      rating: 4.7,
      reviews: 1892,
      badge: 'Best Android',
      releaseDate: '2023-10-12',
      specs: {
        ram: '12GB',
        storage: '256GB',
        camera: '50MP Pro',
        processor: 'Tensor G3',
        battery: '5050 mAh',
        display: '6.7" LTPO OLED',
        refreshRate: '120Hz',
        charging: '30W Fast Charge',
        weight: '213g',
        protection: 'Gorilla Glass Victus 2'
      },
      colors: [
        { name: 'Obsidian', value: '#1f1f1f', available: true },
        { name: 'Porcelain', value: '#f8f8f8', available: true },
        { name: 'Bay', value: '#9aa5b0', available: true },
        { name: 'Hazel', value: '#c9d5e0', available: false }
      ],
      features: [
        { name: 'Magic Editor', icon: Scan, description: 'AI photo editing' },
        { name: '7 Years Updates', icon: Shield, description: 'Long-term support' },
        { name: 'Night Sight', icon: Camera, description: 'Low-light mastery' },
        { name: 'Pixel VPN', icon: Shield, description: 'Built-in security' }
      ],
      performance: {
        benchmark: 2450,
        batteryLife: '26h',
        cameraScore: 97,
        valueScore: 92
      },
      offers: [
        'Free Pixel Watch 2',
        'YouTube Premium 3 months',
        'Trade-in up to $600'
      ]
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [selectedColor, setSelectedColor] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const currentPhone = smartphones[currentIndex];
  const videoRef = useRef<HTMLVideoElement>(null);

  // Enhanced auto-play with progress tracking
  useEffect(() => {
    if (!isAutoPlay) return;
    
    const interval = setInterval(() => {
      nextSlide();
    }, 6000);

    return () => clearInterval(interval);
  }, [isAutoPlay, currentIndex]);

  // Scroll progress tracking
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (scrollTop / docHeight) * 100;
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const nextSlide = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev === smartphones.length - 1 ? 0 : prev + 1));
    setSelectedColor(0);
    setIsVideoPlaying(false);
    setTimeout(() => setIsTransitioning(false), 600);
  };

  const prevSlide = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev === 0 ? smartphones.length - 1 : prev - 1));
    setSelectedColor(0);
    setIsVideoPlaying(false);
    setTimeout(() => setIsTransitioning(false), 600);
  };

  const goToSlide = (index: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex(index);
    setSelectedColor(0);
    setIsVideoPlaying(false);
    setTimeout(() => setIsTransitioning(false), 600);
  };

  const toggleVideo = () => {
    if (videoRef.current) {
      if (isVideoPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsVideoPlaying(!isVideoPlaying);
    }
  };

  const PerformanceMeter = ({ score, maxScore = 100, label, color }: {
    score: number;
    maxScore?: number;
    label: string;
    color: string;
  }) => (
    <div className="flex items-center gap-3">
      <div className="w-20 text-sm text-gray-400">{label}</div>
      <div className="flex-1 bg-white/5 rounded-full h-2 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-1000 ${color}`}
          style={{ width: `${(score / maxScore) * 100}%` }}
        />
      </div>
      <div className="w-12 text-right font-semibold text-sm">{score}</div>
    </div>
  );

  const SpecCard = ({ icon: Icon, label, value, subtext, color }: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
    subtext: string;
    color: string;
  }) => (
    <div className={`group p-4 backdrop-blur-lg border rounded-2xl transition-all duration-500 hover:scale-105 ${
      isDark
        ? 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
        : 'bg-white/80 border-gray-200 hover:bg-white hover:border-gray-300'
    }`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-xl ${color}`}>
          <Icon className={`w-5 h-5 ${isDark ? 'text-white' : 'text-gray-700'}`} />
        </div>
        <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{label}</div>
      </div>
      <div className={`text-lg font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{value}</div>
      {subtext && <div className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{subtext}</div>}
    </div>
  );

  return (
    <section className={`relative min-h-screen mt-20 overflow-hidden ${
      isDark
        ? 'bg-gray-900'
        : 'bg-gradient-to-br from-white via-gray-50 to-gray-100'
    }`}>
      {/* Advanced Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-float delay-4000"></div>
        
        {/* Animated Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]"></div>
      </div>

      {/* Scroll Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-white/10 z-50">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-4rem)]">
          
          {/* Left Content - Enhanced Information */}
          <div className={`space-y-8 z-10 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>
            {/* Header with Badge and Stats */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`flex items-center gap-2 px-3 py-1.5 backdrop-blur-md border rounded-full ${
                  isDark
                    ? 'bg-white/10 border-white/20'
                    : 'bg-blue-50 border-blue-200'
                }`}>
                  <Award className={`w-4 h-4 ${
                    isDark ? 'text-yellow-400' : 'text-yellow-600'
                  }`} />
                  <span className={`text-sm font-semibold ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>{currentPhone.badge}</span>
                </div>
                <div className={`text-xs px-2 py-1 rounded-full ${
                  isDark
                    ? 'text-gray-400 bg-white/5'
                    : 'text-gray-500 bg-gray-100'
                }`}>
                  Released {new Date(currentPhone.releaseDate).toLocaleDateString()}
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Eye className={`w-4 h-4 ${
                    isDark ? 'text-blue-400' : 'text-blue-600'
                  }`} />
                  <span className={`${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>12.5K</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className={`w-4 h-4 ${
                    isDark ? 'text-green-400' : 'text-green-600'
                  }`} />
                  <span className={`${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>#3 Trending</span>
                </div>
              </div>
            </div>

            {/* Brand and Rating */}
            <div className="flex items-center gap-4">
              <div className={`text-lg font-light uppercase tracking-wider ${
                isDark ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {currentPhone.brand}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(currentPhone.rating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'fill-gray-600 text-gray-600'
                      }`}
                    />
                  ))}
                </div>
                <span className={`font-semibold ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>{currentPhone.rating}</span>
                <span className={`${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>({currentPhone.reviews.toLocaleString()})</span>
              </div>
            </div>

            {/* Title and Description */}
            <div>
              <h1 className={`text-5xl lg:text-6xl font-bold mb-4 leading-tight ${
                isDark
                  ? 'bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent'
                  : 'text-gray-900'
              }`}>
                {currentPhone.name}
              </h1>
              <p className={`text-xl font-light mb-4 ${
                isDark ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {currentPhone.tagline}
              </p>
              <p className={`leading-relaxed ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {currentPhone.description}
              </p>
            </div>

            {/* Navigation Tabs */}
            <div className={`flex gap-2 border-b pb-2 ${
              isDark ? 'border-white/10' : 'border-gray-200'
            }`}>
              {['overview', 'specs', 'performance', 'offers'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === tab
                      ? isDark
                        ? 'bg-white/10 text-white'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                      : isDark
                        ? 'text-gray-400 hover:text-white'
                        : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="min-h-[200px]">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Key Specs Grid */}
                  <div className="grid grid-cols-3 gap-3">
                    <SpecCard
                      icon={Cpu}
                      label="Processor"
                      value={currentPhone.specs.processor}
                      subtext=""
                      color="bg-blue-500/20"
                    />
                    <SpecCard
                      icon={Camera}
                      label="Camera"
                      value={currentPhone.specs.camera}
                      subtext=""
                      color="bg-purple-500/20"
                    />
                    <SpecCard
                      icon={Battery}
                      label="Battery"
                      value={currentPhone.specs.battery}
                      subtext={currentPhone.specs.charging}
                      color="bg-green-500/20"
                    />
                  </div>

                  {/* Features */}
                  <div>
                    <h4 className={`text-sm font-semibold mb-3 ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>KEY FEATURES</h4>
                    <div className="grid grid-cols-2 gap-3">
                      {currentPhone.features.map((feature, idx) => (
                        <div key={idx} className={`flex items-center gap-3 p-3 rounded-xl ${
                          isDark ? 'bg-white/5' : 'bg-gray-50 border border-gray-200'
                        }`}>
                          <feature.icon className={`w-5 h-5 ${
                            isDark ? 'text-blue-400' : 'text-blue-600'
                          }`} />
                          <div>
                            <div className={`font-medium text-sm ${
                              isDark ? 'text-white' : 'text-gray-900'
                            }`}>{feature.name}</div>
                            <div className={`text-xs ${
                              isDark ? 'text-gray-400' : 'text-gray-500'
                            }`}>{feature.description}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'performance' && (
                <div className="space-y-6">
                  <h4 className={`text-sm font-semibold ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>PERFORMANCE METRICS</h4>
                  <div className="space-y-4">
                    <PerformanceMeter
                      score={currentPhone.performance.benchmark}
                      maxScore={3000}
                      label="Benchmark"
                      color="bg-gradient-to-r from-blue-500 to-cyan-500"
                    />
                    <PerformanceMeter
                      score={parseInt(currentPhone.performance.batteryLife)}
                      maxScore={36}
                      label="Battery Life"
                      color="bg-gradient-to-r from-green-500 to-emerald-500"
                    />
                    <PerformanceMeter
                      score={currentPhone.performance.cameraScore}
                      label="Camera"
                      color="bg-gradient-to-r from-purple-500 to-pink-500"
                    />
                    <PerformanceMeter
                      score={currentPhone.performance.valueScore}
                      label="Value"
                      color="bg-gradient-to-r from-orange-500 to-red-500"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'offers' && (
                <div className="space-y-4">
                  <h4 className={`text-sm font-semibold ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>SPECIAL OFFERS</h4>
                  {currentPhone.offers.map((offer, idx) => (
                    <div key={idx} className={`flex items-center gap-3 p-4 rounded-xl border ${
                      isDark
                        ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-white/10'
                        : 'bg-blue-50 border-blue-200'
                    }`}>
                      <CheckCircle className={`w-5 h-5 ${
                        isDark ? 'text-green-400' : 'text-green-600'
                      }`} />
                      <span className={`font-medium ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>{offer}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Color Selection */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className={`text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>Available Colors</div>
                <div className={`text-sm ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  {currentPhone.colors[selectedColor].name}
                </div>
              </div>
              <div className="flex gap-3">
                {currentPhone.colors.map((color, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedColor(idx)}
                    disabled={!color.available}
                    className={`relative w-12 h-12 rounded-xl border-2 transition-all duration-300 ${
                      selectedColor === idx 
                        ? 'border-white scale-110 shadow-lg shadow-blue-500/50' 
                        : 'border-white/30 hover:border-white/60 hover:scale-105'
                    } ${!color.available ? 'opacity-40 grayscale' : ''}`}
                    style={{ backgroundColor: color.value }}
                  >
                    {!color.available && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-6 h-0.5 bg-white/60 rotate-45 rounded-full"></div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Price & CTAs */}
            <div className={`flex items-center gap-6 pt-6 border-t ${
              isDark ? 'border-white/10' : 'border-gray-200'
            }`}>
              <div>
                <div className={`text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>Starting at</div>
                <div className="flex items-center gap-3">
                  <div className={`text-4xl font-bold ${
                    isDark
                      ? 'bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent'
                      : 'text-gray-900'
                  }`}>
                    {currentPhone.price}
                  </div>
                  {currentPhone.originalPrice && (
                    <div className={`text-lg line-through ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      {currentPhone.originalPrice}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-1 flex gap-3">
                <button className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/50 flex items-center justify-center gap-3">
                  <ShoppingCart className="w-5 h-5" />
                  Buy Now
                </button>
                <button className="px-6 py-4 bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2">
                  <Heart className="w-5 h-5" />
                </button>
                <button className="px-6 py-4 bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Content - Enhanced Phone Display */}
          <div className="relative z-10">
            <div className="relative">
              {/* Interactive Phone Display */}
              <div className={`relative aspect-[3/4] max-w-md mx-auto transition-all duration-700 ${
                isTransitioning ? 'opacity-0 translate-y-8' : 'opacity-100 translate-y-0'
              }`}>
                {/* Background Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-cyan-500/20 rounded-3xl blur-3xl transform rotate-6 scale-105"></div>
                
                {/* Main Phone Container */}
                <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl overflow-hidden shadow-2xl border border-white/10">
                  {/* Phone Screen */}
                  <div className="relative aspect-[9/19.5] m-4 rounded-3xl overflow-hidden bg-black">
                    {isVideoPlaying ? (
                      <video
                        ref={videoRef}
                        src={currentPhone.video}
                        className="w-full h-full object-cover"
                        loop
                        muted
                      />
                    ) : (
                      <img
                        src={currentPhone.image}
                        alt={currentPhone.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                    
                    {/* Video Play Button */}
                    <button
                      onClick={toggleVideo}
                      className={`absolute inset-0 flex items-center justify-center bg-black/50 transition-all duration-500 ${
                        isVideoPlaying ? 'opacity-0 hover:opacity-100' : 'opacity-100'
                      }`}
                    >
                      <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-300">
                        <Play className={`w-8 h-8 text-white ${isVideoPlaying ? 'hidden' : ''}`} />
                      </div>
                    </button>
                  </div>

                  {/* Floating Info Card */}
                  <div className="absolute bottom-6 left-6 right-6 bg-gradient-to-r from-black/80 to-black/60 backdrop-blur-xl border border-white/20 rounded-2xl p-4 transform hover:scale-105 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-gray-300 mb-1">Limited Time Offer</div>
                        <div className="text-lg font-bold">Save ${parseInt((currentPhone.originalPrice?.replace('$', '') || '0')) - parseInt(currentPhone.price.replace('$', ''))}</div>
                      </div>
                      <button className="px-4 py-2 bg-white text-black rounded-lg font-semibold text-sm hover:bg-gray-200 transition-colors flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Claim Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Navigation Arrows */}
              <button
                onClick={prevSlide}
                disabled={isTransitioning}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-14 h-14 bg-white/10 backdrop-blur-xl border border-white/20 hover:bg-white/20 rounded-full transition-all duration-500 flex items-center justify-center group disabled:opacity-30"
              >
                <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
              </button>
              <button
                onClick={nextSlide}
                disabled={isTransitioning}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-14 h-14 bg-white/10 backdrop-blur-xl border border-white/20 hover:bg-white/20 rounded-full transition-all duration-500 flex items-center justify-center group disabled:opacity-30"
              >
                <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Enhanced Thumbnails & Controls */}
            <div className="mt-8 space-y-6">
              {/* Thumbnail Navigation with Info */}
              <div className="flex gap-4 justify-center">
                {smartphones.map((phone, idx) => (
                  <button
                    key={phone.id}
                    onClick={() => goToSlide(idx)}
                    className={`relative group text-left transition-all duration-500 ${
                      idx === currentIndex
                        ? 'scale-110' 
                        : 'opacity-60 hover:opacity-100 hover:scale-105'
                    }`}
                  >
                    <div className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all duration-300 ${
                      idx === currentIndex
                        ? 'border-blue-400 shadow-lg shadow-blue-500/50'
                        : 'border-white/20 group-hover:border-white/40'
                    }`}>
                      <img
                        src={phone.image}
                        alt={phone.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className={`absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs whitespace-nowrap transition-all duration-300 ${
                      idx === currentIndex ? 'opacity-100' : 'opacity-0'
                    }`}>
                      {phone.brand}
                    </div>
                  </button>
                ))}
              </div>

              {/* Enhanced Progress & Controls */}
              <div className="flex items-center justify-center gap-6">
                {/* Progress Dots */}
                <div className="flex gap-2">
                  {smartphones.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => goToSlide(idx)}
                      className={`w-3 h-3 rounded-full transition-all duration-500 ${
                        idx === currentIndex
                          ? 'bg-blue-400 scale-125'
                          : 'bg-white/30 hover:bg-white/50'
                      }`}
                    />
                  ))}
                </div>

                {/* Auto-play Toggle */}
                <button
                  onClick={() => setIsAutoPlay(!isAutoPlay)}
                  className={`flex items-center gap-2 px-4 py-2 backdrop-blur-sm border rounded-full transition-all duration-300 text-sm ${
                    isAutoPlay
                      ? 'bg-green-500/20 border-green-500/30 text-green-400'
                      : 'bg-white/10 border-white/20 text-gray-400 hover:text-white'
                  }`}
                >
                  <Play className={`w-4 h-4 ${isAutoPlay ? 'fill-green-400' : ''}`} />
                  <span>Auto-play {isAutoPlay ? 'On' : 'Off'}</span>
                </button>

                {/* Compare Button */}
                <button className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 rounded-full transition-all duration-300 text-sm">
                  <BarChart3 className="w-4 h-4" />
                  <span>Compare</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Scroll Indicator */}
      <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 ${
        isDark ? 'text-white/60' : 'text-gray-500'
      }`}>
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider">
          <span>Explore Features</span>
          <ChevronRight className="w-4 h-4 rotate-90 animate-bounce" />
        </div>
        <div className={`w-px h-8 bg-gradient-to-t ${
          isDark ? 'from-white/60' : 'from-gray-400'
        } to-transparent`}></div>
      </div>
    </section>
  );
};

export default Hero;
