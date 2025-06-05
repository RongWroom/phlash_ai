// src/pages/match-results-photographer-showcase/components/RefineSearchModal.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from 'components/AppIcon';
import { analyzeRequirements } from '../../../services/photographerAI';

const RefineSearchModal = ({ isOpen, onClose, currentPrompt = '' }) => {
  const [refinedPrompt, setRefinedPrompt] = useState(currentPrompt);
  const [isRefining, setIsRefining] = useState(false);
  const navigate = useNavigate();

  const refinementSuggestions = [
    {
      category: "Style & Mood",
      suggestions: [
        "bright and airy aesthetic",
        "moody and dramatic lighting",
        "candid documentary style",
        "editorial fashion approach",
        "minimalist composition",
        "warm and intimate feeling"
      ]
    },
    {
      category: "Location Details",
      suggestions: [
        "central London location",
        "outdoor natural setting",
        "studio with professional lighting",
        "industrial urban backdrop",
        "at my venue/location",
        "multiple location options"
      ]
    },
    {
      category: "Timeline & Urgency",
      suggestions: [
        "needed this week",
        "flexible timing",
        "weekend availability preferred",
        "evening golden hour",
        "quick turnaround required",
        "planning for next month"
      ]
    },
    {
      category: "Budget & Package",
      suggestions: [
        "budget-conscious option",
        "premium service level",
        "including editing/retouching",
        "digital delivery only",
        "prints and digital package",
        "multiple outfits/looks"
      ]
    }
  ];

  const handleAddSuggestion = (suggestion) => {
    if (!refinedPrompt.toLowerCase().includes(suggestion.toLowerCase())) {
      setRefinedPrompt(prev => prev + (prev ? ', ' : '') + suggestion);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!refinedPrompt.trim()) return;

    setIsRefining(true);
    
    try {
      // Analyze the refined requirements
      const analysis = await analyzeRequirements(refinedPrompt);
      
      // Navigate to results with refined prompt
      navigate('/match-results-photographer-showcase', { 
        state: { 
          searchPrompt: refinedPrompt,
          requirements: analysis
        },
        replace: true
      });
      
      onClose();
    } catch (error) {
      console.error('Error refining search:', error);
      // Fallback navigation
      navigate('/match-results-photographer-showcase', { 
        state: { searchPrompt: refinedPrompt },
        replace: true
      });
      onClose();
    } finally {
      setIsRefining(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary-600 text-white p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-headline font-bold mb-1">Refine Your Search</h2>
            <p className="text-white/80">Add more details to get even better photographer matches</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors duration-200"
          >
            <Icon name="X" size={20} color="white" />
          </button>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Main Content */}
          <div className="p-6">
            {/* Current Prompt */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-text-primary mb-3">
                Describe your photography needs:
              </label>
              <textarea
                value={refinedPrompt}
                onChange={(e) => setRefinedPrompt(e.target.value)}
                placeholder="Describe your photography vision in detail..."
                className="w-full h-32 px-4 py-3 border border-surface-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                maxLength={1000}
              />
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-text-tertiary">{refinedPrompt.length}/1000 characters</span>
                <button
                  type="button"
                  onClick={() => setRefinedPrompt('')}
                  className="text-xs text-text-secondary hover:text-primary transition-colors duration-200"
                >
                  Clear all
                </button>
              </div>
            </div>

            {/* Refinement Suggestions */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-text-primary mb-4">
                Add more details to improve your matches:
              </h3>
              
              {refinementSuggestions.map((category, categoryIndex) => (
                <div key={categoryIndex} className="bg-surface-50 rounded-xl p-4">
                  <h4 className="font-medium text-text-primary mb-3 flex items-center space-x-2">
                    <Icon name="Tag" size={16} className="text-primary" />
                    <span>{category.category}</span>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {category.suggestions.map((suggestion, suggestionIndex) => (
                      <button
                        key={suggestionIndex}
                        onClick={() => handleAddSuggestion(suggestion)}
                        className="text-sm px-3 py-2 bg-white border border-surface-200 rounded-full hover:border-primary hover:bg-primary-50 hover:text-primary transition-all duration-200 text-text-secondary"
                      >
                        + {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* AI Tip */}
            <div className="mt-6 bg-primary-50 border border-primary-200 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <Icon name="Lightbulb" size={20} className="text-primary mt-0.5" />
                <div>
                  <h4 className="font-medium text-primary mb-1">AI Tip</h4>
                  <p className="text-sm text-primary-700">
                    The more specific you are about style, mood, location, and timeline, the better our AI can match you with photographers who specialize in exactly what you need.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-surface-200 p-6 bg-surface-50">
          <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-3 border border-surface-300 rounded-lg text-text-secondary hover:text-primary hover:border-primary transition-all duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!refinedPrompt.trim() || isRefining}
              className="w-full sm:w-auto btn-primary px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {isRefining ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Finding Better Matches...</span>
                </>
              ) : (
                <>
                  <Icon name="Search" size={18} color="white" />
                  <span>Find Better Matches</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RefineSearchModal;