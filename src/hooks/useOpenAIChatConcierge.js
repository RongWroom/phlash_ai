// src/hooks/useOpenAIChatConcierge.js
import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';

// Configure API client
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * React hook to handle conversations with AI chat concierge via backend API
 * All OpenAI API calls and sensitive business logic have been moved to the backend
 */
const useOpenAIChatConcierge = (onPhotographyRequest) => {
  // Conversation state
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [initializationError, setInitializationError] = useState(null);

  // Data collection state
  const [collectedData, setCollectedData] = useState({});
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const [isBudgetSet, setIsBudgetSet] = useState(false);
  const [isThinking, setIsThinking] = useState(false); // New state for thinking animation
  const [suggestionBubbles, setSuggestionBubbles] = useState([]); // Added for suggestion bubbles

  // Add a message to the conversation history
  const addMessage = useCallback((role, content) => {
    if (!content || typeof content !== 'string' || !content.trim()) {
      console.warn('Attempted to add empty message, skipping');
      return null;
    }

    const newMessage = {
      id: uuidv4(),
      role,
      content: content.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prevMessages) => [...prevMessages, newMessage]);
    return newMessage;
  }, []);

  // Reset conversation state
  const resetConversation = useCallback(() => {
    setMessages([]);
    setCollectedData({});
    setAwaitingConfirmation(false);
    setIsBudgetSet(false);
    setError(null);
    setInitializationError(null);
    setSuggestionBubbles([]); // Clear suggestions on reset
  }, [setMessages, setCollectedData, setAwaitingConfirmation, setIsBudgetSet, setError, setInitializationError, setSuggestionBubbles]);

  // Handle user confirmation
  const handleConfirmation = useCallback(async (isConfirmed) => {
    setAwaitingConfirmation(false);

    if (isConfirmed) {
      addMessage('user', 'Yes, I confirm these details are correct.');
      addMessage('assistant', 'Great! Your request has been submitted. Is there anything else I can help you with?');

      if (onPhotographyRequest) {
        onPhotographyRequest(collectedData);
      }

      setCollectedData({});
      setIsBudgetSet(false);
    } else {
      addMessage('user', 'No, I need to make changes to the details.');
      addMessage('assistant', 'Okay, what would you like to change?');
    }
  }, [addMessage, collectedData, onPhotographyRequest]);

  // Fetch AI response from backend
  const fetchAIResponse = useCallback(async (userMessage) => {
    const response = await apiClient.post('/api/openai/chat-completion', {
      messages: [
        {
          role: 'user',
          content: userMessage,
        },
      ],
    });
    return response.data.choices[0].message.content;
  }, []);

  // Submit collected data as a photography request
  const submitPhotographyRequest = useCallback(() => {
    if (onPhotographyRequest) {
      onPhotographyRequest(collectedData);
      // Add a closing statement to the chat
      addMessage('assistant', "Your photography project request has been successfully submitted. A Phlash! agent will review your details and reach out to you shortly with further information and to assist you with booking your headshots session. If you have any other questions or need assistance in the meantime, feel free to ask.");
    }
    setAwaitingConfirmation(false);
  }, [collectedData, onPhotographyRequest, addMessage]);

  // Process user response through conversation flow
  const processUserResponse = useCallback(async (userResponseText) => {
    if (isLoading || !userResponseText.trim()) return;

    setIsLoading(true);
    setIsThinking(true); // Show thinking animation
    setError(null);

    try {
      // Add user message to conversation
      addMessage('user', userResponseText);

      // If awaiting confirmation, handle the user's response to the confirmation prompt
      if (awaitingConfirmation) {
        if (userResponseText.toLowerCase().includes('yes') || userResponseText.toLowerCase().includes('proceed')) {
          submitPhotographyRequest();
        } else if (userResponseText.toLowerCase().includes('no')) {
          addMessage('assistant', "I understand you don't wish to proceed with the current budget. Let's discuss further to adjust the budget or other details to better suit your needs. What are your thoughts on the budget range?");
          setAwaitingConfirmation(false);
        } else {
          addMessage('assistant', "I'm not sure if you meant to confirm or decline. Could you please clarify with a 'yes' or 'no' response regarding the budget range?");
        }
        setIsLoading(false);
        setIsThinking(false);
        return;
      }

      // Check for budget information in the response
      const budgetMatch = userResponseText.match(/£\s*(\d+)(?:\s*-\s*£?\s*(\d+))?/i) ||
        userResponseText.match(/(\d+)\s*(?:pounds|GBP)/i);

      // If user explicitly mentions a budget, capture it
      if (budgetMatch) {
        const lowRange = budgetMatch[1];
        const highRange = budgetMatch[2] || parseInt(lowRange) + 50;
        const budgetText = `£${lowRange}${budgetMatch[2] ? `-£${highRange}` : ''}`;
        setCollectedData((prev) => ({ ...prev, budget: budgetText }));
        setIsBudgetSet(true);
        addMessage('assistant', `Thank you for providing your budget of ${budgetText}. I've noted this down. Let's proceed with the next steps.`);
      }
      // Detect if we have enough information about project type before discussing budget
      else if (!isBudgetSet &&
        (userResponseText.toLowerCase().includes('wedding') ||
          userResponseText.toLowerCase().includes('corporate') ||
          userResponseText.toLowerCase().includes('headshots') ||
          userResponseText.toLowerCase().includes('portrait') ||
          userResponseText.toLowerCase().includes('event'))) {
        // Now we have enough context about the project type to suggest a budget
        let budgetSuggestion = '£120-£156'; // Default for general photography
        if (userResponseText.toLowerCase().includes('wedding')) {
          budgetSuggestion = '£1500-£2500'; // Higher range for weddings
        } else if (userResponseText.toLowerCase().includes('corporate') || userResponseText.toLowerCase().includes('headshots')) {
          budgetSuggestion = '£60-£100 per team member'; // Moderate range for corporate/headshots
        } else if (userResponseText.toLowerCase().includes('event')) {
          budgetSuggestion = '£400-£800'; // Mid-range for event photography
        }

        // Save the project type to collected data
        let projectType = '';
        if (userResponseText.toLowerCase().includes('wedding')) projectType = 'wedding';
        else if (userResponseText.toLowerCase().includes('corporate')) projectType = 'corporate headshots';
        else if (userResponseText.toLowerCase().includes('headshots')) projectType = 'headshots';
        else if (userResponseText.toLowerCase().includes('portrait')) projectType = 'portrait';
        else if (userResponseText.toLowerCase().includes('event')) projectType = 'event';

        if (projectType) {
          setCollectedData((prev) => ({ ...prev, projectType }));
        }

        addMessage('assistant', `Based on the details provided, the estimated budget for your ${projectType || 'photography'} is between ${budgetSuggestion}. Would you like to proceed with this budget range, or do you have a different budget in mind?`);
        setAwaitingConfirmation(true);
      }
      // If we don't have enough info yet
      else if (messages.length <= 2) { // First or second message exchange
        // Initial greeting or follow-up question to gather more information
        const aiResponse = await fetchAIResponse(
          "The user has just started the conversation and hasn't provided specific photography requirements yet. Ask them about their photography needs in a friendly, conversational way. DO NOT discuss budget yet."
        );
        addMessage('assistant', aiResponse || "Tell me more about what type of photography service you're looking for, and I'll help find the perfect photographer for your needs.");
      } else {
        // Default AI response logic if no specific handling is needed
        const aiResponse = await fetchAIResponse(userResponseText);
        if (aiResponse) {
          addMessage('assistant', aiResponse);
        }
      }
    } catch (err) {
      console.error('Error processing user response:', err);
      setError('Failed to process your message. Please try again.');
      addMessage('assistant', "I'm sorry, I encountered an issue. Could you please repeat your last message?");
    } finally {
      setIsLoading(false);
      setIsThinking(false); // Hide thinking animation
    }
  }, [isLoading, awaitingConfirmation, isBudgetSet, addMessage, fetchAIResponse, submitPhotographyRequest, messages.length]);

  // This function might be used in the future but is not currently used
  // const setSuggestion = useCallback((suggestions) => {
  //   setSuggestionBubbles(suggestions);
  // }, []);

  // Handle suggestion bubble click
  const handleSuggestionClick = useCallback(async (suggestionText) => {
    if (!suggestionText || !suggestionText.trim() || isLoading) return;
    // processUserResponse will add the message and clear suggestions.
    await processUserResponse(suggestionText);
  }, [processUserResponse, isLoading]);

  // Initialize conversation (if needed)
  const initializeConversationIfNeeded = useCallback(async () => {
    setInitializationError(null); // Clear previous init error
    if (messages.length === 0) { // Only initialize if no messages exist
      setIsLoading(true);
      setIsThinking(true); // Show thinking animation during init
      try {
        // Call the backend API for initial greeting
        const response = await apiClient.post('/api/openai/initialize-chat');
        const initialMessage = response.data.choices[0].message.content;
        addMessage('assistant', initialMessage);
      } catch (err) {
        console.error('Error initializing conversation:', err);
        const initErrorMessage = err.response?.data?.error || err.message || 'Failed to initialize conversation.';
        setInitializationError(initErrorMessage); // Set specific initialization error
        // Do not add an assistant message here, error will be displayed in UI
      } finally {
        setIsLoading(false);
        setIsThinking(false); // Stop thinking animation
      }
    }
  }, [addMessage, messages.length]);

  return {
    messages,
    isLoading,
    error,
    isBudgetSet,
    isThinking, // Added
    suggestionBubbles, // Added
    processUserResponse,
    handleConfirmation,
    handleSuggestionClick, // Added
    resetConversation,
    initializeConversation: initializeConversationIfNeeded, // Expose the wrapped version
    initializationError, // Added
    submitPhotographyRequest // Added
  };
};

export default useOpenAIChatConcierge;
