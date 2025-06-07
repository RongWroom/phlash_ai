import React, { useState, useCallback } from 'react';

import HeroSection from './components/HeroSection';
import FeaturesSection from './components/FeaturesSection';
import PromptInterface from './components/PromptInterface';
// import TrustIndicators from './components/TrustIndicators';

import Footer from './components/Footer';
import HowItWorksPromoSection from './components/HowItWorksPromoSection';
import TestimonialSection from './components/TestimonialSection';
import AIChat from 'components/ui/AIChat';

const Homepage = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleOpenChat = () => {
    setIsChatOpen(true);
  };

  const handleCloseChat = () => {
    setIsChatOpen(false);
  };

  const handlePhotographyRequest = useCallback((data) => {
    console.log("Homepage received photography request:", data);
    // Add logic to handle the photography request data
    // For example, navigate to a results page, store the data, etc.
    
    // Add a delay before closing the chat to ensure all state updates complete
    setTimeout(() => {
      setIsChatOpen(false); // Close chat after request with a delay
    }, 1500); // 1.5 second delay to allow message rendering to complete
  }, []); // Add dependencies if this callback uses props/state from Homepage

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Prompt Interface */}
      <HeroSection />

      {/* Features Section */}
      <FeaturesSection />

      {/* Main Prompt Interface */}
      <PromptInterface />

      {/* How It Works Promo Section */}
      <HowItWorksPromoSection onOpenChat={handleOpenChat} />

      {/* Trust Indicators */}
      {/* <TrustIndicators /> */}

      {/* Testimonial Section */}
      <TestimonialSection />

      {/* Bottom CTA Banner */}
      <section className="relative py-16 lg:py-20 bg-gradient-to-r from-primary to-primary-800 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0VjIwYTQgNCAwIDEwLTggMHYxNGE0IDQgMCAxMDggMHptLTEyIDBhNCA0IDAgMTAtOCAwdjE0YTQgNCAwIDEwOCAweiIvPjwvZz48L2c+PC9zdmc+')]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-2xl md:text-3xl font-headline font-bold text-white mb-4">
              Ready to Find Your Perfect Photographer?
            </h3>
            <p className="text-lg text-primary-100 mb-8 max-w-3xl mx-auto">
              Join thousands of satisfied clients who've discovered the power of AI-matched photography. Get started in seconds.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleOpenChat}
                className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-lg text-primary bg-white hover:bg-accent-600 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                </svg>
                Chat with AI Assistant
              </button>
              <a
                href="/pricing"
                className="inline-flex items-center justify-center px-8 py-3 border-2 border-white/20 text-base font-medium rounded-lg text-white hover:bg-white/10 transition-colors duration-200"
              >
                Pricing Details
              </a>
            </div>
            <p className="mt-4 text-sm text-primary-200">
              No credit card required • Cancel anytime
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* AI Chat Concierge */}
      <AIChat
        isOpen={isChatOpen}
        onClose={handleCloseChat}
        onPhotographyRequest={handlePhotographyRequest}
      />
    </div>
  );
};

export default Homepage;
