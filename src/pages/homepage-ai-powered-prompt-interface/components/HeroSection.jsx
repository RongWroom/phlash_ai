// src/pages/homepage-ai-powered-prompt-interface/components/HeroSection.jsx
import React, { useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import Icon from 'components/AppIcon';

const HeroSection = () => {
  const controls = useAnimation();
  const containerRef = useRef(null);

  useEffect(() => {
    const sequence = async () => {
      await controls.start('visible');
    };
    sequence();
  }, [controls]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 20
      }
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center bg-neutral-50 overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-neutral-50 to-neutral-100"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[200px] bg-gradient-to-r from-cyan-400/5 via-transparent to-rose-400/5 transform -rotate-6"></div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 lg:px-8 py-24 md:py-32">
        <motion.div 
          ref={containerRef}
          className="max-w-4xl mx-auto text-center"
          initial="hidden"
          animate={controls}
          variants={containerVariants}
        >
          {/* Badge */}
          <motion.div 
            className="inline-flex items-center space-x-2 mb-8"
            variants={itemVariants}
          >
            <span className="text-xs font-medium tracking-widest text-cyan-600 uppercase">AI-Powered Vision</span>
            <span className="w-1 h-1 rounded-full bg-neutral-300"></span>
            <span className="text-xs font-medium tracking-widest text-neutral-500 uppercase">Beta</span>
          </motion.div>
          
          {/* Main headline */}
          <motion.h1 
            className="text-5xl sm:text-6xl lg:text-7xl font-light tracking-tight text-neutral-900 mb-6"
            variants={itemVariants}
          >
            <span className="block">Where Vision</span>
            <span className="relative inline-block">
              <span className="relative z-10">Meets Intelligence</span>
              <span className="absolute bottom-2 left-0 w-full h-3 bg-cyan-400/30 -z-0 transform -rotate-1"></span>
            </span>
          </motion.h1>
          
          {/* Subheadline */}
          <motion.p 
            className="text-lg md:text-xl text-neutral-600 max-w-2xl mx-auto mb-12 leading-relaxed"
            variants={itemVariants}
          >
            Transforming creative vision into reality with precision AI. Experience the future of visual intelligence.
          </motion.p>
          
          {/* CTA */}
          <motion.div 
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            variants={itemVariants}
          >
            <button className="px-8 py-3.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-md font-medium transition-colors duration-200 flex items-center space-x-2">
              <span>Get Started</span>
              <Icon name="ArrowRight" size={16} className="mt-0.5" />
            </button>
            <button className="px-6 py-3.5 border border-neutral-300 hover:border-neutral-400 text-neutral-700 hover:text-neutral-900 rounded-md font-medium transition-colors duration-200 flex items-center space-x-2">
              <span>View Demo</span>
              <Icon name="Play" size={14} className="mt-0.5" />
            </button>
          </motion.div>
          
          {/* Stats */}
          <motion.div 
            className="mt-16 pt-8 border-t border-neutral-200 flex flex-wrap justify-center gap-x-12 gap-y-6"
            variants={itemVariants}
          >
            {[
              { value: '5,000+', label: 'Creatives Connected' },
              { value: '99.9%', label: 'Uptime' },
              { value: '42ms', label: 'Avg. Response' }
            ].map((stat, index) => (
              <div key={index} className="text-center px-4">
                <div className="text-3xl font-light text-neutral-900 mb-1">{stat.value}</div>
                <div className="text-sm text-neutral-500">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
      
      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <div className="flex flex-col items-center space-y-2">
          <span className="text-xs text-neutral-400 tracking-widest">SCROLL</span>
          <div className="w-px h-10 bg-gradient-to-b from-neutral-400 to-transparent"></div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
