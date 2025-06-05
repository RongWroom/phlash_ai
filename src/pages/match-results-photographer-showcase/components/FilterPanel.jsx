import React from 'react';
import Icon from 'components/AppIcon';

const FilterPanel = ({ filters, onFilterChange, resultCount }) => {
  const handleFilterUpdate = (filterType, value) => {
    const newFilters = {
      ...filters,
      [filterType]: value
    };
    onFilterChange(newFilters);
  };

  const clearAllFilters = () => {
    onFilterChange({
      availability: 'all',
      location: 'all',
      style: 'all',
      budget: 'all'
    });
  };

  const hasActiveFilters = Object.values(filters).some(filter => filter !== 'all');

  return (
    <div className="bg-white rounded-lg border border-secondary-200 p-6 sticky top-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-headline font-semibold text-text-primary">
          Filter Results
        </h3>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-accent hover:text-accent-600 font-medium transition-colors duration-200"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Results Count */}
      <div className="bg-primary-50 rounded-lg p-3 mb-6">
        <div className="flex items-center space-x-2">
          <Icon name="Search" size={16} className="text-primary" />
          <span className="text-sm font-medium text-primary">
            {resultCount} photographers match your criteria
          </span>
        </div>
      </div>

      {/* Availability Filter */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-text-primary mb-3 flex items-center space-x-2">
          <Icon name="Calendar" size={16} />
          <span>Availability</span>
        </h4>
        <div className="space-y-2">
          {[
            { value: 'all', label: 'Any time' },
            { value: 'today', label: 'Available today' },
            { value: 'week', label: 'This week' },
            { value: 'weekend', label: 'This weekend' }
          ].map((option) => (
            <label key={option.value} className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="availability"
                value={option.value}
                checked={filters.availability === option.value}
                onChange={(e) => handleFilterUpdate('availability', e.target.value)}
                className="w-4 h-4 text-primary focus:ring-primary border-secondary-300"
              />
              <span className="text-sm text-text-secondary">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Location Filter */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-text-primary mb-3 flex items-center space-x-2">
          <Icon name="MapPin" size={16} />
          <span>Location</span>
        </h4>
        <div className="space-y-2">
          {[
            { value: 'all', label: 'All locations' },
            { value: 'london', label: 'London' },
            { value: 'manchester', label: 'Manchester' },
            { value: 'birmingham', label: 'Birmingham' },
            { value: 'edinburgh', label: 'Edinburgh' }
          ].map((option) => (
            <label key={option.value} className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="location"
                value={option.value}
                checked={filters.location === option.value}
                onChange={(e) => handleFilterUpdate('location', e.target.value)}
                className="w-4 h-4 text-primary focus:ring-primary border-secondary-300"
              />
              <span className="text-sm text-text-secondary">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Style Filter */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-text-primary mb-3 flex items-center space-x-2">
          <Icon name="Camera" size={16} />
          <span>Photography Style</span>
        </h4>
        <div className="space-y-2">
          {[
            { value: 'all', label: 'All styles' },
            { value: 'corporate', label: 'Corporate Headshots' },
            { value: 'event', label: 'Event Photography' },
            { value: 'creative', label: 'Creative Portraits' },
            { value: 'wedding', label: 'Wedding Photography' },
            { value: 'fashion', label: 'Fashion Photography' }
          ].map((option) => (
            <label key={option.value} className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="style"
                value={option.value}
                checked={filters.style === option.value}
                onChange={(e) => handleFilterUpdate('style', e.target.value)}
                className="w-4 h-4 text-primary focus:ring-primary border-secondary-300"
              />
              <span className="text-sm text-text-secondary">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Budget Filter */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-text-primary mb-3 flex items-center space-x-2">
          <Icon name="CreditCard" size={16} />
          <span>Budget Range</span>
        </h4>
        <div className="space-y-2">
          {[
            { value: 'all', label: 'All budgets' },
            { value: 'budget', label: 'Budget Friendly (££)' },
            { value: 'premium', label: 'Premium (£££)' },
            { value: 'luxury', label: 'Luxury (££££)' }
          ].map((option) => (
            <label key={option.value} className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="budget"
                value={option.value}
                checked={filters.budget === option.value}
                onChange={(e) => handleFilterUpdate('budget', e.target.value)}
                className="w-4 h-4 text-primary focus:ring-primary border-secondary-300"
              />
              <span className="text-sm text-text-secondary">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Quick Filters */}
      <div className="border-t border-secondary-200 pt-6">
        <h4 className="text-sm font-medium text-text-primary mb-3">Quick Filters</h4>
        <div className="space-y-2">
          <button className="w-full text-left px-3 py-2 text-sm text-text-secondary hover:text-primary hover:bg-surface-100 rounded-lg transition-all duration-200 flex items-center space-x-2">
            <Icon name="Star" size={14} />
            <span>Highly Rated (4.8+)</span>
          </button>
          <button className="w-full text-left px-3 py-2 text-sm text-text-secondary hover:text-primary hover:bg-surface-100 rounded-lg transition-all duration-200 flex items-center space-x-2">
            <Icon name="Shield" size={14} />
            <span>Verified & Insured</span>
          </button>
          <button className="w-full text-left px-3 py-2 text-sm text-text-secondary hover:text-primary hover:bg-surface-100 rounded-lg transition-all duration-200 flex items-center space-x-2">
            <Icon name="TrendingUp" size={14} />
            <span>Recently Booked</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;