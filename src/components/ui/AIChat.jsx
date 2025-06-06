// src/components/ui/AIChat.jsx
import React, { useState, useRef, useEffect } from 'react';
import Icon from '../AppIcon';
import useOpenAIChatConcierge from '../../hooks/useOpenAIChatConcierge';

const AIChat = ({ isOpen, onClose, onPhotographyRequest }) => {
  console.log('[AIChat] Component rendering. isOpen:', isOpen);
  const [inputMessage, setInputMessage] = useState('');
  const [connectionError, setConnectionError] = useState(false);
  const messagesEndRef = useRef(null);
  const hasInitializedRef = useRef(false);
  const inputRef = useRef(null);

  const { 
    messages, 
    isLoading, 
    error,
    processUserResponse, 
    initializeConversation, 
    initializationError, // Added
  } = useOpenAIChatConcierge(onPhotographyRequest);

  // Initialize conversation when the chat opens
  useEffect(() => {
    if (isOpen && !hasInitializedRef.current) {
      console.log('[AIChat] Initializing conversation');
      hasInitializedRef.current = true;
      if (typeof initializeConversation === 'function') {
        setTimeout(() => {
          initializeConversation()
            .catch(err => {
              console.error('Error calling initializeConversation:', err);
            });
        }, 0);
      } else {
        console.error('[AIChat] initializeConversation is not a function. Hook might have failed.');
        setConnectionError(true); // Indicate an error state
      }
    }
  }, [isOpen, initializeConversation]);
  
  // Update connection error state when error changes
  useEffect(() => {
    // If there's a general error from the hook, and no specific initialization error is active,
    // then set the generic connectionError state.
    if (error && !initializationError) {
      setConnectionError(true);
    } else if (!error) {
      // Clear generic connection error if general error is cleared and no init error
      setConnectionError(false);
    }
    // If initializationError is set, it takes precedence for UI display.
  }, [error, initializationError]);

  // Reset initialization state when chat is closed
  useEffect(() => {
    if (!isOpen) {
      hasInitializedRef.current = false;
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const userMessageText = inputMessage.trim();
    setInputMessage('');

    // The new hook handles the entire conversation flow including when to call onPhotographyRequest
    await processUserResponse(userMessageText);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-neutral-900/10 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-neutral-50 rounded-2xl shadow-lg w-full max-w-2xl h-[80vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-neutral-100 text-neutral-900 p-6 flex items-center justify-between border-b border-neutral-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-cyan-100 rounded-full flex items-center justify-center">
              <Icon name="Bot" size={24} className="text-cyan-700" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Phlash AI</h3>
              <p className="text-neutral-600 text-sm">Your photography expert</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 hover:bg-neutral-200 rounded-full flex items-center justify-center transition-colors duration-200"
          >
            <Icon name="X" size={20} className="text-neutral-600 hover:text-neutral-900" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4" ref={messagesEndRef}>
          {/* Empty State */}
          {messages.length === 0 && !isLoading && !connectionError && (
            <div className="flex flex-col items-center justify-center h-full text-center py-8">
              <div className="bg-blue-50 rounded-full p-4 mb-4">
                <Icon name="Camera" size={28} className="text-blue-500" />
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-1">AI Photography Assistant</h3>
              <p className="text-sm text-gray-600 max-w-xs">
                I can help you find the perfect photographer based on your event type, style preferences, and budget.
              </p>
            </div>
          )}
          {messages?.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user' ? 'bg-cyan-600 text-white'
                    : message.isError
                    ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-white text-neutral-900'
                }`}
              >
                {message.isStreaming && (
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-cyan-600/60 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-2 h-2 bg-cyan-600/60 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-2 h-2 bg-cyan-600/60 rounded-full animate-bounce"></div>
                    </div>
                    <span className="text-xs text-neutral-500">AI is typing...</span>
                  </div>
                )}
                {message.role === 'assistant' && message.content && message.content.includes('•') ? (
                  <ul className="list-disc pl-5 space-y-1">
                    {message.content.split('\n').map((line, idx) => (
                      <li key={idx}>
                        {line.trim().startsWith('•') ? line.replace(/^•\s*/, '') : line}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-neutral-200 p-6">
          <form onSubmit={handleSubmit} className="flex space-x-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me about photographers, pricing, availability..."
                className="w-full resize-none rounded-xl border border-neutral-300 px-4 py-3 pr-12 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-sm text-neutral-900"
                rows={1}
                style={{ minHeight: '44px', maxHeight: '120px' }}
                disabled={isLoading}
              />
              {isLoading && (
                <div className="absolute right-3 top-3">
                  <div className="w-5 h-5 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
                </div>
              )}
              {(initializationError || connectionError) && (
                <div className="flex flex-col items-center justify-center p-4 my-4 bg-red-50 rounded-lg border border-red-200">
                  <Icon name="WifiOff" size={24} className="text-red-500 mb-2" />
                  <h3 className="font-medium text-red-800">{initializationError ? 'Initialization Failed' : 'Connection Error'}</h3>
                  <p className="text-center text-sm text-red-600 mt-1">
                    {initializationError || 'Unable to connect to AI services. Please make sure the backend server is running at http://localhost:3001'}
                  </p>
                  <button 
                    onClick={() => {
                      // No need to setConnectionError(false) here, as errors are now managed by the hook more directly
                      // and useEffect for [error, initializationError] will handle it.
                      hasInitializedRef.current = false; // Allow re-initialization attempt
                      initializeConversation();
                    }}
                    className="mt-3 px-4 py-2 bg-primary text-white rounded-md text-sm flex items-center gap-1 hover:bg-primary-600 transition-colors"
                  >
                    <Icon name="RefreshCw" size={14} />
                    Try Again
                  </button>
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="w-11 h-11 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-all duration-200"
            >
              <Icon name="Send" size={18} color="white" />
            </button>
          </form>

          <div className="flex items-center justify-center mt-3 text-xs text-neutral-400">
            <Icon name="Shield" size={12} className="mr-1 text-neutral-400" />
            <span>Secure • AI-powered • Human photographers available 24/7</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
