// src/components/ui/Header.jsx
import React, { useState, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from 'components/AppIcon';
import AIChat from './AIChat';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const location = useLocation();

  const navigation = [
    { name: 'How It Works', href: '/how-it-works-ai-process-transparency' },
  ];

    const handleCloseChat = useCallback(() => {
    setShowAIChat(false);
  }, []);

  const handlePhotographyRequest = useCallback((message) => {
    // Do not close the chat automatically
    console.log("Header received photography request:", message);
    // You could navigate to the search with the message
    // navigate('/', { state: { searchPrompt: message } });
  }, []); // No dependencies needed now

  return (
    <>
      <header className="fixed top-0 left-0 right-0 bg-white border-b border-neutral-200 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-br from-primary to-primary-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                <Icon name="Camera" size={20} color="white" />
              </div>
              <div>
                <span className="text-xl lg:text-2xl font-headline font-bold text-primary-600">Phlash!</span>

              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`text-sm font-medium transition-colors duration-200 ${
                    location.pathname === item.href
                      ? 'text-cyan-600'
                      : 'text-neutral-600 hover:text-cyan-600'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center space-x-4">
              <button
                onClick={() => setShowAIChat(true)}
                className="px-6 py-2.5 bg-rose-400 hover:bg-rose-500 text-white rounded-md text-sm font-medium transition-colors duration-200 flex items-center space-x-2 group"
              >
                <Icon name="MessageCircle" size={18} color="white" className="group-hover:scale-110 transition-transform duration-200" />
                <span className="text-sm font-medium">AI Chat</span>
              </button>


            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden w-10 h-10 flex items-center justify-center text-text-secondary hover:text-primary transition-colors duration-200"
            >
              <Icon name={isMobileMenuOpen ? "X" : "Menu"} size={20} />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-neutral-200">
            <div className="px-4 py-6 space-y-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block text-base font-medium transition-colors duration-200 ${
                    location.pathname === item.href
                      ? 'text-cyan-600'
                      : 'text-neutral-600 hover:text-cyan-600'
                  }`}
                >
                  {item.name}
                </Link>
              ))}

              <div className="pt-4 border-t border-surface-200 space-y-3">
                <button
                  onClick={() => {
                    setShowAIChat(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full px-6 py-3 bg-rose-400 hover:bg-rose-500 text-white rounded-md font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                >
                  <Icon name="MessageCircle" size={18} color="white" />
                  <span className="font-medium">AI Chat</span>
                </button>


              </div>
            </div>
          </div>
        )}
      </header>

      {/* AI Chat Modal */}
      <AIChat
        isOpen={showAIChat}
        onClose={handleCloseChat}
        onPhotographyRequest={handlePhotographyRequest}
      />
    </>
  );
};

export default Header;
