// src/pages/homepage-ai-powered-prompt-interface/components/PromptInterface.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from 'components/AppIcon';
import AIChat from 'components/ui/AIChat';
import { analyzeRequirements } from '../../../services/photographerAI';

const PromptInterface = () => {
  const [prompt, setPrompt] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [requirements, setRequirements] = useState(null);
  const navigate = useNavigate();

  const examplePrompts = [
    "I need a photographer who understands luxury real estate and can make my London penthouse look magazine-worthy",
    "Looking for someone who captures authentic family moments - not posed, but real emotions during our weekend in the Cotswolds",
    "Need a photographer who specializes in personal branding for female entrepreneurs - someone who gets the aesthetic I'm going for",
    "Want wedding photos that feel like a romantic film - dreamy, editorial, but still capture all the important moments",
    "Seeking a photographer for my restaurant's rebrand - someone who understands food styling and can make our dishes look irresistible",
    "Need professional headshots that show confidence without being intimidating - for my consulting firm's new website"
  ];

  const suggestionBubbles = [
    { text: "Add specific location", icon: "MapPin" },
    { text: "Mention your style preference", icon: "Palette" },
    { text: "Include budget range", icon: "PoundSterling" },
    { text: "Add timeline details", icon: "Calendar" },
    { text: "Describe the mood", icon: "Heart" },
    { text: "Mention specific requirements", icon: "Settings" }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsAnalyzing(true);
    
    try {
      // Analyze requirements using AI
      const analysis = await analyzeRequirements(prompt);
      setRequirements(analysis);
      
      // Navigate to results with the original prompt
      navigate('/match-results-photographer-showcase', { 
        state: { 
          searchPrompt: prompt,
          requirements: analysis
        } 
      });
    } catch (error) {
      console.error('Error analyzing requirements:', error);
      // Fallback to basic navigation
      navigate('/match-results-photographer-showcase', { 
        state: { searchPrompt: prompt } 
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExampleClick = (example) => {
    setPrompt(example);
  };

  const handlePhotographyRequest = (message) => {
    setPrompt(message);
    setShowAIChat(false);
  };

  return (
    <section className="py-20 lg:py-24 bg-white relative">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 bg-gradient-to-b from-surface-50 to-white"></div>
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-headline font-bold text-primary mb-4">
            Describe Your Perfect Shoot
          </h2>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Our AI concierge understands your vision and connects you with photographers who bring it to life.
          </p>
        </div>

        {/* Main Prompt Interface */}
        <div className="relative mb-12">
          <form onSubmit={handleSubmit} className="relative">
            <div className="relative group">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Tell us about your photography vision... Be as specific or creative as you like. Our AI understands context, style, and emotion."
                className="w-full h-40 lg:h-48 px-8 py-8 text-lg border-2 border-surface-200 rounded-3xl focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-300 resize-none shadow-lg hover:shadow-xl group-hover:border-primary/50 bg-white/80 backdrop-blur-sm"
                maxLength={1000}
              />
              
              {/* Character Counter */}
              <div className="absolute bottom-6 right-6 text-sm text-text-tertiary">
                {prompt.length}/1000
              </div>
              
              {/* AI Processing Indicator */}
              {isAnalyzing && (
                <div className="absolute top-6 right-6 flex items-center space-x-3 bg-primary/10 rounded-full px-4 py-2 border border-primary/20">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                  </div>
                  <span className="text-sm text-primary font-medium">AI analyzing your vision...</span>
                </div>
              )}
            </div>
            
            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="submit"
                disabled={!prompt.trim() || isAnalyzing}
                className="w-full sm:w-auto btn-primary px-10 py-4 text-lg flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Finding Your Photographer...</span>
                  </>
                ) : (
                  <>
                    <Icon name="Sparkles" size={20} color="white" />
                    <span>Find My Perfect Match</span>
                    <Icon name="ArrowRight" size={20} color="white" />
                  </>
                )}
              </button>
              
              <div className="flex items-center space-x-4">
                <div className="w-px h-8 bg-surface-200 hidden sm:block"></div>
                <button
                  type="button"
                  onClick={() => setShowAIChat(true)}
                  className="flex items-center space-x-2 text-text-secondary hover:text-primary transition-colors duration-200 group"
                >
                  <Icon name="MessageCircle" size={18} className="group-hover:scale-110 transition-transform duration-200" />
                  <span className="font-medium">Chat with AI Concierge</span>
                </button>
              </div>
            </div>
          </form>
        </div>
        
        {/* Smart Suggestions */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h3 className="text-lg font-semibold text-text-primary mb-3">
              Make your request even better:
            </h3>
            <div className="flex flex-wrap justify-center gap-3">
              {suggestionBubbles.slice(0, 6).map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => setPrompt(prev => prev + ` (${suggestion.text.toLowerCase()})`)} 
                  className="flex items-center space-x-2 bg-surface-100 hover:bg-primary-50 text-text-secondary hover:text-primary px-4 py-2 rounded-full text-sm transition-all duration-200 border border-surface-200 hover:border-primary/30 hover:shadow-md transform hover:-translate-y-0.5"
                >
                  <Icon name={suggestion.icon} size={14} />
                  <span>{suggestion.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Example Prompts */}
        <div className="">
          <h3 className="text-center text-xl font-semibold text-text-primary mb-8">
            Need inspiration? Try these examples:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {examplePrompts.map((example, index) => (
              <button
                key={index}
                onClick={() => handleExampleClick(example)}
                className="text-left p-6 bg-gradient-to-br from-surface-50 to-white hover:from-primary-50 hover:to-primary-25 rounded-2xl border border-surface-200 hover:border-primary/30 transition-all duration-300 group shadow-md hover:shadow-lg transform hover:-translate-y-1"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-primary/10 group-hover:bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-300">
                    <Icon 
                      name="Quote" 
                      size={18} 
                      className="text-primary" 
                    />
                  </div>
                  <p className="text-sm text-text-secondary group-hover:text-primary transition-colors duration-300 leading-relaxed">
                    "{example}"
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Chat Modal */}
      <AIChat 
        isOpen={showAIChat}
        onClose={() => setShowAIChat(false)}
        onPhotographyRequest={handlePhotographyRequest}
      />
    </section>
  );
};

export default PromptInterface;