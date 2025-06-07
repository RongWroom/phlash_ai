// src/pages/homepage-ai-powered-prompt-interface/components/HowItWorksPromoSection.jsx
import React, { useState, useEffect } from 'react';

import Icon from 'components/AppIcon'; // Assuming Icon component path
import ProcessDemo from '../../how-it-works-ai-process-transparency/components/ProcessDemo'; // Adjusted path

const features = [
  {
    title: "Intelligent Analysis",
    description: "Our AI deciphers your creative needs.",
    icon: "Cpu" // Example icon name, replace as needed
  },
  {
    title: "Perfect Matching",
    description: "Connects you with ideal photographers.",
    icon: "Users" // Example icon name, replace as needed
  }
];

const HowItWorksPromoSection = ({ onOpenChat }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animation on mount
    const timer = setTimeout(() => setIsVisible(true), 100); // Small delay for effect
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="relative pt-24 lg:pt-32 pb-16 lg:pb-24 bg-neutral-50 overflow-hidden">
      <div className="absolute inset-0"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className={`transform transition-all duration-1000 ease-out ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-600 to-rose-400 rounded-xl flex items-center justify-center">
                <Icon name="Lightbulb" size={24} color="white" strokeWidth={2} />
              </div>
              <span className="text-cyan-600 font-semibold text-lg">How Phlash AI Works</span>
            </div>

            <h1 className="text-4xl lg:text-5xl xl:text-6xl font-headline font-bold text-neutral-900 mb-6">
              <span className="block leading-tight">AI That</span>
              <span className="block leading-tight">Understands</span>
              <span className="block leading-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 to-rose-400">
                Your Creative
              </span>
              <span className="block leading-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 to-rose-400">
                Vision
              </span>
            </h1>

            <p className="text-xl text-neutral-600 mb-8 leading-relaxed">
              Discover how our intelligent matching system transforms simple descriptions into perfect photographer partnerships. No more endless browsing – just describe what you need.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button
                onClick={onOpenChat}
                className="px-8 py-3 bg-rose-400 text-white font-semibold rounded-lg shadow-md hover:bg-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:ring-opacity-50 transition-all duration-300 ease-in-out flex items-center justify-center space-x-2 transform hover:scale-105"
              >
                <Icon name="Sparkles" size={20} color="white" />
                <span>Try It Now</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <div
                  key={feature.title}
                  className={`flex items-center space-x-3 transform transition-all duration-700 ease-out ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}
                  style={{ transitionDelay: `${(index + 1) * 200}ms` }}
                >
                  <div className="w-8 h-8 bg-cyan-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon name={feature.icon} size={16} className="text-cyan-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 text-sm">{feature.title}</h3>
                    <p className="text-neutral-500 text-xs">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`transform transition-all duration-1000 ease-out delay-300 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-rose-400/20 rounded-3xl transform rotate-3"></div>
              <div className="relative bg-white rounded-3xl shadow-2xl p-8 transform -rotate-1 hover:rotate-0 transition-transform duration-500">
                <ProcessDemo />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksPromoSection;
