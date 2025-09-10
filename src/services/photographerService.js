// src/services/photographerService.js
import axios from 'axios';

export const contactPhotographers = async (photographers, userRequest) => {
  try {
    const response = await axios.post('/api/photographers/contact', { photographers, userRequest });
    return response.data;
  } catch (error) {
    console.error('Error contacting photographers:', error);
    throw error;
  }
};

export const searchPhotographers = async (query) => {
  try {
    const response = await axios.post('/api/photographers/search', { query });
    return response.data.photographers;
  } catch (error) {
    console.error('Error searching for photographers:', error);
    throw error;
  }
};


// Mock photographer database - replace with real database later
export const PHOTOGRAPHER_DATABASE = [
    {
        id: "phot_001",
        name: "Sarah Johnson",
        location: "London, UK",
        coordinates: { lat: 51.5074, lng: -0.1278 },
        specialties: ["weddings", "portraits", "headshots"],
        styles: ["classic", "elegant", "natural"],
        experience: 8,
        rating: 4.9,
        reviewCount: 127,
        pricing: {
            wedding_basic: 2500,
            wedding_premium: 4500,
            portrait_standard: 400,
            headshots_basic: 150
        },
        availability: ["weekdays", "weekends"],
        languages: ["English", "French"],
        equipment: ["Canon EOS R5", "Professional lighting", "Drone"],
        portfolio: ["wedding_2024_001.jpg", "portrait_2024_002.jpg"],
        bio: "Passionate wedding and portrait photographer with 8 years experience. Specializing in capturing authentic moments with an elegant touch.",
        responseTime: 2, // hours
        bookingRate: 85, // percentage
        verified: true
    },
    {
        id: "phot_002",
        name: "Marcus Chen",
        location: "Manchester, UK",
        coordinates: { lat: 53.4808, lng: -2.2426 },
        specialties: ["weddings", "events", "commercial"],
        styles: ["modern", "documentary", "vibrant"],
        experience: 6,
        rating: 4.7,
        reviewCount: 89,
        pricing: {
            wedding_basic: 2200,
            wedding_premium: 3800,
            event_basic: 800,
            commercial_standard: 600
        },
        availability: ["weekdays", "weekends"],
        languages: ["English", "Mandarin"],
        equipment: ["Sony A7R IV", "Professional lighting", "Video capabilities"],
        portfolio: ["wedding_2024_003.jpg", "event_2024_004.jpg"],
        bio: "Creative storyteller specializing in weddings and corporate events. Modern approach with attention to detail.",
        responseTime: 4,
        bookingRate: 78,
        verified: true
    },
    {
        id: "phot_003",
        name: "Emma Thompson",
        location: "Birmingham, UK",
        coordinates: { lat: 52.4862, lng: -1.8904 },
        specialties: ["portraits", "headshots", "family"],
        styles: ["natural", "studio", "outdoor"],
        experience: 5,
        rating: 4.8,
        reviewCount: 156,
        pricing: {
            portrait_standard: 300,
            headshots_basic: 120,
            family_session: 500
        },
        availability: ["weekdays", "saturday"],
        languages: ["English"],
        equipment: ["Nikon Z6", "Studio lighting", "Props"],
        portfolio: ["portrait_2024_005.jpg", "family_2024_006.jpg"],
        bio: "Specializing in portraits and headshots for professionals and families. Creating natural, beautiful images.",
        responseTime: 1,
        bookingRate: 92,
        verified: true
    },
    // Add more photographers as needed
];

// Location matching utilities
export const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

export const isWithinRadius = (photographerLocation, userLocation, radiusKm = 50) => {
    if (!photographerLocation.coordinates || !userLocation) return false;
    const distance = calculateDistance(
        photographerLocation.coordinates.lat,
        photographerLocation.coordinates.lng,
        userLocation.lat,
        userLocation.lng
    );
    return distance <= radiusKm;
};

// Main matching algorithm
export const findMatchingPhotographers = (userRequirements, limit = 5) => {
    const {
        type,
        location,
        budget,
        style,
        availability
    } = userRequirements;

    console.log('Finding photographers for:', userRequirements);

    const scoredPhotographers = PHOTOGRAPHER_DATABASE.map(photographer => {
        let score = 0;
        let matchDetails = {
            specialtyMatch: false,
            locationMatch: false,
            budgetMatch: false,
            styleMatch: false,
            availabilityMatch: false
        };

        // Specialty matching (weight: 30%)
        if (photographer.specialties.includes(type.toLowerCase())) {
            score += 30;
            matchDetails.specialtyMatch = true;
        } else if (photographer.specialties.some(spec =>
            type.toLowerCase().includes(spec) || spec.includes(type.toLowerCase())
        )) {
            score += 20; // Partial match
        }

        // Location matching (weight: 25%)
        if (location && isWithinRadius(photographer, location, 50)) {
            score += 25;
            matchDetails.locationMatch = true;
        } else if (location && isWithinRadius(photographer, location, 100)) {
            score += 15; // Within 100km
            matchDetails.locationMatch = true;
        }

        // Budget matching (weight: 20%)
        if (budget && photographer.pricing) {
            const photographerPrices = Object.values(photographer.pricing);
            const minPrice = Math.min(...photographerPrices);
            const maxPrice = Math.max(...photographerPrices);

            if (budget >= minPrice && budget <= maxPrice) {
                score += 20;
                matchDetails.budgetMatch = true;
            } else if (budget >= minPrice * 0.8 && budget <= maxPrice * 1.2) {
                score += 15; // Close match
                matchDetails.budgetMatch = true;
            }
        }

        // Style matching (weight: 15%)
        if (style && photographer.styles.some(s =>
            s.toLowerCase().includes(style.toLowerCase()) ||
            style.toLowerCase().includes(s.toLowerCase())
        )) {
            score += 15;
            matchDetails.styleMatch = true;
        }

        // Availability matching (weight: 10%)
        if (availability && photographer.availability.some(a =>
            availability.toLowerCase().includes(a.toLowerCase())
        )) {
            score += 10;
            matchDetails.availabilityMatch = true;
        }

        // Rating bonus (additional points)
        score += photographer.rating * 2;

        // Experience bonus
        score += Math.min(photographer.experience, 10);

        // Response time bonus (faster response = higher score)
        score += Math.max(0, 5 - photographer.responseTime);

        return {
            ...photographer,
            matchScore: Math.round(score),
            matchDetails,
            matchPercentage: Math.min(100, Math.round((score / 100) * 100))
        };
    });

    // Sort by score and filter verified photographers
    const topMatches = scoredPhotographers
        .filter(photographer => photographer.verified)
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, limit);

    console.log('Top matching photographers:', topMatches.map(p => ({
        name: p.name,
        score: p.matchScore,
        details: p.matchDetails
    })));

    return topMatches;
};

// Get photographer details by ID
export const getPhotographerById = (id) => {
    return PHOTOGRAPHER_DATABASE.find(photographer => photographer.id === id);
};

// Get photographer availability for specific date
export const checkPhotographerAvailability = (photographerId, date) => {
    const photographer = getPhotographerById(photographerId);
    if (!photographer) return false;

    // Simple availability check - in real implementation, this would check calendar
    const dayOfWeek = new Date(date).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    return photographer.availability.some(avail => {
        if (isWeekend) return avail === 'weekends' || avail === 'saturday' || avail === 'sunday';
        return avail === 'weekdays' || avail === 'monday-friday';
    });
};

// Format photographer data for AI response
export const formatPhotographerForAI = (photographer) => {
    return {
        id: photographer.id,
        name: photographer.name,
        location: photographer.location,
        specialties: photographer.specialties,
        rating: photographer.rating,
        reviewCount: photographer.reviewCount,
        pricing: photographer.pricing,
        bio: photographer.bio,
        matchScore: photographer.matchScore,
        matchDetails: photographer.matchDetails
    };
};
