'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { smartphones, news, glossaryTerms, NewsArticle } from '../mockData';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { Button } from '../../components/ui/button';
import { useTheme } from '../../lib/theme-context';

type TabType = 'devices' | 'news' | 'glossary';
type SortOption = 'relevance' | 'newest' | 'oldest' | 'price-low' | 'price-high';

interface SearchResults {
  devices: typeof smartphones;
  news: NewsArticle[];
  glossary: typeof glossaryTerms;
  totalCount: number;
  searchTime: number;
}

const ITEMS_PER_PAGE = 12;

// RAM options for device filtering
const RAM_OPTIONS = ['4GB', '6GB', '8GB', '12GB', '16GB', '24GB'];

// Storage options for device filtering
const STORAGE_OPTIONS = ['64GB', '128GB', '256GB', '512GB', '1TB'];

const SearchResults = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isDark } = useTheme();

  const [activeTab, setActiveTab] = useState<TabType>('devices');
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [currentPage, setCurrentPage] = useState(1);

  // Device-specific filters
  const [selectedRam, setSelectedRam] = useState<string[]>([]);
  const [selectedStorage, setSelectedStorage] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });

  // Get query from URL
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState<SearchResults>({
    devices: [],
    news: [],
    glossary: [],
    totalCount: 0,
    searchTime: 0
  });

  // Perform search across all content
  useEffect(() => {
    if (!query.trim()) {
      setResults({
        devices: [],
        news: [],
        glossary: [],
        totalCount: 0,
        searchTime: 0
      });
      return;
    }

    const startTime = Date.now();
    const lowerQuery = query.toLowerCase();

    // Search devices
    const deviceResults = smartphones.filter(device =>
      device.name.toLowerCase().includes(lowerQuery) ||
      device.brand.toLowerCase().includes(lowerQuery) ||
      device.keyFeatures.display.toLowerCase().includes(lowerQuery) ||
      device.keyFeatures.chipset.toLowerCase().includes(lowerQuery) ||
      device.keyFeatures.camera.toLowerCase().includes(lowerQuery) ||
      device.keyFeatures.ram.toLowerCase().includes(lowerQuery) ||
      device.keyFeatures.storage.toLowerCase().includes(lowerQuery) ||
      device.keyFeatures.battery.toLowerCase().includes(lowerQuery) ||
      device.keyFeatures.os.toLowerCase().includes(lowerQuery) ||
      device.specs.ram.toLowerCase().includes(lowerQuery) ||
      device.specs.storage.toLowerCase().includes(lowerQuery) ||
      device.specs.camera.toLowerCase().includes(lowerQuery) ||
      device.specs.os.toLowerCase().includes(lowerQuery) ||
      device.category.toLowerCase().includes(lowerQuery) ||
      device.status.toLowerCase().includes(lowerQuery)
    );

    // Search news
    const newsResults = news.filter(item =>
      item.title.toLowerCase().includes(lowerQuery) ||
      item.excerpt.toLowerCase().includes(lowerQuery) ||
      item.content.toLowerCase().includes(lowerQuery) ||
      item.category.toLowerCase().includes(lowerQuery) ||
      item.author.name.toLowerCase().includes(lowerQuery)
    );

    // Search glossary
    const glossaryResults = glossaryTerms.filter(term =>
      term.term.toLowerCase().includes(lowerQuery) ||
      term.shortDefinition.toLowerCase().includes(lowerQuery) ||
      term.fullDefinition.toLowerCase().includes(lowerQuery) ||
      term.category.toLowerCase().includes(lowerQuery)
    );

    const searchTime = Date.now() - startTime;
    const totalCount = deviceResults.length + newsResults.length + glossaryResults.length;

    setResults({
      devices: deviceResults,
      news: newsResults,
      glossary: glossaryResults,
      totalCount,
      searchTime
    });
  }, [query]);

  // Apply device filters
  const filteredDevices = useMemo(() => {
    let filtered = results.devices;

    // RAM filter
    if (selectedRam.length > 0) {
      filtered = filtered.filter(device => selectedRam.includes(device.specs.ram));
    }

    // Storage filter
    if (selectedStorage.length > 0) {
      filtered = filtered.filter(device => selectedStorage.includes(device.specs.storage));
    }

    // Brand filter
    if (selectedBrands.length > 0) {
      filtered = filtered.filter(device => selectedBrands.includes(device.brandId));
    }

    // Price range filter
    if (priceRange.min || priceRange.max) {
      filtered = filtered.filter(device => {
        const price = parseFloat(device.price.replace('$', '').replace(',', ''));
        const min = priceRange.min ? parseFloat(priceRange.min) : 0;
        const max = priceRange.max ? parseFloat(priceRange.max) : Infinity;
        return price >= min && price <= max;
      });
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        filtered = filtered.sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
        break;
      case 'oldest':
        filtered = filtered.sort((a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime());
        break;
      case 'price-low':
        filtered = filtered.sort((a, b) =>
          parseFloat(a.price.replace('$', '')) - parseFloat(b.price.replace('$', ''))
        );
        break;
      case 'price-high':
        filtered = filtered.sort((a, b) =>
          parseFloat(b.price.replace('$', '')) - parseFloat(a.price.replace('$', ''))
        );
        break;
      case 'relevance':
      default:
        // Relevance is already based on search matching
        break;
    }

    return filtered;
  }, [results.devices, selectedRam, selectedStorage, selectedBrands, priceRange, sortBy]);

  // Filter and sort news
  const filteredNews = useMemo(() => {
    let filtered = results.news;

    switch (sortBy) {
      case 'newest':
        filtered = filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        break;
      case 'oldest':
        filtered = filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        break;
      default:
        break;
    }

    return filtered;
  }, [results.news, sortBy]);

  // Get unique brands for filter
  const availableBrands = useMemo(() => {
    const brandMap = new Map();
    smartphones.forEach(device => {
      if (!brandMap.has(device.brandId)) {
        brandMap.set(device.brandId, {
          id: device.brandId,
          name: device.brand
        });
      }
    });
    return Array.from(brandMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  // Pagination for current tab
  const currentResults = activeTab === 'devices' ? filteredDevices :
                          activeTab === 'news' ? filteredNews : results.glossary;

  const totalResults = currentResults.length;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedResults = currentResults.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const totalPages = Math.ceil(totalResults / ITEMS_PER_PAGE);

  // Handle filter changes
  const handleRamChange = (ram: string) => {
    setSelectedRam(prev =>
      prev.includes(ram)
        ? prev.filter(r => r !== ram)
        : [...prev, ram]
    );
    setCurrentPage(1);
  };

  const handleStorageChange = (storage: string) => {
    setSelectedStorage(prev =>
      prev.includes(storage)
        ? prev.filter(s => s !== storage)
        : [...prev, storage]
    );
    setCurrentPage(1);
  };

  const handleBrandChange = (brandId: string) => {
    setSelectedBrands(prev =>
      prev.includes(brandId)
        ? prev.filter(b => b !== brandId)
        : [...prev, brandId]
    );
    setCurrentPage(1);
  };

  const resetAllFilters = () => {
    setSelectedRam([]);
    setSelectedStorage([]);
    setSelectedBrands([]);
    setPriceRange({ min: '', max: '' });
    setCurrentPage(1);
  };

  // Format results count
  const formatResultsCount = (count: number) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-black' : 'bg-gray-50'}`}>
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-20">
        {/* Search Summary */}
        <div className="mb-8">
          <h1 className={`text-2xl md:text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Search Results for: "{query}"
          </h1>
          <div className={`flex flex-wrap items-center gap-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            <span>
              <strong>{formatResultsCount(results.totalCount)}</strong> total results found
            </span>
            <span className="flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" />
              </svg>
              Search took {results.searchTime}ms
            </span>
          </div>
        </div>

        {/* Results Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'devices', label: 'Devices', count: filteredDevices.length },
                { id: 'news', label: 'News', count: filteredNews.length },
                { id: 'glossary', label: 'Glossary', count: results.glossary.length }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as TabType);
                    setCurrentPage(1);
                  }}
                  className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? `border-blue-500 ${isDark ? 'text-blue-400' : 'text-blue-600'}`
                      : `border-transparent ${isDark ? 'text-gray-400 hover:text-gray-300 hover:border-gray-300' : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'}`
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar (only for devices tab) */}
          {activeTab === 'devices' && (
            <div className="lg:col-span-1">
              <div className={`rounded-lg p-6 shadow-sm ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Filters</h3>
                  <button
                    onClick={resetAllFilters}
                    className={`text-sm ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
                  >
                    Reset All
                  </button>
                </div>

                {/* RAM Filter */}
                <div className="mb-6">
                  <h4 className={`font-medium mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>RAM</h4>
                  <div className="space-y-2">
                    {RAM_OPTIONS.map(ram => (
                      <label key={ram} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedRam.includes(ram)}
                          onChange={() => handleRamChange(ram)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className={`ml-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{ram}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Storage Filter */}
                <div className="mb-6">
                  <h4 className={`font-medium mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Storage</h4>
                  <div className="space-y-2">
                    {STORAGE_OPTIONS.map(storage => (
                      <label key={storage} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedStorage.includes(storage)}
                          onChange={() => handleStorageChange(storage)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className={`ml-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{storage}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Brand Filter */}
                <div className="mb-6">
                  <h4 className={`font-medium mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Brands</h4>
                  <div className="space-y-2">
                    {availableBrands.map(brand => (
                      <label key={brand.id} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedBrands.includes(brand.id)}
                          onChange={() => handleBrandChange(brand.id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className={`ml-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{brand.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div className="mb-6">
                  <h4 className={`font-medium mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Price Range</h4>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                      className={`w-full px-3 py-2 border rounded text-sm ${isDark ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-white text-gray-900'}`}
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                      className={`w-full px-3 py-2 border rounded text-sm ${isDark ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-white text-gray-900'}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Results Content */}
          <div className={`${activeTab === 'devices' ? 'lg:col-span-3' : 'lg:col-span-4'}`}>
            {/* Sort Controls and Results Info */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Showing {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, totalResults)} of {formatResultsCount(totalResults)} results
              </div>

              {/* Sort Options */}
              <div className="flex gap-2">
                {[
                  { value: 'relevance', label: 'Relevance' },
                  { value: 'newest', label: 'Newest' },
                  { value: 'oldest', label: 'Oldest' },
                  ...(activeTab === 'devices' ? [
                    { value: 'price-low', label: 'Price (Low to High)' },
                    { value: 'price-high', label: 'Price (High to Low)' }
                  ] : [])
                ].map(option => (
                  <button
                    key={option.value}
                    onClick={() => setSortBy(option.value as SortOption)}
                    className={`px-3 py-1 text-sm font-medium rounded-full transition-colors ${
                      sortBy === option.value
                        ? 'bg-blue-500 text-white'
                        : `${isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Results Display */}
            {paginatedResults.length === 0 ? (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
    <div className="w-20 h-20 mb-4 rounded-full bg-muted/50 flex items-center justify-center">
      <svg 
        className="w-10 h-10 text-muted-foreground" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={1.5} 
          d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
        />
      </svg>
    </div>
    
    <h3 className="text-lg font-semibold text-foreground mb-2">
      No {activeTab} found
    </h3>
    
    <p className="text-muted-foreground max-w-sm mx-auto leading-relaxed">
      We couldn't find any {activeTab} matching your search criteria. 
      Try adjusting your filters or search terms.
    </p>
    
    <div className="mt-6 flex gap-3">
      <Button variant="outline" size="sm">
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        Clear Filters
      </Button>
    </div>
  </div>
) : (
              <>
                {/* Devices Grid */}
                {activeTab === 'devices' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {(paginatedResults as typeof smartphones).map((device) => (
                      <Link key={device.id} href={`/brands/${device.brandId}/devices/${device.id}`}>
                        <div className={`rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
                          <div className="relative h-48">
                            <Image
                              src={device.image}
                              alt={device.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="p-4">
                            <h3 className={`font-semibold text-lg mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                              {device.name}
                            </h3>
                            <p className={`text-sm mb-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              {device.brand} • {device.price}
                            </p>
                            <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                              {device.keyFeatures.camera} • {device.keyFeatures.chipset} • {device.specs.ram} RAM
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* News List */}
                {activeTab === 'news' && (
                  <div className="space-y-6">
                    {(paginatedResults as NewsArticle[]).map((item) => (
                      <div key={item.id} className={`rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
                        <div className="md:flex">
                          <div className="md:w-1/3">
                            <Image
                              src={item.image}
                              alt={item.title}
                              width={400}
                              height={250}
                              className="w-full h-48 md:h-full object-cover"
                            />
                          </div>
                          <div className="md:w-2/3 p-6">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${isDark ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-800'}`}>
                                {item.category}
                              </span>
                              <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                {new Date(item.date).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
                              </span>
                            </div>
                            <Link href={`/news/${item.id}`}>
                              <h3 className={`text-xl font-semibold mb-2 cursor-pointer ${isDark ? 'text-white hover:text-blue-400' : 'text-gray-900 hover:text-blue-600'}`}>
                                {item.title}
                              </h3>
                            </Link>
                            <p className={`mb-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              {item.excerpt}
                            </p>
                            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                              By {item.author.name} • {item.readTime} min read
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Glossary List */}
                {activeTab === 'glossary' && (
                  <div className="space-y-4">
                    {(paginatedResults as typeof glossaryTerms).map((term) => (
                      <div key={term.id} className={`rounded-lg p-6 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className={`font-semibold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                {term.term}
                              </h3>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                term.category === 'Network' ? `${isDark ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-800'}` :
                                term.category === 'Display' ? `${isDark ? 'bg-purple-900 text-purple-300' : 'bg-purple-100 text-purple-800'}` :
                                term.category === 'Platform' ? `${isDark ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-800'}` :
                                term.category === 'Camera' ? `${isDark ? 'bg-orange-900 text-orange-300' : 'bg-orange-100 text-orange-800'}` :
                                term.category === 'Battery' ? `${isDark ? 'bg-red-900 text-red-300' : 'bg-red-100 text-red-800'}` :
                                term.category === 'Connectivity' ? `${isDark ? 'bg-indigo-900 text-indigo-300' : 'bg-indigo-100 text-indigo-800'}` :
                                `${isDark ? 'bg-gray-900 text-gray-300' : 'bg-gray-100 text-gray-800'}`
                              }`}>
                                {term.category}
                              </span>
                            </div>
                            <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              {term.shortDefinition}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center mt-8">
                    <div className="flex space-x-1">
                      {/* Previous */}
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-2 text-sm font-medium rounded-md bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        Previous
                      </button>

                      {/* Page numbers */}
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNumber;
                        if (totalPages <= 5) {
                          pageNumber = i + 1;
                        } else if (currentPage <= 3) {
                          pageNumber = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNumber = totalPages - 4 + i;
                        } else {
                          pageNumber = currentPage - 2 + i;
                        }

                        return (
                          <button
                            key={pageNumber}
                            onClick={() => setCurrentPage(pageNumber)}
                            className={`px-3 py-2 text-sm font-medium rounded-md ${
                              pageNumber === currentPage
                                ? 'bg-blue-500 text-white'
                                : 'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                          >
                            {pageNumber}
                          </button>
                        );
                      })}

                      {/* Next */}
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-2 text-sm font-medium rounded-md bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default SearchResults;
