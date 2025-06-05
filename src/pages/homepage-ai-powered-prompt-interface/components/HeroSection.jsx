// src/pages/homepage-ai-powered-prompt-interface/components/HeroSection.jsx
import React from 'react';
import Icon from 'components/AppIcon';

const HeroSection = () => {
  return (
    <section className="pt-20 lg:pt-24 pb-12 lg:pb-16 bg-gradient-to-br from-gray-900 via-primary-900 to-black text-white relative overflow-hidden">
      {/* Premium Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse [animation-delay:2s]"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%23ffffff\" fill-opacity=\"0.02\"%3E%3Cpath d=\"M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-10"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Premium Badge */}
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-full px-6 py-3 mb-8 shadow-2xl">
            <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
            <Icon name="Crown" size={16} className="text-accent" />
            <span className="text-sm font-medium text-white/90">
              Premium Photography Concierge Service
            </span>
            <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
          </div>
          
          {/* Main Headline - More VIP feeling */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-headline font-bold mb-8 leading-tight">
            Your Vision,
            <br />
            <span className="bg-gradient-to-r from-accent via-primary-300 to-white bg-clip-text text-transparent animate-pulse">
              Our Photographer
            </span>
          </h1>
          
          {/* Subheadline */}
          <p className="text-xl lg:text-2xl text-white/80 mb-10 max-w-3xl mx-auto leading-relaxed">
            Like a premium dark kitchen for photography - place your order, and we deliver the perfect photographer to your digital door. 
            <span className="text-accent font-medium">No searching. No browsing. Just results.</span>
          </p>
          
          {/* VIP Stats */}
          <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-12 text-sm text-white/70 mb-12">
            <div className="flex items-center space-x-3 bg-white/5 backdrop-blur-sm rounded-full px-4 py-2 border border-white/10">
              <Icon name="Users" size={18} className="text-accent" />
              <span className="font-medium">2,500+ VIP Clients</span>
            </div>
            <div className="flex items-center space-x-3 bg-white/5 backdrop-blur-sm rounded-full px-4 py-2 border border-white/10">
              <Icon name="Award" size={18} className="text-accent" />
              <span className="font-medium">Elite Photographer Network</span>
            </div>
            <div className="flex items-center space-x-3 bg-white/5 backdrop-blur-sm rounded-full px-4 py-2 border border-white/10">
              <Icon name="Zap" size={18} className="text-accent" />
              <span className="font-medium">AI-Powered Matching</span>
            </div>
          </div>

          {/* CTA Section */}
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-white/60 text-sm mb-3">Experience the future of photography booking</p>
              <div className="flex items-center justify-center space-x-2 text-accent text-sm font-medium">
                <Icon name="ArrowDown" size={16} className="animate-bounce" />
                <span>Describe your vision below</span>
                <Icon name="ArrowDown" size={16} className="animate-bounce" />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black to-transparent"></div>
    </section>
  );
};

export default HeroSection;