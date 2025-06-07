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

  // Process user's response and get AI response
  const processUserResponse = useCallback(async (userMessage) => {
    if (!userMessage || !userMessage.trim()) {
      return;
    }

    addMessage('user', userMessage.trim());
    setSuggestionBubbles([]); // Clear any existing suggestions when user sends a new message

    if (awaitingConfirmation) {
      const affirmativeResponses = ['yes', 'yeah', 'yep', 'correct', 'confirm', 'ok', 'okay', 'sounds good', 'looks good', 'proceed', 'i confirm', "i'm okay"];
      const negativeResponses = ['no', 'nope', 'wrong', 'change', 'need to change', 'adjust', 'cancel'];
      const lowerUserMessage = userMessage.toLowerCase().trim();

      if (affirmativeResponses.some(res => lowerUserMessage.startsWith(res))) {
        await handleConfirmation(true);
        return;
      } else if (negativeResponses.some(res => lowerUserMessage.startsWith(res))) {
        await handleConfirmation(false);
        return;
      }
    }

    setIsLoading(true);
    setIsThinking(true);
    setError(null);

    try {
      const conversationHistoryForAPI = messages.map(({ role, content }) => ({
        role,
        content,
      }));

      conversationHistoryForAPI.push({
        role: 'user',
        content: userMessage,
      });

      const minDelay = 1000;
      const maxDelay = 2000;
      const delay = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;
      await new Promise(resolve => setTimeout(resolve, delay));

      const response = await apiClient.post('/api/openai/chat-completion', {
        messages: conversationHistoryForAPI,
      });

      const responseMessage = response.data.choices[0].message;

      if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
        const aiMsg = addMessage('assistant', responseMessage.content || '');
        // Generate suggestions based on AI response (even if there are tool calls)
        if (aiMsg && aiMsg.content) {
          const aiMessageContent = aiMsg.content.toLowerCase();
          let newSuggestions = [];
          if (aiMessageContent.includes("what type of headshots")) {
            newSuggestions = ["Actor Headshots", "Corporate Headshots", "Musician Headshots", "Model Portfolio"];
          } else if (aiMessageContent.includes("what is your budget")) {
            newSuggestions = ["Under £200", "£200 - £500", "£500 - £1000", "Over £1000"];
          } else if (aiMessageContent.includes("confirm these details")) {
            newSuggestions = ["Yes, confirm", "No, make changes"];
          }
          setSuggestionBubbles(newSuggestions);
        }

        const toolCallOutputs = [];
        for (const toolCall of responseMessage.tool_calls) {
          const toolCallId = toolCall.id;
          const functionName = toolCall.function.name;
          const functionArgs = JSON.parse(toolCall.function.arguments);
          let toolResult = null;

          if (functionName === 'submitPhotographyProjectDetails') {
            setCollectedData(functionArgs);
            setAwaitingConfirmation(true);
            const budgetResponse = await apiClient.post('/api/openai/calculate-budget', {
              data: { collectedData: functionArgs },
            });
            toolResult = budgetResponse.data;
            setIsBudgetSet(true);
          } else if (functionName === 'recalculateBudget') {
            const budgetResponse = await apiClient.post('/api/openai/calculate-budget', {
              data: { collectedData: collectedData },
            });
            toolResult = budgetResponse.data;
            setCollectedData(prevData => ({ ...prevData, ...functionArgs }));
          } else if (functionName === 'requestConfirmation') {
            setAwaitingConfirmation(true);
            toolResult = { confirmed: false, message: 'Awaiting user confirmation' };
          }

          if (toolResult) {
            toolCallOutputs.push({
              role: 'tool',
              tool_call_id: toolCallId,
              content: JSON.stringify(toolResult),
            });
          }
        }

        if (toolCallOutputs.length > 0) {
          const toolResponseForAPI = [
            ...conversationHistoryForAPI,
            { role: 'assistant', content: responseMessage.content, tool_calls: responseMessage.tool_calls },
            ...toolCallOutputs,
          ];
          const finalResponse = await apiClient.post('/api/openai/chat-completion', {
            messages: toolResponseForAPI,
          });
          const finalResponseMessage = finalResponse.data.choices[0].message;
          const finalAiMsg = addMessage('assistant', finalResponseMessage.content || '');
          // Generate suggestions based on final AI response
          if (finalAiMsg && finalAiMsg.content) {
            const aiMessageContent = finalAiMsg.content.toLowerCase();
            let newSuggestions = [];
            if (aiMessageContent.includes("what type of headshots")) {
              newSuggestions = ["Actor Headshots", "Corporate Headshots", "Musician Headshots", "Model Portfolio"];
            } else if (aiMessageContent.includes("what is your budget")) {
              newSuggestions = ["Under £200", "£200 - £500", "£500 - £1000", "Over £1000"];
            } else if (aiMessageContent.includes("confirm these details")) {
              newSuggestions = ["Yes, confirm", "No, make changes"];
            } else if (aiMessageContent.includes("anything else i can help")) {
              newSuggestions = ["No, that's all thanks!", "Yes, one more thing..."];
            }
            setSuggestionBubbles(newSuggestions);
          }
        }
      } else {
        const simpleAiMsg = addMessage('assistant', responseMessage.content || '');
        // Generate suggestions based on simple AI response
        if (simpleAiMsg && simpleAiMsg.content) {
          const aiMessageContent = simpleAiMsg.content.toLowerCase();
          let newSuggestions = [];
          if (aiMessageContent.includes("what type of headshots")) {
            newSuggestions = ["Actor Headshots", "Corporate Headshots", "Musician Headshots", "Model Portfolio"];
          } else if (aiMessageContent.includes("what is your budget")) {
            newSuggestions = ["Under £200", "£200 - £500", "£500 - £1000", "Over £1000"];
          } else if (aiMessageContent.includes("confirm these details")) {
            newSuggestions = ["Yes, confirm", "No, make changes"];
          } else if (aiMessageContent.includes("anything else i can help")) {
            newSuggestions = ["No, that's all thanks!", "Yes, one more thing..."];
          }
          setSuggestionBubbles(newSuggestions);
        }
      }
    } catch (err) {
      console.error('Error processing user response:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to get response from AI.';
      setError(errorMessage);
      addMessage('assistant', `Sorry, I encountered an error: ${errorMessage}`);
      setSuggestionBubbles([]); // Clear suggestions on error
    } finally {
      setIsLoading(false);
      setIsThinking(false);
    }
  }, [messages, addMessage, collectedData, awaitingConfirmation, handleConfirmation]);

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
  };
};

export default useOpenAIChatConcierge;
