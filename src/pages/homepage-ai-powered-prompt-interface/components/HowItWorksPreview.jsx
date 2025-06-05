import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from 'components/AppIcon';

const HowItWorksPreview = () => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      id: 1,
      title: "Describe",
      subtitle: "Your Vision",
      description: "Tell us about your photography needs in natural language. Our AI understands context, style preferences, and specific requirements.",
      icon: "MessageSquare",
      color: "primary",
      features: ["Natural language processing", "Context understanding", "Style recognition"]
    },
    {
      id: 2,
      title: "Match",
      subtitle: "AI Processing",
      description: "Our intelligent algorithm analyzes your prompt against our database of vetted photographers, considering location, specialty, and availability.",
      icon: "Zap",
      color: "accent",
      features: ["Smart matching algorithm", "Real-time availability", "Quality scoring"]
    },
    {
      id: 3,
      title: "Book",
      subtitle: "Perfect Photographer",
      description: "Review your personalized matches, compare portfolios, and book directly through our platform with confidence and protection.",
      icon: "Calendar",
      color: "success",
      features: ["Instant booking", "Secure payments", "Satisfaction guarantee"]
    }
  ];

  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-headline font-bold text-primary mb-4">
            How Phlash AI Works
          </h2>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto mb-6">
            Three simple steps powered by advanced AI to connect you with the perfect photographer
          </p>
          <Link
            to="/how-it-works-ai-process-transparency"
            className="inline-flex items-center space-x-2 text-primary hover:text-accent font-medium transition-colors duration-200"
          >
            <span>See detailed process</span>
            <Icon name="ArrowRight" size={16} />
          </Link>
        </div>

        {/* Interactive Steps */}
        <div className="max-w-6xl mx-auto">
          {/* Step Navigation */}
          <div className="flex flex-col lg:flex-row justify-center items-center lg:items-start space-y-8 lg:space-y-0 lg:space-x-8 mb-12">
            {steps.map((step, index) => (
              <div key={step.id} className="flex-1 max-w-sm">
                <button
                  onClick={() => setActiveStep(index)}
                  className={`w-full text-left p-6 rounded-2xl transition-all duration-300 ${
                    activeStep === index
                      ? 'bg-primary-50 border-2 border-primary shadow-brand'
                      : 'bg-surface-100 border-2 border-transparent hover:bg-surface hover:shadow-soft'
                  }`}
                >
                  {/* Step Icon */}
                  <div className={`w-16 h-16 rounded-xl flex items-center justify-center mb-4 ${
                    activeStep === index
                      ? step.color === 'primary' ? 'bg-primary' : 
                        step.color === 'accent'? 'bg-accent' : 'bg-success' :'bg-secondary-300'
                  } transition-colors duration-300`}>
                    <Icon 
                      name={step.icon} 
                      size={24} 
                      color={activeStep === index ? "white" : "#6b7280"} 
                    />
                  </div>

                  {/* Step Number */}
                  <div className={`text-sm font-semibold mb-2 ${
                    activeStep === index ? 'text-primary' : 'text-text-tertiary'
                  }`}>
                    Step {step.id}
                  </div>

                  {/* Step Title */}
                  <h3 className={`text-xl font-headline font-bold mb-1 ${
                    activeStep === index ? 'text-primary' : 'text-text-primary'
                  }`}>
                    {step.title}
                  </h3>
                  <div className={`text-sm font-medium mb-3 ${
                    activeStep === index ? 'text-accent' : 'text-text-secondary'
                  }`}>
                    {step.subtitle}
                  </div>

                  {/* Step Description */}
                  <p className={`text-sm leading-relaxed ${
                    activeStep === index ? 'text-text-primary' : 'text-text-secondary'
                  }`}>
                    {step.description}
                  </p>
                </button>
              </div>
            ))}
          </div>

          {/* Active Step Details */}
          <div className="bg-gradient-to-br from-surface to-primary-50 rounded-2xl p-8 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              {/* Left Side - Features */}
              <div>
                <h4 className="text-2xl font-headline font-bold text-primary mb-6">
                  {steps[activeStep].title}: {steps[activeStep].subtitle}
                </h4>
                <p className="text-text-secondary mb-6 leading-relaxed">
                  {steps[activeStep].description}
                </p>
                
                <div className="space-y-3">
                  {steps[activeStep].features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center flex-shrink-0">
                        <Icon name="Check" size={14} color="white" strokeWidth={3} />
                      </div>
                      <span className="text-text-primary font-medium">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Side - Visual Demo */}
              <div className="relative">
                <div className="bg-white rounded-xl shadow-elevated p-6">
                  {activeStep === 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2 text-sm text-text-secondary">
                        <Icon name="User" size={16} />
                        <span>You describe your needs</span>
                      </div>
                      <div className="bg-surface-100 rounded-lg p-4">
                        <p className="text-text-primary italic">
                          "I need headshots for LinkedIn that make me look approachable but professional"
                        </p>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-primary">
                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                        <span>AI analyzing your request...</span>
                      </div>
                    </div>
                  )}

                  {activeStep === 1 && (
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2 text-sm text-accent">
                        <Icon name="Zap" size={16} />
                        <span>AI matching in progress</span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-text-secondary">Location match</span>
                          <div className="bg-success-100 text-success-600 px-2 py-1 rounded text-xs">98%</div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-text-secondary">Style preference</span>
                          <div className="bg-success-100 text-success-600 px-2 py-1 rounded text-xs">95%</div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-text-secondary">Availability</span>
                          <div className="bg-success-100 text-success-600 px-2 py-1 rounded text-xs">100%</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeStep === 2 && (
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2 text-sm text-success">
                        <Icon name="CheckCircle" size={16} />
                        <span>Perfect matches found</span>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3 p-3 bg-surface-100 rounded-lg">
                          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                            <Icon name="Camera" size={16} color="white" />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-text-primary">Sarah Chen</div>
                            <div className="text-sm text-text-secondary">Corporate Headshots • London</div>
                          </div>
                          <div className="bg-success-100 text-success-600 px-2 py-1 rounded text-xs">
                            98% match
                          </div>
                        </div>
                        <button className="w-full bg-accent text-white py-2 rounded-lg font-medium hover:bg-accent-600 transition-colors">
                          Book Now
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksPreview;