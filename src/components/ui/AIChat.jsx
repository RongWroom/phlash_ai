// src/components/ui/AIChat.jsx
import React, { useState, useRef, useEffect } from 'react';
import Icon from '../AppIcon'; // Assuming AppIcon is correctly pathed
import useOpenAIChatConcierge from '../../hooks/useOpenAIChatConcierge';
import { motion } from 'framer-motion'; // For animations
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import { defaultSchema } from 'hast-util-sanitize';
import { analyticsService } from '../../services/analyticsService';

// Helper component to render message content with Markdown and action links
const RenderMessageContent = ({ content, onActionClick }) => {
  // Custom link renderer to handle action: links (render as buttons; prevent navigation)
  const linkRenderer = ({ href, children }) => {
    const hrefStr = String(href || '');
    const match = hrefStr.match(/action:([a-zA-Z0-9_]+)/);
    if (match) {
      const actionName = match[1];
      const onClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onActionClick(`action:${actionName}`);
      };
      return (
        <button type="button" onClick={onClick} className="text-cyan-600 hover:text-cyan-700 underline focus:outline-none font-medium hover:no-underline">
          {children}
        </button>
      );
    }
    // Regular links
    return (
      <a href={hrefStr} target="_blank" rel="noopener noreferrer" className="text-cyan-600 hover:text-cyan-700 underline">
        {children}
      </a>
    );
  };

  // Allow custom protocols like action: in links so we can intercept them as buttons
  const sanitizeSchema = {
    ...defaultSchema,
    attributes: {
      ...(defaultSchema.attributes || {}),
      a: [
        ...((defaultSchema.attributes && defaultSchema.attributes.a) || []),
        ['href', /^action:.*/], // allow action: links to pass through
      ],
    },
    protocols: {
      ...(defaultSchema.protocols || {}),
      href: [
        ...((defaultSchema.protocols && defaultSchema.protocols.href) || []),
        'action',
      ],
    },
  };

  const onContainerClick = (e) => {
    const anchor = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    const match = href.match(/action:([a-zA-Z0-9_]+)/);
    if (match) {
      e.preventDefault();
      e.stopPropagation();
      onActionClick(`action:${match[1]}`);
      return;
    }

    // Fallback: derive action from anchor text for known options if href is not external
    const isExternal = /^(https?:|mailto:|tel:)/i.test(href);
    if (!isExternal) {
      const label = (anchor.textContent || '').trim().toLowerCase();
      const labelToAction = {
        'change currency': 'set_currency',
        'weddings': 'ask_about_weddings',
        'wedding': 'ask_about_weddings',
        'portraits': 'ask_about_portraits',
        'portrait': 'ask_about_portraits',
        'headshots': 'ask_about_headshots',
        'headshot': 'ask_about_headshots',
        'events': 'ask_about_events',
        'event': 'ask_about_events',
        'commercial': 'ask_about_commercial',
      };
      const action = labelToAction[label];
      if (action) {
        e.preventDefault();
        e.stopPropagation();
        onActionClick(`action:${action}`);
        return;
      }
      // Prevent navigation for non-external links without action scheme
      if (href === '#' || href === '/' || href === '' ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  };

  return (
    <div onClick={onContainerClick}>
      <ReactMarkdown
        rehypePlugins={[[rehypeSanitize, { schema: sanitizeSchema }]]}
        components={{
          a: linkRenderer,
          // Style other elements to match design
          p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
          li: ({ children }) => <li className="ml-2">{children}</li>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

const AIChat = ({ isOpen, onClose, onPhotographyRequest }) => {
  console.log('[AIChat] Component rendering. isOpen:', isOpen);
  const [inputMessage, setInputMessage] = useState('');
  const [inputError, setInputError] = useState(null);
  const [connectionError, setConnectionError] = useState(false); // General connection error
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null); // For scrolling messages
  const hasInitializedRef = useRef(false);
  const inputRef = useRef(null);
  const lastImpressionMessageRef = useRef(null);

  const {
    messages,
    isLoading,
    error, // General error from the hook
    handleUserMessage,
    initializeConversationIfNeeded,
    initializationError, // Specific error during initialization
    suggestionBubbles,     // Legacy fallback
    chipActions,           // Structured actions from orchestrator
    handleSuggestionClick, // Added
    isThinking,            // Added to show thinking indicator
    workflowState,
    userContext,
  } = useOpenAIChatConcierge(onPhotographyRequest);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const awaitingEmail = Boolean(userContext?.awaitingEmail);
  const trimmedInput = inputMessage.trim();
  const isEmailValid = !awaitingEmail || emailRegex.test(trimmedInput);
  const displayError = initializationError || (connectionError && error);
  const canSend = Boolean(trimmedInput) && isEmailValid && !isLoading && !displayError;

  // Initialize conversation when the chat opens for the first time
  useEffect(() => {
    if (isOpen && !hasInitializedRef.current) {
      console.log('[AIChat] Initializing conversation');
      hasInitializedRef.current = true; // Set to true immediately
      if (typeof initializeConversationIfNeeded === 'function') {
        // Run async initialization without awaiting here to prevent blocking UI
        try {
          const maybePromise = initializeConversationIfNeeded();
          if (maybePromise && typeof maybePromise.catch === 'function') {
            maybePromise.catch(err => {
              console.error('Error during async initializeConversation:', err);
              // Error state is handled by initializationError from the hook
            });
          }
        } catch (err) {
          console.error('Error during sync initializeConversation:', err);
        }
      } else {
        console.error('[AIChat] initializeConversation is not a function. Hook might have failed.');
        // This case should ideally be covered by initializationError from the hook
      }
    }
  }, [isOpen, initializeConversationIfNeeded]);

  // Update general connection error state based on hook's error or initializationError
  useEffect(() => {
    if (initializationError) {
      setConnectionError(true); // Prioritize initialization error for display
    } else if (error) {
      setConnectionError(true); // Show general connection error if no init error
    } else {
      setConnectionError(false); // Clear connection error if no errors from hook
    }
  }, [error, initializationError]);

  // Reset initialization state when chat is closed
  useEffect(() => {
    if (!isOpen) {
      hasInitializedRef.current = false;
    }
  }, [isOpen]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, isThinking]); // Also scroll when loading/thinking starts/stops

  // Fire chip impression analytics once per assistant message
  useEffect(() => {
    const messageId = userContext?.lastBotMessageId;
    if (!messageId) return;
    // Prefer structured actions; if none, fall back to legacy suggestion bubbles
    const items = (chipActions && chipActions.length > 0)
      ? chipActions.map(a => ({ id: a.id, label: a.label, type: a.type, action: a.action }))
      : (suggestionBubbles || []).map((label, i) => ({ id: `legacy_${i}`, label, type: 'send_text' }));
    if (items.length === 0) return;
    if (lastImpressionMessageRef.current === messageId) return; // avoid duplicate impressions for same message
    lastImpressionMessageRef.current = messageId;
    analyticsService.trackEvent('chip_impression', {
      sessionId: userContext?.sessionId,
      lastBotMessageId: messageId,
      state: workflowState,
      actions: items,
      source: chipActions && chipActions.length > 0 ? 'chipActions' : 'suggestionBubbles'
    });
  }, [chipActions, suggestionBubbles, userContext?.lastBotMessageId, userContext?.sessionId, workflowState]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  const handleSubmit = async (e) => {
    console.log('[AIChat] handleSubmit triggered. inputMessage:', JSON.stringify(inputMessage), 'isLoading:', isLoading);
    e.preventDefault();
    if (!trimmedInput || isLoading) {
      console.log('[AIChat] handleSubmit: inputMessage is empty or isLoading is true. Returning.');
      return;
    }

    if (awaitingEmail && !emailRegex.test(trimmedInput)) {
      setInputError('Please enter a valid email address.');
      return;
    }

    const userMessageText = trimmedInput;
    console.log('[AIChat] handleSubmit: userMessageText to process:', JSON.stringify(userMessageText));
    setInputMessage('');
    setInputError(null);
    await handleUserMessage(userMessageText);
    setTimeout(scrollToBottom, 0); // Ensure scroll after state updates
  };

  const handleBubbleClick = async (suggestionText) => {
    if (isLoading) return;
    analyticsService.trackEvent('chip_click', {
      sessionId: userContext?.sessionId,
      lastBotMessageId: userContext?.lastBotMessageId,
      state: workflowState,
      actionId: `legacy_${suggestionText.toLowerCase().replace(/\s+/g,'_')}`,
      actionLabel: suggestionText,
      actionType: 'send_text',
      source: 'suggestionBubbles'
    });
    await handleSuggestionClick(suggestionText);
    setTimeout(scrollToBottom, 0); // Ensure scroll after state updates
     if (inputRef.current) {
      inputRef.current.focus(); // Re-focus input after bubble click
    }
    setInputError(null);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Preferred action handler for structured ChipBar actions
  const handleChipActionClick = async (action) => {
    if (isLoading || !action) return;
    try {
      // Track click before executing
      analyticsService.trackEvent('chip_click', {
        sessionId: userContext?.sessionId,
        lastBotMessageId: userContext?.lastBotMessageId,
        state: workflowState,
        actionId: action.id,
        actionLabel: action.label,
        actionType: action.type,
        source: 'chipActions'
      });
      if (action.type === 'open_url' && typeof action.action === 'string') {
        window.open(action.action, '_blank', 'noopener');
        return;
      }
      if (action.type === 'send_text') {
        await handleUserMessage(action.label);
      } else {
        // Check if action already has action: prefix to avoid double prefixing
        const actionText = action.action.startsWith('action:') ? action.action : `action:${action.action}`;
        await handleUserMessage(actionText);
      }
    } finally {
      setTimeout(scrollToBottom, 0);
      if (inputRef.current) inputRef.current.focus();
    }
  };

  if (!isOpen) return null;

  // Determine what error message to show
  const errorMessageContent = initializationError || (error || 'Unable to connect to AI services. Please check your connection and try again.');
  const errorTitle = initializationError ? 'Initialization Failed' : 'Connection Error';

  return (
    <motion.div
      className="fixed inset-0 bg-neutral-900/20 backdrop-blur-sm z-[1000] flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className="bg-neutral-50 rounded-2xl shadow-xl w-full max-w-lg h-[85vh] md:h-[80vh] flex flex-col overflow-hidden border border-neutral-200/70"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.2, delay: 0.1 }}
      >
        {/* Header */}
        <div className="bg-neutral-100 text-neutral-900 p-4 sm:p-5 flex items-center justify-between border-b border-neutral-200/80 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center shadow-sm">
              <Icon name="Sparkles" size={20} className="text-white" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-semibold">Phlash AI Concierge</h3>
              <p className="text-neutral-600 text-xs sm:text-sm">Your personal photography guide</p>
            </div>
          </div>
          <button
            onClick={onClose}
            title="Close chat"
            className="w-8 h-8 hover:bg-neutral-200/70 rounded-full flex items-center justify-center transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-1 focus:ring-offset-neutral-100"
          >
            <Icon name="X" size={18} className="text-neutral-500 hover:text-neutral-800" />
          </button>
        </div>

        {/* Messages Area */}
        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
          {messages
            .filter((m) => !(m.role === 'user' && typeof m.content === 'string' && m.content.startsWith('action:')))
            .map((message) => (
           <motion.div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div
                className={`max-w-[85%] sm:max-w-[80%] rounded-xl px-3.5 py-2.5 shadow-sm text-sm sm:text-base leading-relaxed ${
                  message.role === 'user'
                    ? 'bg-cyan-600 text-white rounded-br-none'
                    : message.isError
                    ? 'bg-red-100 text-red-700 border border-red-200 rounded-bl-none'
                    : 'bg-white text-neutral-800 border border-neutral-200/80 rounded-bl-none'
                }`}
              >
                <RenderMessageContent content={message.content} onActionClick={handleUserMessage} />
              </div>
            </motion.div>
          ))}
          {isThinking && (
             <motion.div
              className="flex justify-start"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="max-w-[85%] sm:max-w-[80%] rounded-xl px-3.5 py-2.5 shadow-sm bg-white text-neutral-800 border border-neutral-200/80 rounded-bl-none">
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <motion.div className="w-1.5 h-1.5 bg-neutral-400 rounded-full" animate={{ y: [0, -2, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
                    <motion.div className="w-1.5 h-1.5 bg-neutral-400 rounded-full" animate={{ y: [0, -2, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.1 }} />
                    <motion.div className="w-1.5 h-1.5 bg-neutral-400 rounded-full" animate={{ y: [0, -2, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
                  </div>
                  <span className="text-xs text-neutral-500">Phlash is thinking...</span>
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} /> {/* For auto-scrolling */}
        </div>

        {/* Error Display Area */}
        {displayError && (
          <div className="p-4 border-t border-neutral-200/80">
            <div className="flex flex-col items-center justify-center p-3 bg-red-50 rounded-lg border border-red-200/70 text-center">
              <Icon name="AlertTriangle" size={20} className="text-red-500 mb-1.5" />
              <h3 className="font-medium text-red-700 text-sm">{errorTitle}</h3>
              <p className="text-xs text-red-600 mt-0.5">{String(errorMessageContent)}</p>
              {initializationError && ( // Only show retry for initialization errors
                <button
                  onClick={() => {
                    hasInitializedRef.current = false; // Allow re-initialization attempt
                    if (typeof initializeConversationIfNeeded === 'function') {
                       initializeConversationIfNeeded().catch(err => console.error('Error on retry init:', err));
                    }
                  }}
                  className="mt-2 px-3 py-1.5 bg-red-600 text-white rounded-md text-xs hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 focus:ring-offset-red-50"
                >
                  Try Again
                </button>
              )}
            </div>
          </div>
        )}

        {/* ChipBar - prefers structured actions; falls back to legacy suggestionBubbles */}
        {chipActions && chipActions.length > 0 && !displayError && (
          <div className="px-4 pt-3 pb-1 border-t border-neutral-200/80">
            <div className="flex flex-wrap gap-2 justify-start" role="group" aria-label="Quick actions">
              {chipActions.map((act, index) => (
                <motion.button
                  key={act.id || `${act.action}-${index}`}
                  onClick={() => handleChipActionClick(act)}
                  className="text-xs sm:text-sm px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200/70 hover:border-cyan-300 rounded-full transition-all duration-200 ease-in-out text-cyan-700 hover:text-cyan-800 focus:outline-none focus:ring-1 focus:ring-cyan-500 shadow-xs hover:shadow-sm"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  disabled={isLoading}
                >
                  {act.label}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Legacy fallback bubbles (to be removed once ChipBar is fully adopted) */}
        {(!chipActions || chipActions.length === 0) && suggestionBubbles && suggestionBubbles.length > 0 && !displayError && (
          <div className="px-4 pt-3 pb-1 border-t border-neutral-200/80">
            <div className="flex flex-wrap gap-2 justify-start">
              {suggestionBubbles.map((suggestion, index) => (
                <motion.button
                  key={index}
                  onClick={() => handleBubbleClick(suggestion)}
                  className="text-xs sm:text-sm px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200/70 hover:border-cyan-300 rounded-full transition-all duration-200 ease-in-out text-cyan-700 hover:text-cyan-800 focus:outline-none focus:ring-1 focus:ring-cyan-500 shadow-xs hover:shadow-sm"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  disabled={isLoading}
                >
                  {suggestion}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className={`border-t border-neutral-200/80 p-4 ${displayError ? 'opacity-50 pointer-events-none' : ''}`}>
          <form onSubmit={handleSubmit} className="flex items-end space-x-2 sm:space-x-3">
            <textarea
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => {
                setInputMessage(e.target.value);
                // Auto-resize textarea
                e.target.style.height = 'auto';
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              onKeyPress={handleKeyPress}
              placeholder={isLoading ? "Phlash is thinking..." : awaitingEmail ? "Enter your email (e.g. name@example.com)" : "Type your message..."}
              className="flex-1 resize-none rounded-xl border border-neutral-300/80 px-3.5 py-2.5 pr-10 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-sm sm:text-base text-neutral-900 placeholder-neutral-400 transition-shadow duration-150 shadow-sm focus:shadow-md"
              rows={1}
              style={{ minHeight: '46px', maxHeight: '120px' }} // Adjusted minHeight for better padding
              disabled={isLoading || displayError}
              aria-label={awaitingEmail ? 'Email address' : 'Message input'}
              onFocus={() => setInputError(null)}
            />
            <motion.button
              type="submit"
              title="Send message"
              className={`p-2.5 rounded-xl text-white transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-neutral-50
                ${(canSend)
                  ? 'bg-cyan-600 hover:bg-cyan-700 shadow-md hover:shadow-lg'
                  : 'bg-neutral-300 cursor-not-allowed'
                }
                ${(!canSend && (isLoading || displayError)) ? 'opacity-70 cursor-wait' : ''}
              `}
              disabled={!canSend}
              whileHover={ canSend ? { scale: 1.05 } : {}}
              whileTap={ canSend ? { scale: 0.95 } : {}}
            >
              <Icon name="Send" size={20} />
            </motion.button>
          </form>
          {(awaitingEmail || inputError) && (
            <div className="mt-2 space-y-1">
              {awaitingEmail && (
                <p className="text-xs text-neutral-500">
                  I’ll send your tailored shortlist to this address and keep it private.
                </p>
              )}
              {inputError && (
                <p className="text-xs text-rose-500">{inputError}</p>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AIChat;
