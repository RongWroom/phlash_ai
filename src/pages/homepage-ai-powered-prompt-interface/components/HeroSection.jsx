// src/pages/homepage-ai-powered-prompt-interface/components/HeroSection.jsx
import React from 'react';
import Icon from 'components/AppIcon';
import Orb from './Orb';

const HeroSection = () => {
  return (
    <section className="pt-24 lg:pt-32 pb-16 lg:pb-24 bg-black text-white relative overflow-hidden min-h-[80vh] flex flex-col items-center justify-center">
      {/* Orb Background */}
      <div className="absolute inset-0 z-0 w-full h-full">
        <Orb
          hue={200}
          hoverIntensity={0.5}
          rotateOnHover={true}
          forceHoverState={false}
        />
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-5xl mx-auto">
          {/* Innovation Badge */}
          <div className="inline-flex items-center space-x-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-full px-6 py-2.5 mb-8 shadow-lg animate-fade-in">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
            <Icon name="Zap" size={16} className="text-cyan-400" />
            <span className="text-sm font-medium text-white/80 uppercase tracking-wider">
              AI-Driven Photography Matching
            </span>
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
          </div>

          {/* Modern Headline */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-headline font-bold mb-6 leading-none animate-fade-in-up tracking-tight">
            Vision Meets
            <span className="relative inline-block ml-3">
              <span className="absolute -bottom-1 left-0 w-full h-1 bg-cyan-400/30 rounded-full blur-sm"></span>
              <span className="bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">Precision</span>
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-xl lg:text-2xl text-white/70 mb-10 max-w-3xl mx-auto leading-relaxed animate-fade-in-up [animation-delay:0.2s]">
            Harnessing cutting-edge AI to connect you with the perfect photographer. Describe your vision, and our algorithms do the rest.
            <span className="text-cyan-400 font-medium">Instant. Intelligent. Inspired.</span>
          </p>

          {/* Metrics */}
          <div className="flex flex-wrap justify-center items-center gap-6 lg:gap-10 text-sm text-white/70 mb-12 animate-fade-in-up [animation-delay:0.3s]">
            <div className="flex items-center space-x-2 bg-white/3 backdrop-blur-sm rounded-lg px-4 py-2.5 border border-white/5 min-w-[160px] justify-center hover:bg-white/5 transition-all duration-300 group">
              <Icon name="Users" size={16} className="text-cyan-400 group-hover:scale-110 transition-transform" />
              <span className="font-medium text-white/80">5,000+ Connections</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/3 backdrop-blur-sm rounded-lg px-4 py-2.5 border border-white/5 min-w-[160px] justify-center hover:bg-white/5 transition-all duration-300 group">
              <Icon name="Award" size={16} className="text-cyan-400 group-hover:scale-110 transition-transform" />
              <span className="font-medium text-white/80">Curated Professionals</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/3 backdrop-blur-sm rounded-lg px-4 py-2.5 border border-white/5 min-w-[160px] justify-center hover:bg-white/5 transition-all duration-300 group">
              <Icon name="Clock" size={16} className="text-cyan-400 group-hover:scale-110 transition-transform" />
              <span className="font-medium text-white/80">Matches in Seconds</span>
            </div>
          </div>

          {/* CTA Section */}
          <div className="space-y-5 animate-fade-in-up [animation-delay:0.4s]">
            <div className="text-center">
              <p className="text-white/60 text-sm mb-3 uppercase tracking-wider">Redefining photography connections</p>
              <div className="flex items-center justify-center space-x-2 text-cyan-400 text-sm font-medium">
                <Icon name="ArrowDown" size={16} className="animate-bounce [animation-delay:0.5s]" />
                <span className="uppercase tracking-wider">Input your vision below</span>
                <Icon name="ArrowDown" size={16} className="animate-bounce [animation-delay:0.5s]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black to-transparent z-0"></div>
    </section>
  );
};

export default HeroSection;
