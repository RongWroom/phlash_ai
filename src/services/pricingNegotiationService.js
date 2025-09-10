// src/services/pricingNegotiationService.js

// Dynamic pricing negotiation service
class PricingNegotiationService {
    constructor() {
        this.negotiationHistory = new Map();
        this.negotiationStrategies = this.initializeStrategies();
        this.marketData = this.initializeMarketData();
    }

    // Initialize negotiation strategies
    initializeStrategies() {
        return {
            // Aggressive negotiation for budget-conscious clients
            budget_conscious: {
                maxDiscount: 0.15, // 15% max discount
                startingOffer: 0.95, // Start at 5% below asking
                incrementSize: 0.02, // 2% increments
                maxRounds: 3,
                strategy: 'gradual_increase'
            },

            // Premium negotiation for high-value clients
            premium_client: {
                maxDiscount: 0.25, // 25% max discount
                startingOffer: 0.90, // Start at 10% below asking
                incrementSize: 0.03, // 3% increments
                maxRounds: 4,
                strategy: 'premium_flexible'
            },

            // Standard negotiation for regular clients
            standard: {
                maxDiscount: 0.10, // 10% max discount
                startingOffer: 0.97, // Start at 3% below asking
                incrementSize: 0.015, // 1.5% increments
                maxRounds: 3,
                strategy: 'balanced'
            },

            // Emergency/last-minute negotiation
            emergency: {
                maxDiscount: 0.30, // 30% max discount
                startingOffer: 0.85, // Start at 15% below asking
                incrementSize: 0.05, // 5% increments
                maxRounds: 2,
                strategy: 'fast_resolution'
            }
        };
    }

    // Initialize market pricing data
    initializeMarketData() {
        return {
            // Average market rates by photography type and location
            weddings: {
                london: { min: 2000, avg: 3500, max: 8000 },
                manchester: { min: 1800, avg: 2800, max: 6000 },
                birmingham: { min: 1600, avg: 2500, max: 5500 }
            },
            portraits: {
                london: { min: 250, avg: 400, max: 800 },
                manchester: { min: 200, avg: 350, max: 700 },
                birmingham: { min: 180, avg: 320, max: 650 }
            },
            commercial: {
                london: { min: 400, avg: 700, max: 1500 },
                manchester: { min: 350, avg: 600, max: 1200 },
                birmingham: { min: 300, avg: 550, max: 1100 }
            },

            // Seasonal adjustments
            seasonal_multipliers: {
                peak_season: { multiplier: 1.2, months: [5, 6, 7, 8, 9, 12] }, // May-Sep, Dec
                shoulder_season: { multiplier: 1.0, months: [3, 4, 10, 11] }, // Mar-Apr, Oct-Nov
                off_season: { multiplier: 0.85, months: [1, 2] } // Jan-Feb
            },

            // Day-of-week adjustments
            day_multipliers: {
                weekday: 1.0,
                weekend: 1.1,
                friday: 1.05,
                saturday: 1.15,
                sunday: 1.08
            }
        };
    }

    // Analyze photographer's pricing response
    async analyzePricingResponse(photographerId, userRequirements, photographerResponse) {
        try {
            console.log('Analyzing pricing response for photographer:', photographerId);

            const { budget, type, location } = userRequirements;

            // Extract pricing information from response
            const extractedPrice = this.extractPriceFromResponse(photographerResponse);
            const marketRate = this.getMarketRate(type, location);

            // Analyze competitiveness
            const competitiveness = this.analyzeCompetitiveness(extractedPrice, marketRate);

            // Determine negotiation strategy
            const strategy = this.determineNegotiationStrategy(userRequirements, competitiveness);

            // Generate negotiation analysis
            const analysis = {
                extractedPrice,
                marketRate,
                competitiveness,
                strategy,
                recommendedAction: this.getRecommendedAction(competitiveness, budget, strategy),
                alternativeOptions: this.generateAlternatives(extractedPrice, marketRate, budget),
                negotiationPower: this.assessNegotiationPower(userRequirements, competitiveness)
            };

            console.log('Pricing analysis complete:', analysis);
            return analysis;

        } catch (error) {
            console.error('Error analyzing pricing response:', error);
            return {
                error: error.message,
                recommendedAction: 'escalate_to_human'
            };
        }
    }

    // Start price negotiation
    async startNegotiation(photographerId, userRequirements, photographerQuote) {
        try {
            console.log('Starting price negotiation for photographer:', photographerId);

            const negotiationId = `neg_${Date.now()}_${photographerId}`;

            const negotiation = {
                id: negotiationId,
                photographerId,
                userRequirements,
                initialQuote: photographerQuote,
                status: 'active',
                rounds: [],
                createdAt: new Date().toISOString(),
                strategy: this.determineNegotiationStrategy(userRequirements, 'unknown'),
                currentOffer: photographerQuote,
                targetPrice: this.calculateTargetPrice(userRequirements),
                maxRounds: 3
            };

            // Make initial counter-offer if appropriate
            const initialOffer = this.generateInitialOffer(negotiation);

            if (initialOffer) {
                negotiation.rounds.push({
                    round: 1,
                    offer: initialOffer,
                    madeBy: 'ai',
                    timestamp: new Date().toISOString(),
                    reasoning: initialOffer.reasoning
                });
                negotiation.currentOffer = initialOffer.amount;
            }

            // Store negotiation
            this.negotiationHistory.set(negotiationId, negotiation);

            return {
                success: true,
                negotiationId,
                initialOffer,
                strategy: negotiation.strategy,
                message: this.generateNegotiationMessage(initialOffer, userRequirements)
            };

        } catch (error) {
            console.error('Error starting negotiation:', error);
            return { success: false, error: error.message };
        }
    }

    // Process photographer's counter-offer
    async processCounterOffer(negotiationId, photographerOffer, photographerReasoning = '') {
        try {
            const negotiation = this.negotiationHistory.get(negotiationId);
            if (!negotiation) {
                throw new Error('Negotiation not found');
            }

            // Record photographer's offer
            const currentRound = negotiation.rounds.length + 1;
            negotiation.rounds.push({
                round: currentRound,
                offer: photographerOffer,
                madeBy: 'photographer',
                timestamp: new Date().toISOString(),
                reasoning: photographerReasoning
            });

            // Analyze the offer
            const analysis = this.analyzePhotographerOffer(negotiation, photographerOffer);

            // Generate AI response
            const aiResponse = this.generateCounterResponse(negotiation, analysis);

            if (aiResponse) {
                negotiation.rounds.push({
                    round: currentRound + 1,
                    offer: aiResponse.amount,
                    madeBy: 'ai',
                    timestamp: new Date().toISOString(),
                    reasoning: aiResponse.reasoning
                });
                negotiation.currentOffer = aiResponse.amount;
            }

            // Check if negotiation should end
            const shouldEnd = this.shouldEndNegotiation(negotiation);

            if (shouldEnd.end) {
                negotiation.status = shouldEnd.status;
                negotiation.finalPrice = shouldEnd.finalPrice;
                negotiation.endedAt = new Date().toISOString();
            }

            // Update negotiation
            this.negotiationHistory.set(negotiationId, negotiation);

            return {
                success: true,
                negotiationId,
                aiResponse,
                analysis,
                shouldEnd: shouldEnd.end,
                finalPrice: shouldEnd.finalPrice,
                message: this.generateResponseMessage(aiResponse, analysis, shouldEnd)
            };

        } catch (error) {
            console.error('Error processing counter offer:', error);
            return { success: false, error: error.message };
        }
    }

    // Extract price from photographer response
    extractPriceFromResponse(response) {
        const priceRegex = /[£$€]\s*[\d,]+(?:\.\d{2})?/g;
        const matches = response.match(priceRegex);

        if (matches && matches.length > 0) {
            // Convert to number, handling currency symbols
            const priceStr = matches[0].replace(/[£$€,\s]/g, '');
            return parseFloat(priceStr);
        }

        // Look for written numbers (e.g., "two thousand pounds")
        const writtenNumbers = {
            'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
            'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
            'fifteen': 15, 'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
            'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
            'hundred': 100, 'thousand': 1000
        };

        const words = response.toLowerCase().split(' ');
        for (let i = 0; i < words.length; i++) {
            if (writtenNumbers[words[i]]) {
                let number = writtenNumbers[words[i]];

                // Check for thousand
                if (i + 1 < words.length && words[i + 1] === 'thousand') {
                    number *= 1000;
                }

                return number;
            }
        }

        return null;
    }

    // Get market rate for comparison
    getMarketRate(type, location) {
        const city = location?.split(',')[0]?.toLowerCase() || 'london';
        const marketData = this.marketData[type.toLowerCase()];

        if (marketData && marketData[city]) {
            return marketData[city];
        }

        // Default fallback
        return { min: 500, avg: 1000, max: 2000 };
    }

    // Analyze pricing competitiveness
    analyzeCompetitiveness(extractedPrice, marketRate) {
        if (!extractedPrice || !marketRate) {
            return { score: 0, category: 'unknown', analysis: 'Unable to determine competitiveness' };
        }

        const ratio = extractedPrice / marketRate.avg;

        if (ratio <= 0.8) {
            return {
                score: 4,
                category: 'excellent',
                analysis: `${Math.round((1 - ratio) * 100)}% below market average - very competitive`
            };
        } else if (ratio <= 0.95) {
            return {
                score: 3,
                category: 'good',
                analysis: `${Math.round((1 - ratio) * 100)}% below market average - good value`
            };
        } else if (ratio <= 1.1) {
            return {
                score: 2,
                category: 'fair',
                analysis: `${Math.round((ratio - 1) * 100)}% above market average - within normal range`
            };
        } else {
            return {
                score: 1,
                category: 'high',
                analysis: `${Math.round((ratio - 1) * 100)}% above market average - premium pricing`
            };
        }
    }

    // Determine negotiation strategy
    determineNegotiationStrategy(userRequirements, competitiveness) {
        const { budget, urgency, userTier } = userRequirements;

        // VIP clients get premium strategy
        if (userTier === 'vip') {
            return 'premium_client';
        }

        // Urgent bookings get emergency strategy
        if (urgency === 'high') {
            return 'emergency';
        }

        // Budget-conscious clients get budget strategy
        if (budget && competitiveness.category === 'high') {
            return 'budget_conscious';
        }

        return 'standard';
    }

    // Get recommended action
    getRecommendedAction(competitiveness, budget, strategy) {
        if (competitiveness.category === 'excellent') {
            return 'accept_offer';
        }

        if (competitiveness.category === 'good' && budget) {
            return 'consider_offer';
        }

        if (competitiveness.category === 'high' && budget) {
            const strategyConfig = this.negotiationStrategies[strategy];
            if (strategyConfig && budget >= strategyConfig.startingOffer * competitiveness.price) {
                return 'negotiate';
            }
        }

        return 'seek_alternatives';
    }

    // Generate alternative options
    generateAlternatives(currentPrice, marketRate, budget) {
        const alternatives = [];

        // Suggest market-based alternative
        if (currentPrice > marketRate.avg) {
            alternatives.push({
                type: 'market_rate',
                price: marketRate.avg,
                reasoning: `Market average price for similar services`
            });
        }

        // Suggest budget-friendly alternative
        if (budget && currentPrice > budget) {
            const discount = Math.min(0.15, (currentPrice - budget) / currentPrice);
            alternatives.push({
                type: 'budget_adjusted',
                price: currentPrice * (1 - discount),
                reasoning: `Adjusted to fit your budget`
            });
        }

        return alternatives;
    }

    // Assess negotiation power
    assessNegotiationPower(userRequirements, competitiveness) {
        let power = 50; // Base power

        // Time-based power
        const daysUntilEvent = this.calculateDaysUntilEvent(userRequirements.date);
        if (daysUntilEvent < 7) power += 20; // Last-minute booking
        else if (daysUntilEvent > 30) power -= 10; // Plenty of time

        // Budget-based power
        if (competitiveness.category === 'high' && userRequirements.budget) {
            power += 15; // Strong budget position
        }

        // Competition-based power
        if (userRequirements.alternatives && userRequirements.alternatives > 2) {
            power += 10; // Multiple options available
        }

        return Math.max(0, Math.min(100, power));
    }

    // Calculate target price
    calculateTargetPrice(userRequirements) {
        const { budget, type, location } = userRequirements;

        if (budget) {
            // Use user budget as target if provided
            return budget;
        }

        // Calculate based on market data
        const marketRate = this.getMarketRate(type, location);
        return marketRate.avg * 0.9; // Target 10% below market average
    }

    // Generate initial offer
    generateInitialOffer(negotiation) {
        const strategy = this.negotiationStrategies[negotiation.strategy];
        if (!strategy) return null;

        const discount = Math.min(strategy.maxDiscount,
            Math.max(0, (negotiation.initialQuote - negotiation.targetPrice) / negotiation.initialQuote));

        if (discount < 0.02) return null; // Don't offer less than 2% discount

        const offerAmount = negotiation.initialQuote * (1 - discount);

        return {
            amount: Math.round(offerAmount),
            discount: Math.round(discount * 100),
            reasoning: `Based on market rates and your requirements, I can offer ${Math.round(discount * 100)}% off the quoted price.`
        };
    }

    // Analyze photographer's offer
    analyzePhotographerOffer(negotiation, photographerOffer) {
        const initialQuote = negotiation.initialQuote;
        const targetPrice = negotiation.targetPrice;

        const discount = (initialQuote - photographerOffer) / initialQuote;
        const distanceFromTarget = Math.abs(photographerOffer - targetPrice) / targetPrice;

        return {
            discount: Math.round(discount * 100),
            distanceFromTarget: Math.round(distanceFromTarget * 100),
            competitiveness: photographerOffer <= targetPrice ? 'good' : 'needs_work',
            shouldAccept: photographerOffer <= targetPrice * 1.05, // Accept if within 5% of target
            shouldCounter: photographerOffer > targetPrice * 1.05
        };
    }

    // Generate counter response
    generateCounterResponse(negotiation, analysis) {
        if (analysis.shouldAccept) {
            return null; // Accept the offer
        }

        if (!analysis.shouldCounter || negotiation.rounds.length >= negotiation.maxRounds) {
            return null; // End negotiation
        }

        const strategy = this.negotiationStrategies[negotiation.strategy];
        const currentOffer = negotiation.currentOffer;
        const increment = Math.round(currentOffer * strategy.incrementSize);

        const newOffer = Math.max(
            currentOffer - increment,
            negotiation.targetPrice * 0.95 // Don't go below 95% of target
        );

        return {
            amount: Math.round(newOffer),
            reasoning: `Thank you for your counter-offer. Based on market rates and similar services, I can increase my offer to £${Math.round(newOffer)}.`
        };
    }

    // Check if negotiation should end
    shouldEndNegotiation(negotiation) {
        const lastRound = negotiation.rounds[negotiation.rounds.length - 1];

        if (!lastRound) return { end: false };

        // End if we've reached max rounds
        if (negotiation.rounds.length >= negotiation.maxRounds) {
            return {
                end: true,
                status: 'max_rounds_reached',
                finalPrice: lastRound.offer
            };
        }

        // End if photographer accepted our last offer
        if (lastRound.madeBy === 'photographer' && lastRound.offer <= negotiation.currentOffer) {
            return {
                end: true,
                status: 'agreed',
                finalPrice: lastRound.offer
            };
        }

        // End if we've reached target price
        if (negotiation.currentOffer <= negotiation.targetPrice) {
            return {
                end: true,
                status: 'target_reached',
                finalPrice: negotiation.currentOffer
            };
        }

        return { end: false };
    }

    // Generate negotiation message for user
    generateNegotiationMessage(offer, userRequirements) {
        if (!offer) return '';

        return `I've started negotiations with the photographer. My initial offer is £${offer.amount} (${offer.discount}% off their quote of £${userRequirements.photographerQuote}).`;
    }

    // Generate response message
    generateResponseMessage(aiResponse, analysis, shouldEnd) {
        if (shouldEnd.end) {
            switch (shouldEnd.status) {
                case 'agreed':
                    return `🎉 Great news! The photographer has accepted our offer of £${shouldEnd.finalPrice}.`;
                case 'target_reached':
                    return `✅ Perfect! We've reached our target price of £${shouldEnd.finalPrice}.`;
                case 'max_rounds_reached':
                    return `🤝 We've reached the maximum negotiation rounds. The final offer is £${shouldEnd.finalPrice}.`;
                default:
                    return `The negotiation has concluded with a price of £${shouldEnd.finalPrice}.`;
            }
        }

        if (aiResponse) {
            return `I've made a counter-offer of £${aiResponse.amount}. ${aiResponse.reasoning}`;
        }

        return 'The photographer\'s offer looks reasonable. Would you like to accept it?';
    }

    // Utility methods
    calculateDaysUntilEvent(eventDate) {
        if (!eventDate) return 30; // Default assumption
        const event = new Date(eventDate);
        const now = new Date();
        const diffTime = event - now;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    // Get negotiation by ID
    getNegotiation(negotiationId) {
        return this.negotiationHistory.get(negotiationId);
    }

    // Get all negotiations for a user
    getUserNegotiations(userId) {
        const userNegotiations = [];
        for (const [, negotiation] of this.negotiationHistory) {
            if (negotiation.userRequirements?.userId === userId) {
                userNegotiations.push(negotiation);
            }
        }
        return userNegotiations;
    }

    // Analyze budget feasibility and provide alternatives
    async analyzeBudget(budget, adjustedPrice, photographyType) {
        if (!budget || !budget.amount) {
            return {
                feasible: true,
                message: 'No budget specified - we\'ll find options within your range.',
                suggestions: ['Set a budget range', 'View typical pricing'],
                alternatives: []
            };
        }

        const budgetAmount = budget.amount;
        const baselineAmount = adjustedPrice.amount;
        const gap = baselineAmount - budgetAmount;
        const gapPercentage = (gap / baselineAmount) * 100;

        // Always consider it feasible - we'll find creative solutions
        if (gap <= 0) {
            return {
                feasible: true,
                message: `Great! Your budget of £${budgetAmount} is well within range for ${photographyType} photography.`,
                suggestions: ['Proceed with matching', 'Explore premium options'],
                alternatives: []
            };
        }

        // Budget is below baseline but we'll work with it
        const alternatives = [];
        
        if (gapPercentage <= 20) {
            alternatives.push('Look for photographers offering early booking discounts');
            alternatives.push('Consider weekday or off-season dates');
            alternatives.push('Explore package modifications');
        } else if (gapPercentage <= 40) {
            alternatives.push('Find emerging photographers with competitive rates');
            alternatives.push('Consider shorter coverage periods');
            alternatives.push('Look for photographers outside central London');
        } else {
            alternatives.push('Connect with talented newer photographers');
            alternatives.push('Consider alternative photography styles');
            alternatives.push('Explore creative package options');
        }

        return {
            feasible: true, // Always feasible - we'll find solutions
            message: `I understand your budget is £${budgetAmount}. While typical ${photographyType} photography starts around £${baselineAmount}, I can definitely work with your budget to find great options.`,
            suggestions: alternatives,
            alternatives: [
                {
                    type: 'budget_flexible',
                    description: 'Photographers who work within your budget',
                    action: 'continue_matching'
                },
                {
                    type: 'package_modification',
                    description: 'Modified packages to fit your budget',
                    action: 'explore_packages'
                }
            ]
        };
    }
}

// Create singleton instance
export const pricingNegotiationService = new PricingNegotiationService();

// Export convenience functions
export const analyzePricingResponse = (photographerId, userRequirements, photographerResponse) =>
    pricingNegotiationService.analyzePricingResponse(photographerId, userRequirements, photographerResponse);

export const startNegotiation = (photographerId, userRequirements, photographerQuote) =>
    pricingNegotiationService.startNegotiation(photographerId, userRequirements, photographerQuote);

export const processCounterOffer = (negotiationId, photographerOffer, photographerReasoning) =>
    pricingNegotiationService.processCounterOffer(negotiationId, photographerOffer, photographerReasoning);

export default pricingNegotiationService;
