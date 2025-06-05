// src/components/ui/AIChat.jsx
import React, { useState, useRef, useEffect } from 'react';
import Icon from '../AppIcon';
import { useAIChat } from '../../hooks/useAIChat';

const AIChat = ({ isOpen, onClose, onPhotographyRequest }) => {
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  
  const { messages, isLoading, isStreaming, sendMessage, addWelcomeMessage } = useAIChat();

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      addWelcomeMessage();
    }
  }, [isOpen, messages.length, addWelcomeMessage]);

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

    const message = inputMessage.trim();
    setInputMessage('');
    
    // Check if this looks like a photography request
    const isPhotographyRequest = message.toLowerCase().includes('photographer') || 
                                message.toLowerCase().includes('photo') ||
                                message.toLowerCase().includes('shoot') ||
                                message.toLowerCase().includes('session');
    
    await sendMessage(message, true); // Use streaming for better UX
    
    // If it's a photography request, offer to find photographers
    if (isPhotographyRequest && onPhotographyRequest) {
      setTimeout(() => {
        onPhotographyRequest(message);
      }, 1000);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl h-[80vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary-600 text-white p-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Icon name="Bot" size={24} color="white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Phlash AI Concierge</h3>
              <p className="text-white/80 text-sm">Your photography expert</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors duration-200"
          >
            <Icon name="X" size={20} color="white" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages?.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user' ?'bg-primary text-white'
                    : message.isError
                    ? 'bg-red-50 text-red-700 border border-red-200' :'bg-surface-100 text-text-primary'
                }`}
              >
                {message.isStreaming && (
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce"></div>
                    </div>
                    <span className="text-xs text-text-tertiary">AI is typing...</span>
                  </div>
                )}
                <p className="whitespace-pre-wrap">{message.content}</p>
                {message.role === 'assistant' && !message.isStreaming && (
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-200">
                    <span className="text-xs text-text-tertiary">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-surface-200 p-6">
          <form onSubmit={handleSubmit} className="flex space-x-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me about photographers, pricing, availability..."
                className="w-full resize-none rounded-xl border border-surface-300 px-4 py-3 pr-12 focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                rows={1}
                style={{ minHeight: '44px', maxHeight: '120px' }}
                disabled={isLoading}
              />
              {isLoading && (
                <div className="absolute right-3 top-3">
                  <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="w-11 h-11 bg-primary hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-all duration-200"
            >
              <Icon name="Send" size={18} color="white" />
            </button>
          </form>
          
          <div className="flex items-center justify-center mt-3 text-xs text-text-tertiary">
            <Icon name="Shield" size={12} className="mr-1" />
            <span>Secure • AI-powered • Human photographers available 24/7</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;