import React from 'react';

import HeroSection from './components/HeroSection';
import FeaturesSection from './components/FeaturesSection';
import PromptInterface from './components/PromptInterface';
import SuccessShowcase from './components/SuccessShowcase';
// import TrustIndicators from './components/TrustIndicators';
import TestimonialMarquee from './components/TestimonialMarquee';
import Footer from './components/Footer';

const Homepage = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Prompt Interface */}
      <HeroSection />
      
      {/* Features Section */}
      <FeaturesSection />
      
      {/* Main Prompt Interface */}
      <PromptInterface />
      
      {/* Success Showcase */}
      <SuccessShowcase />
      
      {/* Trust Indicators */}
      {/* <TrustIndicators /> */}
      
      {/* Testimonial Marquee */}
      <TestimonialMarquee />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Homepage;