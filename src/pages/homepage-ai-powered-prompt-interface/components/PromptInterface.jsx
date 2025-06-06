// src/pages/homepage-ai-powered-prompt-interface/components/PromptInterface.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
    <section className="py-16 lg:py-20 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl lg:text-4xl font-light text-neutral-900 mb-4">
            Chat with Phlash!
          </h2>
          <p className="text-lg text-neutral-600">
            Tell us about your photography needs and we'll find your perfect match
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Example: 'I need a portrait photographer in London for professional headshots'"
                className="w-full h-32 px-4 py-4 text-base border border-neutral-200 rounded-xl focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-200 resize-none"
                maxLength={500}
              />
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-neutral-400">
                  {prompt.length}/500
                </span>
                <button
                  type="submit"
                  disabled={isAnalyzing || !prompt.trim()}
                  className={`px-6 py-2.5 rounded-lg font-medium ${
                    prompt.trim() 
                      ? 'bg-cyan-600 hover:bg-cyan-700 text-white' 
                      : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                  } transition-colors duration-200`}
                >
                  {isAnalyzing ? 'Finding matches...' : 'Find My Photographer'}
                </button>
              </div>
            </div>
          </form>

          <div className="mt-6">
            <p className="text-sm text-neutral-500 mb-3">Try asking:</p>
            <div className="flex flex-wrap gap-2">
              {examplePrompts.map((example, i) => (
                <button
                  key={i}
                  onClick={() => setPrompt(example)}
                  className="text-sm px-4 py-2 bg-neutral-50 hover:bg-neutral-100 rounded-full transition-colors duration-150 text-neutral-700"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
              
              {/* AI Processing Indicator */}
              {isAnalyzing && (
                <div className="mt-4 flex items-center justify-center space-x-2 text-cyan-600">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-cyan-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-cyan-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-cyan-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className="text-sm font-medium">Finding your perfect photographer...</span>
                </div>
              )}
            </div>
          </div>
        </section>
  );
};

export default PromptInterface;