/**
 * Error Recovery Service
 * Handles error states and provides recovery strategies
 */

const ERROR_TYPES = {
    NETWORK_ERROR: 'network_error',
    API_ERROR: 'api_error',
    VALIDATION_ERROR: 'validation_error',
    TIMEOUT_ERROR: 'timeout_error',
    CONTEXT_LOST: 'context_lost',
    INTENT_UNCLEAR: 'intent_unclear',
    OUT_OF_SCOPE: 'out_of_scope',
    ESCALATION_NEEDED: 'escalation_needed'
};

const RECOVERY_STRATEGIES = {
    [ERROR_TYPES.NETWORK_ERROR]: {
        message: "I'm having trouble connecting right now. Let me try a different approach.",
        actions: [
            { label: 'Try Again', action: 'retry', priority: 'primary' },
            { label: 'Contact Support', action: 'contact_support', priority: 'secondary' }
        ],
        fallbackBehavior: 'continue_offline'
    },

    [ERROR_TYPES.API_ERROR]: {
        message: "I encountered a technical issue. Let me work around it.",
        actions: [
            { label: 'Retry', action: 'retry', priority: 'primary' },
            { label: 'Start Over', action: 'reset', priority: 'secondary' }
        ],
        fallbackBehavior: 'use_cached_response'
    },

    [ERROR_TYPES.VALIDATION_ERROR]: {
        message: "I need to clarify something. Could you help me understand:",
        actions: [],
        fallbackBehavior: 'request_clarification'
    },

    [ERROR_TYPES.TIMEOUT_ERROR]: {
        message: "This is taking longer than expected. Would you like to:",
        actions: [
            { label: 'Keep Waiting', action: 'continue_waiting', priority: 'primary' },
            { label: 'Try Something Else', action: 'alternative_action', priority: 'secondary' }
        ],
        fallbackBehavior: 'offer_alternatives'
    },

    [ERROR_TYPES.CONTEXT_LOST]: {
        message: "I seem to have lost track of our conversation. Let me recap what we've discussed:",
        actions: [
            { label: 'Continue', action: 'continue', priority: 'primary' },
            { label: 'Start Fresh', action: 'reset', priority: 'secondary' }
        ],
        fallbackBehavior: 'summarize_and_continue'
    },

    [ERROR_TYPES.INTENT_UNCLEAR]: {
        message: "I want to make sure I understand correctly. Are you asking about:",
        actions: [],
        fallbackBehavior: 'offer_intent_options'
    },

    [ERROR_TYPES.OUT_OF_SCOPE]: {
        message: "I'm specifically designed to help you find photographers. For that request, you might want to:",
        actions: [
            { label: 'Find Photographers Instead', action: 'redirect_to_photography', priority: 'primary' },
            { label: 'Contact Human Support', action: 'human_handoff', priority: 'secondary' }
        ],
        fallbackBehavior: 'redirect_to_scope'
    },

    [ERROR_TYPES.ESCALATION_NEEDED]: {
        message: "This seems complex. I'll connect you with a human expert who can help better.",
        actions: [
            { label: 'Connect Me', action: 'initiate_handoff', priority: 'primary' },
            { label: 'Keep Trying with AI', action: 'continue_ai', priority: 'secondary' }
        ],
        fallbackBehavior: 'prepare_handoff'
    }
};

class ErrorRecoveryService {
    constructor() {
        this.errorHistory = new Map();
        this.recoveryAttempts = new Map();
    }

    /**
     * Classify error type based on error object and context
     */
    classifyError(error, context = {}) {
        const errorMessage = error.message || error.toString();
        const errorCode = error.code;

        // Network-related errors
        if (errorCode === 'ECONNREFUSED' || errorCode === 'ETIMEDOUT' ||
            errorMessage.includes('network') || errorMessage.includes('fetch')) {
            return ERROR_TYPES.NETWORK_ERROR;
        }

        // API errors
        if (error.response?.status >= 400 || errorMessage.includes('API')) {
            return ERROR_TYPES.API_ERROR;
        }

        // Timeout errors
        if (errorMessage.includes('timeout') || errorMessage.includes('timed out')) {
            return ERROR_TYPES.TIMEOUT_ERROR;
        }

        // Context-related errors
        if (errorMessage.includes('context') || errorMessage.includes('session')) {
            return ERROR_TYPES.CONTEXT_LOST;
        }

        // Intent-related errors
        if (context.intent?.confidence < 0.5 || errorMessage.includes('understand')) {
            return ERROR_TYPES.INTENT_UNCLEAR;
        }

        // Out of scope
        if (context.intent?.intent === 'out_of_scope') {
            return ERROR_TYPES.OUT_OF_SCOPE;
        }

        // Default to API error
        return ERROR_TYPES.API_ERROR;
    }

    /**
     * Get recovery strategy for error
     */
    getRecoveryStrategy(errorType, context = {}) {
        const strategy = RECOVERY_STRATEGIES[errorType] || RECOVERY_STRATEGIES[ERROR_TYPES.API_ERROR];
        const sessionId = context.sessionId;

        // Track recovery attempts
        if (sessionId) {
            const attempts = this.recoveryAttempts.get(sessionId) || 0;
            this.recoveryAttempts.set(sessionId, attempts + 1);

            // Escalate if too many attempts
            if (attempts > 3) {
                return RECOVERY_STRATEGIES[ERROR_TYPES.ESCALATION_NEEDED];
            }
        }

        // Customize strategy based on context
        return this.customizeStrategy(strategy, context);
    }

    /**
     * Customize recovery strategy based on context
     */
    customizeStrategy(strategy, context) {
        const customized = { ...strategy };

        // Add context-specific actions
        if (context.lastSuccessfulAction) {
            customized.actions = [
                {
                    label: `Go back to ${context.lastSuccessfulAction}`,
                    action: 'rollback',
                    priority: 'primary'
                },
                ...customized.actions
            ];
        }

        // Customize message based on what user was trying to do
        if (context.userIntent) {
            const intentMessages = {
                'photography_inquiry': 'finding photographers',
                'budget_statement': 'discussing budget',
                'date_specification': 'scheduling',
                'location_specification': 'location details'
            };

            const activity = intentMessages[context.userIntent] || 'your request';
            customized.message = customized.message.replace('right now', `with ${activity} right now`);
        }

        return customized;
    }

    /**
     * Generate fallback response based on error type
     */
    generateFallbackResponse(errorType, context = {}) {
        const strategy = this.getRecoveryStrategy(errorType, context);

        switch (strategy.fallbackBehavior) {
            case 'request_clarification':
                return this.generateClarificationRequest(context);

            case 'offer_alternatives':
                return this.generateAlternatives(context);

            case 'summarize_and_continue':
                return this.generateSummaryResponse(context);

            case 'offer_intent_options':
                return this.generateIntentOptions(context);

            case 'redirect_to_scope':
                return this.generateScopeRedirect(context);

            case 'prepare_handoff':
                return this.prepareHandoffMessage(context);

            default:
                return {
                    message: strategy.message,
                    actions: strategy.actions
                };
        }
    }

    /**
     * Generate clarification request
     */
    generateClarificationRequest(context) {
        const questions = [];

        if (!context.photographyType) {
            questions.push("What type of photography do you need?");
        }
        if (!context.budget) {
            questions.push("What's your budget range?");
        }
        if (!context.date) {
            questions.push("When do you need the photographer?");
        }

        return {
            message: questions.length > 0
                ? `Let me clarify: ${questions[0]}`
                : "Could you tell me more about what you're looking for?",
            actions: [
                { label: 'Wedding', action: 'set_type_wedding', priority: 'primary' },
                { label: 'Portrait', action: 'set_type_portrait', priority: 'primary' },
                { label: 'Event', action: 'set_type_event', priority: 'primary' }
            ]
        };
    }

    /**
     * Generate alternative suggestions
     */
    generateAlternatives(context) {
        const alternatives = [];

        if (context.budget) {
            alternatives.push({
                label: 'Adjust Budget',
                action: 'modify_budget'
            });
        }

        if (context.date) {
            alternatives.push({
                label: 'Try Different Dates',
                action: 'modify_date'
            });
        }

        alternatives.push({
            label: 'Expand Search Area',
            action: 'modify_location'
        });

        return {
            message: "Here are some alternatives we could try:",
            actions: alternatives.map((alt, i) => ({
                ...alt,
                priority: i === 0 ? 'primary' : 'secondary'
            }))
        };
    }

    /**
     * Generate summary response for context recovery
     */
    generateSummaryResponse(context) {
        const points = [];

        if (context.photographyType) {
            points.push(`Looking for ${context.photographyType} photography`);
        }
        if (context.budget) {
            points.push(`Budget: ${context.budget}`);
        }
        if (context.date) {
            points.push(`Date: ${context.date}`);
        }
        if (context.location) {
            points.push(`Location: ${context.location}`);
        }

        return {
            message: points.length > 0
                ? `Here's what we've discussed so far:\n${points.join('\n')}\n\nShall we continue from here?`
                : "Let's start fresh. What type of photography are you looking for?",
            actions: [
                { label: 'Continue', action: 'continue', priority: 'primary' },
                { label: 'Start Over', action: 'reset', priority: 'secondary' }
            ]
        };
    }

    /**
     * Generate intent clarification options
     */
    generateIntentOptions(context) {
        const lastMessage = context.lastUserMessage || '';
        const options = [];

        // Generate likely intents based on keywords
        if (lastMessage.includes('price') || lastMessage.includes('cost')) {
            options.push({ label: 'Discuss pricing', action: 'intent_pricing' });
        }
        if (lastMessage.includes('when') || lastMessage.includes('date')) {
            options.push({ label: 'Set a date', action: 'intent_scheduling' });
        }
        if (lastMessage.includes('where') || lastMessage.includes('location')) {
            options.push({ label: 'Specify location', action: 'intent_location' });
        }

        // Always include these options
        options.push({ label: 'Find photographers', action: 'intent_search' });
        options.push({ label: 'Get help', action: 'intent_help' });

        return {
            message: "I want to help! Were you trying to:",
            actions: options.map((opt, i) => ({
                ...opt,
                priority: i === 0 ? 'primary' : 'secondary'
            }))
        };
    }

    /**
     * Redirect to in-scope functionality
     */
    generateScopeRedirect(context) {
        return {
            message: "I'm specialized in helping you find photographers. Here's what I can help with:",
            actions: [
                { label: 'Find Wedding Photographer', action: 'start_wedding_search', priority: 'primary' },
                { label: 'Book Portrait Session', action: 'start_portrait_search', priority: 'secondary' },
                { label: 'Event Photography', action: 'start_event_search', priority: 'secondary' },
                { label: 'Get Pricing Info', action: 'show_pricing', priority: 'secondary' }
            ]
        };
    }

    /**
     * Prepare handoff message
     */
    prepareHandoffMessage(context) {
        const summary = [];

        if (context.photographyType) {
            summary.push(`Photography type: ${context.photographyType}`);
        }
        if (context.budget) {
            summary.push(`Budget: ${context.budget}`);
        }
        if (context.errorReason) {
            summary.push(`Issue: ${context.errorReason}`);
        }

        return {
            message: `I'll connect you with a human expert. Here's what we've discussed:\n${summary.join('\n')}\n\nThey'll be with you shortly.`,
            actions: [
                { label: 'Connect Now', action: 'confirm_handoff', priority: 'primary' },
                { label: 'Keep Trying with AI', action: 'cancel_handoff', priority: 'secondary' }
            ]
        };
    }

    /**
     * Log error for analysis
     */
    logError(sessionId, error, context) {
        if (!this.errorHistory.has(sessionId)) {
            this.errorHistory.set(sessionId, []);
        }

        this.errorHistory.get(sessionId).push({
            timestamp: new Date(),
            error: {
                type: this.classifyError(error, context),
                message: error.message,
                stack: error.stack
            },
            context,
            recovery: this.getRecoveryStrategy(this.classifyError(error, context), context)
        });
    }

    /**
     * Check if escalation is needed based on error patterns
     */
    shouldEscalate(sessionId) {
        const history = this.errorHistory.get(sessionId) || [];

        // Escalate if:
        // - More than 3 errors in last 5 minutes
        // - Same error type repeated 3 times
        // - User explicitly requested human help

        const recentErrors = history.filter(e =>
            new Date() - e.timestamp < 5 * 60 * 1000
        );

        if (recentErrors.length > 3) {
            return true;
        }

        const errorTypes = recentErrors.map(e => e.error.type);
        const typeCount = {};
        errorTypes.forEach(type => {
            typeCount[type] = (typeCount[type] || 0) + 1;
            if (typeCount[type] >= 3) {
                return true;
            }
        });

        return false;
    }
}

export const errorRecovery = new ErrorRecoveryService();
