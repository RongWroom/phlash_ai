import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from 'components/AppIcon';

import ProcessDemo from './components/ProcessDemo';
import PromptAnalyzer from './components/PromptAnalyzer';
import TrustSection from './components/TrustSection';
import TestimonialSection from './components/TestimonialSection';

const HowItWorks = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const processSteps = [
    {
      id: 1,
      title: "Understanding Your Vision",
      description: "Our AI analyzes your natural language description to identify key requirements",
      icon: "Brain",
      color: "from-primary to-primary-600",
      details: `Our advanced natural language processing engine breaks down your photography needs into specific categories. Whether you say "I need headshots for my LinkedIn" or "Looking for someone to capture our company's annual conference," our AI understands the context, style preferences, timeline, and budget considerations from your conversational description.`
    },
    {
      id: 2,
      title: "Smart Matching",
      description: "We analyze photographer portfolios and specialties to find your perfect match",
      icon: "Target",
      color: "from-primary-600 to-accent",
      details: `Every photographer in our network undergoes rigorous vetting. Our AI evaluates their portfolio quality, client satisfaction scores, availability patterns, and specialty areas. The matching algorithm considers not just technical skills but also personality fit, communication style, and previous client feedback to ensure compatibility beyond just photographic ability.`
    },
    {
      id: 3,
      title: "Seamless Booking",
      description: "From match to confirmed session with transparent pricing and protection",
      icon: "Calendar",
      color: "from-accent to-accent-600",
      details: `Once matched, our platform handles all booking logistics. You'll see transparent pricing, available time slots, and can communicate directly with your photographer. Our booking protection includes satisfaction guarantees, secure payments, and support throughout the entire process. No hidden fees, no surprises.`
    }
  ];

  const features = [
    {
      icon: "Zap",
      title: "Instant Analysis",
      description: "Get photographer matches in under 30 seconds"
    },
    {
      icon: "Shield",
      title: "Quality Guaranteed",
      description: "All photographers are vetted and rated by previous clients"
    },
    {
      icon: "Clock",
      title: "Real-time Availability",
      description: "See actual photographer schedules and book instantly"
    },
    {
      icon: "Heart",
      title: "Perfect Matches",
      description: "AI considers style, personality, and project requirements"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative pt-24 lg:pt-32 pb-16 lg:pb-24 bg-gradient-to-br from-surface to-primary-50 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className={`transform transition-all duration-1000 ease-out ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
                  <Icon name="Lightbulb" size={24} color="white" strokeWidth={2} />
                </div>
                <span className="text-primary font-semibold text-lg">How Phlash AI Works</span>
              </div>

              <h1 className="text-4xl lg:text-5xl xl:text-6xl font-headline font-bold text-text-primary mb-6 leading-tight">
                AI That Understands
                <span className="text-gradient block">Your Creative Vision</span>
              </h1>

              <p className="text-xl text-text-secondary mb-8 leading-relaxed">
                Discover how our intelligent matching system transforms simple descriptions into perfect photographer partnerships. No more endless browsing – just describe what you need.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link
                  to="/homepage-ai-powered-prompt-interface"
                  className="btn-primary flex items-center justify-center space-x-2 shadow-brand-lg"
                >
                  <Icon name="Sparkles" size={20} color="white" />
                  <span>Try It Now</span>
                </Link>
                <button
                  onClick={() => document.getElementById('demo-section').scrollIntoView({ behavior: 'smooth' })}
                  className="btn-secondary flex items-center justify-center space-x-2"
                >
                  <Icon name="Play" size={20} color="white" />
                  <span>Watch Demo</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {features.map((feature, index) => (
                  <div
                    key={feature.title}
                    className={`flex items-center space-x-3 transform transition-all duration-700 ease-out ${
                      isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                    }`}
                    style={{ transitionDelay: `${(index + 1) * 200}ms` }}
                  >
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon name={feature.icon} size={16} className="text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-text-primary text-sm">{feature.title}</h3>
                      <p className="text-text-tertiary text-xs">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={`transform transition-all duration-1000 ease-out delay-300 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-3xl transform rotate-3"></div>
                <div className="relative bg-white rounded-3xl shadow-brand-lg p-8 transform -rotate-1 hover:rotate-0 transition-transform duration-500">
                  <ProcessDemo />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process Steps Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-headline font-bold text-text-primary mb-6">
              Three Simple Steps to Perfect Matches
            </h2>
            <p className="text-xl text-text-secondary max-w-3xl mx-auto">
              Our AI-powered process ensures you get matched with photographers who understand your vision and deliver exceptional results.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            {processSteps.map((step, index) => (
              <div
                key={step.id}
                className={`relative group cursor-pointer transform transition-all duration-500 hover:-translate-y-2 ${
                  activeStep === index ? 'scale-105' : ''
                }`}
                onClick={() => setActiveStep(index)}
              >
                <div className="card card-hover h-full">
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-16 h-16 bg-gradient-to-br ${step.color} rounded-2xl flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300`}>
                      <Icon name={step.icon} size={28} color="white" strokeWidth={2} />
                    </div>
                    <div className="text-4xl font-bold text-primary-100">
                      {step.id.toString().padStart(2, '0')}
                    </div>
                  </div>

                  <h3 className="text-xl font-headline font-bold text-text-primary mb-4">
                    {step.title}
                  </h3>

                  <p className="text-text-secondary mb-6 leading-relaxed">
                    {step.description}
                  </p>

                  <div className={`overflow-hidden transition-all duration-500 ${
                    activeStep === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}>
                    <div className="pt-4 border-t border-secondary-200">
                      <p className="text-sm text-text-secondary leading-relaxed">
                        {step.details}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-6">
                    <span className="text-sm font-medium text-primary">
                      Learn More
                    </span>
                    <Icon
                      name="ArrowRight"
                      size={16}
                      className={`text-primary transform transition-transform duration-300 ${
                        activeStep === index ? 'translate-x-1' : ''
                      }`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Demo Section */}
      <section id="demo-section" className="py-16 lg:py-24 bg-gradient-to-br from-surface to-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-headline font-bold text-text-primary mb-6">
              See Our AI in Action
            </h2>
            <p className="text-xl text-text-secondary max-w-3xl mx-auto">
              Try our prompt analyzer to see how different descriptions yield different photographer recommendations.
            </p>
          </div>

          <PromptAnalyzer />
        </div>
      </section>

      {/* Trust & Transparency Section */}
      <TrustSection />

      {/* Testimonials Section */}
      <TestimonialSection />

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-r from-primary to-primary-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <h2 className="text-3xl lg:text-4xl font-headline font-bold text-white mb-6">
              Ready to Find Your Perfect Photographer?
            </h2>
            <p className="text-xl text-primary-100 mb-8">
              Join thousands of satisfied clients who've discovered the power of AI-matched photography.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              to="/homepage-ai-powered-prompt-interface"
              className="bg-accent hover:bg-accent-600 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 ease-in-out transform hover:-translate-y-0.5 hover:shadow-lg flex items-center space-x-2"
            >
              <Icon name="Sparkles" size={20} color="white" />
              <span>Start Your Search</span>
            </Link>

          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-accent mb-2">10,000+</div>
              <div className="text-primary-100">Successful Matches</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-accent mb-2">98%</div>
              <div className="text-primary-100">Client Satisfaction</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-accent mb-2">500+</div>
              <div className="text-primary-100">Vetted Photographers</div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="relative py-12 lg:py-16 bg-gradient-to-r from-neutral-900 to-neutral-800 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0VjIwYTQgNCAwIDEwLTggMHYxNGE0IDQgMCAxMDggMHptLTEyIDBhNCA0IDAgMTAtOCAwdjE0YTQgNCAwIDEwOCAweiIvPjwvZz48L2c+PC9zdmc+')]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-2xl md:text-3xl font-headline font-bold text-white mb-4">
              Ready to Transform Your Photography Experience?
            </h3>
            <p className="text-lg text-neutral-200 mb-8 max-w-3xl mx-auto">
              Join thousands of clients who've found their perfect photographer through our AI-powered platform. No more endless searching—just perfect matches.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/homepage-ai-powered-prompt-interface"
                className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-accent hover:bg-accent-600 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
              >
                <Icon name="Sparkles" className="mr-2" size={18} />
                Find My Photographer
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center justify-center px-8 py-3 border-2 border-white/20 text-base font-medium rounded-lg text-white hover:bg-white/10 transition-colors duration-200"
              >
                View Pricing Plans
              </Link>
            </div>
            <p className="mt-4 text-sm text-neutral-400">
              No credit card required • Cancel anytime
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HowItWorks;
