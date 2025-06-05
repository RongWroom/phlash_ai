import React, { useState, useEffect } from 'react';



import HeroSection from './components/HeroSection';
import PromptInterface from './components/PromptInterface';
import SuccessShowcase from './components/SuccessShowcase';
import HowItWorksPreview from './components/HowItWorksPreview';
import TrustIndicators from './components/TrustIndicators';
import TestimonialMarquee from './components/TestimonialMarquee';

const Homepage = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Prompt Interface */}
      <HeroSection />
      
      {/* Main Prompt Interface */}
      <PromptInterface />
      
      {/* Success Showcase */}
      <SuccessShowcase />
      
      {/* How It Works Preview */}
      <HowItWorksPreview />
      
      {/* Trust Indicators */}
      <TrustIndicators />
      
      {/* Testimonial Marquee */}
      <TestimonialMarquee />
    </div>
  );
};

export default Homepage;