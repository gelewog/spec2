'use client';

import { useState, useRef, useEffect } from 'react';
import { useTheme } from '@/lib/theme-context';
import {
  Mail, Phone, MapPin, Send, Check, Twitter, Facebook,
  Instagram, Youtube, Github, Linkedin, ChevronUp,
  MessageCircle, Zap, Shield, Globe, Award,
  Clock, Users, Database, Smartphone,
  ArrowRight, Star, Heart, Download,
  Calendar, TrendingUp, BookOpen, Sun, Moon
} from 'lucide-react';

const Footer = () => {
  const { isDark, toggleDarkMode } = useTheme();
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [subscriptionStep, setSubscriptionStep] = useState(1);
  const [formData, setFormData] = useState<{
    email: string;
    preferences: string[];
    frequency: string;
  }>({
    email: '',
    preferences: [],
    frequency: 'weekly'
  });
  const footerRef = useRef<HTMLDivElement>(null);
  const [visibleSections, setVisibleSections] = useState(new Set());

  // Intersection Observer untuk animasi scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections(prev => new Set(prev).add(entry.target.id));
          }
        });
      },
      { threshold: 0.1, rootMargin: '-50px' }
    );

    const sections = footerRef.current?.querySelectorAll('[data-animate]');
    sections?.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  const handleSubscription = async () => {
    if (!email.includes('@')) return;

    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsSubscribed(true);
    setIsLoading(false);
    
    setTimeout(() => {
      setEmail('');
      setIsSubscribed(false);
      setSubscriptionStep(1);
    }, 5000);
  };

  const multiStepSubscribe = () => {
    if (subscriptionStep === 1 && email.includes('@')) {
      setSubscriptionStep(2);
    } else if (subscriptionStep === 2) {
      handleSubscription();
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const quickLinks = {
    'Explore': [
      { name: 'Latest Phones', href: '/phones', icon: Smartphone, badge: 'New' },
      { name: 'Compare Devices', href: '/compare', icon: TrendingUp, badge: 'Popular' },
      { name: 'Brand Directory', href: '/brands', icon: Database },
      { name: 'Price Tracker', href: '/prices', icon: Zap },
    ],
    'Resources': [
      { name: 'In-depth Reviews', href: '/reviews', icon: Star },
      { name: 'News & Updates', href: '/news', icon: BookOpen },
      { name: 'Buying Guide', href: '/guide', icon: Award },
      { name: 'Tech Glossary', href: '/glossary', icon: BookOpen },
    ],
    'Company': [
      { name: 'About Us', href: '/about', icon: Users },
      { name: 'Careers', href: '/careers', icon: Clock, badge: 'Hiring' },
      { name: 'Press Kit', href: '/press', icon: Download },
      { name: 'Contact Sales', href: '/contact', icon: MessageCircle },
    ],
    'Support': [
      { name: 'Help Center', href: '/help', icon: MessageCircle },
      { name: 'Community', href: '/community', icon: Users },
      { name: 'API Access', href: '/api', icon: Database },
      { name: 'Status', href: '/status', icon: Shield },
    ]
  };

  const contactInfo = [
    { 
      icon: Mail, 
      label: 'Email', 
      value: 'info@spec2.com', 
      href: 'mailto:info@spec2.com',
      description: 'Quick response within 2 hours'
    },
    { 
      icon: Phone, 
      label: 'Phone', 
      value: '+1 (555) 123-4567', 
      href: 'tel:+15551234567',
      description: '24/7 customer support'
    },
    { 
      icon: MapPin, 
      label: 'Headquarters', 
      value: '123 Tech Street, Silicon Valley, CA 94000', 
      href: '#',
      description: 'Visit our office'
    },
  ];

  const socialLinks = [
    {
      name: 'Twitter',
      href: '#',
      icon: Twitter,
      color: isDark
        ? 'hover:bg-sky-500/20 hover:text-sky-400 hover:border-sky-400'
        : 'hover:bg-sky-50 hover:text-sky-600 hover:border-sky-200',
      followers: '45K'
    },
    {
      name: 'Facebook',
      href: '#',
      icon: Facebook,
      color: isDark
        ? 'hover:bg-blue-500/20 hover:text-blue-400 hover:border-blue-400'
        : 'hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200',
      followers: '32K'
    },
    {
      name: 'Instagram',
      href: '#',
      icon: Instagram,
      color: isDark
        ? 'hover:bg-pink-500/20 hover:text-pink-400 hover:border-pink-400'
        : 'hover:bg-pink-50 hover:text-pink-600 hover:border-pink-200',
      followers: '68K'
    },
    {
      name: 'YouTube',
      href: '#',
      icon: Youtube,
      color: isDark
        ? 'hover:bg-red-500/20 hover:text-red-400 hover:border-red-400'
        : 'hover:bg-red-50 hover:text-red-600 hover:border-red-200',
      followers: '125K'
    },
    {
      name: 'GitHub',
      href: '#',
      icon: Github,
      color: isDark
        ? 'hover:bg-gray-500/20 hover:text-gray-400 hover:border-gray-400'
        : 'hover:bg-gray-50 hover:text-gray-700 hover:border-gray-200',
      followers: '8.5K'
    },
    {
      name: 'LinkedIn',
      href: '#',
      icon: Linkedin,
      color: isDark
        ? 'hover:bg-blue-600/20 hover:text-blue-500 hover:border-blue-500'
        : 'hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200',
      followers: '24K'
    },
  ];

  const features = [
    { label: '50K+', sublabel: 'Phone Models', icon: Database, color: isDark ? 'from-slate-700 to-slate-600' : 'from-blue-500 to-blue-600' },
    { label: '1M+', sublabel: 'Active Users', icon: Users, color: isDark ? 'from-slate-700 to-slate-600' : 'from-purple-500 to-purple-600' },
    { label: '24/7', sublabel: 'Support', icon: Clock, color: isDark ? 'from-slate-700 to-slate-600' : 'from-green-500 to-green-600' },
    { label: '150+', sublabel: 'Brands', icon: Globe, color: isDark ? 'from-slate-700 to-slate-600' : 'from-orange-500 to-orange-600' },
  ];

  const subscriptionPreferences = [
    { id: 'new-releases', label: 'New Releases', icon: Zap },
    { id: 'reviews', label: 'In-depth Reviews', icon: Star },
    { id: 'deals', label: 'Deals & Discounts', icon: TrendingUp },
    { id: 'tutorials', label: 'How-to Guides', icon: BookOpen },
  ];

  const isSectionVisible = (id: string) => visibleSections.has(id);

  return (
    <footer
      ref={footerRef}
      className={`relative overflow-hidden border-t ${
        isDark
          ? 'bg-slate-900 text-white border-slate-800'
          : 'bg-gradient-to-br from-white via-gray-50 to-gray-100 text-gray-900 border-gray-200'
      }`}
    >
      {/* Modern Animated Background */}
      <div className={`absolute inset-0 ${isDark ? 'opacity-5' : 'opacity-30'}`}>
        {/* Grid Pattern */}
        <div className={`absolute inset-0 bg-[linear-gradient(${isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)'}_1px,transparent_1px),linear-gradient(90deg,${isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)'}_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]`}></div>

        {/* Subtle Orbs */}
        <div className={`absolute top-1/4 left-1/4 w-96 h-96 rounded-full filter blur-3xl animate-float ${isDark ? 'bg-slate-800' : 'bg-blue-100'}`}></div>
        <div className={`absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full filter blur-3xl animate-float ${isDark ? 'bg-slate-800' : 'bg-purple-100'}`} style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Enhanced Stats Section */}
        <div
          id="stats-section"
          data-animate
          className={`py-16 border-b transition-all duration-1000 ${
            isSectionVisible('stats-section')
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-10'
          } ${isDark ? 'border-slate-800' : 'border-gray-200'}`}
        >
          <div className="text-center mb-12">
            <h3 className={`text-3xl md:text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Trusted by Tech Enthusiasts Worldwide
            </h3>
            <p className={`text-lg max-w-2xl mx-auto ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
              Join millions of users who rely on Spec2 for accurate, up-to-date smartphone information
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="text-center group cursor-pointer"
                >
                  <div className="relative inline-block mb-4">
                    <div className={`w-20 h-20 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-500 ${isDark ? 'border border-slate-700' : ''}`}>
                      <Icon className={`w-8 h-8 ${isDark ? 'text-slate-300' : 'text-white'}`} />
                    </div>
                    <div className={`absolute -inset-2 rounded-2xl opacity-0 blur-md transition-opacity duration-500 ${isDark ? 'bg-slate-700 group-hover:opacity-30' : 'bg-gradient-to-br from-blue-500 to-purple-600 group-hover:opacity-10'}`}></div>
                  </div>
                  <div className={`text-3xl md:text-4xl font-bold mb-2 group-hover:scale-110 transition-transform duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {feature.label}
                  </div>
                  <div className={`text-sm group-hover:text-slate-300 transition-colors duration-300 ${isDark ? 'text-slate-400 group-hover:text-slate-300' : 'text-gray-600 group-hover:text-gray-700'}`}>
                    {feature.sublabel}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Enhanced Company Info & Newsletter */}
            <div 
              id="newsletter-section"
              data-animate
              className={`lg:col-span-4 space-y-8 transition-all duration-1000 delay-200 ${
                isSectionVisible('newsletter-section') 
                  ? 'opacity-100 translate-y-0' 
                  : 'opacity-0 translate-y-10'
              }`}
            >
              {/* Enhanced Logo & Description */}
              <div className="group">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="relative">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-500 border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-gradient-to-br from-blue-500 to-purple-600'}`}>
                      <span className={`text-xl font-bold ${isDark ? 'text-slate-300' : 'text-white'}`}>S2</span>
                    </div>
                    <div className={`absolute -inset-2 rounded-xl opacity-0 blur-md transition-opacity duration-500 ${isDark ? 'bg-slate-700 group-hover:opacity-30' : 'bg-gradient-to-br from-blue-500 to-purple-600 group-hover:opacity-10'}`}></div>
                  </div>
                  <div>
                    <h3 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Spec2
                    </h3>
                    <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Smartphone Intelligence Platform</p>
                  </div>
                </div>
                <p className={`leading-relaxed text-lg ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                  Your trusted companion for discovering, comparing, and staying updated with the latest smartphone technology.
                  Empowering informed decisions through comprehensive data and expert insights.
                </p>
              </div>

              {/* Enhanced Multi-step Newsletter */}
              <div className={`backdrop-blur-xl rounded-2xl p-8 border transition-all duration-500 group shadow-lg hover:shadow-xl ${
                isDark
                  ? 'bg-slate-800/50 border-slate-700 hover:border-slate-600'
                  : 'bg-white/80 border-gray-200 hover:border-gray-300'
              }`}>
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                    isDark
                      ? 'bg-slate-700 border-slate-600'
                      : 'bg-gradient-to-br from-blue-500 to-purple-600'
                  }`}>
                    <Mail className={`w-6 h-6 ${isDark ? 'text-slate-300' : 'text-white'}`} />
                  </div>
                  <div>
                    <h4 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Stay in the Loop</h4>
                    <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Get personalized tech insights</p>
                  </div>
                </div>

                {subscriptionStep === 1 && (
                  <div className="space-y-4">
                    <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      Join 50,000+ tech enthusiasts receiving exclusive updates, early access to reviews, and personalized recommendations.
                    </p>
                    <div className="relative">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && multiStepSubscribe()}
                        placeholder="your.email@example.com"
                        className={`w-full px-4 py-4 backdrop-blur-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 ${
                          isDark
                            ? 'bg-slate-900/50 border-slate-600 text-white placeholder-slate-500'
                            : 'bg-white/50 border-gray-300 text-gray-900 placeholder-gray-500'
                        }`}
                      />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2">
                        <button
                          onClick={multiStepSubscribe}
                          disabled={!email.includes('@')}
                          className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center space-x-2 shadow-md ${
                            isDark
                              ? 'bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:cursor-not-allowed text-white border border-slate-600'
                              : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white'
                          }`}
                        >
                          <span>Continue</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {subscriptionStep === 2 && (
                  <div className="space-y-4">
                    <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Choose your interests:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {subscriptionPreferences.map((pref) => {
                        const Icon = pref.icon;
                        return (
                          <label key={pref.id} className="relative">
                            <input
                              type="checkbox"
                              className="absolute opacity-0"
                              onChange={(e) => {
                                const updated = e.target.checked
                                  ? [...formData.preferences, pref.id]
                                  : formData.preferences.filter(id => id !== pref.id);
                                setFormData(prev => ({ ...prev, preferences: updated }));
                              }}
                            />
                            <div className={`p-3 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 group shadow-sm ${
                              isDark
                                ? 'bg-slate-700/50 hover:bg-slate-700 border border-slate-600'
                                : 'bg-white/50 hover:bg-white border border-gray-300'
                            }`}>
                              <div className="flex items-center space-x-2">
                                <Icon className={`w-4 h-4 ${isDark ? 'text-slate-400 group-hover:text-blue-400' : 'text-gray-600 group-hover:text-blue-600'}`} />
                                <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>{pref.label}</span>
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    <button
                      onClick={multiStepSubscribe}
                      disabled={isLoading}
                      className={`w-full px-6 py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 shadow-md hover:shadow-lg disabled:opacity-50 ${
                        isDark
                          ? 'bg-slate-700 hover:bg-slate-600 text-white border border-slate-600'
                          : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white'
                      }`}
                    >
                      {isLoading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : isSubscribed ? (
                        <>
                          <Check className="w-5 h-5" />
                          <span>Subscribed Successfully!</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          <span>Complete Subscription</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Enhanced Links Grid */}
            <div
              id="links-section"
              data-animate
              className={`lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-8 transition-all duration-1000 delay-400 ${
                isSectionVisible('links-section')
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-10'
              }`}
            >
              {Object.entries(quickLinks).map(([category, links], categoryIdx) => (
                <div key={category} className="group">
                  <h4 className={`text-lg font-semibold mb-6 flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    <span>{category}</span>
                    <div className={`ml-3 h-px flex-1 bg-gradient-to-r to-transparent group-hover:from-blue-500 transition-all duration-500 ${isDark ? 'from-slate-700' : 'from-gray-300'}`}></div>
                  </h4>
                  <ul className="space-y-4">
                    {links.map((link, linkIdx) => {
                      const Icon = link.icon;
                      return (
                        <li key={link.name}>
                          <a
                            href={link.href}
                            className={`transition-all duration-300 text-sm flex items-center group/link ${
                              isDark
                                ? 'text-slate-400 hover:text-white'
                                : 'text-gray-600 hover:text-gray-900'
                            }`}
                            style={{ transitionDelay: `${(categoryIdx * 100) + (linkIdx * 50)}ms` }}
                          >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 transition-colors duration-300 border ${
                              isDark
                                ? 'bg-slate-800 group-hover/link:bg-slate-700 border-slate-700'
                                : 'bg-gray-100 group-hover/link:bg-blue-100 border-gray-300'
                            }`}>
                              <Icon className={`w-4 h-4 ${
                                isDark
                                  ? 'text-slate-400 group-hover/link:text-slate-300'
                                  : 'text-gray-600 group-hover/link:text-blue-600'
                              }`} />
                            </div>
                            <div className="flex-1">
                              <span className="group-hover/link:translate-x-1 transition-transform duration-300">
                                {link.name}
                              </span>
                              {'badge' in link && link.badge && (
                                <span className={`ml-2 px-2 py-1 text-xs rounded-full border ${
                                  isDark
                                    ? 'bg-slate-700 border-slate-600'
                                    : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                                }`}>
                                  {link.badge}
                                </span>
                              )}
                            </div>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Enhanced Contact Info Cards */}
          <div
            id="contact-section"
            data-animate
            className={`mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 transition-all duration-1000 delay-600 ${
              isSectionVisible('contact-section')
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-10'
            }`}
          >
            {contactInfo.map((info, idx) => {
              const Icon = info.icon;
              return (
                <a
                  key={idx}
                  href={info.href}
                  className={`group backdrop-blur-xl rounded-2xl p-6 border transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 ${
                    isDark
                      ? 'bg-slate-800/50 border-slate-700 hover:border-slate-600 hover:shadow-slate-900/50'
                      : 'bg-white/80 border-gray-200 hover:border-blue-300 hover:shadow-blue-500/10'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-300 group-hover:scale-110 border ${
                      isDark
                        ? 'bg-slate-700 group-hover:bg-slate-600 border-slate-600'
                        : 'bg-gradient-to-br from-blue-500 to-purple-600'
                    }`}>
                      <Icon className={`w-6 h-6 ${isDark ? 'text-slate-300' : 'text-white'}`} />
                    </div>
                    <div className="flex-1">
                      <div className={`text-sm mb-1 ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>{info.label}</div>
                      <div className={`text-lg font-semibold group-hover:text-white transition-colors duration-300 mb-2 ${
                        isDark ? 'text-slate-300 group-hover:text-white' : 'text-gray-900 group-hover:text-gray-800'
                      }`}>
                        {info.value}
                      </div>
                      <div className={`text-xs group-hover:text-slate-400 transition-colors duration-300 ${
                        isDark ? 'text-slate-500 group-hover:text-slate-400' : 'text-gray-500 group-hover:text-gray-600'
                      }`}>
                        {info.description}
                      </div>
                    </div>
                    <ArrowRight className={`w-5 h-5 group-hover:translate-x-1 transition-all duration-300 ${
                      isDark
                        ? 'text-slate-600 group-hover:text-slate-400'
                        : 'text-gray-400 group-hover:text-blue-500'
                    }`} />
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* Enhanced Bottom Bar */}
        <div className={`border-t py-8 ${isDark ? 'border-slate-700/50' : 'border-gray-200'}`}>
          <div className="flex flex-col lg:flex-row justify-between items-center space-y-8 lg:space-y-0">

            {/* Enhanced Social Links */}
            <div className="flex flex-col items-center lg:items-start space-y-4">
              <div className={`text-sm mb-2 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Follow our journey</div>
              <div className="flex items-center space-x-3">
                {socialLinks.map((social, idx) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      className={`relative w-12 h-12 backdrop-blur-sm rounded-xl flex items-center justify-center border transition-all duration-500 hover:scale-110 hover:-translate-y-1 shadow-sm ${
                        isDark
                          ? 'bg-slate-800 text-slate-400 border-slate-700'
                          : 'bg-white text-gray-600 border-gray-300'
                      } ${social.color}`}
                      aria-label={social.name}
                    >
                      <Icon className="w-5 h-5" />
                      <div className={`absolute -top-8 -right-2 px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 border ${
                        isDark
                          ? 'bg-slate-800 text-slate-400 border-slate-700'
                          : 'bg-white text-gray-600 border-gray-200 shadow-sm'
                      }`}>
                        {social.followers}
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Enhanced Copyright */}
            <div className="text-center lg:text-left">
              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                © 2024 <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Spec2 Technologies Inc.</span>. All rights reserved.
              </p>
              <p className={`text-xs mt-2 flex items-center justify-center lg:justify-start space-x-2 ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>
                <span>Made with</span>
                <Heart className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-red-500'} fill-current animate-pulse`} />
                <span>for tech enthusiasts worldwide</span>
              </p>
            </div>

            {/* Theme Toggle & Scroll to Top */}
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleDarkMode}
                className={`p-3.5 rounded-2xl transition-all duration-300 hover:scale-105 border shadow-lg ${
                  isDark
                    ? 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border-slate-700 hover:border-slate-600 shadow-black/20'
                    : 'bg-gray-100 text-gray-600 hover:text-gray-900 hover:bg-gray-200 border-gray-300 hover:border-gray-400 shadow-black/10'
                }`}
                aria-label="Toggle theme"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              <button
                onClick={scrollToTop}
                className={`group relative w-12 h-12 rounded-xl flex items-center justify-center hover:shadow-2xl transition-all duration-500 hover:scale-110 hover:-translate-y-1 shadow-md border ${
                  isDark
                    ? 'bg-slate-800 hover:shadow-slate-900/50 border-slate-700'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-blue-500/30'
                }`}
                aria-label="Scroll to top"
              >
                <ChevronUp className={`w-5 h-5 ${isDark ? 'text-slate-400 group-hover:text-white' : 'text-white'}`} />
                <div className={`absolute inset-0 rounded-xl opacity-0 blur-md transition-opacity duration-500 ${
                  isDark
                    ? 'bg-slate-700 group-hover:opacity-100'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 group-hover:opacity-100'
                }`}></div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </footer>
  );
};

export default Footer;
