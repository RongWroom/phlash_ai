// src/hooks/useOpenAIChatConcierge.js
import { useState, useCallback, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
// Pricing helpers moved into flow handler (pricing)
import { searchPhotographers, contactPhotographers } from '../services/photographerService';
import { vipConciergeOrchestrator } from '../services/vipConciergeOrchestrator';
import { contextManager } from '../services/contextManager';
import { intentRecognition } from '../services/intentRecognition';
import { generateCityChips, generateDateChips, generateDurationChips, generateSpecialRequestChips, getBudgetChipsForType, getDefaultBudgetRangeForType } from '../services/chat/chipGenerators';
import { extractActionsFromMarkdown } from '../services/chat/messageUtils';
import { processNaturalLanguage as processNLPure } from '../services/chat/intentProcessing';
import { DEFAULT_CURRENCY } from '../services/chat/constants';
import { handleCaptureLocation, handleSubmitLocation } from '../services/chat/flowHandlers/location';
import { handleCaptureDate, handleSubmitDate, handleSetDateThisWeekend, handleSetDateNextWeekend, handleSetDateNextMonth, handleSetDateFlexible } from '../services/chat/flowHandlers/dates';
import { handleCaptureDuration, handleSubmitDuration, handleSetDurationOption } from '../services/chat/flowHandlers/duration';
import { handleCaptureSpecialRequests, handleSubmitSpecialRequests, handleSkipSpecialRequests } from '../services/chat/flowHandlers/specialRequests';
import { handleSubmitName, handleCaptureEmail, handleSubmitEmail } from '../services/chat/flowHandlers/identity';
import { handleSetBudgetUnder100, handleSetBudgetUnder250, handleSetBudgetUnder500, handleSetBudget500_1000, handleSetBudget1000_2000, handleSetBudget2000_5000, handleSetBudget500_1500, handleSetBudget1500_5000, handleSetBudget5000Plus, handleSubmitBudget } from '../services/chat/flowHandlers/budget';
import { handleAskAboutWeddings, handleAskAboutPortraits, handleAskAboutHeadshots, handleAskAboutCommercial, handleAskAboutEvents } from '../services/chat/flowHandlers/style';
import { handleInquirePricing } from '../services/chat/flowHandlers/pricing';
import { generateGreetingResponse } from '../services/chat/responses/greeting';
import { handleStartSearch, handleContactPhotographers as handleContactPhotographersFlow, handleExpandSearch, handleShowMorePhotographers, handleRefineSearch } from '../services/chat/flowHandlers/search';

// --- Constants from bot-logic.md ---
// constants moved to services/chat/constants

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
    userDuration: null,
    userSpecialRequests: null,
    hasAskedAboutCurrency: true,
    userEmail: null,
    awaitingEmail: false,
    awaitingDuration: false,
    awaitingSpecialRequests: false,
    hasAskedSpecialRequests: false,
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

  // extractActionsFromMarkdown moved to services/chat/messageUtils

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

  // Conversion disabled — always show GBP amounts (formatPrice moved to services/chat/formatters)

  // getBudgetChipsForType moved to services/chat/chipGenerators

  // getDefaultBudgetRangeForType moved to services/chat/chipGenerators

  const processNaturalLanguage = useCallback(async (text) => {
    return await processNLPure(text, messages);
  }, [messages]);

  // generateGreetingResponse moved to services/chat/responses/greeting

  // generateCityChips moved to services/chat/chipGenerators

  // generateDateChips moved to services/chat/chipGenerators

  const resetConversation = useCallback(() => {
    setMessages([]);
    setUserContext({
      preferredCurrency: DEFAULT_CURRENCY,
      currentPhotographyType: null,
      currentBudgetRange: null,
      userName: null,
      userLocation: null,
      userDate: null,
      userDuration: null,
      userSpecialRequests: null,
      hasAskedAboutCurrency: true,
      userEmail: null,
      awaitingEmail: false,
      awaitingDuration: false,
      awaitingSpecialRequests: false,
      hasAskedSpecialRequests: false,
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
    let chipsUpdatedByIntent = false;

    const applyChipActions = (actions) => {
      setChipActions(actions);
      chipsUpdatedByIntent = true;
    };

    const syncSessionContext = (ctx) => {
      if (!sessionRef.current?.context) return;
      const sessionContext = sessionRef.current.context;
      sessionContext.photographyType = ctx.currentPhotographyType || null;
      sessionContext.budget = ctx.currentBudgetRange
        ? {
            range: ctx.currentBudgetRange,
            currency: ctx.preferredCurrency?.code || DEFAULT_CURRENCY.code,
          }
        : null;
      sessionContext.date = ctx.userDate || null;
      sessionContext.location = ctx.userLocation || null;
      sessionContext.name = ctx.userName || null;
      sessionContext.email = ctx.userEmail || null;
      sessionContext.duration = ctx.userDuration || null;
      sessionContext.specialRequests = ctx.userSpecialRequests || null;
    };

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
      normalized.startsWith('action:set_duration_') ||
      normalized.startsWith('action:suggestion_') ||
      normalized.startsWith('action:select_city_') ||
      normalized === 'capture_location' ||
      normalized === 'submit_location' ||
      normalized === 'capture_duration' ||
      normalized === 'submit_duration' ||
      normalized === 'capture_special_requests' ||
      normalized === 'submit_special_requests' ||
      normalized.startsWith('action:capture_special_requests') ||
      normalized.startsWith('action:skip_special_requests')) {
      isLocalIntent = true;
    }
    // Handle contextual inputs
    else if ((updatedUserContext.awaitingEmail && emailRegex.test(normalized)) ||
      (updatedUserContext.awaitingName && normalized.length > 0 && !normalized.startsWith('action:')) ||
      (updatedUserContext.awaitingDuration && normalized.length > 0 && !normalized.startsWith('action:')) ||
      (updatedUserContext.awaitingSpecialRequests && normalized.length > 0 && !normalized.startsWith('action:')) ||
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
            applyChipActions(response.actions);
            setSuggestionBubbles(response.actions.map(a => a.label)); // temporary for backward UI
          } else {
            applyChipActions([]);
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
                    applyChipActions([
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
            applyChipActions(inlineActions);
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
      } else if (updatedUserContext.awaitingDuration && userMessageText.trim().length > 0 && !userMessageText.trim().toLowerCase().startsWith('action:')) {
        identifiedIntent = 'submit_duration';
        relevantEntities = { duration: { value: userMessageText.trim() } };
      } else if (updatedUserContext.awaitingSpecialRequests && userMessageText.trim().length > 0 && !userMessageText.trim().toLowerCase().startsWith('action:')) {
        identifiedIntent = 'submit_special_requests';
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
        {
          const { botResponseText: brt, contextUpdates } = handleCaptureEmail();
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
        }
        break;
      case 'submit_name':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates } = handleSubmitName({
            userMessageText,
            relevantEntities,
            userContext: updatedUserContext,
            getBudgetChipsForType,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
        }
        break;

      case 'submit_email':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates, postAction } = handleSubmitEmail({
            userMessageText,
            relevantEntities,
            userContext: updatedUserContext,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'start_search') setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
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
        {
          const { botResponseText: brt, nextChipActions } = handleCaptureLocation({ generateCityChips });
          botResponseText = brt;
          applyChipActions(nextChipActions || []);
        }
        break;

      case 'submit_location':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates, postAction } = handleSubmitLocation({
            userMessageText,
            relevantEntities,
            userContext: updatedUserContext,
            generateDateChips,
            generateDurationChips,
            generateSpecialRequestChips,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) {
            applyChipActions(nextChipActions);
          }
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'start_search') {
            setTimeout(() => handleUserMessage('action:start_search'), 100);
          }
        }
        break;

      case 'capture_date':
        {
          const { botResponseText: brt } = handleCaptureDate();
          botResponseText = brt;
        }
        break;

      case 'submit_date':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates, postAction } = handleSubmitDate({
            userMessageText,
            relevantEntities,
            userContext: updatedUserContext,
            generateDurationChips,
            generateSpecialRequestChips,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'start_search') setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      // Date chip handlers
      case 'set_date_this_weekend':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates, postAction } = handleSetDateThisWeekend({
            userContext: updatedUserContext,
            generateDurationChips,
            generateSpecialRequestChips,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'start_search') setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      case 'set_date_next_weekend':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates, postAction } = handleSetDateNextWeekend({
            userContext: updatedUserContext,
            generateDurationChips,
            generateSpecialRequestChips,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'start_search') setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      case 'set_date_next_month':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates, postAction } = handleSetDateNextMonth({
            userContext: updatedUserContext,
            generateDurationChips,
            generateSpecialRequestChips,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'start_search') setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      case 'set_date_flexible':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates, postAction } = handleSetDateFlexible({
            userContext: updatedUserContext,
            generateDurationChips,
            generateSpecialRequestChips,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'start_search') setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      case 'capture_duration':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates } = handleCaptureDuration({
            generateDurationChips,
            userContext: updatedUserContext,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
        }
        break;

      case 'submit_duration':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates } = handleSubmitDuration({
            userMessageText,
            relevantEntities,
            userContext: updatedUserContext,
            generateSpecialRequestChips,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
        }
        break;

      case 'set_duration_two_hours':
      case 'set_duration_half_day':
      case 'set_duration_full_day':
      case 'set_duration_one_hour':
        {
          const key = identifiedIntent.replace('set_duration_', '');
          const { botResponseText: brt, nextChipActions, contextUpdates } = handleSetDurationOption({
            key,
            userContext: updatedUserContext,
            generateSpecialRequestChips,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
        }
        break;

      case 'capture_special_requests':
      case 'action:capture_special_requests':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates } = handleCaptureSpecialRequests({ userContext: updatedUserContext });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
        }
        break;

      case 'submit_special_requests':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates, postAction } = handleSubmitSpecialRequests({
            userMessageText,
            userContext: updatedUserContext,
          });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'start_search') setTimeout(() => handleUserMessage('action:start_search'), 100);
        }
        break;

      case 'skip_special_requests':
      case 'action:skip_special_requests':
        {
          const { botResponseText: brt, nextChipActions, contextUpdates, postAction } = handleSkipSpecialRequests({ userContext: updatedUserContext });
          botResponseText = brt;
          if (nextChipActions && nextChipActions.length > 0) applyChipActions(nextChipActions);
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'start_search') setTimeout(() => handleUserMessage('action:start_search'), 100);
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
        {
          const { botResponseText: brt, contextUpdates, postAction } = handleSetBudgetUnder100({ userContext: updatedUserContext });
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'capture_location') {
            applyChipActions(generateCityChips());
          }
        }
        break;

      case 'set_budget_under_250':
        {
          const { botResponseText: brt, contextUpdates, postAction } = handleSetBudgetUnder250({ userContext: updatedUserContext });
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'capture_location') {
            applyChipActions(generateCityChips());
          }
        }
        break;

      case 'set_budget_500_1000':
        {
          const { botResponseText: brt, contextUpdates, postAction } = handleSetBudget500_1000({ userContext: updatedUserContext });
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'capture_location') {
            applyChipActions(generateCityChips());
          }
        }
        break;

      case 'set_budget_1000_2000':
        {
          const { botResponseText: brt, contextUpdates, postAction } = handleSetBudget1000_2000({ userContext: updatedUserContext });
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'capture_location') {
            applyChipActions(generateCityChips());
          }
        }
        break;

      case 'set_budget_2000_5000':
        {
          const { botResponseText: brt, contextUpdates, postAction } = handleSetBudget2000_5000({ userContext: updatedUserContext });
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'capture_location') {
            applyChipActions(generateCityChips());
          }
        }
        break;

      case 'set_budget_500_1500':
        {
          const { botResponseText: brt, contextUpdates, postAction } = handleSetBudget500_1500({ userContext: updatedUserContext });
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'capture_location') {
            applyChipActions(generateCityChips());
          }
        }
        break;

      case 'set_budget_1500_5000':
        {
          const { botResponseText: brt, contextUpdates, postAction } = handleSetBudget1500_5000({ userContext: updatedUserContext });
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'capture_location') {
            applyChipActions(generateCityChips());
          }
        }
        break;

      case 'set_budget_5000_plus':
        {
          const { botResponseText: brt, contextUpdates, postAction } = handleSetBudget5000Plus({ userContext: updatedUserContext });
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'capture_location') {
            applyChipActions(generateCityChips());
          }
        }
        break;

      case 'set_budget_under_500':
        {
          const { botResponseText: brt, contextUpdates, postAction } = handleSetBudgetUnder500({ userContext: updatedUserContext });
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'capture_location') {
            applyChipActions(generateCityChips());
          }
        }
        break;

      case "ask_about_weddings":
        {
          const { botResponseText: brt, nextChipActions, contextUpdates } = handleAskAboutWeddings();
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          applyChipActions(nextChipActions || []); // Clear chips for text input
        }
        break;

      case "ask_about_portraits":
        {
          const { botResponseText: brt, nextChipActions, contextUpdates } = handleAskAboutPortraits();
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          applyChipActions(nextChipActions || []);
        }
        break;

      case "ask_about_headshots":
        {
          const { botResponseText: brt, nextChipActions, contextUpdates } = handleAskAboutHeadshots();
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          applyChipActions(nextChipActions || []);
        }
        break;

      case "ask_about_commercial":
        {
          const { botResponseText: brt, nextChipActions, contextUpdates } = handleAskAboutCommercial();
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          applyChipActions(nextChipActions || []);
        }
        break;

      case "ask_about_events":
        {
          const { botResponseText: brt, nextChipActions, contextUpdates } = handleAskAboutEvents();
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          applyChipActions(nextChipActions || []);
        }
        break;

      // Simplified inquire_pricing - now handled by pricing flow handler
      case "inquire_pricing":
        {
          const { botResponseText: brt } = handleInquirePricing(updatedUserContext);
          botResponseText = brt;
          break;
        }

      case "request_custom_quote":
        botResponseText = `Absolutely! To provide you with a personalized quote, could you please tell me more about your needs? (e.g., event date, location, number of people, specific style). You can also [fill out our detailed quote form here](https://phlash.com/quote-form).`;
        // Here, you might transition to collecting specific data points or use the onPhotographyRequest callback
        break;

      case 'submit_budget':
        {
          const { botResponseText: brt, contextUpdates, postAction } = handleSubmitBudget({
            userMessageText,
            relevantEntities,
            userContext: updatedUserContext,
          });
          botResponseText = brt;
          updatedUserContext = { ...updatedUserContext, ...contextUpdates };
          if (postAction === 'start_search') {
            setTimeout(() => handleUserMessage('action:start_search'), 100);
          }
        }
        break;

      case 'action:start_search':
      case 'start_search':
        {
          const { botResponseText: brt } = handleStartSearch({
            userContext: updatedUserContext,
            getDefaultBudgetRangeForType,
            searchPhotographers,
            addMessage,
            setChipActions,
            setLastSearchResults,
            handleUserMessage,
          });
          botResponseText = brt;
        }
        break;

      case 'contact_photographers':
        {
          const result = await handleContactPhotographersFlow({
            lastSearchResults,
            userContext: updatedUserContext,
            contactPhotographers,
            addMessage,
          });
          if (result && result.botResponseText) {
            botResponseText = result.botResponseText;
          }
        }
        break;

      case 'action:expand_search':
      case 'expand_search':
        {
          const { botResponseText: brt } = handleExpandSearch({
            userContext: updatedUserContext,
            searchPhotographers,
            addMessage,
            setChipActions,
            setLastSearchResults,
          });
          botResponseText = brt;
        }
        break;

      case 'show_more_photographers':
        {
          const { botResponseText: brt } = handleShowMorePhotographers({
            userContext: updatedUserContext,
            searchPhotographers,
            addMessage,
            setChipActions,
            setLastSearchResults,
          });
          botResponseText = brt;
        }
        break;

      case 'refine_search':
        {
          const { botResponseText: brt } = handleRefineSearch({
            userContext: updatedUserContext,
            setChipActions,
            addMessage,
            getBudgetChipsForType,
          });
          botResponseText = brt;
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
            applyChipActions([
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

          applyChipActions(actionChips);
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
      applyChipActions(getBudgetChipsForType(updatedUserContext.currentPhotographyType));
    } else if (!chipsUpdatedByIntent && identifiedIntent !== 'capture_location' && identifiedIntent !== 'submit_location') {
      // For fallback flows, try to extract inline actions so the ChipBar stays in sync
      // But don't override city chips that were already set
      console.log('[DEBUG] Extracting inline actions from:', botResponseText);
      const inlineActions = extractActionsFromMarkdown(botResponseText);
      console.log('[DEBUG] Extracted inline actions:', inlineActions);
      if (inlineActions.length > 0) {
        applyChipActions(inlineActions);
      }
    }

    setSuggestionBubbles([]);
    setUserContext(updatedUserContext);
    syncSessionContext(updatedUserContext);
    setIsLoading(false);
    setIsThinking(false);
  }, [isLoading, userContext, addMessage, processNaturalLanguage, onPhotographyRequest, setWorkflowState, lastSearchResults, messages]);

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
  }, [messages.length, userContext, addMessage]);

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
