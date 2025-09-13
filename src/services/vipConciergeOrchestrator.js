/**
 * VIP Concierge Orchestrator Service
 * Central command center for coordinating all photography booking services
 * Implements state machine pattern for workflow management
 */

import { availabilityService } from './availabilityService.js';
import { pricingNegotiationService } from './pricingNegotiationService.js';
import { paymentService } from './paymentService.js';
import { escalationService } from './escalationService.js';
import { proactiveService } from './proactiveService.js';
import { persistenceService } from './persistenceService.js';
import { analyticsService } from './analyticsService.js';
import { conversationService } from './conversationService.js';
import { photographerMatchingService } from './photographerMatchingService.js';

// Workflow states
const WorkflowStates = {
  IDLE: 'idle',
  DISCOVERY: 'discovery',
  QUALIFICATION: 'qualification',
  MATCHING: 'matching',
  AVAILABILITY: 'availability',
  NEGOTIATION: 'negotiation',
  BOOKING: 'booking',
  CONFIRMATION: 'confirmation',
  FOLLOW_UP: 'follow_up',
  ESCALATION: 'escalation',
  ESCALATED: 'escalation', // alias for backward compatibility
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

// State transitions
const StateTransitions = {
  [WorkflowStates.IDLE]: [WorkflowStates.DISCOVERY],
  [WorkflowStates.DISCOVERY]: [WorkflowStates.QUALIFICATION, WorkflowStates.ESCALATION],
  [WorkflowStates.QUALIFICATION]: [WorkflowStates.MATCHING, WorkflowStates.ESCALATION, WorkflowStates.CANCELLED],
  [WorkflowStates.MATCHING]: [WorkflowStates.AVAILABILITY, WorkflowStates.ESCALATION, WorkflowStates.CANCELLED],
  [WorkflowStates.AVAILABILITY]: [WorkflowStates.NEGOTIATION, WorkflowStates.MATCHING, WorkflowStates.ESCALATION],
  [WorkflowStates.NEGOTIATION]: [WorkflowStates.BOOKING, WorkflowStates.AVAILABILITY, WorkflowStates.ESCALATION],
  [WorkflowStates.BOOKING]: [WorkflowStates.CONFIRMATION, WorkflowStates.ESCALATION, WorkflowStates.CANCELLED],
  [WorkflowStates.CONFIRMATION]: [WorkflowStates.FOLLOW_UP, WorkflowStates.COMPLETED],
  [WorkflowStates.FOLLOW_UP]: [WorkflowStates.COMPLETED],
  [WorkflowStates.ESCALATION]: [WorkflowStates.DISCOVERY, WorkflowStates.COMPLETED],
  [WorkflowStates.COMPLETED]: [],
  [WorkflowStates.CANCELLED]: []
};

class VIPConciergeOrchestrator {
  constructor() {
    this.sessions = new Map();
    this.eventHandlers = new Map();
    this.initializeEventHandlers();
  }

  // Format budget for display (supports exact amount and ranges)
  formatBudgetDisplay(budget) {
    if (!budget) return 'your budget';
    const symbol = budget.currency === 'USD' ? '$' : budget.currency === 'EUR' ? '€' : '£';

    if (budget.range) {
      const { min, max } = budget.range;
      if (max == null) return `${symbol}${min}+`;
      // Avoid showing £0–£X; display as 'Up to £X' for better UX
      if (min === 0) return `Up to ${symbol}${max}`;
      return `${symbol}${min}–${symbol}${max}`;
    }
    if (typeof budget.amount === 'number') {
      return `${symbol}${budget.amount}`;
    }
    return 'your budget';
  }

  /**
   * Normalize orchestrator response to unified schema
   * @param {Object} response - Raw response from handler
   * @returns {Object} Normalized response with text, actions, and uiHint
   */
  normalizeResponse(response) {
    // Start with the base structure
    const normalized = {
      text: response.message || response.text || '',
      actions: [],
      uiHint: response.uiHint || {}
    };

    // Convert suggestions to actions
    if (response.suggestions && Array.isArray(response.suggestions)) {
      response.suggestions.forEach((suggestion, index) => {
        // Map known suggestions to specific actions
        const suggestionLower = suggestion.toLowerCase();
        let actionType = 'send_text';
        let actionId = suggestion.toLowerCase().replace(/\s+/g, '_');
        
        // State-changing suggestions should be send_action
        if (suggestionLower.includes('wedding') || suggestionLower.includes('portrait') || 
            suggestionLower.includes('headshot') || suggestionLower.includes('event') || 
            suggestionLower.includes('commercial')) {
          actionType = 'send_action';
          if (suggestionLower.includes('wedding')) actionId = 'ask_about_weddings';
          else if (suggestionLower.includes('portrait')) actionId = 'ask_about_portraits';
          else if (suggestionLower.includes('headshot')) actionId = 'ask_about_headshots';
          else if (suggestionLower.includes('event')) actionId = 'ask_about_events';
          else if (suggestionLower.includes('commercial')) actionId = 'ask_about_commercial';
        } else if (suggestionLower.includes('£') || suggestionLower.includes('budget')) {
          actionType = 'send_action';
          // Parse budget ranges
          if (suggestionLower.includes('500-1000')) actionId = 'set_budget_500_1000';
          else if (suggestionLower.includes('1000-2000')) actionId = 'set_budget_1000_2000';
          else if (suggestionLower.includes('2000-5000')) actionId = 'set_budget_2000_5000';
          else if (suggestionLower.includes('5000+')) actionId = 'set_budget_5000_plus';
          else if (suggestionLower.includes('under 500') || suggestionLower.includes('under £500')) actionId = 'set_budget_under_500';
        }
        
        normalized.actions.push({
          id: `suggestion_${index}`,
          label: suggestion,
          action: actionId,
          type: actionType,
          priority: 'primary'
        });
      });
    }

    // Convert options to actions
    if (response.options && Array.isArray(response.options)) {
      response.options.forEach((option, index) => {
        const optionLower = option.toLowerCase();
        let actionId = option.toLowerCase().replace(/\s+/g, '_');
        
        // Map known options to canonical actions
        if (optionLower.includes('reach out') || optionLower.includes('personal')) {
          actionId = 'escalate_personal_search';
        } else if (optionLower.includes('increase budget') || optionLower.includes('expand budget')) {
          actionId = 'expand_budget';
        } else if (optionLower.includes('different date') || optionLower.includes('change date')) {
          actionId = 'change_date';
        } else if (optionLower.includes('contact')) {
          actionId = 'contact_photographers';
        }
        
        normalized.actions.push({
          id: `option_${index}`,
          label: option,
          action: actionId,
          type: 'send_action',
          priority: 'primary'
        });
      });
    }

    // Convert alternatives to actions
    if (response.alternatives && Array.isArray(response.alternatives)) {
      response.alternatives.forEach((alt, index) => {
        normalized.actions.push({
          id: `alternative_${index}`,
          label: alt,
          action: `alternative_${alt.toLowerCase().replace(/\s+/g, '_')}`,
          type: 'send_action',
          priority: 'secondary'
        });
      });
    }

    // Convert nextSteps to info (not actions)
    if (response.nextSteps && Array.isArray(response.nextSteps)) {
      // Next steps are informational, not actionable buttons
      // They're already included in the message text
    }

    // Handle special cases
    if (response.securePaymentUrl) {
      normalized.actions.push({
        id: 'complete_payment',
        label: 'Complete Payment',
        action: response.securePaymentUrl,
        type: 'open_url',
        priority: 'primary'
      });
    }

    // Pass through other response fields
    normalized.success = response.success !== undefined ? response.success : true;
    normalized.state = response.state;
    normalized.intent = response.intent;
    normalized.error = response.error;
    
    // Include original response type for tracking
    normalized.responseType = response.type;

    return normalized;
  }

  /**
   * Initialize event handlers for service communication
   */
  initializeEventHandlers() {
    // Service event handlers
    this.on('availability.checked', this.handleAvailabilityChecked.bind(this));
    this.on('negotiation.completed', this.handleNegotiationCompleted.bind(this));
    this.on('payment.processed', this.handlePaymentProcessed.bind(this));
    this.on('escalation.triggered', this.handleEscalationTriggered.bind(this));
    this.on('proactive.reminder', this.handleProactiveReminder.bind(this));
  }

  /**
   * Create a new conversation session
   * @param {string} userId - User identifier
   * @param {Object} initialContext - Initial conversation context
   * @returns {Object} Session object
   */
  async createSession(userId, initialContext = {}) {
    const sessionId = this.generateSessionId();
    
    // Load persisted context if available
    const persistedContext = await persistenceService.loadUserContext(userId);
    
    const session = {
      sessionId,
      userId,
      state: WorkflowStates.IDLE,
      context: {
        ...persistedContext,
        ...initialContext,
        startTime: new Date(),
        currency: initialContext.currency || persistedContext?.currency || 'GBP',
        locale: initialContext.locale || persistedContext?.locale || 'en-GB',
        preferences: {
          ...persistedContext?.preferences,
          ...initialContext.preferences
        }
      },
      history: [],
      metadata: {
        version: '2.0',
        platform: 'web',
        source: initialContext.source || 'direct'
      }
    };

    this.sessions.set(sessionId, session);
    
    // Track session creation
    await analyticsService.trackEvent('session.created', {
      sessionId,
      userId,
      context: session.context
    });

    // Set up proactive follow-ups
    await proactiveService.scheduleSessionReminders(sessionId, userId);

    return session;
  }

  /**
   * Process a user message and orchestrate services
   * @param {string} sessionId - Session identifier
   * @param {string} message - User message
   * @param {Object} metadata - Additional metadata
   * @returns {Object} Response object
   */
  async processMessage(sessionId, message, metadata = {}) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Invalid session');
    }

    try {
      // Add message to history
      session.history.push({
        type: 'user',
        content: message,
        timestamp: new Date(),
        metadata
      });

      // Process based on current state
      const response = await this.processStateAction(session, message, metadata);

      // Persist session state
      await persistenceService.saveSession(session);

      // Track analytics
      await analyticsService.trackEvent('message.processed', {
        sessionId,
        state: session.state,
        intent: response.intent,
        success: true
      });

      return response;

    } catch (error) {
      console.error('Error processing message:', error);
      
      // Check if escalation is needed
      if (this.shouldEscalate(session, error)) {
        return await this.escalateToHuman(session, error);
      }

      return {
        success: false,
        error: error.message,
        suggestions: this.getErrorRecoverySuggestions(error)
      };
    }
  }

  /**
   * Process action based on current workflow state
   * @param {Object} session - Session object
   * @param {string} message - User message
   * @param {Object} metadata - Additional metadata
   * @returns {Object} Response object
   */
  async processStateAction(session, message, metadata) {
    // Route to appropriate handler based on current state
    switch (session.state) {
      case WorkflowStates.IDLE:
        return await this.handleIdleState(session, message);
      
      case WorkflowStates.DISCOVERY:
        return await this.handleDiscoveryState(session, message);
      
      case WorkflowStates.QUALIFICATION:
        return await this.handleQualificationState(session);
      
      case WorkflowStates.MATCHING:
        return await this.handleMatchingState(session);
      
      case WorkflowStates.AVAILABILITY:
        return await this.handleAvailabilityState(session);
      
      case WorkflowStates.NEGOTIATION:
        return await this.handleNegotiationState(session);
      
      case WorkflowStates.ESCALATION:
        return await this.handleEscalationState(session, message);
      
      case WorkflowStates.BOOKING:
        return await this.handleBookingState(session);
      
      case WorkflowStates.CONFIRMATION:
        return await this.handleConfirmationState(session);
      
      default:
        throw new Error(`Unknown workflow state: ${session.state}`);
    }
  }

  /**
   * Handle IDLE state - Start conversation
   */
  async handleIdleState(session, message) {
    // Analyze initial message for intent
    const intent = await conversationService.analyzeIntent(message);
    
    // Extract any information from the initial message
    const extractedInfo = await conversationService.extractInformation(message, session.context);
    Object.assign(session.context, extractedInfo);
    
    // Handle action-based messages (button clicks)
    if (message.includes('action:ask_about_')) {
      const raw = message.replace('action:ask_about_', '');
      const photographyType = raw.replace(/s$/i, '').toLowerCase() === 'headshot' ? 'headshot' : raw.replace(/s$/i, '').toLowerCase();
      session.context.photographyType = photographyType;
      
      // Move to discovery to ask for budget
      await this.transitionState(session, WorkflowStates.DISCOVERY);
      
      return {
        success: true,
        state: WorkflowStates.DISCOVERY,
        response: this.normalizeResponse({
          type: 'discovery',
          message: `Great choice! ${photographyType} photography it is. What's your budget for this project?`,
          suggestions: ['Under £500', '£500-1000', '£1000-2000', '£2000+']
        })
      };
    }
    
    // Transition to DISCOVERY
    await this.transitionState(session, WorkflowStates.DISCOVERY);
    
    // Be direct and efficient
    let welcomeMessage = "Hi! I'm here to help you find the perfect photographer. ";
    
    // Check what we still need
    const missingInfo = this.checkMissingInformation(session.context);
    
    if (missingInfo.includes('photographyType') && missingInfo.includes('budget')) {
      welcomeMessage += "What type of photography do you need and what's your budget?";
    } else if (missingInfo.includes('photographyType')) {
      welcomeMessage += "What type of photography are you looking for?";
    } else if (missingInfo.includes('budget')) {
      welcomeMessage += "What's your budget?";
    } else {
      // We have everything, go straight to searching
      return await this.handleDiscoveryState(session, message);
    }
    
    return {
      success: true,
      state: WorkflowStates.DISCOVERY,
      intent,
      response: this.normalizeResponse({
        type: 'discovery',
        message: welcomeMessage,
        suggestions: ['Wedding', 'Portrait', 'Headshot', 'Event']
      })
    };
  }

  /**
   * Handle ESCALATION state - User requested personal outreach
   */
  async handleEscalationState(session, message) {
    const intent = await conversationService.analyzeIntent(message);
    
    const lower = message.toLowerCase();
    
    // Handle both button clicks and natural language
    if (message.includes('action:escalate_personal_search') || 
        lower.includes('reach out') || 
        (intent.type === 'affirmative' && (lower.includes('yes') || lower.includes('sure')))) {
      // User wants personal outreach
      await this.transitionState(session, WorkflowStates.CONFIRMATION);
      
      return {
        success: true,
        state: WorkflowStates.CONFIRMATION,
        response: this.normalizeResponse({
          type: 'escalation_confirmed',
          message: `Perfect! I'll personally reach out to photographers in your area who might work within your ${this.formatBudgetDisplay(session.context.budget)} budget for ${session.context.photographyType} photography.

**What happens next:**
1. I'll contact 8-12 photographers directly within the next 2 hours
2. I'll negotiate on your behalf and explain your specific needs
3. You'll receive a curated email with 3-5 interested photographers
4. Each will include their portfolio, availability, and custom quote

**Your details:**
- ${session.context.photographyType} photography
- ${session.context.date || 'Flexible date'}
- ${session.context.duration || 'Duration to be discussed'}
- ${this.formatBudgetDisplay(session.context.budget)} budget

I'll need your email address to send you the results. What's the best email to reach you?`,
          nextAction: 'collect_email'
        })
      };
    } else if (message.includes('action:expand_budget_800') || 
               lower.includes('increase budget') || 
               lower.includes('expand budget')) {
      // User wants to increase budget
      session.context.budget = { amount: 800, currency: 'GBP' };
      
      await this.transitionState(session, WorkflowStates.MATCHING);
      
      return {
        success: true,
        state: WorkflowStates.MATCHING,
        response: this.normalizeResponse({
          type: 'searching',
          message: `Great! Let me search again with your expanded £800 budget for ${session.context.photographyType} photography...`,
          action: 'continue_to_matching'
        })
      };
    } else if (message.includes('action:change_date') || 
               lower.includes('different date') || 
               lower.includes('try different') ||
               lower.includes('change date')) {
      // User wants to try different date
      await this.transitionState(session, WorkflowStates.DISCOVERY);
      
      return {
        success: true,
        state: WorkflowStates.DISCOVERY,
        response: this.normalizeResponse({
          type: 'discovery',
          message: `Let's try a different date for your ${session.context.photographyType} photography. When would work better for you?`,
          suggestions: ['Next week', 'Next month', 'This weekend', 'Flexible']
        })
      };
    }
    
    // Handle natural language responses
    if (intent.type === 'affirmative') {
      // User agreed to personal outreach
      await this.transitionState(session, WorkflowStates.CONFIRMATION);
      
      return {
        success: true,
        state: WorkflowStates.CONFIRMATION,
        response: this.normalizeResponse({
          type: 'escalation_confirmed',
          message: `Perfect! I'll personally reach out to photographers in your area who might work within your £${session.context.budget.amount} budget for ${session.context.photographyType} photography.

**What happens next:**
1. I'll contact 8-12 photographers directly within the next 2 hours
2. I'll negotiate on your behalf and explain your specific needs
3. You'll receive a curated email with 3-5 interested photographers
4. Each will include their portfolio, availability, and custom quote

**Your details:**
- ${session.context.photographyType} photography
- ${session.context.date || 'Flexible date'}
- ${session.context.duration || 'Duration to be discussed'}
- £${session.context.budget.amount} budget

I'll need your email address to send you the results. What's the best email to reach you?`,
          nextAction: 'collect_email'
        })
      };
    } else if (intent.type === 'negative') {
      // User declined, go back to discovery
      await this.transitionState(session, WorkflowStates.DISCOVERY);
      
      return {
        success: true,
        state: WorkflowStates.DISCOVERY,
        response: this.normalizeResponse({
          type: 'discovery',
          message: "No problem! What would you like to do instead?",
          suggestions: ['Increase budget', 'Try different date', 'Different photography type', 'Show me options anyway']
        })
      };
    }
    
    // If unclear response, stay in escalation and clarify
    return {
      success: true,
      state: WorkflowStates.ESCALATION,
      response: this.normalizeResponse({
        type: 'clarification',
        message: "Would you like me to reach out to photographers personally on your behalf? Just say 'yes' or 'no'.",
        suggestions: ['Yes, please', 'No thanks']
      })
    };
  }

  /**
   * Handle DISCOVERY state - Gather requirements
   */
  async handleDiscoveryState(session, message) {
    // Extract information from message
    const extractedInfo = await conversationService.extractInformation(message, session.context);
    
    // Update session context
    Object.assign(session.context, extractedInfo);
    
    // Check if we have enough information to proceed
    const missingInfo = this.checkMissingInformation(session.context);
    
    if (missingInfo.length > 0) {
      let responseMessage = '';
      let suggestions = [];
      
      // Build appropriate question based on what's missing
      if (missingInfo.includes('date')) {
        responseMessage = `Great! ${session.context.photographyType} photography for ${this.formatBudgetDisplay(session.context.budget)}. When do you need the photographer?`;
        suggestions = ['Next week', 'Next month', 'This weekend', 'Flexible'];
      } else if (missingInfo.includes('duration')) {
        responseMessage = `Perfect. How long do you need the photographer for?`;
        suggestions = ['2 hours', 'Half day (4-6 hours)', 'Full day (8+ hours)', 'Just 1 hour'];
      } else if (missingInfo.includes('photographyType')) {
        responseMessage = "What type of photography are you looking for?";
        suggestions = ['Wedding', 'Portrait', 'Headshot', 'Event'];
      } else if (missingInfo.includes('budget')) {
        responseMessage = "What's your budget for this?";
        suggestions = ['Under £500', '£500-1000', '£1000-2000', 'Flexible'];
      }
      
      return {
        success: true,
        state: WorkflowStates.DISCOVERY,
        response: this.normalizeResponse({
          type: 'discovery',
          message: responseMessage,
          suggestions
        })
      };
    }
    
    // Once we have all required info, move to qualification
    await this.transitionState(session, WorkflowStates.QUALIFICATION);
    return await this.handleQualificationState(session, message);
  }

  /**
   * Handle QUALIFICATION state - Validate requirements
   */
  async handleQualificationState(session) {
    const { photographyType, budget } = session.context;
    
    // Skip directly to matching - we'll handle budget considerations there
    await this.transitionState(session, WorkflowStates.MATCHING);
    
    // Add a searching message while we find photographers
    return {
      success: true,
      state: WorkflowStates.MATCHING,
      response: this.normalizeResponse({
        type: 'searching',
        message: `Perfect! Let me search for ${photographyType} photographers within your ${this.formatBudgetDisplay(budget)} budget...`,
        action: 'continue_to_matching'
      }),
      continueToMatching: true
    };
  }

  /**
   * Handle MATCHING state - Find photographers
   */
  async handleMatchingState(session) {
    // Find matching photographers
    const matches = await photographerMatchingService.findMatches(session.context);
    
    if (matches.length === 0) {
      // No matches found - provide realistic alternatives and escalation
      return {
        success: true,
        state: WorkflowStates.ESCALATION,
        response: this.normalizeResponse({
          type: 'no_matches_escalation',
          message: `I've searched our network but couldn't find ${session.context.photographyType} photographers available for ${session.context.date || 'your date'} within your ${this.formatBudgetDisplay(session.context.budget)} budget.

Here's what I can do for you:

- **Reach out directly** to photographers who might work within your budget
- **Check for last-minute availability** from photographers with higher rates
- **Suggest nearby areas** where costs might be lower
- **Connect you with emerging photographers** building their portfolios

Would you like me to personally reach out to photographers on your behalf? I'll send you a curated list within 2 hours.`,
          suggestions: ['Reach out for me', 'Increase budget', 'Try different date']
        })
      };
    }
    
    // Store matches in context
    session.context.matches = matches;
    
    // Move to availability check
    await this.transitionState(session, WorkflowStates.AVAILABILITY);
    return await this.handleAvailabilityState(session);
  }

  /**
   * Handle AVAILABILITY state - Check photographer availability
   */
  async handleAvailabilityState(session) {
    const { matches, date } = session.context;
    
    // Check availability for top matches
    const availabilityResults = await Promise.all(
      matches.slice(0, 5).map(photographer => 
        availabilityService.checkPhotographerAvailability(
          photographer.id,
          date,
          session.context.photographyType
        )
      )
    );
    
    const availablePhotographers = matches.filter((photographer, index) => 
      availabilityResults[index]?.available
    );
    
    if (availablePhotographers.length === 0) {
      // No one available
      const alternatives = await availabilityService.findAlternativeDates(
        matches[0].id,
        date,
        session.context.photographyType
      );
      
      return {
        success: true,
        state: WorkflowStates.AVAILABILITY,
        response: this.normalizeResponse({
          type: 'no_availability',
          message: 'Your preferred photographers aren\'t available on that date.',
          alternatives,
          suggestions: ['Choose alternative date', 'View more photographers', 'Join waitlist']
        })
      };
    }
    
    // Store available photographers
    session.context.availablePhotographers = availablePhotographers;
    
    // Move to negotiation
    await this.transitionState(session, WorkflowStates.NEGOTIATION);
    return await this.handleNegotiationState(session);
  }

  /**
   * Handle NEGOTIATION state - Price negotiation
   */
  async handleNegotiationState(session) {
    const { availablePhotographers, budget } = session.context;
    const selectedPhotographer = availablePhotographers[0]; // For now, use top match
    
    // Start negotiation
    const negotiationResult = await pricingNegotiationService.negotiate({
      photographerId: selectedPhotographer.id,
      userBudget: budget,
      photographerRate: selectedPhotographer.pricing,
      sessionType: session.context.photographyType,
      modifiers: this.calculatePriceModifiers(session.context)
    });
    
    if (negotiationResult.agreed) {
      // Agreement reached
      session.context.agreedPrice = negotiationResult.finalPrice;
      session.context.selectedPhotographer = selectedPhotographer;
      
      // Move to booking
      await this.transitionState(session, WorkflowStates.BOOKING);
      return await this.handleBookingState(session);
    }
    
    // Need user decision
    return {
      success: true,
      state: WorkflowStates.NEGOTIATION,
      response: this.normalizeResponse({
        type: 'negotiation',
        photographer: selectedPhotographer,
        proposal: negotiationResult.proposal,
        message: negotiationResult.message,
        options: ['Accept offer', 'Counter offer', 'View other photographers']
      })
    };
  }

  /**
   * Handle BOOKING state - Process payment
   */
  async handleBookingState(session) {
    const { selectedPhotographer, agreedPrice } = session.context;
    
    // Create booking
    const booking = await this.createBooking(session);
    
    // Process payment
    const paymentIntent = await paymentService.createPaymentIntent({
      amount: agreedPrice.amount,
      currency: agreedPrice.currency,
      customerId: session.userId,
      metadata: {
        bookingId: booking.id,
        photographerId: selectedPhotographer.id,
        sessionId: session.sessionId
      }
    });
    
    return {
      success: true,
      state: WorkflowStates.BOOKING,
      response: this.normalizeResponse({
        type: 'payment',
        paymentIntent,
        booking,
        message: 'Ready to secure your booking. Please complete the payment:',
        securePaymentUrl: paymentIntent.paymentUrl
      })
    };
  }

  /**
   * Handle CONFIRMATION state - Booking confirmation
   */
  async handleConfirmationState(session, message) {
    const { booking, selectedPhotographer } = session.context;
    
    // Send confirmations
    await this.sendBookingConfirmations(session);
    
    // Schedule follow-ups
    await proactiveService.scheduleBookingFollowUps(booking.id, session.userId);
    
    // Move to follow-up
    await this.transitionState(session, WorkflowStates.FOLLOW_UP);
    
    return {
      success: true,
      state: WorkflowStates.FOLLOW_UP,
      response: this.normalizeResponse({
        type: 'confirmation',
        booking,
        photographer: selectedPhotographer,
        message: 'Your booking is confirmed! 🎉',
        nextSteps: this.getNextSteps(booking),
        documents: {
          contract: `/bookings/${booking.id}/contract`,
          invoice: `/bookings/${booking.id}/invoice`
        }
      })
    };
  }

  /**
   * Handle FOLLOW_UP state - Post-booking support
   */
  async handleFollowUpState(session, message) {
    // Handle follow-up queries
    const followUpIntent = await conversationService.analyzeIntent(message);
    
    switch (followUpIntent.type) {
      case 'modification':
        return await this.handleBookingModification(session, followUpIntent);
      
      case 'cancellation':
        return await this.handleBookingCancellation(session, followUpIntent);
      
      case 'question':
        return await this.handleFollowUpQuestion(session, followUpIntent);
      
      default:
        return {
          success: true,
          state: WorkflowStates.FOLLOW_UP,
          response: this.normalizeResponse({
            type: 'follow_up',
            message: 'How can I help you with your booking?',
            options: ['Modify booking', 'Contact photographer', 'View details', 'Get help']
          })
        };
    }
  }

  /**
   * Transition to a new state
   */
  async transitionState(session, newState) {
    const currentState = session.state;
    const allowedTransitions = StateTransitions[currentState];
    
    if (!allowedTransitions.includes(newState)) {
      throw new Error(`Invalid state transition: ${currentState} -> ${newState}`);
    }
    
    session.state = newState;
    session.stateHistory = session.stateHistory || [];
    session.stateHistory.push({
      from: currentState,
      to: newState,
      timestamp: new Date()
    });
    
    // Emit state change event
    this.emit('state.changed', {
      sessionId: session.sessionId,
      from: currentState,
      to: newState
    });
    
    // Track state change
    await analyticsService.trackEvent('state.transition', {
      sessionId: session.sessionId,
      from: currentState,
      to: newState
    });
  }

  /**
   * Check if escalation to human support is needed
   */
  shouldEscalate(session, error) {
    // Escalation triggers
    const triggers = [
      session.history.filter(m => m.type === 'error').length > 2,
      error.code === 'CRITICAL_ERROR',
      session.context.vip === true,
      session.state === WorkflowStates.ESCALATED
    ];
    
    return triggers.some(trigger => trigger);
  }

  /**
   * Escalate to human support
   */
  async escalateToHuman(session, reason) {
    await this.transitionState(session, WorkflowStates.ESCALATED);
    
    const escalation = await escalationService.escalate({
      sessionId: session.sessionId,
      userId: session.userId,
      context: session.context,
      history: session.history,
      reason: reason.message || reason
    });
    
    return {
      success: true,
      state: WorkflowStates.ESCALATED,
      response: this.normalizeResponse({
        type: 'escalation',
        message: 'I\'m connecting you with a specialist who can better assist you.',
        escalation,
        expectedWaitTime: escalation.estimatedWaitTime
      })
    };
  }

  /**
   * Calculate price modifiers based on context
   */
  calculatePriceModifiers(context) {
    const modifiers = [];
    
    // Location modifier
    if (context.location?.city?.toLowerCase().includes('london')) {
      modifiers.push({ type: 'location', value: 1.2, reason: 'London premium' });
    }
    
    // Date modifier
    if (context.date) {
      const dayOfWeek = new Date(context.date).getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        modifiers.push({ type: 'weekend', value: 1.1, reason: 'Weekend rate' });
      }
    }
    
    // Season modifier
    const month = new Date(context.date).getMonth();
    if (month >= 5 && month <= 8) {
      modifiers.push({ type: 'peak_season', value: 1.15, reason: 'Peak season' });
    }
    
    return modifiers;
  }

  /**
   * Apply price modifiers to baseline
   */
  applyModifiers(baseline, modifiers) {
    let price = baseline.amount;
    
    modifiers.forEach(modifier => {
      price *= modifier.value;
    });
    
    return {
      amount: Math.round(price),
      currency: baseline.currency,
      modifiers
    };
  }

  /**
   * Get discovery questions based on intent
   */
  getDiscoveryQuestions(intent) {
    const baseQuestions = [
      'What type of photography service are you looking for?',
      'When do you need the photographer?',
      'Where will the photo session take place?',
      'What\'s your budget range?'
    ];
    
    // Add specific questions based on intent
    if (intent.type === 'wedding') {
      baseQuestions.push(
        'How many guests are you expecting?',
        'Do you need full-day or half-day coverage?',
        'Any specific moments you want captured?'
      );
    }
    
    return baseQuestions;
  }

  /**
   * Check what information is missing
   */
  checkMissingInformation(context) {
    // Require more info before searching to avoid empty results
    const required = ['photographyType', 'budget', 'date', 'duration'];
    const missing = [];
    
    required.forEach(field => {
      if (!context[field]) {
        missing.push(field);
      }
    });
    
    return missing;
  }

  /**
   * Event emitter methods
   */
  emit(event, data) {
    const handlers = this.eventHandlers.get(event) || [];
    handlers.forEach(handler => handler(data));
  }

  on(event, handler) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event).push(handler);
  }

  /**
   * Event handlers
   */
  async handleAvailabilityChecked(data) {
    console.log('Availability checked:', data);
  }

  async handleNegotiationCompleted(data) {
    console.log('Negotiation completed:', data);
  }

  async handlePaymentProcessed(data) {
    console.log('Payment processed:', data);
  }

  async handleEscalationTriggered(data) {
    console.log('Escalation triggered:', data);
  }

  async handleProactiveReminder(data) {
    console.log('Proactive reminder:', data);
  }

  /**
   * Helper methods
   */
  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  getWelcomeMessage(intent) {
    return `Welcome to Phlash VIP Concierge! I'm here to help you find the perfect photographer for your ${intent.type || 'needs'}. Let me ask you a few questions to understand exactly what you're looking for.`;
  }

  getDiscoverySuggestions(intent) {
    return [
      'Wedding photography',
      'Corporate event',
      'Portrait session',
      'Product photography'
    ];
  }

  getTargetedQuestions(missingInfo) {
    const questionMap = {
      photographyType: 'What type of photography service do you need?',
      date: 'When would you like the photo session?',
      location: 'Where will the photography take place?',
      budget: 'What\'s your budget for this service?'
    };
    
    return missingInfo.map(field => questionMap[field]);
  }

  calculateDiscoveryProgress(context) {
    const required = ['photographyType', 'date', 'location', 'budget'];
    const completed = required.filter(field => context[field]).length;
    return (completed / required.length) * 100;
  }

  async getAlternativeOptions(context) {
    // Generate alternative suggestions
    return [
      'Expand search radius',
      'Adjust date flexibility',
      'Consider different photography styles',
      'Modify budget range'
    ];
  }

  async createBooking(session) {
    const booking = {
      id: `booking_${Date.now()}`,
      userId: session.userId,
      photographerId: session.context.selectedPhotographer.id,
      date: session.context.date,
      location: session.context.location,
      type: session.context.photographyType,
      price: session.context.agreedPrice,
      status: 'pending_payment',
      createdAt: new Date()
    };
    
    session.context.booking = booking;
    return booking;
  }

  async sendBookingConfirmations(session) {
    // Send confirmation emails/SMS
    console.log('Sending booking confirmations for:', session.booking.id);
  }

  getNextSteps(booking) {
    return [
      'You\'ll receive a confirmation email shortly',
      'The photographer will contact you within 24 hours',
      'Review and sign the photography contract',
      'Prepare for your photo session'
    ];
  }

  async handleBookingModification(session, intent) {
    return {
      success: true,
      response: this.normalizeResponse({
        type: 'modification',
        message: 'What would you like to modify about your booking?',
        options: ['Change date', 'Update location', 'Adjust package', 'Cancel booking']
      })
    };
  }

  async handleBookingCancellation(session, intent) {
    return {
      success: true,
      response: this.normalizeResponse({
        type: 'cancellation',
        message: 'I understand you need to cancel. May I ask the reason?',
        options: ['Schedule conflict', 'Found another photographer', 'Event cancelled', 'Other reason']
      })
    };
  }

  async handleFollowUpQuestion(session, intent) {
    return {
      success: true,
      response: this.normalizeResponse({
        type: 'question',
        message: 'I\'m here to help! What would you like to know?',
        suggestions: ['Contact details', 'What to expect', 'Preparation tips', 'Payment details']
      })
    };
  }

  getErrorRecoverySuggestions(error) {
    return [
      'Try rephrasing your request',
      'Contact support for assistance',
      'Check your internet connection',
      'Refresh and try again'
    ];
  }
}

// Export singleton instance
export const vipConciergeOrchestrator = new VIPConciergeOrchestrator();
