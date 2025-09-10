// src/hooks/useOpenAIChatConcierge.js
import { useState, useCallback, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import { getRepresentativeExample, formatBaselineForType } from '../services/pricingKnowledgeBase';
import { searchPhotographers, contactPhotographers } from '../services/photographerService';
import { vipConciergeOrchestrator } from '../services/vipConciergeOrchestrator';

// --- Constants from bot-logic.md ---
const DEFAULT_CURRENCY = { code: 'GBP', symbol: '£', name: 'British Pound' }; // Assuming UK-centric as per existing budget logic
const SUPPORTED_CURRENCIES = [
  { code: "USD", symbol: "$", names: ["usd", "dollar", "dollars"], name: "US Dollar" },
  { code: "GBP", symbol: "£", names: ["gbp", "pound", "pounds", "quid"], name: "British Pound" },
  { code: "EUR", symbol: "€", names: ["eur", "euro", "euros"], name: "Euro" },
  { code: "CAD", symbol: "C$", names: ["cad", "canadian dollar", "canadian dollars"], name: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", names: ["aud", "australian dollar", "australian dollars"], name: "Australian Dollar" },
];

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


// Using a free API endpoint. Replace with a production-ready solution with API key management.
const EXCHANGE_RATES_API_ENDPOINT = 'https://api.exchangerate-api.com/v4/latest/EUR';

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

  const [userContext, setUserContext] = useState({
    preferredCurrency: DEFAULT_CURRENCY,
    currentPhotographyType: null,
    currentBudgetRange: null,
    userName: null,
    hasAskedAboutCurrency: false,
    lastBotMessageId: null,
    intentHistory: [],
    sessionId: null,
  });
  const [exchangeRates, setExchangeRates] = useState({});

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
    if (role === 'assistant') {
      setUserContext(prevCtx => ({ ...prevCtx, lastBotMessageId: newMessage.id }));
    }
    return newMessage;
  }, []);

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

  const fetchExchangeRates = useCallback(async () => {
    try {
      const response = await axios.get(EXCHANGE_RATES_API_ENDPOINT);
      setExchangeRates(response.data.rates);
      console.log('Exchange rates fetched:', response.data.rates);
    } catch (err) {
      console.error('Failed to fetch exchange rates:', err);
      setError('Could not load currency exchange rates. Prices might be shown in USD.');
      // Fallback to USD if rates can't be fetched, or handle more gracefully
      setExchangeRates({ USD: 1.0 });
    }
  }, []);

  // Initialize VIP Concierge Orchestrator session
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
    fetchExchangeRates();
  }, [fetchExchangeRates, userContext.preferredCurrency.code]);

  const getCurrencyDetails = useCallback((currencyCodeOrName) => {
    const code = currencyCodeOrName.toUpperCase();
    const nameLower = currencyCodeOrName.toLowerCase();
    return SUPPORTED_CURRENCIES.find(c => c.code === code || c.names.includes(nameLower) || c.name.toLowerCase() === nameLower) || DEFAULT_CURRENCY;
  }, []);

  const convertPrice = useCallback((amountInUsd, targetCurrencyCode, rates) => {
    if (!rates || !rates[targetCurrencyCode] || !rates[DEFAULT_CURRENCY.code]) {
      // If rates for target or base (USD) are not available, return original amount or handle error
      // For simplicity, if target is USD and USD rate is available, or if rates are missing, show USD price
      if (targetCurrencyCode === 'USD' && rates['USD']) return amountInUsd;
      console.warn(`Exchange rate for ${targetCurrencyCode} or USD not found. Defaulting to USD amount.`);
      return amountInUsd; // Or throw an error, or return null
    }
    // Convert amount from USD to target currency
    // Assumes 'rates' are relative to USD (e.g., 1 USD = X TARGET_CURRENCY)
    const rate = rates[targetCurrencyCode];
    return amountInUsd * rate;
  }, []);

  // Convert amount in GBP to user's preferred currency using USD-based FX rates
  const convertFromGBP = useCallback((amountInGbp, targetCurrencyCode, rates) => {
    if (targetCurrencyCode === 'GBP') return amountInGbp;
    if (!rates || !rates['GBP'] || !rates[targetCurrencyCode]) {
      console.warn(`FX missing for GBP or ${targetCurrencyCode}. Returning GBP amount.`);
      return amountInGbp;
    }
    const usdAmount = amountInGbp / rates['GBP'];
    return convertPrice(usdAmount, targetCurrencyCode, rates);
  }, [convertPrice]);


  const formatPrice = useCallback((amount, currencyObj) => {
    if (typeof amount !== 'number' || !currencyObj || !currencyObj.symbol) {
      return 'Price unavailable';
    }
    return `${currencyObj.symbol}${amount.toFixed(2)}`;
  }, []);

  const processNaturalLanguage = useCallback(async (text, currentContext) => {
    const lowerText = text.toLowerCase();

    // --- START NEW BUDGET RECOGNITION ---
    const budgetRegex = /(?:([£$€¥])\s*(\d+(?:\.\d{1,2})?))|(?:(\d+(?:\.\d{1,2})?)\s*([a-zA-Z]{2,8}|pounds?|dollars?|euros?|yen))/i;
    const budgetMatch = text.match(budgetRegex);

    if (budgetMatch) {
      let amount, currencySymbol, currencyCode;
      if (budgetMatch[1] && budgetMatch[2]) { // Pattern: £100 or $100
        currencySymbol = budgetMatch[1];
        amount = parseFloat(budgetMatch[2]);
        if (currencySymbol === '£') currencyCode = 'GBP';
        else if (currencySymbol === '$') currencyCode = 'USD';
        else if (currencySymbol === '€') currencyCode = 'EUR';
        else if (currencySymbol === '¥') currencyCode = 'JPY';
      } else if (budgetMatch[3] && budgetMatch[4]) { // Pattern: 100 GBP or 100 dollars
        amount = parseFloat(budgetMatch[3]);
        const currencyNameOrCode = budgetMatch[4].toLowerCase();
        const foundCurrency = SUPPORTED_CURRENCIES.find(
          c => c.code.toLowerCase() === currencyNameOrCode || 
               c.names.some(n => n === currencyNameOrCode) ||
               c.name.toLowerCase() === currencyNameOrCode
        );
        if (foundCurrency) {
          currencyCode = foundCurrency.code;
        } else if (currencyNameOrCode.includes('dollar')) currencyCode = 'USD';
        else if (currencyNameOrCode.includes('pound')) currencyCode = 'GBP';
        else if (currencyNameOrCode.includes('euro')) currencyCode = 'EUR';
      }

      if (amount && !isNaN(amount)) {
        return { 
          intent: 'set_budget', 
          entities: { 
            amount: amount, 
            currencyCode: currencyCode || currentContext.preferredCurrency.code
          } 
        };
      }
    }
    // --- END NEW BUDGET RECOGNITION ---

    // Simple keyword matching - replace with more robust NLU later
    if (lowerText.includes('hello') || lowerText.includes('hi') || lowerText.includes('hey')) return { intent: 'greeting', entities: {} };
    if (lowerText.includes('wedding')) return { intent: 'ask_about_weddings', entities: { photographyType: 'wedding' } };
    if (lowerText.includes('portrait')) return { intent: 'ask_about_portraits', entities: { photographyType: 'portrait' } };
    if (lowerText.includes('headshot')) return { intent: 'ask_about_headshots', entities: { photographyType: 'headshot' } };
    if (lowerText.includes('commercial') || lowerText.includes('business')) return { intent: 'ask_about_commercial', entities: { photographyType: 'commercial' } };
    if (lowerText.includes('event')) return { intent: 'ask_about_events', entities: { photographyType: 'event' } };
    if (lowerText.includes('price') || lowerText.includes('cost') || lowerText.includes('how much')) return { intent: 'inquire_pricing', entities: {} };
    if (lowerText.includes('currency') || SUPPORTED_CURRENCIES.some(c => c.names.some(n => lowerText.includes(n)))) {
      for (const currency of SUPPORTED_CURRENCIES) {
        if (currency.names.some(n => lowerText.includes(n)) || lowerText.includes(currency.code.toLowerCase())) {
          return { intent: 'set_currency', entities: { currencyCode: currency.code } };
        }
      }
      return { intent: 'set_currency', entities: {} }; // General currency query
    }
    if (lowerText.includes('yes') || lowerText.includes('confirm') || lowerText.includes('correct')) return { intent: 'confirmation_yes', entities: {} };
    if (lowerText.includes('no') || lowerText.includes('change') || lowerText.includes('wrong')) return { intent: 'confirmation_no', entities: {} };
    if (lowerText.includes('help') || lowerText.includes('support') || lowerText.includes('human')) return { intent: 'request_human_handoff', entities: {} };

    return { intent: 'fallback', entities: {} }; // Default fallback
  }, []);

  const generateGreetingResponse = useCallback((currentContext) => {
    let greeting = "Hello! I'm Phlash, your AI assistant. How can I help you with your photography needs today?";
    if (!currentContext.hasAskedAboutCurrency) {
      greeting += `\n\nI can display prices in different currencies. Your current default is **${currentContext.preferredCurrency.code} (${currentContext.preferredCurrency.symbol})**.`;
      greeting += `\nWould you like to [Change Currency](action:set_currency)?`;
    }
    greeting += `\n\nWhat type of photography are you interested in?\n[Weddings](action:ask_about_weddings) | [Portraits](action:ask_about_portraits) | [Headshots](action:ask_about_headshots) | [Events](action:ask_about_events) | [Commercial](action:ask_about_commercial)`;
    return greeting;
  }, []);

  const generateCurrencySelectionOptions = useCallback(() => {
    let options = `No problem! Which currency would you prefer?`;
    SUPPORTED_CURRENCIES.forEach((c) => {
      options += `\n[${c.code} (${c.symbol})](${c.code === userContext.preferredCurrency.code ? 'action:set_currency_current' : `action:set_currency_${c.code.toLowerCase()}`})`;
    });
    return options;
  }, [userContext.preferredCurrency.code]);

  const resetConversation = useCallback(() => {
    setMessages([]);
    setUserContext({
      preferredCurrency: DEFAULT_CURRENCY,
      currentPhotographyType: null,
      currentBudgetRange: null,
      userName: null,
      hasAskedAboutCurrency: false,
      lastBotMessageId: null,
      intentHistory: [],
    });
    // setExchangeRates({}); // Optionally refetch or keep existing rates
    setError(null);
    setInitializationError(null);
    setSuggestionBubbles([]);
    fetchExchangeRates(); // Refetch rates on reset
  }, [fetchExchangeRates]);

  // Main message handling logic with VIP Orchestrator integration
  const handleUserMessage = useCallback(async (userMessageText) => {
    if (isLoading || !userMessageText || !userMessageText.trim()) return;

    setIsLoading(true);
    setIsThinking(true);
    setError(null);
    const userMessageId = uuidv4();
    
    // Don't display internal action messages in chat
    if (!userMessageText.startsWith('action:')) {
      addMessage('user', userMessageText, userMessageId);
    }

    let botResponseText = "";
    let identifiedIntent = null;
    let relevantEntities = {};
    let updatedUserContext = { ...userContext };
    
    // Use VIP Orchestrator for complex workflows
    if (sessionRef.current && userContext.sessionId) {
      try {
        const orchestratorResponse = await vipConciergeOrchestrator.processMessage(
          userContext.sessionId,
          userMessageText,
          {
            currency: userContext.preferredCurrency.code,
            exchangeRates,
            timestamp: new Date()
          }
        );
        
        if (orchestratorResponse.success) {
          setWorkflowState(orchestratorResponse.state);
          
          // Handle orchestrator response - now normalized with text and actions
          const response = orchestratorResponse.response;
          
          // Always update chips from actions
          if (response.actions && Array.isArray(response.actions)) {
            setChipActions(response.actions);
            setSuggestionBubbles(response.actions.map(a => a.label)); // temporary for backward UI
          } else {
            setChipActions([]);
            setSuggestionBubbles([]); // Clear chips if no actions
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
                                    const searchResults = await searchPhotographers(sessionRef.current.getContext().type || 'photographer');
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
        // Fall back to existing logic if orchestrator fails
      }
    }
    
    // Fallback to existing simple logic for basic interactions or if orchestrator not available

    if (userMessageText.startsWith("action:")) {
      const actionParts = userMessageText.split(":");
      identifiedIntent = actionParts[1];
      if (actionParts.length > 2) relevantEntities.value = actionParts[2]; // e.g. action:set_currency_gbp -> value not needed, action:select_package_wedding_basic -> value = wedding_basic
    } else {
      const { intent, entities } = await processNaturalLanguage(userMessageText, updatedUserContext);
      identifiedIntent = intent;
      relevantEntities = entities;
    }

    updatedUserContext.intentHistory.push(identifiedIntent);
    if (updatedUserContext.intentHistory.length > 5) updatedUserContext.intentHistory.shift();

    switch (identifiedIntent) {
      case "greeting":
        botResponseText = generateGreetingResponse(updatedUserContext);
        break;
      case "set_currency":
        if (relevantEntities.currencyCode) {
          updatedUserContext.preferredCurrency = getCurrencyDetails(relevantEntities.currencyCode);
          botResponseText = `Understood! I've set your preferred currency to **${updatedUserContext.preferredCurrency.code} (${updatedUserContext.preferredCurrency.symbol})**.`;
          updatedUserContext.hasAskedAboutCurrency = true;
          botResponseText += `\n\nWhat can I help you with next? You can ask about [Weddings](action:ask_about_weddings), [Portraits](action:ask_about_portraits), or other services.`;
        } else {
          botResponseText = generateCurrencySelectionOptions();
        }
        break;
      case "set_currency_current":
        botResponseText = `Your currency is already set to **${updatedUserContext.preferredCurrency.code} (${updatedUserContext.preferredCurrency.symbol})**.`;
        botResponseText += `\n\nHow can I assist you further? e.g. [Wedding Photography](action:ask_about_weddings)`;
        break;
      case "set_currency_usd":
      case "set_currency_gbp":
      case "set_currency_eur":
      case "set_currency_cad":
      case "set_currency_aud":
        const newCurrencyCode = identifiedIntent.replace("set_currency_", "").toUpperCase();
        updatedUserContext.preferredCurrency = getCurrencyDetails(newCurrencyCode);
        botResponseText = `Excellent! All prices will now be shown in **${updatedUserContext.preferredCurrency.code} (${updatedUserContext.preferredCurrency.symbol})**.`;
        updatedUserContext.hasAskedAboutCurrency = true;
        botResponseText += `\n\nWhat type of photography are you interested in?\n[Weddings](action:ask_about_weddings) | [Portraits](action:ask_about_portraits) | [Headshots](action:ask_about_headshots)`;
        break;

      case 'set_budget':
        // Don't handle budget in fallback - let orchestrator handle it
        // This prevents the repetitive confirmation messages
        return;

      case "ask_about_weddings":
      case "ask_about_portraits":
      case "ask_about_headshots":
      case "ask_about_commercial":
      case "ask_about_events":
        // Don't process photography type selection in fallback - let orchestrator handle it
        return;

      // Simplified inquire_pricing - more detailed logic can be added
      case "inquire_pricing":
        {
          const currentTypeRaw = updatedUserContext.currentPhotographyType || 'general';
          const currentType = NORMALIZE_TYPE(currentTypeRaw);
          const example = getRepresentativeExample(currentType);
          if (example) {
            const converted = convertFromGBP(example.priceGBP, updatedUserContext.preferredCurrency.code, exchangeRates);
            const formatted = formatPrice(converted, updatedUserContext.preferredCurrency);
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
          // Use existing OpenAI backend for unhandled/complex queries
          const currentMessageHistoryForApi = messages.map(m => ({
            role: m.role,
            content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content)
          }));

          const allMessagesForApi = [
            ...currentMessageHistoryForApi,
            { role: 'user', content: userMessageText } // userMessageText is the current input from handleUserMessage args
          ];

          const payload = {
            messages: allMessagesForApi.slice(-5), // Now slice the most recent, including the current one
            userContext: {
              preferredCurrency: updatedUserContext.preferredCurrency.code,
              currentPhotographyType: updatedUserContext.currentPhotographyType,
            }
          };
          console.log('[DEBUG] Fallback: Sending to /api/openai/chat-completion with payload:', JSON.stringify(payload, null, 2));
          const aiResponse = await apiClient.post('/api/openai/chat-completion', payload);
          botResponseText = aiResponse.data.choices[0]?.message?.content;
          if (typeof botResponseText !== 'string' || !botResponseText.trim()) {
            console.warn('[Fallback] OpenAI API returned empty or invalid content. Using generic fallback message.');
            botResponseText = "I'm sorry, I couldn't quite understand that. Could you try rephrasing, or perhaps ask about [Service Options](action:show_service_options)?";
          }
        } catch (apiErr) {
          console.error('Fallback AI response error:', apiErr);
          botResponseText = "I'm sorry, I'm having a little trouble understanding that. Could you try rephrasing, or would you like to see [Service Options](action:show_service_options) or [Talk to a Human](action:request_human_handoff)?";
        }
        break;
    }

    console.log('[DEBUG] handleUserMessage: identifiedIntent =', identifiedIntent, '| botResponseText before addMessage =', JSON.stringify(botResponseText));
    addMessage('assistant', botResponseText);
    // For fallback flows, try to extract inline actions so the ChipBar stays in sync
    const inlineActions = extractActionsFromMarkdown(botResponseText);
    setChipActions(inlineActions);
    setSuggestionBubbles(inlineActions.map(a => a.label));
    setUserContext(updatedUserContext);
    setIsLoading(false);
    setIsThinking(false);
  }, [messages, isLoading, userContext, exchangeRates, addMessage, processNaturalLanguage, generateGreetingResponse, getCurrencyDetails, generateCurrencySelectionOptions, convertFromGBP, formatPrice, onPhotographyRequest, setWorkflowState, extractActionsFromMarkdown, lastSearchResults]);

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
  }, [messages.length, addMessage, userContext, generateGreetingResponse]);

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
