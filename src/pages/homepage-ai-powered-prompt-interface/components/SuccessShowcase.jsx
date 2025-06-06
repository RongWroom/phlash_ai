import React, { useState, useEffect } from 'react';
import Icon from 'components/AppIcon';
import Image from 'components/AppImage';

const SuccessShowcase = () => {
  const [currentExample, setCurrentExample] = useState(0);

  const successExamples = [
    {
      id: 1,
      originalPrompt: "I need headshots for LinkedIn that make me look approachable but professional",
      matchedPhotographer: {
        name: "Sarah Chen",
        specialty: "Corporate Headshots",
        location: "London",
        style: "Natural & Professional",
        portfolio: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face"
      },
      resultImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=400&fit=crop&crop=face",
      clientFeedback: "Perfect match! Sarah understood exactly what I needed for my professional brand.",
      matchScore: 98
    },
    {
      id: 2,
      originalPrompt: "Looking for a photographer who captures candid moments at corporate events in Manchester",
      matchedPhotographer: {
        name: "James Wilson",
        specialty: "Event Photography",
        location: "Manchester",
        style: "Documentary & Candid",
        portfolio: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop"
      },
      resultImage: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=300&h=400&fit=crop",
      clientFeedback: "James captured our company culture beautifully. The AI match was spot-on!",
      matchScore: 96
    },
    {
      id: 3,
      originalPrompt: "Need someone who specializes in product photography for my e-commerce business",
      matchedPhotographer: {
        name: "Emma Rodriguez",
        specialty: "Product Photography",
        location: "Birmingham",
        style: "Clean & Commercial",
        portfolio: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop"
      },
      resultImage: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=300&h=400&fit=crop",
      clientFeedback: "Emma's product shots increased our conversion rate by 40%. Amazing results!",
      matchScore: 99
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentExample((prev) => (prev + 1) % successExamples.length);
    }, 5000);
    return () => clearInterval(timer);
    }, [successExamples.length]);

  const currentData = successExamples[currentExample];

  return (
    <section className="py-24 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-headline font-light text-neutral-900 tracking-normal mb-6">
            See Our AI in Action
          </h2>
          <p className="text-xl text-neutral-600 leading-relaxed max-w-3xl mx-auto">
            Real prompts, perfect matches. Watch how our AI transforms photography needs into successful bookings.
          </p>
        </div>

        {/* Success Example Showcase */}
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg border border-neutral-200 p-6 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              {/* Left Side - Prompt & Match Details */}
              <div className="space-y-6">
                {/* Original Prompt */}
                <div className="bg-neutral-100 rounded-lg p-4">
                  <div className="flex items-start space-x-3 mb-3">
                    <Icon name="MessageSquare" size={20} className="text-neutral-900 mt-1" />
                    <span className="font-semibold text-neutral-900">Original Prompt:</span>
                  </div>
                  <p className="text-neutral-600 italic">
                    "{currentData.originalPrompt}"
                  </p>
                </div>

                {/* AI Match Result */}
                <div className="border-l-4 border-rose-400 pl-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <Icon name="Zap" size={20} className="text-rose-400" />
                    <span className="font-semibold text-neutral-900">AI Match Result:</span>
                    <div className="bg-cyan-100 text-cyan-700 px-2 py-1 rounded-full text-sm font-medium">
                      {currentData.matchScore}% Match
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-lg text-neutral-900">
                      {currentData.matchedPhotographer.name}
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-sm text-neutral-600">
                      <div className="flex items-center space-x-2">
                        <Icon name="Camera" size={14} />
                        <span>{currentData.matchedPhotographer.specialty}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Icon name="MapPin" size={14} />
                        <span>{currentData.matchedPhotographer.location}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Icon name="Palette" size={14} />
                        <span>{currentData.matchedPhotographer.style}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Client Feedback */}
                <div className="bg-neutral-100 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <Icon name="Quote" size={20} className="text-neutral-900 mt-1" />
                    <div>
                      <p className="text-neutral-600 italic mb-2">
                        {currentData.clientFeedback}
                      </p>
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Icon key={i} name="Star" size={14} className="text-cyan-600 fill-current" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - Visual Results */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* Photographer Portfolio */}
                  <div className="space-y-2">
                    <span className="text-sm font-medium text-neutral-600">Photographer Portfolio</span>
                    <div className="aspect-square rounded-lg overflow-hidden shadow-md border border-neutral-200">
                      <Image
                        src={currentData.matchedPhotographer.portfolio}
                        alt={`${currentData.matchedPhotographer.name} portfolio`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Result Sample */}
                  <div className="space-y-2">
                    <span className="text-sm font-medium text-neutral-600">Final Result</span>
                    <div className="aspect-square rounded-lg overflow-hidden shadow-md border border-neutral-200">
                      <Image
                        src={currentData.resultImage}
                        alt="Photography result"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Success Metrics */}
                <div className="bg-cyan-50 rounded-lg p-4">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-cyan-600">
                        {currentData.matchScore}%
                      </div>
                      <div className="text-xs text-cyan-700">Match Score</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-cyan-600">24h</div>
                      <div className="text-xs text-cyan-700">Booking Time</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-cyan-600">5★</div>
                      <div className="text-xs text-cyan-700">Client Rating</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Dots */}
          <div className="flex justify-center space-x-2 mt-8">
            {successExamples.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentExample(index)}
                className={`w-3 h-3 rounded-full transition-all duration-200 ${
                  index === currentExample
                    ? 'bg-cyan-600 scale-125' :'bg-neutral-300 hover:bg-neutral-400'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SuccessShowcase;
