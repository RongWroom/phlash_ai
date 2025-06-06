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
  
  // Add a message to the conversation history
  const addMessage = useCallback((role, content) => {
    const newMessage = {
      id: uuidv4(),
      role,
      content,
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
    setInitializationError(null); // Also clear initialization error on reset
  }, [setMessages, setCollectedData, setAwaitingConfirmation, setIsBudgetSet, setError, setInitializationError]);
  
  // Handle user confirmation
  const handleConfirmation = useCallback(async (isConfirmed) => {
    setAwaitingConfirmation(false);

    if (isConfirmed) {
      addMessage('user', 'Yes, I confirm these details are correct.');
      addMessage('assistant', 'Great! Your details have been confirmed and the request will be processed.');
      // TODO: Potentially add a slight delay here before calling onPhotographyRequest and reset if needed for UX
      if (onPhotographyRequest) {
        onPhotographyRequest(collectedData);
      }
      resetConversation(); // Reset after successful confirmation and data pass-off
    } else {
      addMessage('user', 'No, I need to make changes to the details.');
      addMessage('assistant', "Okay, what would you like to change?");
      // Do not reset here, allow user to provide changes.
    }
  }, [addMessage, collectedData, onPhotographyRequest, resetConversation, setAwaitingConfirmation]);
  
  // Process user's response and get AI response
  const processUserResponse = useCallback(async (userMessage) => {
    try {
      // Add user message to conversation
      addMessage('user', userMessage);
      
      // Handle confirmation if awaiting
      if (awaitingConfirmation) {
        const affirmativeResponses = ['yes', 'yeah', 'yep', 'correct', 'confirm', 'ok', 'okay', 'sounds good', 'looks good', 'proceed', 'i confirm', "i'm okay"];
        const negativeResponses = ['no', 'nope', 'wrong', 'change', 'need to change', 'adjust', 'cancel'];
        const lowerUserMessage = userMessage.toLowerCase().trim();

        if (affirmativeResponses.some(res => lowerUserMessage.startsWith(res))) {
          await handleConfirmation(true);
          return; // Stop further processing
        } else if (negativeResponses.some(res => lowerUserMessage.startsWith(res))) {
          await handleConfirmation(false);
          return; // Stop further processing
        }
        // If not a clear yes/no, let AI handle it.
      }

      // Set loading state
      setIsLoading(true);
      setError(null);
      
      // Prepare conversation history for API
      const conversationHistoryForAPI = messages.map(({ role, content }) => ({
        role,
        content,
      }));
      
      // Add the new user message
      conversationHistoryForAPI.push({
        role: 'user',
        content: userMessage,
      });
      
      // Call the backend API for chat completion
      const response = await apiClient.post('/api/openai/chat-completion', {
        messages: conversationHistoryForAPI,
      });
      
      const responseMessage = response.data.choices[0].message;
      
      // Handle tool calls if present
      if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
        // Add assistant message to conversation
        addMessage('assistant', responseMessage.content || '');
        
        const toolCallOutputs = [];
        
        // Process each tool call
        for (const toolCall of responseMessage.tool_calls) {
          const toolCallId = toolCall.id;
          const functionName = toolCall.function.name;
          const functionArgs = JSON.parse(toolCall.function.arguments);
          
          let toolResult = null;
          
          if (functionName === 'submitPhotographyProjectDetails') {
            // User data collection complete, update collected data
            setCollectedData(functionArgs);
            setAwaitingConfirmation(true);
            
            // Call backend to perform budget calculation
            const budgetResponse = await apiClient.post('/api/openai/calculate-budget', {
              projectDetails: functionArgs,
            });
            
            toolResult = budgetResponse.data;
            setIsBudgetSet(true);
          } else if (functionName === 'recalculateBudget') {
            // Budget recalculation requested
            const budgetResponse = await apiClient.post('/api/openai/calculate-budget', {
              projectDetails: collectedData,
            });
            
            toolResult = budgetResponse.data;
            setCollectedData(prevData => ({ ...prevData, ...functionArgs }));
          } else if (functionName === 'requestConfirmation') {
            // Await user confirmation for collected data
            setAwaitingConfirmation(true);
            toolResult = { confirmed: false, message: 'Awaiting user confirmation' };
          }
          
          // Add tool result to outputs if we got one
          if (toolResult) {
            toolCallOutputs.push({
              role: 'tool',
              tool_call_id: toolCallId,
              content: JSON.stringify(toolResult),
            });
          }
        }
        
        // If we have tool outputs, send them back to the AI for a follow-up response
        if (toolCallOutputs.length > 0) {
          // Build the conversation history with tool calls and outputs
          const toolResponseForAPI = [
            ...conversationHistoryForAPI,
            {
              role: 'assistant',
              content: responseMessage.content || '',
              tool_calls: responseMessage.tool_calls,
            },
            ...toolCallOutputs,
          ];
          
          // Get second AI response after tool call
          const secondResponse = await apiClient.post('/api/openai/chat-completion', {
            messages: toolResponseForAPI,
          });
          
          const secondResponseMessage = secondResponse.data.choices[0].message;
          
          // Add the second AI response to conversation
          addMessage('assistant', secondResponseMessage.content || '');
        }
      } else {
        // Regular assistant message without tool calls
        addMessage('assistant', responseMessage.content || '');
      }
    } catch (err) {
      console.error('Error processing user response:', err);
      setError(err.message || 'Failed to process your message');
      
      // Generate a fallback summary if possible
      if (collectedData && Object.keys(collectedData).length > 0) {
        try {
          const summaryResponse = await apiClient.post('/api/openai/generate-summary', {
            projectDetails: collectedData,
          });
          
          addMessage('assistant', summaryResponse.data.summary);
        } catch (summaryErr) {
          console.error('Failed to generate fallback summary:', summaryErr);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [messages, collectedData, addMessage, awaitingConfirmation, handleConfirmation]);
  
  // Initialize the conversation with AI
  const initializeConversation = useCallback(async () => {
    setError(null); // Clear any previous general error
    setInitializationError(null); // Clear any previous initialization error
    setIsLoading(true);
    
    try {
      const response = await apiClient.post('/api/openai/chat-completion', {
        messages: [{ role: 'user', content: 'Hi, I need help with photography.' }],
      });
      
      const message = response.data.choices[0].message;
      addMessage('assistant', message.content || '');
    } catch (err) {
      console.error('Failed to initialize conversation:', err);
      setError(err.message || 'Failed to start conversation'); // Keep general error for logging or other UI
      setInitializationError('Failed to initialize. Please check connection or try again.'); // Set specific initialization error
    } finally {
      setIsLoading(false);
    }
  }, [addMessage, setIsLoading, setError, setInitializationError]);
  
  return {
    messages,
    isLoading,
    error,
    collectedData,
    awaitingConfirmation,
    isBudgetSet,
    processUserResponse,
    initializeConversation,
    handleConfirmation,
    resetConversation,
    initializationError,
  };
};

export default useOpenAIChatConcierge;
