/**
 * Intent Recognition Service
 * Advanced NLU for understanding user intentions and extracting entities
 */

// Intent categories and their patterns
const INTENT_PATTERNS = {
    // Primary intents
    greeting: {
        patterns: [/\b(hello|hi|hey|howdy|greetings|good\s+(morning|afternoon|evening))\b/i],
        confidence: 0.9,
        requiresContext: false
    },

    photography_inquiry: {
        patterns: [
            /\b(need|want|looking for|require|book)\s+.{0,20}(photographer|photography|photos?|shoot)\b/i,
            /\b(wedding|portrait|headshot|event|commercial)\s+(photographer|photography|photos?)\b/i
        ],
        confidence: 0.85,
        requiresContext: false
    },

    budget_statement: {
        patterns: [
            /(?:budget|spend|afford|pay).{0,20}[£$€]\d+/i,
            /[£$€]\s*\d+(?:\.\d{2})?(?:\s*-\s*[£$€]?\s*\d+)?/,
            /\b(\d+)\s*(pounds?|dollars?|euros?|gbp|usd|eur)\b/i
        ],
        confidence: 0.9,
        requiresContext: false
    },

    date_specification: {
        patterns: [
            /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}/i,
            /\b(next|this)\s+(week|month|weekend|saturday|sunday)/i,
            /\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/
        ],
        confidence: 0.85,
        requiresContext: false
    },

    location_specification: {
        patterns: [
            /\b(in|at|near|around)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/,
            /\b(london|manchester|birmingham|leeds|glasgow|edinburgh|bristol|liverpool)/i
        ],
        confidence: 0.8,
        requiresContext: false
    },

    // Secondary intents
    confirmation: {
        patterns: [
            /^(yes|yeah|yep|sure|okay|ok|correct|right|exactly|absolutely|definitely)$/i,
            /\b(that's|that is)\s+(correct|right|good|fine|perfect)\b/i,
            /\b(sounds|looks)\s+good\b/i
        ],
        confidence: 0.9,
        requiresContext: true
    },

    negation: {
        patterns: [
            /^(no|nope|nah|not really|incorrect|wrong)$/i,
            /\b(that's|that is)\s+(not|incorrect|wrong)\b/i,
            /\b(don't|doesn't|didn't|won't|wouldn't)\s+(want|need|think)\b/i
        ],
        confidence: 0.9,
        requiresContext: true
    },

    clarification_request: {
        patterns: [
            /\b(what|which|how|when|where|who)\s+.{0,30}\?/i,
            /\b(can you|could you|would you)\s+(explain|clarify|tell me)\b/i,
            /\bwhat do you mean\b/i
        ],
        confidence: 0.75,
        requiresContext: false
    },

    help_request: {
        patterns: [
            /\b(help|assist|support|guidance|advice)\b/i,
            /\b(don't|not)\s+(understand|know|sure)\b/i,
            /\b(confused|lost|stuck)\b/i
        ],
        confidence: 0.8,
        requiresContext: false
    },

    human_handoff: {
        patterns: [
            /\b(speak|talk|chat)\s+(to|with)\s+(human|person|someone|agent)\b/i,
            /\b(human|real person|agent)\s+(please|support|help)\b/i,
            /\b(transfer|escalate|connect)\s+me\b/i
        ],
        confidence: 0.95,
        requiresContext: false
    },

    out_of_scope: {
        patterns: [
            /\b(weather|news|sports|politics|recipe|game)\b/i,
            /\b(tell me a joke|sing|dance)\b/i,
            /\b(what is|who is|when was)\s+(?!.*photography)/i
        ],
        confidence: 0.7,
        requiresContext: false
    }
};

// Entity extractors
const ENTITY_EXTRACTORS = {
    photographyType: (text) => {
        const types = {
            wedding: /\b(wedding|marry|marriage|bride|groom|ceremony|reception)\b/i,
            portrait: /\b(portrait|family|personal|individual)\s*(?:photo|shoot)?/i,
            headshot: /\b(headshot|professional\s+photo|profile\s+pic|linkedin)\b/i,
            event: /\b(event|party|celebration|conference|gala|corporate)\b/i,
            commercial: /\b(commercial|business|product|brand|advertising|marketing)\b/i
        };

        for (const [type, pattern] of Object.entries(types)) {
            if (pattern.test(text)) {
                return { value: type, confidence: 0.9 };
            }
        }
        return null;
    },

    budget: (text) => {
        const patterns = [
            /([£$€])\s*(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:-|to|–)\s*([£$€])?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/,
            /([£$€])\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/,
            /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(pounds?|dollars?|euros?|gbp|usd|eur)/i,
            /(?:under|below|less than|up to)\s*([£$€])?\s*(\d+)/i,
            /(?:over|above|more than|at least)\s*([£$€])?\s*(\d+)/i
        ];

        for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
                return {
                    value: match[0],
                    confidence: 0.85,
                    parsed: parseBudget(match[0])
                };
            }
        }
        return null;
    },

    date: (text) => {
        const datePatterns = [
            /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:st|nd|rd|th)?\b/i,
            /\b(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})\b/,
            /\b(next|this)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i,
            /\b(next|this)\s+(week|month|weekend)\b/i,
            /\b(tomorrow|today)\b/i
        ];

        for (const pattern of datePatterns) {
            const match = text.match(pattern);
            if (match) {
                return {
                    value: match[0],
                    confidence: 0.8,
                    parsed: parseDate(match[0])
                };
            }
        }
        return null;
    },

    location: (text) => {
        const locationPattern = /\b(?:in|at|near|around)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/;
        const cityPattern = /\b(london|manchester|birmingham|leeds|glasgow|edinburgh|bristol|liverpool|oxford|cambridge|york|bath|brighton|cardiff|belfast|dublin)/i;

        let match = text.match(locationPattern);
        if (match) {
            return { value: match[1], confidence: 0.75 };
        }

        match = text.match(cityPattern);
        if (match) {
            return { value: match[1], confidence: 0.85 };
        }

        return null;
    }
};

class IntentRecognitionService {
    constructor() {
        this.contextHistory = new Map();
    }

    /**
     * Classify intent with confidence scoring
     */
    classifyIntent(text, context = {}) {
        const results = [];

        // Check each intent pattern
        for (const [intentName, config] of Object.entries(INTENT_PATTERNS)) {
            if (config.requiresContext && !context.hasActiveConversation) {
                continue;
            }

            for (const pattern of config.patterns) {
                if (pattern.test(text)) {
                    results.push({
                        intent: intentName,
                        confidence: config.confidence,
                        matched: pattern.source
                    });
                    break;
                }
            }
        }

        // Sort by confidence
        results.sort((a, b) => b.confidence - a.confidence);

        // If no strong match, try contextual classification
        if (results.length === 0 || results[0].confidence < 0.7) {
            const contextualIntent = this.classifyByContext(text, context);
            if (contextualIntent) {
                results.unshift(contextualIntent);
            }
        }

        return results[0] || { intent: 'unknown', confidence: 0.1 };
    }

    /**
     * Extract entities from text
     */
    extractEntities(text) {
        const entities = {};

        for (const [entityType, extractor] of Object.entries(ENTITY_EXTRACTORS)) {
            const result = extractor(text);
            if (result) {
                entities[entityType] = result;
            }
        }

        return entities;
    }

    /**
     * Classify intent based on conversation context
     */
    classifyByContext(text, context) {
        if (!context.lastBotQuestion) return null;

        const shortText = text.trim().toLowerCase();

        // Check if response to a yes/no question
        if (context.lastBotQuestion.includes('?')) {
            if (shortText.length < 20) {
                if (/^(yes|yeah|yep|sure|ok)/.test(shortText)) {
                    return { intent: 'confirmation', confidence: 0.8 };
                }
                if (/^(no|nope|nah)/.test(shortText)) {
                    return { intent: 'negation', confidence: 0.8 };
                }
            }
        }

        // Check if providing requested information
        if (context.lastBotQuestion.includes('budget')) {
            if (/\d+/.test(text)) {
                return { intent: 'budget_statement', confidence: 0.75 };
            }
        }

        if (context.lastBotQuestion.includes('when') || context.lastBotQuestion.includes('date')) {
            const dateEntity = ENTITY_EXTRACTORS.date(text);
            if (dateEntity) {
                return { intent: 'date_specification', confidence: 0.8 };
            }
        }

        if (context.lastBotQuestion.includes('where') || context.lastBotQuestion.includes('location')) {
            const locationEntity = ENTITY_EXTRACTORS.location(text);
            if (locationEntity) {
                return { intent: 'location_specification', confidence: 0.8 };
            }
        }

        return null;
    }

    /**
     * Get suggested follow-up intents
     */
    getSuggestedIntents(currentIntent, context) {
        const suggestions = {
            greeting: ['photography_inquiry', 'help_request'],
            photography_inquiry: ['budget_statement', 'date_specification', 'location_specification'],
            budget_statement: ['date_specification', 'location_specification'],
            date_specification: ['location_specification', 'budget_statement'],
            location_specification: ['confirmation', 'budget_statement'],
            confirmation: ['photography_inquiry'],
            help_request: ['photography_inquiry', 'human_handoff']
        };

        return suggestions[currentIntent] || [];
    }
}

// Helper functions
function parseBudget(budgetString) {
    const str = budgetString.toLowerCase();
    let min = null, max = null, exact = null;

    // Range: £500-1000
    const rangeMatch = str.match(/(\d+)\s*(?:-|to|–)\s*(\d+)/);
    if (rangeMatch) {
        min = parseInt(rangeMatch[1]);
        max = parseInt(rangeMatch[2]);
    }
    // Under/below: under £500
    else if (/under|below|less than|up to/.test(str)) {
        const match = str.match(/\d+/);
        if (match) {
            max = parseInt(match[0]);
            min = 0;
        }
    }
    // Over/above: over £500
    else if (/over|above|more than|at least/.test(str)) {
        const match = str.match(/\d+/);
        if (match) {
            min = parseInt(match[0]);
        }
    }
    // Exact: £500
    else {
        const match = str.match(/\d+/);
        if (match) {
            exact = parseInt(match[0]);
        }
    }

    return { min, max, exact };
}

function parseDate(dateString) {
    // This would be more sophisticated in production
    // For now, return the string
    return dateString;
}

export const intentRecognition = new IntentRecognitionService();
