import React, { useState, useEffect } from 'react';
import Icon from 'components/AppIcon';

const ProcessDemo = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const demoSteps = [
    {
      title: "User Input",
      description: "I need professional headshots for my LinkedIn profile. Something modern and approachable.",
      icon: "MessageSquare",
      color: "bg-primary"
    },
    {
      title: "AI Analysis",
      description: "Analyzing: Professional headshots, LinkedIn, modern style, approachable tone...",
      icon: "Brain",
      color: "bg-primary-600"
    },
    {
      title: "Matching Process",
      description: "Finding photographers specializing in corporate headshots with modern, approachable styles...",
      icon: "Search",
      color: "bg-accent"
    },
    {
      title: "Perfect Match",
      description: "Found 3 photographers perfect for your needs! Sarah Chen specializes in modern corporate headshots.",
      icon: "CheckCircle",
      color: "bg-success"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep((prev) => (prev + 1) % demoSteps.length);
        setIsAnimating(false);
      }, 300);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-headline font-bold text-text-primary mb-2">
          Live Demo: AI Matching Process
        </h3>
        <p className="text-sm text-text-secondary">
          Watch how our AI transforms your description into perfect matches
        </p>
      </div>

      <div className="space-y-4">
        {demoSteps.map((step, index) => (
          <div
            key={index}
            className={`flex items-start space-x-4 p-4 rounded-lg transition-all duration-500 ${
              index === currentStep
                ? 'bg-primary-50 border-2 border-primary scale-105'
                : index < currentStep
                ? 'bg-success-50 border border-success-200' :'bg-secondary-50 border border-secondary-200'
            } ${isAnimating && index === currentStep ? 'animate-pulse' : ''}`}
          >
            <div className={`w-10 h-10 ${
              index === currentStep ? step.color : 
              index < currentStep ? 'bg-success' : 'bg-secondary-400'
            } rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500`}>
              <Icon 
                name={step.icon} 
                size={20} 
                color="white" 
                strokeWidth={2}
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-text-primary text-sm mb-1">
                {step.title}
              </h4>
              <p className={`text-xs leading-relaxed transition-all duration-500 ${
                index === currentStep ? 'text-primary' : 'text-text-secondary'
              }`}>
                {step.description}
              </p>
            </div>

            {index < currentStep && (
              <Icon 
                name="Check" 
                size={16} 
                className="text-success flex-shrink-0 mt-1" 
              />
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-center space-x-2 mt-6">
        {demoSteps.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentStep(index)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              index === currentStep ? 'bg-primary w-6' : 'bg-secondary-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default ProcessDemo;