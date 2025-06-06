// src/pages/homepage-ai-powered-prompt-interface/components/PromptInterface.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { analyzeRequirements } from '../../../services/photographerAI';

const PromptInterface = () => {
  const [prompt, setPrompt] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const navigate = useNavigate();

  const examplePrompts = [
    "I need a portrait photographer in London for professional headshots",
    "Looking for a wedding photographer who specializes in documentary style",
    "Need a food photographer for my new restaurant's menu",
    "Seeking a family photographer for outdoor lifestyle shots in Manchester"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsAnalyzing(true);
    try {
      const analysis = await analyzeRequirements(prompt);
      navigate('/match-results-photographer-showcase', {
        state: {
          searchPrompt: prompt,
          requirements: analysis
        }
      });
    } catch (error) {
      console.error('Error:', error);
      navigate('/match-results-photographer-showcase', {
        state: { searchPrompt: prompt }
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <section className="relative py-20 lg:py-28 bg-neutral-50 overflow-hidden">
      {/* Decorative background elements from HeroSection, adapted */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Base subtle gradient (already present via bg-neutral-50 and the gradient overlay below) */}
        {/* Rotated gradient band */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] sm:w-[120%] h-[250px] sm:h-[300px] bg-gradient-to-l from-cyan-400/10 via-transparent to-rose-400/10 transform -rotate-3 sm:-rotate-6 opacity-100"></div>
      </div>

      {/* Subtle grid background (ensure this is layered on top of the new decorative elements or integrated) */}
      <div className="absolute inset-0 bg-grid-neutral-100/50 [mask-image:linear-gradient(0deg,transparent,white,white)] pointer-events-none" />
      {/* Existing gradient overlay - might need adjustment or can be kept */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-neutral-50/30 to-neutral-50/70 pointer-events-none" />

      <div className="relative max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-12 md:mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-light tracking-normal text-neutral-900 mb-3">
            Chat with Phlash!
          </h2>
          <p className="text-lg text-neutral-600 max-w-xl mx-auto">
            Tell Phlash what you're looking for, and let our AI find your perfect photographer.
          </p>
        </motion.div>

        <motion.div
          className="bg-white/80 backdrop-blur-md rounded-2xl border border-neutral-200/70 shadow-xl p-6 md:p-8"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Tell Phlash what you're looking for... e.g., 'a wedding photographer with a candid style for a ceremony in July'"
                className="w-full h-36 px-4 py-3 text-base bg-white border border-neutral-300 rounded-xl focus:ring-2 focus:ring-cyan-500/70 focus:border-cyan-500 outline-none transition-all duration-300 ease-in-out resize-none placeholder-neutral-400 shadow-sm"
                maxLength={500}
              />
              <div className="flex flex-col sm:flex-row justify-between items-center mt-3 space-y-3 sm:space-y-0">
                <span className="text-xs text-neutral-500">
                  {prompt.length}/500 characters
                </span>
                <motion.button
                  type="submit"
                  disabled={isAnalyzing || !prompt.trim()}
                  className={`w-full sm:w-auto px-8 py-3 rounded-xl font-semibold text-base
                    ${prompt.trim() && !isAnalyzing
                      ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-white shadow-md hover:shadow-lg'
                      : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                    }
                    ${isAnalyzing ? 'bg-neutral-200 text-neutral-400 cursor-wait' : ''}
                    transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:ring-offset-2 focus:ring-offset-white`}
                  whileHover={ (prompt.trim() && !isAnalyzing) ? { scale: 1.03, boxShadow: "0px 5px 15px rgba(8, 145, 178, 0.3)" } : {}}
                  whileTap={ (prompt.trim() && !isAnalyzing) ? { scale: 0.98 } : {}}
                >
                  {isAnalyzing ? 'Finding matches...' : 'Find My Photographer'}
                </motion.button>
              </div>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-neutral-200/60">
            <p className="text-sm text-neutral-600 mb-4 text-center sm:text-left">Or try one of these examples:</p>
            <div className="flex flex-wrap gap-2.5 justify-center sm:justify-start">
              {examplePrompts.map((example, i) => (
                <motion.button
                  key={i}
                  onClick={() => setPrompt(example)}
                  className="text-xs sm:text-sm px-4 py-2 bg-neutral-100 hover:bg-cyan-50/80 border border-neutral-200/80 hover:border-cyan-300/80 rounded-full transition-all duration-200 ease-in-out text-neutral-700 hover:text-cyan-700 focus:outline-none focus:ring-1 focus:ring-cyan-500 shadow-sm hover:shadow-md"
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: i * 0.07 }}
                >
                  {example}
                </motion.button>
              ))}
            </div>
          </div>

              {/* AI Processing Indicator */}
              {isAnalyzing && (
                <div className="mt-6 flex flex-col items-center justify-center space-y-3 text-cyan-700">
                  <div className="flex space-x-1.5">
                    <motion.div className="w-2.5 h-2.5 bg-cyan-500 rounded-full" animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0, ease: "easeInOut" }} />
                    <motion.div className="w-2.5 h-2.5 bg-cyan-500 rounded-full" animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0.2, ease: "easeInOut" }} />
                    <motion.div className="w-2.5 h-2.5 bg-cyan-500 rounded-full" animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0.4, ease: "easeInOut" }} />
                  </div>
                  <span className="text-sm font-medium tracking-wide">Phlash is searching...</span>
                </div>
              )}
          </motion.div>
      </div>
    </section>
  );
};

export default PromptInterface;
