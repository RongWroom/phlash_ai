// src/hooks/useOpenAIChatConcierge.js
import { useState, useCallback, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import { getRepresentativeExample, formatBaselineForType } from '../services/pricingKnowledgeBase';
import { searchPhotographers, contactPhotographers } from '../services/photographerService';
import { vipConciergeOrchestrator } from '../services/vipConciergeOrchestrator';
import { contextManager } from '../services/contextManager';
import { intentRecognition } from '../services/intentRecognition';

// --- Constants from bot-logic.md ---
const DEFAULT_CURRENCY = { code: 'GBP', symbol: '£', name: 'British Pound' }; // Fixed to GBP for now

// Map plural intent labels to singular internal keys
const NORMALIZE_TYPE = (t) => {
  const map = {
    weddings: 'wedding',
    portraits: 'portrait',
    headshots: 'headshot',
    events: 'event',
    commercial: 'commercial',
  };
  return map[t] || t;
};

// (No direct package mapping; we use pricingKnowledgeBase for realistic baselines)


// Currency exchange disabled for now

// Configure existing API client for OpenAI backend calls
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const useOpenAIChatConcierge = (onPhotographyRequest) => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [initializationError, setInitializationError] = useState(null);
  const [isThinking, setIsThinking] = useState(false);
  const [suggestionBubbles, setSuggestionBubbles] = useState([]);
  const [chipActions, setChipActions] = useState([]);
  const [lastSearchResults, setLastSearchResults] = useState([]);
  const [workflowState, setWorkflowState] = useState('idle');
  const sessionRef = useRef(null);
  const orchestratorInitialized = useRef(false);
  const contextInitialized = useRef(false);

  const [userContext, setUserContext] = useState({
    preferredCurrency: DEFAULT_CURRENCY,
    currentPhotographyType: null,
    currentBudgetRange: null,
    userName: null,
    userLocation: null,
    userDate: null,
    hasAskedAboutCurrency: true,
    userEmail: null,
    awaitingEmail: false,
    lastBotMessageId: null,
    intentHistory: [],
    sessionId: null,
    lastBotQuestion: null, // Track last question for context-aware intent recognition
  });
  // Currency exchange disabled for now

  const addMessage = useCallback((role, content, messageId = uuidv4()) => {
    if (!content || (typeof content !== 'string' && typeof content !== 'object') || (typeof content === 'string' && !content.trim())) {
      console.warn('Attempted to add empty or invalid message, skipping');
      return null;
    }

    const newMessage = {
      id: messageId,
      role,
      content: typeof content === 'string' ? content.trim() : content,
      timestamp: new Date().toISOString(),
    };

    setMessages((prevMessages) => [...prevMessages, newMessage]);

    // Update context manager
    if (userContext.sessionId && contextInitialized.current) {
      contextManager.addMessage(userContext.sessionId, role, newMessage.content);
    }

    if (role === 'assistant') {
      setUserContext(prevCtx => ({
        ...prevCtx,
        lastBotMessageId: newMessage.id,
        lastBotQuestion: newMessage.content // Track for context-aware intent
      }));
    }
    return newMessage;
  }, [userContext.sessionId]);

  // Extract inline actions from markdown like [Label](action:foo_bar)
  const extractActionsFromMarkdown = useCallback((md) => {
    if (typeof md !== 'string') return [];
    const actions = [];
    const regex = /\[([^\]]+)\]\(action:([a-zA-Z0-9_]+)\)/g;
    let m;
    let i = 0;
    while ((m = regex.exec(md)) !== null) {
      actions.push({ id: `inline_${i++}`, label: m[1], action: m[2], type: 'send_action', priority: 'primary' });
    }
    return actions;
  }, []);

  // No exchange rates fetching

  // Initialize VIP Concierge Orchestrator session and Context Manager
  useEffect(() => {
    const initializeSession = async () => {
      if (!orchestratorInitialized.current) {
        try {
          const userId = localStorage.getItem('userId') || `user_${Date.now()}`;
          if (!localStorage.getItem('userId')) {
            localStorage.setItem('userId', userId);
          }

          const session = await vipConciergeOrchestrator.createSession(userId, {
            currency: userContext.preferredCurrency.code,
            locale: 'en-GB',
            source: 'web',
            preferences: {}
          });

          sessionRef.current = session;

          // Initialize context manager
          contextManager.initializeContext(session.sessionId, userId);
          contextInitialized.current = true;

          setUserContext(prev => ({ ...prev, sessionId: session.sessionId }));
          orchestratorInitialized.current = true;
          console.log('VIP Concierge session initialized:', session.sessionId);
        } catch (err) {
          console.error('Failed to initialize VIP Concierge session:', err);
          setInitializationError('Failed to initialize chat service');
        }
      }
    };

    initializeSession();
  }, [userContext.preferredCurrency.code]);

  // Conversion disabled — always show GBP amounts

  const formatPrice = useCallback((amount, currencyObj = DEFAULT_CURRENCY) => {
    if (typeof amount !== 'number' || !currencyObj || !currencyObj.symbol) {
      return 'Price unavailable';
    }
    return `${currencyObj.symbol}${amount.toFixed(2)}`;
  }, []);

  // --- Type-aware budget helpers (UK-focused) ---
  const getBudgetChipsForType = useCallback((type) => {
    const t = (type || '').toLowerCase();
    // Each chip maps to existing budget handlers to avoid adding new action types
    const chip = (id, label, action) => ({ id, label, action, type: 'send_action', priority: 'primary' });

    switch (t) {
      case 'portrait':
        // Portrait sessions often lower; start with low brackets
        return [
          chip('budget_under_100', 'Under £100', 'set_budget_under_100'),
          chip('budget_under_250', 'Under £250', 'set_budget_under_250'),
          chip('budget_under_500', 'Under £500', 'set_budget_under_500'),
          { id: 'budget_500_1000', label: '£500-1000', action: 'set_budget_500_1000', type: 'send_action', priority: 'secondary' },
        ];
      case 'headshot':
        // Headshots typically under £500 per person; keep similar to portraits
        return [
          chip('budget_under_500', 'Under £500', 'set_budget_under_500'),
          chip('budget_500_1000', '£500-1000', 'set_budget_500_1000'),
          chip('budget_1000_2000', '£1000-2000', 'set_budget_1000_2000'),
          chip('budget_2000_5000', '£2000-5000', 'set_budget_2000_5000'),
        ];
      case 'event':
        // Events commonly £500-£1500+ depending on duration
        return [
          chip('budget_500_1000', '£500-1000', 'set_budget_500_1000'),
          chip('budget_1000_2000', '£1000-2000', 'set_budget_1000_2000'),
          chip('budget_2000_5000', '£2000-5000', 'set_budget_2000_5000'),
          { id: 'budget_5000_plus', label: '£5000+', action: 'set_budget_5000_plus', type: 'send_action', priority: 'secondary' },
        ];
      case 'commercial':
        // Commercial often higher; still expose a wide range
        return [
          chip('budget_1000_2000', '£1000-2000', 'set_budget_1000_2000'),
          chip('budget_2000_5000', '£2000-5000', 'set_budget_2000_5000'),
          { id: 'budget_5000_plus', label: '£5000+', action: 'set_budget_5000_plus', type: 'send_action', priority: 'secondary' },
          chip('budget_500_1000', '£500-1000', 'set_budget_500_1000'),
        ];
      case 'wedding':
      default:
        // Keep existing wedding-centric defaults
        return [
          chip('budget_500_1000', '£500-1000', 'set_budget_500_1000'),
          chip('budget_1000_2000', '£1000-2000', 'set_budget_1000_2000'),
          chip('budget_2000_5000', '£2000-5000', 'set_budget_2000_5000'),
          { id: 'budget_5000_plus', label: '£5000+', action: 'set_budget_5000_plus', type: 'send_action', priority: 'secondary' },
        ];
    }
  }, []);

  const getDefaultBudgetRangeForType = useCallback((type) => {
    const t = (type || '').toLowerCase();
    switch (t) {
      case 'portrait':
        return { min: 100, max: 500 };
      case 'headshot':
        return { min: 150, max: 300 };
      case 'event':
        return { min: 500, max: 1500 };
      case 'commercial':
        return { min: 800, max: 1500 };
      case 'wedding':
      default:
        return { min: 1000, max: 2000 };
    }
  }, []);

  const processNaturalLanguage = useCallback(async (text) => {
    console.log('[DEBUG] processNaturalLanguage called with:', text);
    // Check for explicit action syntax first
    if (text.startsWith('action:')) {
      const actionName = text.substring('action:'.length);
      console.log('[DEBUG] Found action: prefix, extracting:', actionName);

      // Handle city selections (e.g., "select_city_leeds" -> "submit_location" with city entity)
      console.log('[DEBUG] Checking if actionName starts with select_city_:', actionName, actionName.startsWith('select_city_'));
      if (actionName.startsWith('select_city_')) {
        const cityName = actionName.substring('select_city_'.length).replace(/_/g, ' ');
        console.log('[DEBUG] City selection detected:', cityName);
        return {
          intent: 'submit_location',
          entities: { location: { value: cityName } }
        };
      }

      // Return the action name directly as the intent
      return { intent: actionName, entities: {} };
    }

    // Handle city selections for non-action text (e.g., "select_city_leeds" -> "submit_location" with city entity)
    console.log('[DEBUG] Checking if text starts with select_city_:', text, text.startsWith('select_city_'));
    if (text.startsWith('select_city_')) {
      const cityName = text.substring('select_city_'.length).replace(/_/g, ' ');
      console.log('[DEBUG] City selection detected:', cityName);
      return {
        intent: 'submit_location',
        entities: { location: { value: cityName } }
      };
    }

    // Handle direct action names (e.g., "style_weddings", "set_budget_500_1000")
    const actionMappings = {
      'style_weddings': 'ask_about_weddings',
      'style_portraits': 'ask_about_portraits',
      'style_headshots': 'ask_about_headshots',
      'style_events': 'ask_about_events',
      'style_commercial': 'ask_about_commercial',
      'set_budget_500_1000': 'set_budget_500_1000',
      'set_budget_1000_2000': 'set_budget_1000_2000',
      'set_budget_2000_5000': 'set_budget_2000_5000',
      'set_budget_5000_plus': 'set_budget_5000_plus',
      'set_budget_under_500': 'set_budget_under_500',
      'capture_location': 'capture_location',
      'submit_location': 'submit_location',
    };

    console.log('[DEBUG] Checking action mappings for:', text);
    console.log('[DEBUG] actionMappings keys:', Object.keys(actionMappings));
    if (actionMappings[text]) {
      console.log('[DEBUG] Found mapping:', text, '->', actionMappings[text]);
      return { intent: actionMappings[text], entities: {} };
    }

    console.log('[DEBUG] No mapping found, using intent recognition service');
    // If not an action, use the intent recognition service
    const recognizedIntent = intentRecognition.classifyIntent(text, messages);

    // Map to our internal action intents
    const intentMapping = {
      'budget_statement': 'submit_budget',
      'date_specification': 'submit_date',
      'location_specification': 'submit_location',
      'confirmation': 'confirmation',
      'negation': 'negation',
      'help_request': 'help_request',
      'greeting': 'greeting',
      'photography_inquiry': 'photography_inquiry'
    };

    const mappedIntent = intentMapping[recognizedIntent.intent] || recognizedIntent.intent;

    // Also extract entities for later use
    const entities = intentRecognition.extractEntities(text);

    return { intent: mappedIntent, entities };
  }, [messages]);

  const generateGreetingResponse = useCallback((currentContext) => {
    let greeting = "Hello, I’m Phlash — your dedicated photography concierge.";
    greeting += `\n\nHere’s how we’ll proceed:`;
    greeting += `\n- Share a few details: preferred style, budget, and date.`;
    greeting += `\n- I’ll immediately surface a couple of strong options.`;
    greeting += `\n- I’ll follow up with a curated shortlist by email so you can compare and book with confidence.`;
    greeting += `\n\nPlease choose a photography style below to begin.`;
    return greeting;
  }, []);

  const generateCityChips = useCallback((userLocation = null) => {
    const popularUKCities = [
      'London', 'Manchester', 'Birmingham', 'Leeds', 'Liverpool', 'Newcastle',
      'Sheffield', 'Bristol', 'Nottingham', 'Leicester', 'Coventry', 'Bradford',
      'Hull', 'Cardiff', 'Swansea', 'Newport', 'Stoke-on-Trent', 'Wolverhampton',
      'Plymouth', 'Derby', 'Brighton', 'Southampton', 'Reading', 'Dudley',
      'Walsall', 'Rotherham', 'Preston', 'Middlesbrough', 'Oxford', 'Portsmouth'
    ];

    // Always include user's location if provided
    let selectedCities = userLocation ? [userLocation] : [];

    // Add 4-5 random popular cities (excluding user's location if it's in the list)
    const availableCities = popularUKCities.filter(city =>
      !selectedCities.includes(city) && city !== userLocation
    );

    // Randomly select 4-5 cities
    const numToSelect = Math.min(5, availableCities.length);
    const shuffled = [...availableCities].sort(() => 0.5 - Math.random());
    selectedCities = [...selectedCities, ...shuffled.slice(0, numToSelect)];

    // Shuffle the final list
    selectedCities.sort(() => 0.5 - Math.random());

    return selectedCities.map(city => ({
      id: `city_${city.toLowerCase().replace(/\s+/g, '_')}`,
      label: city,
      action: `action:select_city_${city.toLowerCase().replace(/\s+/g, '_')}`,
      type: 'send_action',
      priority: 'primary'
    }));
  }, []);

  // Generate date chips for common time options
  const generateDateChips = useCallback(() => {
    const today = new Date();
    const dateOptions = [];

    // This weekend (Saturday)
    const thisWeekend = new Date(today);
    const daysUntilSaturday = (6 - today.getDay()) % 7;
    thisWeekend.setDate(today.getDate() + (daysUntilSaturday === 0 ? 7 : daysUntilSaturday));
    dateOptions.push({
      id: 'date_this_weekend',
      label: 'This Weekend',
      action: `action:set_date_this_weekend`,
      type: 'send_action',
      priority: 'primary'
    });

    // Next weekend
    dateOptions.push({
      id: 'date_next_weekend',
      label: 'Next Weekend',
      action: `action:set_date_next_weekend`,
      type: 'send_action',
      priority: 'primary'
    });

    // Next month
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);
    const monthName = nextMonth.toLocaleDateString('en-GB', { month: 'long' });
    dateOptions.push({
      id: 'date_next_month',
      label: `Next Month (${monthName})`,
      action: `action:set_date_next_month`,
      type: 'send_action',
      priority: 'primary'
    });

    // Flexible
    dateOptions.push({
      id: 'date_flexible',
      label: 'I\'m Flexible',
      action: `action:set_date_flexible`,
      type: 'send_action',
      priority: 'secondary'
    });

    return dateOptions;
  }, []);

  const resetConversation = useCallback(() => {
    setMessages([]);
    setUserContext({
      preferredCurrency: DEFAULT_CURRENCY,
      currentPhotographyType: null,
      currentBudgetRange: null,
      userName: null,
      userLocation: null,
      userDate: null,
      hasAskedAboutCurrency: true,
      userEmail: null,
      awaitingEmail: false,
      lastBotMessageId: null,
      intentHistory: [],
    });
    // setExchangeRates({}); // Optionally refetch or keep existing rates
    setError(null);
    setInitializationError(null);
    setSuggestionBubbles([]);
  }, []);

  // Check if we have all required information for search

  // Main message handling logic with VIP Orchestrator integration
  const handleUserMessage = useCallback(async (userMessageText) => {
    if (isLoading || !userMessageText || !userMessageText.trim()) return;

    setIsLoading(true);
    setIsThinking(true);
    setError(null);
    const userMessageId = uuidv4();

    // Don't display internal action messages in chat
    if (!userMessageText.startsWith('action:') && !userMessageText.startsWith('capture_') && !userMessageText.startsWith('submit_')) {
      addMessage('user', userMessageText, userMessageId);
    }

    let botResponseText = "";
    let identifiedIntent = null;
    let relevantEntities = {};
    let updatedUserContext = { ...userContext };

    // Determine if this is a local action we should handle client-side (skip orchestrator)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const normalized = userMessageText.trim().toLowerCase();

    let isLocalIntent = false;

    // Check photography style selections first - these should ALWAYS be local
    if (normalized.startsWith('action:ask_about_')) {
      isLocalIntent = true;
    }
    // Check other local actions
    else if (normalized.includes('action:set_currency_') ||
      normalized.startsWith('action:set_budget_') ||
      normalized.startsWith('action:set_date_') ||
      normalized.startsWith('action:suggestion_') ||
      normalized.startsWith('action:select_city_') ||
      normalized === 'capture_location' ||
      normalized === 'submit_location') {
      isLocalIntent = true;
    }
    // Handle contextual inputs
    else if ((updatedUserContext.awaitingEmail && emailRegex.test(normalized)) ||
      (updatedUserContext.awaitingName && normalized.length > 0 && !normalized.startsWith('action:')) ||
      (!normalized.startsWith('action:') && normalized.length > 0 && normalized.length < 50)) {
      isLocalIntent = true;
    }

    console.log('[DEBUG] isLocalIntent check:', {
      userMessageText,
      normalized,
      isLocalIntent,
      askAboutMatch: normalized.startsWith('action:ask_about_'),
      awaitingEmail: updatedUserContext.awaitingEmail,
      awaitingName: updatedUserContext.awaitingName
    });

    // Send to orchestrator for all non-local intents, even during discovery
    // The orchestrator will handle the discovery flow progressively
    console.log('[DEBUG] About to check orchestrator:', { sessionRef: !!sessionRef.current, sessionId: !!userContext.sessionId, isLocalIntent });
    if (sessionRef.current && userContext.sessionId && !isLocalIntent) {
      try {
        // Get optimized context from context manager
        const optimizedContext = contextManager.getOptimizedContext(userContext.sessionId);

        const orchestratorResponse = await vipConciergeOrchestrator.processMessage(
          userContext.sessionId,
          userMessageText,
          {
            currency: userContext.preferredCurrency.code,
            timestamp: new Date(),
            conversationContext: optimizedContext
          }
        );

        if (orchestratorResponse.success) {
          setWorkflowState(orchestratorResponse.state);

          // Update conversation state in context manager
          contextManager.updateConversationState(userContext.sessionId, orchestratorResponse.state);

          // Handle orchestrator response - now normalized with text and actions
          const response = orchestratorResponse.response;

          // Always update chips from actions - no premature email chip
          if (response.actions && Array.isArray(response.actions)) {
            setChipActions(response.actions);
            setSuggestionBubbles(response.actions.map(a => a.label)); // temporary for backward UI
          } else {
            setChipActions([]);
            setSuggestionBubbles([]);
          }

          switch (response.responseType || response.type) {
            case 'discovery':
              botResponseText = response.text;
              break;

            case 'searching':
              // Display the searching message immediately with interim actions
              addMessage('assistant', response.text);

              // Use a separate async function to handle the matching process
              const findMatchesAndRespond = async () => {
                try {
                  const searchResults = await searchPhotographers(sessionRef.current.context.photographyType || 'photographer');
                  setLastSearchResults(searchResults);
                  if (searchResults && searchResults.length > 0) {
                    let resultMessage = "Here are some photographers I found on the web:";
                    searchResults.forEach(p => {
                      resultMessage += `\n- **${p.name}**: [View Website](${p.link})`;
                    });
                    addMessage('assistant', resultMessage);
                    setChipActions([
                      { id: 'new_search', label: 'New Search', action: 'start_new_search', type: 'send_action', priority: 'primary' },
                      { id: 'contact_photographers', label: 'Contact Them', action: 'contact_photographers', type: 'send_action', priority: 'secondary' },
                    ]);
                  } else {
                    addMessage('assistant', "I couldn't find any photographers in my web search. I can try a broader search or reach out to my network.");
                  }
                } catch (searchError) {
                  console.error('Web search failed:', searchError);
                  addMessage('assistant', "I ran into an issue searching online. I can try again or you can try a different request.");
                } finally {
                  setIsThinking(false);
                  setIsLoading(false);
                }
              };

              findMatchesAndRespond();
              return;

            case 'budget_adjustment':
            case 'negotiation':
              botResponseText = response.text;
              break;

            case 'gather_more_info':
              botResponseText = response.text;
              break;

            case 'no_matches':
            case 'no_availability':
              botResponseText = response.text;
              break;

            case 'payment':
              botResponseText = response.text;
              // Trigger the onPhotographyRequest callback for payment flow
              if (onPhotographyRequest && response.booking) {
                onPhotographyRequest({
                  type: 'booking',
                  data: response.booking,
                  paymentIntent: response.paymentIntent
                });
              }
              break;

            case 'confirmation':
              botResponseText = response.text;
              break;

            case 'escalation':
              botResponseText = response.text;
              break;

            case 'no_matches_escalation':
              botResponseText = response.text;
              break;

            case 'escalation_confirmed':
              botResponseText = response.text;
              break;

            case 'clarification':
              botResponseText = response.text;
              break;

            default:
              // Handle other response types
              botResponseText = response.text || 'Processing your request...';
          }

          // Add bot response to messages
          addMessage('assistant', botResponseText);
          // Fallback: if no actions were provided, try extracting from markdown text
          if (!response.actions || response.actions.length === 0) {
            const inlineActions = extractActionsFromMarkdown(botResponseText);
            setChipActions(inlineActions);
            setSuggestionBubbles(inlineActions.map(a => a.label));
          }
          setIsThinking(false);
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.error('Orchestrator error:', err);
        console.log('[DEBUG] Orchestrator failed, falling back to local logic');
        // Fall back to existing logic if orchestrator fails
      }
    }

    // Fallback to existing simple logic for basic interactions or if orchestrator not available

    if (!identifiedIntent) {
      // Check for name input when awaiting name
      if (updatedUserContext.awaitingName && userMessageText.trim().length > 0) {
        identifiedIntent = 'submit_name';
        updatedUserContext.userName = userMessageText.trim();
        relevantEntities = { name: { value: userMessageText.trim() } };
      }
      // Check for email input when awaiting email
      else if (updatedUserContext.awaitingEmail) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(userMessageText.trim())) {
          identifiedIntent = 'submit_email';
          updatedUserContext.userEmail = userMessageText.trim();
          relevantEntities = { email: { value: userMessageText.trim() } };
        }
      } else {
        // Use the new processNaturalLanguage function to handle both action: prefixed and direct action names
        console.log('[DEBUG] Calling processNaturalLanguage with:', userMessageText);
        const intentResult = await processNaturalLanguage(userMessageText);
        if (intentResult) {
          identifiedIntent = intentResult.intent;
          relevantEntities = { ...relevantEntities, ...intentResult.entities };
        }
      }
    }

    updatedUserContext.intentHistory.push(identifiedIntent);
    if (updatedUserContext.intentHistory.length > 5) updatedUserContext.intentHistory.shift();

    switch (identifiedIntent) {
      case "greeting":
        botResponseText = generateGreetingResponse(updatedUserContext);
        break;
      case 'capture_email':
        updatedUserContext.awaitingEmail = true;
        botResponseText = "Great — I can email you the curated results. What's the best email to use?";
        break;
      case 'submit_name':
        updatedUserContext.userName = relevantEntities?.name?.value || userMessageText.trim();
        updatedUserContext.awaitingName = false;
        botResponseText = `Nice to meet you, ${updatedUserContext.userName}! What's your budget for this ${updatedUserContext.currentPhotographyType} project?`;
        // Show budget chips
        setChipActions(getBudgetChipsForType(updatedUserContext.currentPhotographyType));
        break;

      case 'submit_email':
        updatedUserContext.userEmail = relevantEntities?.email?.value || userMessageText.trim();
        updatedUserContext.awaitingEmail = false;
        const userName = updatedUserContext.userName ? `, ${updatedUserContext.userName}` : '';
        botResponseText = `Perfect${userName}! I have everything I need. Let me search for ${updatedUserContext.currentPhotographyType} photographers in ${updatedUserContext.userLocation} within your budget...`;
        // Trigger search after a brief delay
        setTimeout(() => handleUserMessage('action:start_search'), 100);
        break;
      case 'capture_name':
        botResponseText = "What's your name so I can personalize your search?";
        // Check if this is a name submission (contextual)
        // Accept name if we're waiting for it OR if the last bot message asked for a name
        const lastBotMessage = messages.filter(m => m.role === 'assistant').pop();
        const isAskingForName = lastBotMessage && (
          lastBotMessage.content.toLowerCase().includes("what's your name") ||
          lastBotMessage.content.toLowerCase().includes("what is your name") ||
          lastBotMessage.content.toLowerCase().includes("may i have your name") ||
          lastBotMessage.content.toLowerCase().includes("can i get your name") ||
          lastBotMessage.content.toLowerCase().includes("personalise") ||
          lastBotMessage.content.toLowerCase().includes("personalize")
        );

        if ((updatedUserContext.awaitingName || isAskingForName) &&
          userMessageText &&
          !userMessageText.includes('@') &&
          !userMessageText.includes('action:') &&
          userMessageText.length < 50) {  // Names are typically short
          // Extract just the name part if there's extra text
          const nameMatch = userMessageText.match(/(?:my name is |i'm |i am |call me |it's |^)([A-Z][a-z]+(\s+[A-Z][a-z]+)*)/i);
          updatedUserContext.userName = nameMatch ? nameMatch[1].trim() : userMessageText.trim();
          updatedUserContext.awaitingName = false;
          identifiedIntent = 'submit_name';
        }
        break;

      case 'capture_location':
        botResponseText = "What city or area are you looking for photographers in?";
        // Generate city chips with popular UK cities
        const cityChips = generateCityChips();
        setChipActions(cityChips);
        break;

      case 'submit_location':
        console.log('[DEBUG] Processing location:', userMessageText, 'entities:', relevantEntities);
        // Check if location is in entities (from city chip selection) or extract from text
        let location;
        if (relevantEntities.location && relevantEntities.location.value) {
          location = relevantEntities.location.value;
        } else {
          const locationMatch = userMessageText.match(/(?:in |at |near |around |^)([A-Z][a-z]+(\s+[A-Z][a-z]+)*)/i);
          location = locationMatch ? locationMatch[1].trim() : userMessageText.trim();
        }
        console.log('[DEBUG] Extracted location:', location);
        updatedUserContext.currentLocation = location;
        updatedUserContext.userLocation = location; // Keep both for compatibility
        botResponseText = `Great! ${location} it is.`;

        if (!updatedUserContext.userDate) {
          botResponseText += ` When do you need the photographer?`;
          // Generate date chips
          const dateChips = generateDateChips();
          console.log('[DEBUG] Setting date chips:', dateChips);
          setChipActions(dateChips);
        } else if (!updatedUserContext.userEmail) {
          updatedUserContext.awaitingEmail = true;
          botResponseText += ` What's your email so I can send you the curated results?`;
        } else {
          // We have everything, trigger search
          botResponseText += ` I have everything I need. Let me search for ${updatedUserContext.currentPhotographyType} photographers...`;
          setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      case 'capture_date':
        botResponseText = "When do you need the photographer?";
        break;

      case 'submit_date':
        updatedUserContext.userDate = relevantEntities.date || userMessageText.trim();
        botResponseText = `Perfect — ${updatedUserContext.userDate}.`;

        if (!updatedUserContext.userName) {
          updatedUserContext.awaitingName = true;
          botResponseText += ` What's your name so I can personalize your search?`;
        } else if (!updatedUserContext.currentLocation) {
          botResponseText += ` What city or area are you looking for photographers in?`;
        } else if (!updatedUserContext.userEmail) {
          updatedUserContext.awaitingEmail = true;
          botResponseText += ` What's your email so I can send you the curated results?`;
        } else {
          // We have everything, trigger search
          botResponseText += ` I have everything I need. Let me search for ${updatedUserContext.currentPhotographyType} photographers...`;
          setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      // Date chip handlers
      case 'set_date_this_weekend':
        updatedUserContext.userDate = 'This weekend';
        botResponseText = `Perfect! This weekend it is.`;
        // Continue flow - check what's missing next
        if (!updatedUserContext.userEmail) {
          updatedUserContext.awaitingEmail = true;
          botResponseText += ` What's your email so I can send you the curated results?`;
          // Clear chips for text input
          setChipActions([]);
        } else {
          botResponseText += ` I have everything I need. Let me search for ${updatedUserContext.currentPhotographyType} photographers...`;
          setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      case 'set_date_next_weekend':
        updatedUserContext.userDate = 'Next weekend';
        botResponseText = `Great! Next weekend works perfectly.`;
        if (!updatedUserContext.userEmail) {
          updatedUserContext.awaitingEmail = true;
          botResponseText += ` What's your email so I can send you the curated results?`;
          // Clear chips for text input
          setChipActions([]);
        } else {
          botResponseText += ` I have everything I need. Let me search for ${updatedUserContext.currentPhotographyType} photographers...`;
          setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      case 'set_date_next_month':
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        const monthName = nextMonth.toLocaleDateString('en-GB', { month: 'long' });
        updatedUserContext.userDate = `Next month (${monthName})`;
        botResponseText = `Excellent! ${monthName} gives us plenty of options.`;
        if (!updatedUserContext.userEmail) {
          updatedUserContext.awaitingEmail = true;
          botResponseText += ` What's your email so I can send you the curated results?`;
          // Clear chips for text input
          setChipActions([]);
        } else {
          botResponseText += ` I have everything I need. Let me search for ${updatedUserContext.currentPhotographyType} photographers...`;
          setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      case 'set_date_flexible':
        updatedUserContext.userDate = 'Flexible timing';
        botResponseText = `Perfect! Flexible timing gives us the best selection.`;
        if (!updatedUserContext.userEmail) {
          updatedUserContext.awaitingEmail = true;
          botResponseText += ` What's your email so I can send you the curated results?`;
          // Clear chips for text input
          setChipActions([]);
        } else {
          botResponseText += ` I have everything I need. Let me search for ${updatedUserContext.currentPhotographyType} photographers...`;
          setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      case "set_currency":
        // Currency switching is disabled for now
        updatedUserContext.preferredCurrency = DEFAULT_CURRENCY;
        updatedUserContext.hasAskedAboutCurrency = true;
        botResponseText = `For now, prices are shown in GBP (£).`;
        botResponseText += `\n\nWhat type of photography are you interested in?\n[Weddings](action:ask_about_weddings) | [Portraits](action:ask_about_portraits) | [Headshots](action:ask_about_headshots)`;
        break;
      case "set_currency_current":
      case "set_currency_usd":
      case "set_currency_gbp":
      case "set_currency_eur":
      case "set_currency_cad":
      case "set_currency_aud":
        // Force GBP and inform the user
        updatedUserContext.preferredCurrency = DEFAULT_CURRENCY;
        updatedUserContext.hasAskedAboutCurrency = true;
        botResponseText = `Currency selection isn't available right now — showing prices in GBP (£).`;
        botResponseText += `\n\nWhat type of photography are you interested in?\n[Weddings](action:ask_about_weddings) | [Portraits](action:ask_about_portraits) | [Headshots](action:ask_about_headshots)`;
        break;

      case 'set_budget_under_100':
        updatedUserContext.currentBudgetRange = { min: 0, max: 100 };
        botResponseText = `Okay so we have ${updatedUserContext.currentPhotographyType || 'photography'} with a budget under £100.`;
        // Trigger location capture to ask for city and set chips centrally
        setTimeout(() => handleUserMessage('capture_location'), 100);
        break;

      case 'set_budget_under_250':
        updatedUserContext.currentBudgetRange = { min: 0, max: 250 };
        botResponseText = `Okay so we have ${updatedUserContext.currentPhotographyType || 'photography'} with a budget under £250.`;
        setTimeout(() => handleUserMessage('capture_location'), 100);
        break;

      case 'set_budget_500_1000':
        updatedUserContext.currentBudgetRange = { min: 500, max: 1000 };
        botResponseText = `Okay so we have ${updatedUserContext.currentPhotographyType || 'photography'} with a budget of roughly £500-£1000.`;
        // Trigger location capture to ask for city and set chips centrally
        setTimeout(() => handleUserMessage('capture_location'), 100);
        break;

      case 'set_budget_1000_2000':
        updatedUserContext.currentBudgetRange = { min: 1000, max: 2000 };
        botResponseText = `Okay so we have ${updatedUserContext.currentPhotographyType || 'photography'} with a budget of roughly £1000-£2000.`;
        setTimeout(() => handleUserMessage('capture_location'), 100);
        break;

      case 'set_budget_2000_5000':
        updatedUserContext.currentBudgetRange = { min: 2000, max: 5000 };
        botResponseText = `Okay so we have ${updatedUserContext.currentPhotographyType || 'photography'} with a budget of roughly £2000-£5000.`;
        setTimeout(() => handleUserMessage('capture_location'), 100);
        break;

      case 'set_budget_5000_plus':
        updatedUserContext.currentBudgetRange = { min: 5000, max: null };
        botResponseText = `Okay so we have ${updatedUserContext.currentPhotographyType || 'photography'} with a budget of £5000+.`;
        setTimeout(() => handleUserMessage('capture_location'), 100);
        break;

      case 'set_budget_under_500':
        updatedUserContext.currentBudgetRange = { min: 0, max: 500 };
        botResponseText = `Okay so we have ${updatedUserContext.currentPhotographyType || 'photography'} with a budget under £500.`;
        setTimeout(() => handleUserMessage('capture_location'), 100);
        break;

      case "ask_about_weddings":
        updatedUserContext.currentPhotographyType = 'wedding';
        botResponseText = "Perfect! Wedding photography it is. What's your name so I can personalise your search?";
        updatedUserContext.awaitingName = true;
        // Clear chips for text input
        setChipActions([]);
        break;

      case "ask_about_portraits":
        updatedUserContext.currentPhotographyType = 'portrait';
        botResponseText = `Perfect! Portrait photography it is. What's your name so I can personalize your search?`;
        updatedUserContext.awaitingName = true;
        // Clear chips for text input
        setChipActions([]);
        break;

      case "ask_about_headshots":
        updatedUserContext.currentPhotographyType = 'headshot';
        botResponseText = `Perfect! Headshot photography it is. What's your name so I can personalize your search?`;
        updatedUserContext.awaitingName = true;
        // Clear chips for text input
        setChipActions([]);
        break;

      case "ask_about_commercial":
        updatedUserContext.currentPhotographyType = 'commercial';
        botResponseText = `Perfect! Commercial photography it is. What's your name so I can personalize your search?`;
        updatedUserContext.awaitingName = true;
        // Clear chips for text input
        setChipActions([]);
        break;

      case "ask_about_events":
        updatedUserContext.currentPhotographyType = 'event';
        botResponseText = `Perfect! Event photography it is. What's your name so I can personalize your search?`;
        updatedUserContext.awaitingName = true;
        // Clear chips for text input
        setChipActions([]);
        break;

      // Simplified inquire_pricing - more detailed logic can be added
      case "inquire_pricing":
        {
          const currentTypeRaw = updatedUserContext.currentPhotographyType || 'general';
          const currentType = NORMALIZE_TYPE(currentTypeRaw);
          const example = getRepresentativeExample(currentType);
          if (example) {
            const formatted = formatPrice(example.priceGBP, DEFAULT_CURRENCY);
            botResponseText = `For ${currentType} services, a sensible starting point is ${example.description}, typically around ${formatted}.`;
            const baseline = formatBaselineForType(currentType);
            if (baseline) botResponseText += `\n\n${baseline}`;
          } else {
            botResponseText = "Our pricing varies by scope and duration. What type of photography are you interested in?";
            botResponseText += `\n[Weddings](action:ask_about_weddings) | [Portraits](action:ask_about_portraits) | [Headshots](action:ask_about_headshots)`;
          }
          botResponseText += `\nWould you like to discuss [Specific Packages](action:show_packages_${currentType}) or [Request a Custom Quote](action:request_custom_quote)?`;
          break;
        }

      case "request_custom_quote":
        botResponseText = `Absolutely! To provide you with a personalized quote, could you please tell me more about your needs? (e.g., event date, location, number of people, specific style). You can also [fill out our detailed quote form here](https://phlash.com/quote-form).`;
        // Here, you might transition to collecting specific data points or use the onPhotographyRequest callback
        break;

      case 'submit_budget':
        // Extract budget from entities or text
        if (relevantEntities.budget) {
          const budgetInfo = relevantEntities.budget.parsed || {};
          if (budgetInfo.min !== undefined && budgetInfo.max !== undefined) {
            updatedUserContext.currentBudgetRange = { min: budgetInfo.min, max: budgetInfo.max };
            botResponseText = `Perfect! Budget range £${budgetInfo.min}-£${budgetInfo.max} noted.`;
          } else if (budgetInfo.exact !== undefined) {
            updatedUserContext.currentBudgetRange = { min: Math.floor(budgetInfo.exact * 0.8), max: Math.ceil(budgetInfo.exact * 1.2) };
            botResponseText = `Great! I'll work with a budget around £${budgetInfo.exact}.`;
          } else if (budgetInfo.max !== undefined) {
            updatedUserContext.currentBudgetRange = { min: 0, max: budgetInfo.max };
            botResponseText = `Got it! Budget up to £${budgetInfo.max}.`;
          } else if (budgetInfo.min !== undefined) {
            updatedUserContext.currentBudgetRange = { min: budgetInfo.min, max: budgetInfo.min * 3 };
            botResponseText = `Understood! Budget starting from £${budgetInfo.min}.`;
          }
        } else {
          // Try to extract any number from the text
          const numberMatch = userMessageText.match(/\d+/);
          if (numberMatch) {
            const amount = parseInt(numberMatch[0]);
            updatedUserContext.currentBudgetRange = { min: Math.floor(amount * 0.8), max: Math.ceil(amount * 1.2) };
            botResponseText = `Great! I'll work with a budget around £${amount}.`;
          } else {
            botResponseText = "Could you specify your budget? For example: £500-1000 or 'around £750'.";
            break;
          }
        }

        // Continue flow
        if (!updatedUserContext.userName) {
          updatedUserContext.awaitingName = true;
          botResponseText += ` What's your name so I can personalise your search?`;
        } else if (!updatedUserContext.currentLocation && !updatedUserContext.userLocation) {
          botResponseText += ` Where are you looking for a photographer?`;
        } else if (!updatedUserContext.userDate) {
          botResponseText += ` When do you need the photographer?`;
        } else if (!updatedUserContext.userEmail) {
          updatedUserContext.awaitingEmail = true;
          botResponseText += ` What's your email so I can send you the results?`;
        } else {
          // We have everything, trigger search
          botResponseText += ` I have everything I need. Let me search for ${updatedUserContext.currentPhotographyType} photographers...`;
          setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      case 'action:start_search':
      case 'start_search':
        // Trigger photographer search
        const searchLocation = updatedUserContext.currentLocation || updatedUserContext.userLocation || 'your area';
        const effectiveBudget = updatedUserContext.currentBudgetRange || getDefaultBudgetRangeForType(updatedUserContext.currentPhotographyType || 'wedding');
        botResponseText = `Searching for ${updatedUserContext.currentPhotographyType} photographers in ${searchLocation} within £${effectiveBudget.min}-£${effectiveBudget.max} budget...`;

        // Simulate search and show results
        setTimeout(async () => {
          try {
            const searchQuery = `${updatedUserContext.currentPhotographyType} photographers ${updatedUserContext.currentLocation || updatedUserContext.userLocation || 'UK'}`;
            const results = await searchPhotographers(searchQuery);

            if (results && results.length > 0) {
              setLastSearchResults(results.slice(0, 3));

              let resultsMessage = `I found ${results.length} photographers that match your criteria:\n\n`;
              results.slice(0, 3).forEach((photographer, index) => {
                resultsMessage += `${index + 1}. **${photographer.name}**\n`;
                if (photographer.snippet) resultsMessage += `   ${photographer.snippet}\n`;
                if (photographer.link) resultsMessage += `   [View Portfolio](${photographer.link})\n\n`;
              });

              resultsMessage += `Would you like me to reach out to these photographers on your behalf?`;

              addMessage('assistant', resultsMessage);

              // Set action chips for next steps
              setChipActions([
                { id: 'contact', label: 'Contact Them', action: 'contact_photographers', type: 'send_action', priority: 'primary' },
                { id: 'more', label: 'See More Options', action: 'show_more_photographers', type: 'send_action', priority: 'secondary' },
                { id: 'refine', label: 'Refine Search', action: 'refine_search', type: 'send_action', priority: 'secondary' }
              ]);
            } else {
              addMessage('assistant', `I couldn't find photographers matching your exact criteria. Let me expand the search...`);
              // Trigger expanded search or escalation
              setTimeout(() => handleUserMessage('action:expand_search'), 100);
            }
          } catch (error) {
            console.error('Search error:', error);
            addMessage('assistant', `I encountered an issue while searching. Let me try a different approach...`);
          }
        }, 1000);
        break;

      case 'contact_photographers':
        if (lastSearchResults && lastSearchResults.length > 0) {
          try {
            addMessage('assistant', 'Contacting the photographers for you. This may take a moment...');
            const userRequestDetails = {
              type: userContext.currentPhotographyType || 'general inquiry',
              budget: userContext.currentBudgetRange ? `${userContext.preferredCurrency.symbol}${userContext.currentBudgetRange.min}-${userContext.currentBudgetRange.max}` : 'Not specified',
              date: 'Not specified',
            };
            const emailResponse = await contactPhotographers(lastSearchResults, userRequestDetails);
            let confirmationMessage = "I've reached out to the photographers on your behalf.";
            if (emailResponse.results && emailResponse.results[0]?.previewUrl) {
              confirmationMessage += `\n\nYou can [view a preview of the email here](${emailResponse.results[0].previewUrl}).`;
            }
            addMessage('assistant', confirmationMessage);
          } catch (emailError) {
            console.error('Failed to send outreach emails:', emailError);
            addMessage('assistant', 'I ran into an issue trying to contact the photographers. Please try again in a moment.');
          }
        } else {
          botResponseText = "I don't have any search results to contact. Please try a new search first.";
        }
        break;

      case "request_human_handoff":
        botResponseText = "I understand. I'll connect you with a human team member. Please wait a moment. If you prefer, you can also reach us at help@phlash.com or call us at (555) 123-4567 during business hours (9 AM - 5 PM GMT).";
        // Implement actual handoff logic here (e.g., notify support team)
        break;

      case "fallback":
      default:
        try {
          // Get optimized context from context manager
          const optimizedContext = contextManager.getOptimizedContext(userContext.sessionId);

          // Combine optimized context with current message
          const allMessagesForApi = [
            ...optimizedContext,
            { role: 'user', content: userMessageText }
          ];

          const payload = {
            messages: allMessagesForApi,
            userContext: {
              preferredCurrency: updatedUserContext.preferredCurrency.code,
              currentPhotographyType: updatedUserContext.currentPhotographyType,
            }
          };
          console.log('[DEBUG] Fallback: Sending to /api/openai/chat-completion with optimized context');
          const aiResponse = await apiClient.post('/api/openai/chat-completion', payload);
          botResponseText = aiResponse.data.choices[0]?.message?.content;
          if (typeof botResponseText !== 'string' || !botResponseText.trim()) {
            console.warn('[Fallback] OpenAI API returned empty or invalid content. Using generic fallback message.');
            botResponseText = "I'm sorry, I couldn't quite understand that. What type of photography are you looking for?";
            // Set actionable chips
            setChipActions([
              { id: 'style_weddings', label: 'Wedding', action: 'ask_about_weddings', type: 'send_action', priority: 'primary' },
              { id: 'style_portraits', label: 'Portrait', action: 'ask_about_portraits', type: 'send_action', priority: 'primary' },
              { id: 'style_headshots', label: 'Headshot', action: 'ask_about_headshots', type: 'send_action', priority: 'primary' },
              { id: 'help', label: 'Get Help', action: 'help_request', type: 'send_action', priority: 'secondary' }
            ]);
          }
        } catch (apiErr) {
          console.error('Fallback AI response error:', apiErr);

          // Use intent recognition to provide better error recovery with actionable chips
          const suggestedIntents = intentRecognition.getSuggestedIntents(identifiedIntent, updatedUserContext);

          botResponseText = "I'm having trouble understanding that. What would you like to do?";

          // Create actionable chips based on suggestions
          const actionChips = [];
          suggestedIntents.forEach(intent => {
            switch (intent) {
              case 'photography_inquiry':
                actionChips.push({ id: 'browse', label: 'Browse Services', action: 'show_service_options', type: 'send_action', priority: 'primary' });
                break;
              case 'budget_statement':
                actionChips.push({ id: 'budget', label: 'Set Budget', action: 'capture_budget', type: 'send_action', priority: 'primary' });
                break;
              case 'human_handoff':
                actionChips.push({ id: 'human', label: 'Talk to Human', action: 'request_human_handoff', type: 'send_action', priority: 'secondary' });
                break;
              case 'help_request':
                actionChips.push({ id: 'help', label: 'Get Help', action: 'help_request', type: 'send_action', priority: 'secondary' });
                break;
              default:
                // Default case for any unrecognized intent
                break;
            }
          });

          // If no specific suggestions, show default options
          if (actionChips.length === 0) {
            actionChips.push(
              { id: 'style_weddings', label: 'Wedding', action: 'ask_about_weddings', type: 'send_action', priority: 'primary' },
              { id: 'style_portraits', label: 'Portrait', action: 'ask_about_portraits', type: 'send_action', priority: 'primary' },
              { id: 'help', label: 'Get Help', action: 'help_request', type: 'send_action', priority: 'secondary' }
            );
          }

          setChipActions(actionChips);
        }
        break;
    }

    console.log('[DEBUG] handleUserMessage: identifiedIntent =', identifiedIntent, '| botResponseText before addMessage =', JSON.stringify(botResponseText));
    addMessage('assistant', botResponseText);

    // Set appropriate chips based on what we need next
    // Don't override chips that were already set by specific cases (like city chips or date chips)
    console.log('[DEBUG] Chip override check:', {
      identifiedIntent,
      hasBudget: !!updatedUserContext.currentBudgetRange,
      hasPhotographyType: !!updatedUserContext.currentPhotographyType,
      shouldShowBudget: !updatedUserContext.currentBudgetRange && updatedUserContext.currentPhotographyType &&
        identifiedIntent !== 'capture_location' && identifiedIntent !== 'submit_location'
    });

    if (!updatedUserContext.currentBudgetRange && updatedUserContext.currentPhotographyType &&
      identifiedIntent !== 'capture_location' && identifiedIntent !== 'submit_location' &&
      identifiedIntent !== 'submit_email' && identifiedIntent !== 'submit_name' &&
      identifiedIntent !== 'action:start_search' && identifiedIntent !== 'start_search' &&
      !updatedUserContext.awaitingEmail && !updatedUserContext.awaitingName &&
      !updatedUserContext.userEmail && updatedUserContext.userName) {
      // Show budget chips when we need budget and we're not in location/date capture mode or awaiting email
      console.log('[DEBUG] Overriding with budget chips');
      setChipActions(getBudgetChipsForType(updatedUserContext.currentPhotographyType));
    } else if (identifiedIntent !== 'capture_location' && identifiedIntent !== 'submit_location') {
      // For fallback flows, try to extract inline actions so the ChipBar stays in sync
      // But don't override city chips that were already set
      console.log('[DEBUG] Extracting inline actions from:', botResponseText);
      const inlineActions = extractActionsFromMarkdown(botResponseText);
      console.log('[DEBUG] Extracted inline actions:', inlineActions);
      if (inlineActions.length > 0) {
        setChipActions(inlineActions);
      }
    }

    setSuggestionBubbles([]);
    setUserContext(updatedUserContext);
    setIsLoading(false);
    setIsThinking(false);
  }, [isLoading, userContext, addMessage, processNaturalLanguage, generateGreetingResponse, formatPrice, onPhotographyRequest, setWorkflowState, extractActionsFromMarkdown, lastSearchResults, messages, generateCityChips, generateDateChips, getBudgetChipsForType, getDefaultBudgetRangeForType]);

  const initializeConversationIfNeeded = useCallback(async () => {
    setInitializationError(null);
    if (messages.length === 0) {
      setIsLoading(true);
      setIsThinking(true);
      try {
        // Initial greeting using new logic
        const initialBotMessage = generateGreetingResponse(userContext);
        console.log('[DEBUG] initializeConversationIfNeeded: initialBotMessage before addMessage =', JSON.stringify(initialBotMessage));
        addMessage('assistant', initialBotMessage);
        // Show initial photography styles as ChipBar actions
        setChipActions([
          { id: 'style_weddings', label: 'Wedding', action: 'ask_about_weddings', type: 'send_action', priority: 'primary' },
          { id: 'style_portraits', label: 'Portrait', action: 'ask_about_portraits', type: 'send_action', priority: 'primary' },
          { id: 'style_headshots', label: 'Headshot', action: 'ask_about_headshots', type: 'send_action', priority: 'primary' },
          { id: 'style_events', label: 'Event', action: 'ask_about_events', type: 'send_action', priority: 'secondary' },
          { id: 'style_commercial', label: 'Commercial', action: 'ask_about_commercial', type: 'send_action', priority: 'secondary' },
        ]);
        setSuggestionBubbles([]);
      } catch (err) {
        console.error('Error initializing conversation:', err);
        const initErrorMessage = err.message || 'Failed to initialize conversation.';
        setInitializationError(initErrorMessage);
        addMessage('assistant', 'Sorry, something went wrong while starting our chat. Please try refreshing.');
      } finally {
        setIsLoading(false);
        setIsThinking(false);
      }
    }
  }, [messages.length, generateGreetingResponse, userContext, addMessage]);

  const handleSuggestionClick = useCallback(async (suggestionText) => {
    if (!suggestionText || !suggestionText.trim() || isLoading) return;
    await handleUserMessage(suggestionText);
  }, [handleUserMessage, isLoading]);

  // This function is kept for potential direct use or integration into an intent
  const submitPhotographyRequest = useCallback(() => {
    if (onPhotographyRequest && userContext) { // Assuming userContext holds the data now
      onPhotographyRequest(userContext); // Pass relevant parts of userContext
      addMessage('assistant', "Your photography project request has been successfully submitted. A Phlash! agent will review your details and reach out to you shortly.");
    }
  }, [userContext, onPhotographyRequest, addMessage]);

  return {
    messages,
    isLoading,
    error,
    isThinking,
    suggestionBubbles,
    chipActions,
    workflowState, // Kept for now, UI might use it
    userContext, // Expose user context for UI (e.g., display current currency)
    handleUserMessage, // Renamed from processUserResponse
    handleSuggestionClick,
    resetConversation,
    initializeConversationIfNeeded: initializeConversationIfNeeded,
    initializationError,
    submitPhotographyRequest, // Kept for now
    // Removed: isBudgetSet, handleConfirmation (now part of intent logic)
  };
};

export default useOpenAIChatConcierge;
