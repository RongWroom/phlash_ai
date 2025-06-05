import React, { useState } from 'react';
import Icon from 'components/AppIcon';

const PromptAnalyzer = () => {
  const [selectedPrompt, setSelectedPrompt] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const samplePrompts = [
    {
      input: "I need professional headshots for my LinkedIn profile",
      analysis: {
        type: "Corporate Headshots",
        style: "Professional, Clean",
        location: "Studio preferred",
        budget: "£200-400",
        timeline: "Within 2 weeks"
      },
      matches: [
        {
          name: "Sarah Chen",
          specialty: "Corporate Photography",
          rating: 4.9,
          experience: "8 years",
          style: "Modern, Professional"
        },
        {
          name: "Marcus Thompson",
          specialty: "Business Portraits",
          rating: 4.8,
          experience: "12 years",
          style: "Classic, Approachable"
        }
      ]
    },
    {
      input: "Looking for someone to capture our wedding in the countryside",
      analysis: {
        type: "Wedding Photography",
        style: "Natural, Romantic",
        location: "Outdoor, Rural",
        budget: "£1500-3000",
        timeline: "6-12 months ahead"
      },
      matches: [
        {
          name: "Emma Rodriguez",
          specialty: "Wedding Photography",
          rating: 5.0,
          experience: "10 years",
          style: "Romantic, Natural"
        },
        {
          name: "James Wilson",
          specialty: "Outdoor Weddings",
          rating: 4.9,
          experience: "15 years",
          style: "Documentary, Candid"
        }
      ]
    },
    {
      input: "Need product photos for my e-commerce store",
      analysis: {
        type: "Product Photography",
        style: "Clean, Commercial",
        location: "Studio setup",
        budget: "£300-600",
        timeline: "ASAP"
      },
      matches: [
        {
          name: "Alex Kumar",
          specialty: "Product Photography",
          rating: 4.8,
          experience: "6 years",
          style: "Minimalist, Sharp"
        },
        {
          name: "Lisa Park",
          specialty: "E-commerce Photography",
          rating: 4.9,
          experience: "9 years",
          style: "Clean, Detailed"
        }
      ]
    }
  ];

  const handleAnalyze = (index) => {
    setIsAnalyzing(true);
    setSelectedPrompt(index);
    
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 2000);
  };

  const currentPrompt = samplePrompts[selectedPrompt];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-xl font-headline font-bold text-text-primary mb-6">
              Try Different Prompts
            </h3>
            
            <div className="space-y-4">
              {samplePrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => handleAnalyze(index)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-300 ${
                    selectedPrompt === index
                      ? 'border-primary bg-primary-50' :'border-secondary-200 hover:border-primary-300 hover:bg-surface'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      selectedPrompt === index ? 'bg-primary' : 'bg-secondary-300'
                    }`}>
                      <Icon 
                        name="MessageSquare" 
                        size={16} 
                        color={selectedPrompt === index ? 'white' : '#6b7280'} 
                      />
                    </div>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      "{prompt.input}"
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Analysis Results */}
        <div className="space-y-6">
          {/* AI Analysis */}
          <div className="card">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                <Icon name="Brain" size={20} color="white" />
              </div>
              <h3 className="text-xl font-headline font-bold text-text-primary">
                AI Analysis
              </h3>
            </div>

            {isAnalyzing ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-text-secondary">Analyzing your requirements...</span>
                </div>
                <div className="space-y-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-4 bg-secondary-200 rounded animate-pulse"></div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(currentPrompt.analysis).map(([key, value]) => (
                  <div key={key} className="bg-surface p-3 rounded-lg">
                    <div className="text-xs font-medium text-text-tertiary uppercase tracking-wide mb-1">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </div>
                    <div className="text-sm font-semibold text-text-primary">
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Photographer Matches */}
          <div className="card">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-accent to-accent-600 rounded-lg flex items-center justify-center">
                <Icon name="Users" size={20} color="white" />
              </div>
              <h3 className="text-xl font-headline font-bold text-text-primary">
                Perfect Matches
              </h3>
            </div>

            {isAnalyzing ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="flex items-center space-x-4 p-4 bg-surface rounded-lg">
                    <div className="w-12 h-12 bg-secondary-200 rounded-full animate-pulse"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-secondary-200 rounded animate-pulse"></div>
                      <div className="h-3 bg-secondary-200 rounded animate-pulse w-3/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {currentPrompt.matches.map((match, index) => (
                  <div key={index} className="flex items-center space-x-4 p-4 bg-surface rounded-lg hover:bg-primary-50 transition-colors duration-200">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
                      <Icon name="Camera" size={20} color="white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-text-primary">{match.name}</h4>
                        <div className="flex items-center space-x-1">
                          <Icon name="Star" size={14} className="text-yellow-500 fill-current" />
                          <span className="text-sm text-text-secondary">{match.rating}</span>
                        </div>
                      </div>
                      <p className="text-sm text-text-secondary">{match.specialty} • {match.experience}</p>
                      <p className="text-xs text-text-tertiary">{match.style}</p>
                    </div>
                    <Icon name="ArrowRight" size={16} className="text-primary" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromptAnalyzer;