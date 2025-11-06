'use client';

import { useState, useRef, useEffect } from 'react';
import { useTheme } from '@/lib/theme-context';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import {
  Star, Share2, Heart, ShoppingCart, TrendingUp, Check, X, ChevronRight,
  ChevronDown, Smartphone, Cpu, Camera, Battery, HardDrive, Wifi, Zap,
  Shield, Calendar, DollarSign, MessageSquare, ThumbsUp, Eye, ExternalLink,
  Copy, Facebook, Twitter, Link as LinkIcon, Award, Users, Clock,
  Play, Pause, RotateCcw, ZoomIn, ZoomOut, Maximize, Minus, Plus,
  BarChart3, Smartphone as Phone, BatteryCharging, Cctv,
  Wifi as WifiIcon, Bluetooth, Cpu as CpuIcon, Palette
} from 'lucide-react';

// Enhanced device data dengan lebih banyak detail
const device = {
  id: 1,
  name: 'iPhone 15 Pro Max',
  brand: 'Apple',
  brandId: 'apple',
  releaseDate: '2023-09-15',
  price: '$1199',
  marketPrice: '$1150 - $1250',
  rating: 4.8,
  reviewCount: 2847,
  images: [
    '/api/placeholder/600/800',
    '/api/placeholder/600/800',
    '/api/placeholder/600/800',
    '/api/placeholder/600/800'
  ],
  status: 'Available',
  availability: 'In Stock',
  popular: true,
  has5G: true,
  tags: ['Flagship', 'Camera Pro', 'Gaming', 'Premium'],
  
  // Enhanced key features dengan icons
  keyFeatures: [
    {
      icon: Eye,
      title: 'ProMotion Display',
      description: '6.7" LTPO Super Retina XDR OLED, 120Hz',
      color: 'blue'
    },
    {
      icon: Cpu,
      title: 'A17 Pro Chip',
      description: 'Apple A17 Pro (3 nm) dengan Neural Engine',
      color: 'green'
    },
    {
      icon: Camera,
      title: 'Pro Camera System',
      description: '48MP + 12MP + 12MP dengan computational photography',
      color: 'purple'
    },
    {
      icon: BatteryCharging,
      title: 'All-Day Battery',
      description: '4422 mAh dengan fast charging 27W',
      color: 'orange'
    }
  ],

  // Enhanced specifications
  specs: {
    network: {
      technology: '5G',
      bands: 'GSM / HSPA / LTE / 5G',
      speed: 'Download up to 7.5 Gbps'
    },
    display: {
      type: 'LTPO Super Retina XDR OLED',
      size: '6.7"',
      resolution: '1290 x 2796 pixels',
      ppi: '460',
      refreshRate: '120Hz',
      hdr: 'Dolby Vision, HDR10',
      brightness: '2000 nits peak'
    },
    performance: {
      os: 'iOS 17',
      chipset: 'Apple A17 Pro',
      cpu: 'Hexa-core (2x3.78 GHz + 4xEfficiency)',
      gpu: 'Apple GPU (6-core graphics)',
      neuralEngine: '16-core'
    },
    camera: {
      main: '48 MP, f/1.8, sensor-shift OIS',
      ultraWide: '12 MP, f/2.2, 120° FOV',
      telephoto: '12 MP, f/2.8, 5x optical zoom',
      features: 'Night Mode, Deep Fusion, Smart HDR 5',
      video: '4K@60fps, ProRes, Dolby Vision HDR'
    },
    battery: {
      capacity: '4422 mAh',
      charging: '27W wired, 15W MagSafe wireless',
      usage: 'Up to 29 hours video playback'
    }
  },

  // Enhanced reviews dengan lebih banyak data
  reviews: [
    { 
      id: 1, 
      userName: 'John Doe', 
      rating: 5, 
      date: '2024-01-15', 
      comment: 'Absolutely amazing phone! The camera quality is outstanding and the titanium build feels premium.',
      helpful: 245,
      verified: true,
      userImage: '/api/placeholder/40/40',
      pros: ['Camera quality', 'Build quality', 'Performance'],
      cons: ['Price']
    },
    { 
      id: 2, 
      userName: 'Sarah Smith', 
      rating: 4, 
      date: '2024-01-10', 
      comment: 'Great performance and battery life. Only downside is the price, but you get what you pay for.',
      helpful: 189,
      verified: true,
      userImage: '/api/placeholder/40/40',
      pros: ['Battery life', 'Display'],
      cons: ['Expensive', 'Heavy']
    }
  ],

  // Enhanced pros & cons
  pros: [
    { title: 'Premium titanium design', icon: Award, impact: 'high' },
    { title: 'Exceptional camera system', icon: Camera, impact: 'high' },
    { title: 'Powerful A17 Pro chip', icon: Cpu, impact: 'high' },
    { title: 'Excellent battery life', icon: Battery, impact: 'medium' },
    { title: '120Hz ProMotion display', icon: Eye, impact: 'medium' }
  ],
  cons: [
    { title: 'Very expensive', icon: DollarSign, impact: 'high' },
    { title: 'No charging brick included', icon: Minus, impact: 'medium' },
    { title: 'Limited customization', icon: Palette, impact: 'low' },
    { title: 'Heavy weight', icon: TrendingUp, impact: 'low' }
  ],

  // Performance metrics
  performance: {
    benchmark: {
      antutu: '1,520,000',
      geekbench: 'Single: 2900, Multi: 7200',
      '3dmark': 'Extreme: 3800'
    },
    gaming: 'Excellent',
    multitasking: 'Outstanding',
    thermals: 'Good'
  }
};

const relatedDevices = [
  { 
    id: 2, 
    name: 'iPhone 15 Pro', 
    price: '$999', 
    rating: 4.7, 
    image: '/api/placeholder/100/150',
    discount: '$100 off'
  },
  { 
    id: 3, 
    name: 'iPhone 15 Plus', 
    price: '$899', 
    rating: 4.6, 
    image: '/api/placeholder/100/150',
    badge: 'Best Value'
  },
  { 
    id: 4, 
    name: 'iPhone 14 Pro Max', 
    price: '$1099', 
    rating: 4.7, 
    image: '/api/placeholder/100/150',
    discount: '$200 off'
  }
];

// New components
const FeatureCard = ({ feature, index, isDark }: { feature: any; index: number; isDark: boolean }) => {
  const Icon = feature.icon;
  const colorMap = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600'
  };

  return (
    <div
      className={`group relative rounded-2xl p-6 border transition-all duration-300 hover:shadow-xl ${isDark ? 'bg-gray-800 border-slate-700 hover:border-blue-400' : 'bg-white border-slate-200 hover:border-blue-300'}`}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className={`w-12 h-12 bg-gradient-to-r ${colorMap[feature.color as keyof typeof colorMap] || colorMap.blue} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <h3 className={`font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{feature.title}</h3>
      <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>{feature.description}</p>
      
      {/* Hover effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  );
};

const SpecComparison = ({ specs, isDark }: { specs: any; isDark: boolean }) => {
  const [selectedSpec, setSelectedSpec] = useState('display');

  const specCategories = [
    { id: 'display', name: 'Display', icon: Eye },
    { id: 'performance', name: 'Performance', icon: Cpu },
    { id: 'camera', name: 'Camera', icon: Camera },
    { id: 'battery', name: 'Battery', icon: Battery }
  ];

  return (
    <div className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
      <h3 className={`font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Spec Comparison</h3>
      
      <div className="flex space-x-2 mb-6 overflow-x-auto">
        {specCategories.map((category) => {
          const Icon = category.icon;
          return (
            <button
              key={category.id}
              onClick={() => setSelectedSpec(category.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                selectedSpec === category.id
                  ? 'bg-blue-600 text-white'
                  : isDark ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{category.name}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {Object.entries(specs[selectedSpec] || {}).map(([key, value]) => (
          <div key={key} className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700 last:border-b-0">
            <span className={`text-sm capitalize ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>{key.replace(/([A-Z])/g, ' $1')}</span>
            <span className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{String(value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ImageGallery = ({ images, deviceName, isDark }: { images: string[]; deviceName: string; isDark: boolean }) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoom || !imageRef.current) return;

    const { left, top, width, height } = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;

    setZoomPosition({ x, y });
  };

  return (
    <div className="space-y-4">
      {/* Main Image with Zoom */}
      <div
        ref={imageRef}
        className={`relative ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-2xl ${isDark ? 'border-gray-700' : 'border-slate-200'} border overflow-hidden cursor-${zoom ? 'zoom-out' : 'zoom-in'}`}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
      >
        <img
          src={images[selectedImage]}
          alt={deviceName}
          className={`w-full h-96 object-cover transition-transform duration-200 ${
            zoom ? 'scale-150' : 'scale-100'
          }`}
          style={{
            transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`
          }}
        />

        {/* Zoom Indicator */}
        {zoom && (
          <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
            Zoom: 150%
          </div>
        )}
      </div>

      {/* Thumbnail Strip */}
      <div className="flex space-x-3 overflow-x-auto pb-2">
        {images.map((image, index) => (
          <button
            key={index}
            onClick={() => setSelectedImage(index)}
            className={`flex-shrink-0 w-20 h-20 rounded-lg border-2 overflow-hidden transition-all ${
              selectedImage === index
                ? 'border-blue-500 ring-2 ring-blue-200'
                : `${isDark ? 'border-gray-600 hover:border-blue-400' : 'border-slate-200 hover:border-blue-300'}`
            }`}
          >
            <img
              src={image}
              alt={`${deviceName} view ${index + 1}`}
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>

      {/* Gallery Controls */}
      <div className="flex justify-between items-center">
        <div className="flex space-x-2">
          <button
            onClick={() => setSelectedImage(prev => (prev - 1 + images.length) % images.length)}
            className={`w-10 h-10 ${isDark ? 'bg-gray-800 hover:bg-gray-700 border-gray-600' : 'bg-white hover:bg-slate-50 border-slate-200'} border rounded-lg flex items-center justify-center transition-colors`}
          >
            <ChevronRight className={`w-5 h-5 ${isDark ? 'text-gray-300' : 'text-slate-700'}`} />
          </button>
          <button
            onClick={() => setSelectedImage(prev => (prev + 1) % images.length)}
            className={`w-10 h-10 ${isDark ? 'bg-gray-800 hover:bg-gray-700 border-gray-600' : 'bg-white hover:bg-slate-50 border-slate-200'} border rounded-lg flex items-center justify-center transition-colors`}
          >
            <ChevronRight className={`w-5 h-5 ${isDark ? 'text-gray-300' : 'text-slate-700'}`} />
          </button>
        </div>

        <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
          {selectedImage + 1} / {images.length}
        </div>
      </div>
    </div>
  );
};

export default function ModernDeviceDetailPage() {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('overview');
  const [isFavorite, setIsFavorite] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewSort, setReviewSort] = useState('helpful');
  const [imageView, setImageView] = useState('gallery');

  // Enhanced tabs dengan lebih banyak opsi
  const tabs = [
    { id: 'overview', name: 'Overview', icon: Eye },
    { id: 'specs', name: 'Specifications', icon: BarChart3 },
    { id: 'reviews', name: 'Reviews', icon: MessageSquare },
    { id: 'performance', name: 'Performance', icon: TrendingUp },
    { id: 'comparison', name: 'Compare', icon: Cctv }
  ];

  // Enhanced floating action buttons
  const FloatingActionBar = () => (
    <div className="fixed top-20 right-4 z-50 flex flex-col space-y-3">
      <button
        onClick={() => setIsFavorite(!isFavorite)}
        className={`w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 ${
          isFavorite
            ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-red-500/25'
            : `${isDark ? 'bg-gray-800 text-gray-300 hover:bg-red-900/30 shadow-gray-900/20' : 'bg-white text-slate-700 hover:bg-red-50 shadow-slate-500/10'}`
        }`}
      >
        <Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
      </button>

      <button
        onClick={() => setShowShareModal(true)}
        className={`w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 ${isDark ? 'bg-gray-800 text-gray-300 hover:bg-blue-900/30 shadow-gray-900/20' : 'bg-white text-slate-700 hover:bg-blue-50 shadow-slate-500/10'}`}
      >
        <Share2 className="w-6 h-6" />
      </button>

      <button className="w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-lg flex items-center justify-center text-white hover:from-blue-700 hover:to-purple-700 transition-all duration-300 hover:scale-110 shadow-blue-500/25">
        <ShoppingCart className="w-6 h-6" />
      </button>
    </div>
  );

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50'}`}>
      <Header />
        <FloatingActionBar />
      
      {/* Enhanced Breadcrumbs */}
      <div className={`backdrop-blur-sm mt-20 border-b ${isDark ? 'bg-gray-900/80 border-gray-800/60' : 'bg-white/80 border-slate-200/60'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm">
            <a href="/" className="text-blue-600 hover:text-blue-700 transition-colors">Home</a>
            <ChevronRight className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
            <a href="/brands" className="text-blue-600 hover:text-blue-700 transition-colors">Brands</a>
            <ChevronRight className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
            <a href={`/brands/${device.brandId}`} className="text-blue-600 hover:text-blue-700 transition-colors">{device.brand}</a>
            <ChevronRight className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
            <span className={`font-semibold ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>{device.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Enhanced Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          
          {/* Left Column - Enhanced Image Gallery */}
          <div className="lg:col-span-6">
            <div className="sticky top-8 space-y-6">
              
              {/* Status & Tags */}
              <div className="flex flex-wrap items-center gap-2">
                {device.status === 'Available' && (
                  <span className="px-3 py-1.5 bg-green-500 text-white text-sm font-semibold rounded-full flex items-center space-x-1.5 shadow-lg shadow-green-500/25">
                    <Check className="w-4 h-4" />
                    <span>In Stock</span>
                  </span>
                )}
                {device.popular && (
                  <span className="px-3 py-1.5 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold rounded-full flex items-center space-x-1.5 shadow-lg shadow-orange-500/25">
                    <TrendingUp className="w-4 h-4" />
                    <span>Trending</span>
                  </span>
                )}
                {device.has5G && (
                  <span className="px-3 py-1.5 bg-blue-500 text-white text-sm font-semibold rounded-full flex items-center space-x-1.5 shadow-lg shadow-blue-500/25">
                    <Wifi className="w-4 h-4" />
                    <span>5G Ready</span>
                  </span>
                )}
                {device.tags.map((tag, index) => (
                  <span key={tag} className={`px-3 py-1.5 text-sm font-medium rounded-full border ${isDark ? 'bg-gray-700 text-gray-300 border-gray-600' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                    {tag}
                  </span>
                ))}
              </div>

              {/* Enhanced Image Gallery */}
              <ImageGallery images={device.images} deviceName={device.name} isDark={isDark} />

              {/* Quick Stats Card */}
              <div className="grid grid-cols-3 gap-4">
                <div className={`text-center p-4 rounded-xl border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>4.8</div>
                  <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Rating</div>
                </div>
                <div className={`text-center p-4 rounded-xl border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>2.8K</div>
                  <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Reviews</div>
                </div>
                <div className={`text-center p-4 rounded-xl border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>#2</div>
                  <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Rank</div>
                </div>
              </div>
            </div>
          </div>

          {/* Middle Column - Enhanced Details */}
          <div className="lg:col-span-6">
            <div className="space-y-6">
              
              {/* Enhanced Device Header */}
              <div className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                <h1 className={`text-4xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {device.brand} {device.name}
                </h1>
                
                <div className="flex items-center space-x-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-5 h-5 ${
                            star <= Math.floor(device.rating)
                              ? 'fill-yellow-400 text-yellow-400'
                              : isDark ? 'text-gray-500' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{device.rating}</span>
                  </div>
                  
    <div className={`h-4 w-px ${isDark ? 'bg-slate-600' : 'bg-slate-300'}`}></div>

    <a href="#reviews" className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors">
      {device.reviewCount.toLocaleString()} reviews
    </a>

    <div className={`h-4 w-px ${isDark ? 'bg-slate-600' : 'bg-slate-300'}`}></div>
                  
                  <div className={`flex items-center space-x-1 text-sm ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                    <Calendar className="w-4 h-4" />
                    <span>Released {new Date(device.releaseDate).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Enhanced Price Section */}
                <div className={`rounded-xl p-4 border ${isDark ? 'bg-gradient-to-br from-gray-800 to-gray-700 border-gray-600' : 'bg-gradient-to-br from-blue-50 to-purple-50 border-blue-100'}`}>
                  <div className="flex items-baseline space-x-3 mb-2">
                    <span className="text-3xl font-bold text-blue-600">{device.price}</span>
                    <span className={`text-lg line-through ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>$1399</span>
                    <span className="px-2 py-1 bg-green-500 text-white text-xs font-semibold rounded-full">
                      Save $200
                    </span>
                  </div>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                    Market range: <span className="font-semibold">{device.marketPrice}</span>
                  </p>
                </div>
              </div>

              {/* Enhanced Key Features Grid */}
              <div className="grid grid-cols-2 gap-4">
                {device.keyFeatures.map((feature, index) => (
                  <FeatureCard key={feature.title} feature={feature} index={index} isDark={isDark} />
                ))}
              </div>

              {/* Enhanced Action Buttons */}
              <div className="grid grid-cols-2 gap-4">
                <button className="flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 hover:shadow-lg shadow-blue-500/25">
                  <ShoppingCart className="w-5 h-5" />
                  <span>Add to Cart</span>
                </button>
                <button className={`flex items-center justify-center space-x-2 px-6 py-4 rounded-xl font-semibold border-2 transition-all duration-300 hover:shadow-lg ${isDark ? 'bg-gray-800 text-blue-400 border-gray-600 hover:border-blue-500' : 'bg-white text-blue-600 border-blue-200 hover:border-blue-400'}`}>
                  <TrendingUp className="w-5 h-5" />
                  <span>Compare</span>
                </button>
              </div>

              {/* Enhanced Pros & Cons */}
              <div className="grid grid-cols-2 gap-4">
                <div className={`rounded-2xl p-5 border ${isDark ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'}`}>
                  <h4 className={`font-bold mb-3 flex items-center ${isDark ? 'text-green-300' : 'text-green-900'}`}>
                    <Check className="w-5 h-5 mr-2" />
                    Advantages
                  </h4>
                  <ul className="space-y-2">
                    {device.pros.map((pro, idx) => {
                      const Icon = pro.icon;
                      return (
                        <li key={idx} className={`text-sm flex items-start ${isDark ? 'text-green-200' : 'text-green-800'}`}>
                          <Icon className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                          {pro.title}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className={`rounded-2xl p-5 border ${isDark ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'}`}>
                  <h4 className={`font-bold mb-3 flex items-center ${isDark ? 'text-red-300' : 'text-red-900'}`}>
                    <X className="w-5 h-5 mr-2" />
                    Considerations
                  </h4>
                  <ul className="space-y-2">
                    {device.cons.map((con, idx) => {
                      const Icon = con.icon;
                      return (
                        <li key={idx} className={`text-sm flex items-start ${isDark ? 'text-red-200' : 'text-red-800'}`}>
                          <Icon className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                          {con.title}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Navigation Tabs */}
        <div className={`rounded-2xl p-2 border mb-8 sticky top-4 z-40 backdrop-blur-sm ${isDark ? 'bg-gray-800 border-slate-700 bg-gray-800/95' : 'bg-white border-slate-200 bg-white/95'}`}>
          <div className="flex space-x-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-3 rounded-xl whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                      : 'text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium">{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-8">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <SpecComparison specs={device.specs} isDark={isDark} />
              </div>
              <div className="space-y-6">
                {/* Performance Metrics */}
                <div className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <h3 className={`font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Performance Score</h3>
                  <div className="space-y-4">
                    {[
                      { label: 'Overall Performance', score: 9.4, maxScore: 10, description: 'Combined CPU, GPU, and memory performance' },
                      { label: 'Gaming Performance', score: 9.8, maxScore: 10, description: 'Graphics and frame rate capabilities' },
                      { label: 'Battery Efficiency', score: 8.9, maxScore: 10, description: 'Power management and battery life' },
                      { label: 'Camera Quality', score: 9.6, maxScore: 10, description: 'Photo and video capture performance' },
                      { label: 'Display Quality', score: 9.7, maxScore: 10, description: 'Screen clarity and refresh rate' }
                    ].map((metric, index) => {
                      const percentage = (metric.score / metric.maxScore) * 100;
                      return (
                        <div key={index}>
                          <div className="flex justify-between items-center mb-1">
                            <span className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>{metric.label}</span>
                            <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{metric.score}/{metric.maxScore}</span>
                          </div>
                          <div className={`h-2 rounded-full overflow-hidden mb-1 ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                            <div
                              className="h-full bg-gradient-to-r from-green-500 to-blue-500 rounded-full transition-all duration-1000"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>{metric.description}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Performance Summary */}
                  <div className={`mt-6 p-4 rounded-lg ${isDark ? 'bg-gray-700 border border-slate-600' : 'bg-slate-50 border border-slate-200'}`}>
                    <div className="flex items-center space-x-2 mb-2">
                      <TrendingUp className={`w-4 h-4 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
                      <span className={`text-sm font-semibold ${isDark ? 'text-green-300' : 'text-green-700'}`}>Performance Summary</span>
                    </div>
                    <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>
                      This device delivers flagship-level performance across all categories, making it ideal for gaming, content creation, and everyday productivity tasks.
                    </p>
                  </div>
                </div>

                {/* Quick Links */}
                <div className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <h3 className={`font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Quick Access</h3>
                  <div className="space-y-3">
                    <button className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-gray-200' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'}`}>
                      <span className="font-medium">Download User Manual</span>
                      <ExternalLink className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
                    </button>
                    <button className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-gray-200' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'}`}>
                      <span className="font-medium">Watch Review Video</span>
                      <Play className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
                    </button>
                    <button className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-gray-200' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'}`}>
                      <span className="font-medium">Find Accessories</span>
                      <ShoppingCart className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Detailed Specifications */}
                <div className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <h3 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>Technical Specifications</h3>

                  <div className="space-y-6">
                    {/* Network */}
                    <div>
                      <h4 className={`font-semibold mb-3 flex items-center ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>
                        <Wifi className="w-5 h-5 mr-2" />
                        Network
                      </h4>
                      <div className="space-y-2 ml-7">
                        {Object.entries(device.specs.network).map(([key, value]) => (
                          <div key={key} className="flex justify-between items-center py-1">
                            <span className={`text-sm capitalize ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>{key.replace(/([A-Z])/g, ' $1')}</span>
                            <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Display */}
                    <div>
                      <h4 className={`font-semibold mb-3 flex items-center ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>
                        <Eye className="w-5 h-5 mr-2" />
                        Display
                      </h4>
                      <div className="space-y-2 ml-7">
                        {Object.entries(device.specs.display).map(([key, value]) => (
                          <div key={key} className="flex justify-between items-center py-1">
                            <span className={`text-sm capitalize ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>{key.replace(/([A-Z])/g, ' $1')}</span>
                            <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Performance */}
                    <div>
                      <h4 className={`font-semibold mb-3 flex items-center ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>
                        <Cpu className="w-5 h-5 mr-2" />
                        Performance
                      </h4>
                      <div className="space-y-2 ml-7">
                        {Object.entries(device.specs.performance).map(([key, value]) => (
                          <div key={key} className="flex justify-between items-center py-1">
                            <span className={`text-sm capitalize ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>{key.replace(/([A-Z])/g, ' $1')}</span>
                            <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Camera & Battery */}
                <div className="space-y-6">
                  <div className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                    <h4 className={`font-semibold mb-3 flex items-center ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>
                      <Camera className="w-5 h-5 mr-2" />
                      Camera System
                    </h4>
                    <div className="space-y-2 ml-7">
                      {Object.entries(device.specs.camera).map(([key, value]) => (
                        <div key={key} className="flex justify-between items-center py-1">
                          <span className={`text-sm capitalize ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>{key.replace(/([A-Z])/g, ' $1')}</span>
                          <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                    <h4 className={`font-semibold mb-3 flex items-center ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>
                      <Battery className="w-5 h-5 mr-2" />
                      Battery & Charging
                    </h4>
                    <div className="space-y-2 ml-7">
                      {Object.entries(device.specs.battery).map(([key, value]) => (
                        <div key={key} className="flex justify-between items-center py-1">
                          <span className={`text-sm capitalize ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>{key.replace(/([A-Z])/g, ' $1')}</span>
                          <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-8">
              {/* Reviews Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Customer Reviews</h3>
                  <p className={`mt-1 ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>{device.reviews.length} reviews • Average {device.rating} stars</p>
                </div>
                <div className="flex items-center space-x-4">
                  <select
                    value={reviewSort}
                    onChange={(e) => setReviewSort(e.target.value)}
                    className={`px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                  >
                    <option value="helpful">Most Helpful</option>
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                    <option value="highest">Highest Rated</option>
                    <option value="lowest">Lowest Rated</option>
                  </select>
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                  >
                    Write Review
                  </button>
                </div>
              </div>

              {/* Reviews List */}
              <div className="space-y-6">
                {device.reviews.map((review) => (
                  <div key={review.id} className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-start space-x-4">
                      <img
                        src={review.userImage}
                        alt={review.userName}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{review.userName}</h4>
                            <div className="flex items-center space-x-2">
                              <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-4 h-4 ${
                                      star <= review.rating
                                        ? 'fill-yellow-400 text-yellow-400'
                                        : isDark ? 'text-gray-500' : 'text-slate-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>{review.date}</span>
                              {review.verified && (
                                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                                  Verified Purchase
                                </span>
                              )}
                            </div>
                          </div>
                          <div className={`flex items-center space-x-1 text-sm ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                            <ThumbsUp className="w-4 h-4" />
                            <span>{review.helpful}</span>
                          </div>
                        </div>

                        <p className={`mb-4 leading-relaxed ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>{review.comment}</p>

                        {/* Pros & Cons */}
                        {(review.pros.length > 0 || review.cons.length > 0) && (
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            {review.pros.length > 0 && (
                              <div>
                                <h5 className={`text-sm font-medium mb-2 flex items-center ${isDark ? 'text-green-300' : 'text-green-700'}`}>
                                  <Check className="w-4 h-4 mr-1" />
                                  Pros
                                </h5>
                                <ul className="space-y-1">
                                  {review.pros.map((pro, idx) => (
                                    <li key={idx} className={`text-sm ${isDark ? 'text-green-200' : 'text-green-800'}`}>• {pro}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {review.cons.length > 0 && (
                              <div>
                                <h5 className={`text-sm font-medium mb-2 flex items-center ${isDark ? 'text-red-300' : 'text-red-700'}`}>
                                  <X className="w-4 h-4 mr-1" />
                                  Cons
                                </h5>
                                <ul className="space-y-1">
                                  {review.cons.map((con, idx) => (
                                    <li key={idx} className={`text-sm ${isDark ? 'text-red-200' : 'text-red-800'}`}>• {con}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex items-center space-x-4">
                          <button className={`flex items-center space-x-1 text-sm ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'} transition-colors`}>
                            <ThumbsUp className="w-4 h-4" />
                            <span>Helpful</span>
                          </button>
                          <button className={`flex items-center space-x-1 text-sm ${isDark ? 'text-gray-400 hover:text-gray-300' : 'text-slate-600 hover:text-slate-700'} transition-colors`}>
                            <MessageSquare className="w-4 h-4" />
                            <span>Reply</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'performance' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Benchmark Scores */}
                <div className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <h3 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>Benchmark Scores</h3>

                  <div className="space-y-6">
                    {Object.entries(device.performance.benchmark).map(([benchmark, score]) => (
                      <div key={benchmark}>
                        <div className="flex justify-between items-center mb-2">
                          <span className={`font-medium capitalize ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>{benchmark}</span>
                          <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{score}</span>
                        </div>
                        <div className={`h-3 rounded-full overflow-hidden ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000"
                            style={{ width: benchmark === 'antutu' ? '95%' : benchmark === 'geekbench' ? '92%' : '88%' }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Performance Categories */}
                <div className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <h3 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>Performance Categories</h3>

                  <div className="space-y-6">
                    {[
                      { name: 'Gaming', score: device.performance.gaming, icon: Zap },
                      { name: 'Multitasking', score: device.performance.multitasking, icon: Cpu },
                      { name: 'Thermals', score: device.performance.thermals, icon: TrendingUp }
                    ].map((category) => {
                      const Icon = category.icon;
                      return (
                        <div key={category.name}>
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <Icon className={`w-5 h-5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                              <span className={`font-medium ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>{category.name}</span>
                            </div>
                            <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{category.score}</span>
                          </div>
                          <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                            <div
                              className="h-full bg-gradient-to-r from-green-500 to-blue-500 rounded-full"
                              style={{
                                width: category.score === 'Excellent' ? '95%' :
                                       category.score === 'Outstanding' ? '92%' : '85%'
                              }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Performance Tips */}
              <div className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                <h3 className={`text-xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Performance Tips</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { title: 'Battery Optimization', desc: 'Enable battery saver mode when not gaming', icon: Battery },
                    { title: 'Thermal Management', desc: 'Avoid extended gaming sessions in hot environments', icon: TrendingUp },
                    { title: 'App Management', desc: 'Close unused apps to free up RAM', icon: Cpu },
                    { title: 'Storage Maintenance', desc: 'Keep at least 10GB free space for optimal performance', icon: HardDrive }
                  ].map((tip, index) => {
                    const Icon = tip.icon;
                    return (
                      <div key={index} className={`p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="flex items-start space-x-3">
                          <Icon className={`w-5 h-5 mt-0.5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                          <div>
                            <h4 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>{tip.title}</h4>
                            <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>{tip.desc}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'comparison' && (
            <div className="space-y-8">
              <div>
                <h3 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>Compare with Similar Devices</h3>
                <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>See how this device stacks up against competitors in the same price range</p>
              </div>

              {/* Comparison Table */}
              <div className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                <div className={`px-6 py-4 border-b ${isDark ? 'border-slate-700 bg-gray-700' : 'border-slate-200 bg-slate-50'}`}>
                  <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Feature Comparison</h4>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className={`border-b ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                        <th className={`px-6 py-4 text-left font-semibold ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>Feature</th>
                        <th className={`px-6 py-4 text-center font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>iPhone 15 Pro Max</th>
                        <th className={`px-6 py-4 text-center font-semibold ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Samsung Galaxy S24 Ultra</th>
                        <th className={`px-6 py-4 text-center font-semibold ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Google Pixel 8 Pro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { feature: 'Display Size', current: '6.7"', samsung: '6.8"', pixel: '6.7"' },
                        { feature: 'Resolution', current: '1290 x 2796', samsung: '1440 x 3120', pixel: '1344 x 2992' },
                        { feature: 'Refresh Rate', current: '120Hz', samsung: '120Hz', pixel: '120Hz' },
                        { feature: 'RAM', current: '8GB', samsung: '12GB', pixel: '12GB' },
                        { feature: 'Storage', current: '256GB', samsung: '256GB', pixel: '128GB' },
                        { feature: 'Battery', current: '4422mAh', samsung: '5000mAh', pixel: '5050mAh' },
                        { feature: 'Camera', current: '48MP', samsung: '200MP', pixel: '50MP' },
                        { feature: 'Price', current: '$1199', samsung: '$1299', pixel: '$999' }
                      ].map((comparison, index) => (
                        <tr key={index} className={`border-b ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                          <td className={`px-6 py-4 font-medium ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>{comparison.feature}</td>
                          <td className={`px-6 py-4 text-center font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{comparison.current}</td>
                          <td className={`px-6 py-4 text-center ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>{comparison.samsung}</td>
                          <td className={`px-6 py-4 text-center ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>{comparison.pixel}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Comparison Summary */}
              <div className={`rounded-2xl p-6 border ${isDark ? 'bg-gray-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                <h3 className={`text-xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Comparison Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className={`p-4 rounded-lg text-center ${isDark ? 'bg-green-900/20 border border-green-800' : 'bg-green-50 border border-green-200'}`}>
                    <h4 className={`font-semibold mb-2 ${isDark ? 'text-green-300' : 'text-green-700'}`}>Best Value</h4>
                    <p className={`text-sm ${isDark ? 'text-green-200' : 'text-green-800'}`}>Google Pixel 8 Pro offers excellent camera performance at a lower price point.</p>
                  </div>
                  <div className={`p-4 rounded-lg text-center ${isDark ? 'bg-blue-900/20 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}>
                    <h4 className={`font-semibold mb-2 ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>Best Performance</h4>
                    <p className={`text-sm ${isDark ? 'text-blue-200' : 'text-blue-800'}`}>iPhone 15 Pro Max leads in overall performance and ecosystem integration.</p>
                  </div>
                  <div className={`p-4 rounded-lg text-center ${isDark ? 'bg-purple-900/20 border border-purple-800' : 'bg-purple-50 border border-purple-200'}`}>
                    <h4 className={`font-semibold mb-2 ${isDark ? 'text-purple-300' : 'text-purple-700'}`}>Best Battery</h4>
                    <p className={`text-sm ${isDark ? 'text-purple-200' : 'text-purple-800'}`}>Samsung Galaxy S24 Ultra offers the largest battery capacity.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Add other tab contents here... */}
        </div>

        {/* Enhanced Related Devices */}
        <div className="mt-16">
          <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>Related Devices</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedDevices.map((related) => (
              <div key={related.id} className={`group rounded-2xl p-6 border transition-all duration-300 hover:shadow-xl ${isDark ? 'bg-gray-800 border-slate-700 hover:border-blue-400' : 'bg-white border-slate-200 hover:border-blue-300'}`}>
                <div className="flex items-start space-x-4">
                  <img
                    src={related.image}
                    alt={related.name}
                    className="w-20 h-24 object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="flex-1">
                    <h4 className={`font-semibold mb-2 transition-colors ${isDark ? 'text-white group-hover:text-blue-400' : 'text-slate-900 group-hover:text-blue-600'}`}>
                      {related.name}
                    </h4>
                    <p className="text-blue-600 font-bold text-lg mb-2">{related.price}</p>
                    <div className="flex items-center space-x-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3 h-3 ${
                              star <= Math.floor(related.rating)
                                ? 'fill-yellow-400 text-yellow-400'
                                : isDark ? 'text-gray-500' : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>({related.rating})</span>
                    </div>
                    {related.discount && (
                      <span className={`inline-block mt-2 px-2 py-1 text-xs font-semibold rounded ${isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'}`}>
                        {related.discount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Enhanced Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in fade-in duration-300">
            {/* Modal content remains similar but with enhanced animations */}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
