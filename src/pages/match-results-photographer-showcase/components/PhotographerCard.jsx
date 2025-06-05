import React from 'react';
import { Link } from 'react-router-dom';
import Icon from 'components/AppIcon';
import Image from 'components/AppImage';

const PhotographerCard = ({ photographer, onViewPortfolio }) => {
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Icon key={i} name="Star" size={14} className="text-yellow-400 fill-current" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <Icon key="half" name="Star" size={14} className="text-yellow-400 fill-current opacity-50" />
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <Icon key={`empty-${i}`} name="Star" size={14} className="text-secondary-300" />
      );
    }

    return stars;
  };

  const getPriceDisplay = (priceRange) => {
    switch (priceRange) {
      case '££': return 'Budget Friendly';
      case '£££': return 'Premium';
      case '££££': return 'Luxury';
      default: return 'Contact for Pricing';
    }
  };

  return (
    <div className="card card-hover bg-white">
      {/* Hero Image */}
      <div className="relative mb-4 overflow-hidden rounded-lg">
        <Image
          src={photographer.heroImage}
          alt={photographer.name}
          className="w-full h-48 object-cover transition-transform duration-300 hover:scale-105"
        />
        
        {/* Availability Badge */}
        <div className="absolute top-3 left-3">
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            photographer.availability.includes('today') 
              ? 'bg-success-100 text-success-700' : photographer.availability.includes('week')
              ? 'bg-warning-100 text-warning-700' :'bg-secondary-100 text-secondary-700'
          }`}>
            {photographer.availability}
          </div>
        </div>

        {/* Verification Badges */}
        <div className="absolute top-3 right-3 flex space-x-2">
          {photographer.verified && (
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
              <Icon name="CheckCircle" size={14} color="white" />
            </div>
          )}
          {photographer.insured && (
            <div className="w-6 h-6 bg-success-600 rounded-full flex items-center justify-center">
              <Icon name="Shield" size={14} color="white" />
            </div>
          )}
        </div>

        {/* Portfolio Preview Button */}
        <button
          onClick={onViewPortfolio}
          className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm hover:bg-white px-3 py-1.5 rounded-lg text-sm font-medium text-text-primary transition-all duration-200 flex items-center space-x-1"
        >
          <Icon name="Eye" size={14} />
          <span>View Portfolio</span>
        </button>
      </div>

      {/* Photographer Info */}
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-headline font-semibold text-text-primary mb-1">
              {photographer.name}
            </h3>
            
            <div className="flex items-center space-x-4 text-sm text-text-secondary mb-2">
              <div className="flex items-center space-x-1">
                <Icon name="MapPin" size={14} />
                <span>{photographer.location}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Icon name="Navigation" size={14} />
                <span>{photographer.distance}</span>
              </div>
            </div>

            {/* Rating */}
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                {renderStars(photographer.rating)}
              </div>
              <span className="text-sm font-medium text-text-primary">
                {photographer.rating}
              </span>
              <span className="text-sm text-text-secondary">
                ({photographer.reviewCount} reviews)
              </span>
            </div>
          </div>

          <div className="text-right">
            <div className="text-sm font-medium text-text-primary mb-1">
              {getPriceDisplay(photographer.priceRange)}
            </div>
            <div className="text-xs text-text-secondary">
              {photographer.recentBookings} recent bookings
            </div>
          </div>
        </div>

        {/* Match Reason */}
        <div className="bg-accent-50 border border-accent-200 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <Icon name="Sparkles" size={16} className="text-accent" />
            <span className="text-sm font-medium text-accent">AI Match Reason</span>
          </div>
          <p className="text-sm text-text-primary mt-1">
            {photographer.matchReason}
          </p>
        </div>

        {/* Specializations */}
        <div>
          <h4 className="text-sm font-medium text-text-primary mb-2">Specializations</h4>
          <div className="flex flex-wrap gap-2">
            {photographer.specializations.map((spec, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-primary-50 text-primary text-xs font-medium rounded-full"
              >
                {spec}
              </span>
            ))}
          </div>
        </div>

        {/* Bio */}
        <div>
          <p className="text-sm text-text-secondary leading-relaxed">
            {photographer.bio}
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {photographer.tags.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-secondary-100 text-secondary-600 text-xs rounded"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-secondary-200">
          <button
            onClick={onViewPortfolio}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 border border-secondary-300 rounded-lg text-text-secondary hover:text-primary hover:border-primary transition-all duration-200"
          >
            <Icon name="Eye" size={18} />
            <span>View Portfolio</span>
          </button>
          
          <Link
            to="/homepage-ai-powered-prompt-interface"
            className="flex-1 btn-primary flex items-center justify-center space-x-2"
          >
            <Icon name="Calendar" size={18} color="white" />
            <span>Book Through Phlash AI</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PhotographerCard;