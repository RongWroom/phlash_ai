// src/pages/match-results-photographer-showcase/index.jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from 'components/AppIcon';
import { generatePhotographerMatches } from '../../services/photographerAI';

import PhotographerCard from './components/PhotographerCard';
import FilterPanel from './components/FilterPanel';
import PortfolioLightbox from './components/PortfolioLightbox';
import RefineSearchModal from './components/RefineSearchModal';

const MatchResults = () => {
  const location = useLocation();
  const { searchPrompt, requirements } = location.state || {};
  
  const [selectedPhotographer, setSelectedPhotographer] = useState(null);
  const [lightboxImages, setLightboxImages] = useState([]);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isRefineModalOpen, setIsRefineModalOpen] = useState(false);
  const [photographers, setPhotographers] = useState([]);
  const [filteredPhotographers, setFilteredPhotographers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchSummary, setSummary] = useState('');
  const [error, setError] = useState(null);
  
  const [filters, setFilters] = useState({
    availability: 'all',
    location: 'all',
    style: 'all',
    budget: 'all'
  });
  const [sortBy, setSortBy] = useState('relevance');

  // Fetch photographer matches using AI
  useEffect(() => {
    if (searchPrompt) {
      fetchPhotographerMatches();
    }
  }, [searchPrompt]);

  const fetchPhotographerMatches = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await generatePhotographerMatches(searchPrompt);
      
      // Enhance photographers with additional data
      const enhancedPhotographers = result.matches.map((photographer, index) => ({
        ...photographer,
        id: photographer.id || index + 1,
        distance: `${(Math.random() * 5 + 0.5).toFixed(1)} miles`,
        verified: true,
        insured: true,
        recentBookings: Math.floor(Math.random() * 30 + 10),
        heroImage: generatePhotographerImage(photographer.name, index),
        portfolio: generatePortfolioImages(photographer.name, index)
      }));
      
      setPhotographers(enhancedPhotographers);
      setFilteredPhotographers(enhancedPhotographers);
      setSummary(result.searchSummary);
    } catch (error) {
      console.error('Error fetching photographer matches:', error);
      setError('Unable to fetch photographer matches. Please try again.');
      // Fallback to some default photographers if needed
      setPhotographers([]);
      setFilteredPhotographers([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to generate photographer images
  const generatePhotographerImage = (name, index) => {
    const imageSeeds = [
      'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&h=300&fit=crop'
    ];
    return imageSeeds[index % imageSeeds.length];
  };

  // Helper function to generate portfolio images
  const generatePortfolioImages = (name, index) => {
    const portfolioSets = [
      [
        'https://images.unsplash.com/photo-1566492031773-4f4e44671d66?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=300&fit=crop'
      ],
      [
        'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=400&h=300&fit=crop'
      ],
      [
        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=400&h=300&fit=crop'
      ]
    ];
    return portfolioSets[index % portfolioSets.length];
  };

  // Filter and sort photographers
  useEffect(() => {
    let filtered = [...photographers];

    // Apply filters
    if (filters.availability !== 'all') {
      filtered = filtered.filter(photographer => {
        if (filters.availability === 'today') return photographer.availability?.includes('today');
        if (filters.availability === 'week') return photographer.availability?.includes('week');
        if (filters.availability === 'weekend') return photographer.availability?.includes('weekend');
        return true;
      });
    }

    if (filters.location !== 'all') {
      filtered = filtered.filter(photographer => {
        if (filters.location === 'london') return photographer.location?.includes('London');
        if (filters.location === 'manchester') return photographer.location?.includes('Manchester');
        if (filters.location === 'birmingham') return photographer.location?.includes('Birmingham');
        return true;
      });
    }

    if (filters.style !== 'all') {
      filtered = filtered.filter(photographer => {
        return photographer.specializations?.some(spec => 
          spec.toLowerCase().includes(filters.style.toLowerCase())
        );
      });
    }

    if (filters.budget !== 'all') {
      filtered = filtered.filter(photographer => {
        if (filters.budget === 'budget') return photographer.priceRange === '££';
        if (filters.budget === 'premium') return photographer.priceRange === '£££';
        if (filters.budget === 'luxury') return photographer.priceRange === '££££';
        return true;
      });
    }

    // Apply sorting
    if (sortBy === 'rating') {
      filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'distance') {
      filtered.sort((a, b) => parseFloat(a.distance || '0') - parseFloat(b.distance || '0'));
    } else if (sortBy === 'availability') {
      filtered.sort((a, b) => {
        const aAvailable = a.availability?.includes('today') ? 0 : a.availability?.includes('week') ? 1 : 2;
        const bAvailable = b.availability?.includes('today') ? 0 : b.availability?.includes('week') ? 1 : 2;
        return aAvailable - bAvailable;
      });
    }

    setFilteredPhotographers(filtered);
  }, [photographers, filters, sortBy]);

  const handleViewPortfolio = (photographer) => {
    setSelectedPhotographer(photographer);
    setLightboxImages(photographer.portfolio || []);
    setIsLightboxOpen(true);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleRefineSearch = () => {
    setIsRefineModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">Finding Your Perfect Photographers</h2>
          <p className="text-text-secondary">Our AI is analyzing your requirements...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-surface pt-20 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="AlertCircle" size={32} className="text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">Something went wrong</h2>
          <p className="text-text-secondary mb-4">{error}</p>
          <Link to="/" className="btn-primary inline-flex items-center space-x-2">
            <Icon name="ArrowLeft" size={16} color="white" />
            <span>Try Again</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface pt-20">
      {/* Header Section - Enhanced */}
      <div className="bg-gradient-to-r from-white to-surface-50 border-b border-surface-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-4">
                <Link 
                  to="/"
                  className="flex items-center space-x-2 text-text-secondary hover:text-primary transition-colors duration-200 group"
                >
                  <Icon name="ArrowLeft" size={20} className="group-hover:-translate-x-1 transition-transform duration-200" />
                  <span className="font-medium">Back to Search</span>
                </Link>
              </div>
              
              <h1 className="text-3xl lg:text-4xl font-headline font-bold text-primary mb-3">
                Your Curated Photographer Matches
              </h1>
              
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-4">
                <p className="text-primary font-medium mb-2">Your Vision:</p>
                <p className="text-text-secondary italic">"{searchPrompt}"</p>
              </div>
              
              {searchSummary && (
                <p className="text-lg text-text-secondary mb-4">
                  {searchSummary}
                </p>
              )}
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-text-tertiary">
                <div className="flex items-center space-x-2 bg-white rounded-full px-3 py-1 border border-surface-200">
                  <Icon name="Sparkles" size={16} className="text-accent" />
                  <span>AI-Curated Matches</span>
                </div>
                <div className="flex items-center space-x-2 bg-white rounded-full px-3 py-1 border border-surface-200">
                  <Icon name="Shield" size={16} className="text-success-600" />
                  <span>Verified & Insured</span>
                </div>
                <div className="flex items-center space-x-2 bg-white rounded-full px-3 py-1 border border-surface-200">
                  <Icon name="Clock" size={16} className="text-primary" />
                  <span>Real-time Availability</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleRefineSearch}
                className="flex items-center justify-center space-x-2 px-6 py-3 border border-surface-300 rounded-lg text-text-secondary hover:text-primary hover:border-primary transition-all duration-200"
              >
                <Icon name="Settings" size={18} />
                <span>Refine Search</span>
              </button>
              
              <Link
                to="/how-it-works-ai-process-transparency"
                className="btn-primary flex items-center justify-center space-x-2"
              >
                <Icon name="Lightbulb" size={18} color="white" />
                <span>How It Works</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filter Panel */}
          <div className="lg:w-80 flex-shrink-0">
            <FilterPanel 
              filters={filters}
              onFilterChange={handleFilterChange}
              resultCount={filteredPhotographers.length}
            />
          </div>

          {/* Results Grid */}
          <div className="flex-1">
            {/* Sort and Results Count */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="flex items-center space-x-4">
                <span className="text-text-secondary">
                  {filteredPhotographers.length} photographers found
                </span>
                <div className="flex items-center space-x-2">
                  <Icon name="Sparkles" size={16} className="text-accent" />
                  <span className="text-sm text-accent font-medium">AI Matched</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <label className="text-sm text-text-secondary">Sort by:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input-field py-2 text-sm min-w-0"
                >
                  <option value="relevance">Best Match</option>
                  <option value="rating">Highest Rated</option>
                  <option value="distance">Nearest</option>
                  <option value="availability">Available Soonest</option>
                </select>
              </div>
            </div>

            {/* Photographer Grid */}
            {filteredPhotographers.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredPhotographers.map((photographer) => (
                  <PhotographerCard
                    key={photographer.id}
                    photographer={photographer}
                    onViewPortfolio={() => handleViewPortfolio(photographer)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon name="Search" size={32} className="text-surface-400" />
                </div>
                <h3 className="text-xl font-headline font-semibold text-text-primary mb-2">
                  No photographers found
                </h3>
                <p className="text-text-secondary mb-6">
                  Try adjusting your filters or refining your search criteria.
                </p>
                <button
                  onClick={handleRefineSearch}
                  className="btn-primary"
                >
                  Refine Your Search
                </button>
              </div>
            )}

            {/* Trust Section */}
            <div className="mt-12 bg-gradient-to-r from-white to-surface-50 rounded-xl p-8 border border-surface-200 shadow-sm">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-success-100 rounded-full flex items-center justify-center">
                  <Icon name="Shield" size={20} className="text-success-600" />
                </div>
                <h3 className="text-xl font-headline font-semibold text-text-primary">
                  Phlash AI Guarantee
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-start space-x-3">
                  <Icon name="CheckCircle" size={20} className="text-success-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-text-primary mb-1">AI-Verified Matches</h4>
                    <p className="text-sm text-text-secondary">Every photographer is matched using advanced AI and verified for quality</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <Icon name="CreditCard" size={20} className="text-success-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-text-primary mb-1">Secure Booking</h4>
                    <p className="text-sm text-text-secondary">Payment protection and satisfaction guarantee included</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <Icon name="MessageCircle" size={20} className="text-success-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-text-primary mb-1">AI + Human Support</h4>
                    <p className="text-sm text-text-secondary">AI concierge available 24/7, human support when you need it</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Portfolio Lightbox */}
      {isLightboxOpen && (
        <PortfolioLightbox
          images={lightboxImages}
          photographer={selectedPhotographer}
          isOpen={isLightboxOpen}
          onClose={() => setIsLightboxOpen(false)}
        />
      )}

      {/* Refine Search Modal */}
      {isRefineModalOpen && (
        <RefineSearchModal
          isOpen={isRefineModalOpen}
          onClose={() => setIsRefineModalOpen(false)}
          currentPrompt={searchPrompt}
        />
      )}
    </div>
  );
};

export default MatchResults;