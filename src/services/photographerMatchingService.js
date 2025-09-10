/**
 * Photographer Matching Service
 * Intelligent matching algorithm that pairs users with photographers
 * based on multiple criteria including style, budget, location, and availability
 */

import { pricingKnowledgeBase } from './pricingKnowledgeBase.js';

class PhotographerMatchingService {
  constructor() {
    this.photographers = this.loadPhotographerDatabase();
    this.matchingWeights = {
      location: 0.25,
      price: 0.20,
      style: 0.20,
      availability: 0.15,
      rating: 0.10,
      experience: 0.10
    };
  }

  /**
   * Load photographer database
   */
  loadPhotographerDatabase() {
    // This would typically load from a database
    return [
      {
        id: 'photo_001',
        name: 'Emma Richardson',
        location: { city: 'London', radius: 50 },
        styles: ['wedding', 'portrait', 'event'],
        pricing: {
          wedding: { halfDay: 1500, fullDay: 2500, currency: 'GBP' },
          portrait: { hourly: 200, halfDay: 600, currency: 'GBP' },
          event: { halfDay: 800, fullDay: 1400, currency: 'GBP' }
        },
        rating: 4.9,
        reviews: 127,
        experience: 8,
        portfolio: 'https://portfolio.phlash.com/emma-richardson',
        specializations: ['luxury weddings', 'editorial portraits'],
        equipment: ['Canon R5', 'Professional lighting'],
        availability: {
          bookings: [
            { date: '2025-10-15', type: 'wedding' },
            { date: '2025-10-22', type: 'event' }
          ]
        },
        verified: true,
        vip: true
      },
      {
        id: 'photo_002',
        name: 'James Chen',
        location: { city: 'Manchester', radius: 30 },
        styles: ['commercial', 'product', 'corporate'],
        pricing: {
          commercial: { day: 1200, halfDay: 700, currency: 'GBP' },
          product: { hourly: 150, day: 1000, currency: 'GBP' },
          corporate: { halfDay: 600, fullDay: 1100, currency: 'GBP' }
        },
        rating: 4.7,
        reviews: 89,
        experience: 6,
        portfolio: 'https://portfolio.phlash.com/james-chen',
        specializations: ['e-commerce', 'brand photography'],
        equipment: ['Sony A7R IV', 'Studio setup'],
        availability: {
          bookings: []
        },
        verified: true,
        vip: false
      },
      {
        id: 'photo_003',
        name: 'Sophie Turner',
        location: { city: 'Birmingham', radius: 40 },
        styles: ['wedding', 'event', 'portrait'],
        pricing: {
          wedding: { halfDay: 1200, fullDay: 2000, currency: 'GBP' },
          event: { halfDay: 600, fullDay: 1000, currency: 'GBP' },
          portrait: { hourly: 150, halfDay: 500, currency: 'GBP' }
        },
        rating: 4.8,
        reviews: 156,
        experience: 10,
        portfolio: 'https://portfolio.phlash.com/sophie-turner',
        specializations: ['documentary style', 'natural light'],
        equipment: ['Fujifilm GFX', 'Portable lighting'],
        availability: {
          bookings: [
            { date: '2025-09-20', type: 'wedding' }
          ]
        },
        verified: true,
        vip: true
      },
      {
        id: 'photo_004',
        name: 'Michael O\'Brien',
        location: { city: 'London', radius: 25 },
        styles: ['headshot', 'corporate', 'portrait'],
        pricing: {
          headshot: { session: 300, group: 1000, currency: 'GBP' },
          corporate: { halfDay: 700, fullDay: 1200, currency: 'GBP' },
          portrait: { hourly: 180, halfDay: 550, currency: 'GBP' }
        },
        rating: 4.6,
        reviews: 203,
        experience: 12,
        portfolio: 'https://portfolio.phlash.com/michael-obrien',
        specializations: ['executive portraits', 'LinkedIn headshots'],
        equipment: ['Nikon Z9', 'Professional studio'],
        availability: {
          bookings: []
        },
        verified: true,
        vip: false
      },
      {
        id: 'photo_005',
        name: 'Aisha Patel',
        location: { city: 'Leeds', radius: 35 },
        styles: ['wedding', 'cultural', 'event'],
        pricing: {
          wedding: { halfDay: 1400, fullDay: 2300, currency: 'GBP' },
          cultural: { halfDay: 900, fullDay: 1500, currency: 'GBP' },
          event: { halfDay: 700, fullDay: 1200, currency: 'GBP' }
        },
        rating: 4.9,
        reviews: 112,
        experience: 9,
        portfolio: 'https://portfolio.phlash.com/aisha-patel',
        specializations: ['Asian weddings', 'multicultural events'],
        equipment: ['Canon R6', 'Drone licensed'],
        availability: {
          bookings: [
            { date: '2025-09-15', type: 'wedding' },
            { date: '2025-10-08', type: 'cultural' }
          ]
        },
        verified: true,
        vip: true
      }
    ];
  }

  /**
   * Find matching photographers based on user requirements
   * @param {Object} requirements - User requirements
   * @returns {Array} Sorted list of matching photographers
   */
  async findMatches(requirements) {
    const {
      photographyType,
      location,
      budget,
      preferences = {}
    } = requirements;

    // Filter photographers by basic criteria
    let candidates = this.photographers.filter(photographer => {
      // Check if photographer offers this type
      if (!this.photographerOffersType(photographer, photographyType)) {
        return false;
      }

      // Check location coverage
      if (!this.isLocationCovered(photographer, location)) {
        return false;
      }

      // Check if within budget range
      if (!this.isWithinBudget(photographer, photographyType, budget)) {
        return false;
      }

      return true;
    });

    // Score and rank candidates
    const scoredCandidates = candidates.map(photographer => {
      const score = this.calculateMatchScore(photographer, requirements);
      return {
        ...photographer,
        matchScore: score,
        matchDetails: this.getMatchDetails(photographer, requirements, score)
      };
    });

    // Sort by match score
    scoredCandidates.sort((a, b) => b.matchScore - a.matchScore);

    // Apply VIP preference if specified
    if (preferences.vipOnly) {
      return scoredCandidates.filter(p => p.vip);
    }

    return scoredCandidates;
  }

  /**
   * Calculate match score for a photographer
   */
  calculateMatchScore(photographer, requirements) {
    let score = 0;
    const weights = this.matchingWeights;

    // Location score
    score += this.calculateLocationScore(photographer, requirements.location) * weights.location;

    // Price score
    score += this.calculatePriceScore(photographer, requirements) * weights.price;

    // Style score
    score += this.calculateStyleScore(photographer, requirements) * weights.style;

    // Availability score
    score += this.calculateAvailabilityScore(photographer, requirements.date) * weights.availability;

    // Rating score
    score += this.calculateRatingScore(photographer) * weights.rating;

    // Experience score
    score += this.calculateExperienceScore(photographer, requirements) * weights.experience;

    // Bonus points
    score += this.calculateBonusPoints(photographer, requirements);

    return Math.min(100, Math.round(score));
  }

  /**
   * Calculate location score
   */
  calculateLocationScore(photographer, userLocation) {
    if (!userLocation) return 50;

    const photographerCity = photographer.location.city.toLowerCase();
    const userCity = userLocation.city?.toLowerCase() || '';

    // Perfect match
    if (photographerCity === userCity) {
      return 100;
    }

    // Check if within radius
    const distance = this.estimateDistance(photographerCity, userCity);
    if (distance <= photographer.location.radius) {
      return Math.max(0, 100 - (distance * 2));
    }

    return 0;
  }

  /**
   * Calculate price score
   */
  calculatePriceScore(photographer, requirements) {
    const { photographyType, budget } = requirements;
    
    if (!budget || !photographer.pricing[photographyType]) {
      return 50; // Neutral score if no budget specified
    }

    const photographerPrice = this.getPhotographerPrice(photographer, photographyType, requirements);
    const userBudget = budget.amount;

    if (photographerPrice <= userBudget) {
      // Within budget - higher score for better value
      const savings = userBudget - photographerPrice;
      const savingsPercent = (savings / userBudget) * 100;
      return Math.min(100, 70 + savingsPercent * 0.3);
    } else {
      // Over budget - lower score based on how much over
      const overPercent = ((photographerPrice - userBudget) / userBudget) * 100;
      return Math.max(0, 50 - overPercent);
    }
  }

  /**
   * Calculate style score
   */
  calculateStyleScore(photographer, requirements) {
    const requestedStyles = requirements.style || [requirements.photographyType];
    const photographerStyles = photographer.styles;

    const matchingStyles = requestedStyles.filter(style => 
      photographerStyles.includes(style)
    );

    return (matchingStyles.length / requestedStyles.length) * 100;
  }

  /**
   * Calculate availability score
   */
  calculateAvailabilityScore(photographer, requestedDate) {
    if (!requestedDate) return 50;

    const bookings = photographer.availability.bookings || [];
    const isBooked = bookings.some(booking => 
      new Date(booking.date).toDateString() === new Date(requestedDate).toDateString()
    );

    return isBooked ? 0 : 100;
  }

  /**
   * Calculate rating score
   */
  calculateRatingScore(photographer) {
    const { rating, reviews } = photographer;
    
    // Weight rating by number of reviews
    const reviewWeight = Math.min(1, reviews / 50);
    const weightedRating = rating * reviewWeight;
    
    return (weightedRating / 5) * 100;
  }

  /**
   * Calculate experience score
   */
  calculateExperienceScore(photographer, requirements) {
    const { experience } = photographer;
    const { photographyType } = requirements;

    // Base experience score
    let score = Math.min(100, experience * 10);

    // Bonus for specialization match
    if (photographer.specializations.some(spec => 
      spec.toLowerCase().includes(photographyType.toLowerCase())
    )) {
      score = Math.min(100, score + 20);
    }

    return score;
  }

  /**
   * Calculate bonus points
   */
  calculateBonusPoints(photographer, requirements) {
    let bonus = 0;

    // VIP photographer bonus
    if (photographer.vip) {
      bonus += 5;
    }

    // Verified photographer bonus
    if (photographer.verified) {
      bonus += 3;
    }

    // Equipment match bonus
    if (requirements.preferences?.equipment) {
      const hasRequiredEquipment = photographer.equipment.some(equip =>
        requirements.preferences.equipment.some(req =>
          equip.toLowerCase().includes(req.toLowerCase())
        )
      );
      if (hasRequiredEquipment) {
        bonus += 5;
      }
    }

    // Specialization exact match bonus
    if (photographer.specializations.includes(requirements.photographyType)) {
      bonus += 7;
    }

    return bonus;
  }

  /**
   * Get detailed match information
   */
  getMatchDetails(photographer, requirements, score) {
    return {
      score,
      strengths: this.identifyStrengths(photographer, requirements),
      considerations: this.identifyConsiderations(photographer, requirements),
      priceComparison: this.getPriceComparison(photographer, requirements),
      recommendation: this.getRecommendation(score)
    };
  }

  /**
   * Identify photographer strengths
   */
  identifyStrengths(photographer, requirements) {
    const strengths = [];

    if (photographer.vip) {
      strengths.push('VIP verified photographer');
    }

    if (photographer.rating >= 4.8) {
      strengths.push(`Highly rated (${photographer.rating}/5)`);
    }

    if (photographer.specializations.includes(requirements.photographyType)) {
      strengths.push(`Specializes in ${requirements.photographyType}`);
    }

    if (photographer.location.city === requirements.location?.city) {
      strengths.push('Local to your area');
    }

    return strengths;
  }

  /**
   * Identify considerations
   */
  identifyConsiderations(photographer, requirements) {
    const considerations = [];

    const price = this.getPhotographerPrice(photographer, requirements.photographyType, requirements);
    if (requirements.budget && price > requirements.budget.amount) {
      const overPercent = ((price - requirements.budget.amount) / requirements.budget.amount * 100).toFixed(0);
      considerations.push(`${overPercent}% over budget`);
    }

    if (photographer.location.city !== requirements.location?.city) {
      considerations.push('May charge travel fees');
    }

    return considerations;
  }

  /**
   * Get price comparison
   */
  getPriceComparison(photographer, requirements) {
    const photographerPrice = this.getPhotographerPrice(photographer, requirements.photographyType, requirements);
    const baseline = pricingKnowledgeBase.getBaselineForType(requirements.photographyType);
    
    return {
      photographerPrice,
      marketBaseline: baseline.halfDay || baseline.day || baseline.hourly,
      comparison: photographerPrice <= baseline.halfDay ? 'below market' : 'at market'
    };
  }

  /**
   * Get recommendation level
   */
  getRecommendation(score) {
    if (score >= 90) return 'Excellent match';
    if (score >= 75) return 'Great match';
    if (score >= 60) return 'Good match';
    if (score >= 45) return 'Fair match';
    return 'Consider alternatives';
  }

  /**
   * Helper methods
   */
  photographerOffersType(photographer, type) {
    return photographer.styles.includes(type) || 
           photographer.pricing.hasOwnProperty(type);
  }

  isLocationCovered(photographer, location) {
    if (!location) return true;
    
    const distance = this.estimateDistance(
      photographer.location.city,
      location.city
    );
    
    return distance <= photographer.location.radius;
  }

  isWithinBudget(photographer, type, budget) {
    if (!budget) return true;
    
    const price = this.getPhotographerPrice(photographer, type, { budget });
    // Be much more flexible - allow up to 50% over budget for matching
    // The negotiation service will handle bringing prices down
    return price <= budget.amount * 1.5;
  }

  getPhotographerPrice(photographer, type, requirements) {
    const pricing = photographer.pricing[type];
    if (!pricing) return 0;
    
    // Determine which price to use based on requirements
    if (type === 'wedding') {
      return pricing.fullDay || pricing.halfDay;
    } else if (type === 'headshot') {
      return pricing.session || pricing.hourly;
    } else {
      return pricing.halfDay || pricing.day || pricing.hourly;
    }
  }

  estimateDistance(city1, city2) {
    // Simplified distance estimation
    const cityDistances = {
      'london-manchester': 200,
      'london-birmingham': 100,
      'london-leeds': 170,
      'manchester-birmingham': 70,
      'manchester-leeds': 40,
      'birmingham-leeds': 100
    };
    
    const key = [city1.toLowerCase(), city2.toLowerCase()].sort().join('-');
    return cityDistances[key] || 150;
  }

  /**
   * Get photographer by ID
   */
  async getPhotographerById(id) {
    return this.photographers.find(p => p.id === id);
  }

  /**
   * Get multiple photographers by IDs
   */
  async getPhotographersByIds(ids) {
    return this.photographers.filter(p => ids.includes(p.id));
  }

  /**
   * Search photographers by name
   */
  async searchByName(name) {
    const searchTerm = name.toLowerCase();
    return this.photographers.filter(p => 
      p.name.toLowerCase().includes(searchTerm)
    );
  }

  /**
   * Get photographers by style
   */
  async getByStyle(style) {
    return this.photographers.filter(p => 
      p.styles.includes(style)
    );
  }

  /**
   * Get VIP photographers
   */
  async getVIPPhotographers() {
    return this.photographers.filter(p => p.vip);
  }
}

// Export singleton instance
export const photographerMatchingService = new PhotographerMatchingService();
