// src/hooks/useAIChat.js
import { useState, useCallback } from 'react';
import { handleCustomerChat, handleStreamingChat } from '../services/photographerAI';

export const useAIChat = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  const sendMessage = useCallback(async (userMessage, useStreaming = false) => {
    if (!userMessage?.trim()) return;

    // Add user message
    const newUserMessage = {
      id: Date.now(),
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      if (useStreaming) {
        setIsStreaming(true);
        let streamingContent = '';
        
        // Add placeholder for AI message
        const aiMessageId = Date.now() + 1;
        setMessages(prev => [...prev, {
          id: aiMessageId,
          role: 'assistant',
          content: '',
          timestamp: new Date().toISOString(),
          isStreaming: true
        }]);

        await handleStreamingChat(
          userMessage,
          conversationHistory,
          (chunk) => {
            streamingContent += chunk;
            setMessages(prev => prev.map(msg => 
              msg.id === aiMessageId 
                ? { ...msg, content: streamingContent }
                : msg
            ));
          }
        );

        // Mark streaming as complete
        setMessages(prev => prev.map(msg => 
          msg.id === aiMessageId 
            ? { ...msg, isStreaming: false }
            : msg
        ));
        
        setIsStreaming(false);
      } else {
        const aiResponse = await handleCustomerChat(userMessage, conversationHistory);
        
        const aiMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content: aiResponse,
          timestamp: new Date().toISOString()
        };

        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'I apologize, but I\'m experiencing technical difficulties. Please try again in a moment.',
        timestamp: new Date().toISOString(),
        isError: true
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [messages]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const addWelcomeMessage = useCallback(() => {
    const welcomeMessage = {
      id: Date.now(),
      role: 'assistant',
      content: 'Welcome to Phlash AI! I\'m your personal photography concierge. Tell me about your photography needs and I\'ll help you find the perfect photographer for your vision.',
      timestamp: new Date().toISOString(),
      isWelcome: true
    };
    
    setMessages([welcomeMessage]);
  }, []);

  return {
    messages,
    isLoading,
    isStreaming,
    sendMessage,
    clearMessages,
    addWelcomeMessage
  };
};

export default useAIChat;