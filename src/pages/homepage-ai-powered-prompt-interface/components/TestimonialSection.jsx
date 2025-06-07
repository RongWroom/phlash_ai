import React, { useState, useEffect } from 'react';
import Icon from 'components/AppIcon';
import Image from 'components/AppImage';

const TestimonialSection = () => {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const testimonials = [
    {
      id: 1,
      name: "Sarah Mitchell",
      role: "Marketing Director",
      company: "TechStart London",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
      rating: 5,
      content: `The AI matching was incredibly accurate. I described needing "modern, approachable headshots for a tech company" and got matched with Emma who understood exactly what I needed. The whole process felt effortless, and the results exceeded my expectations. No more scrolling through endless portfolios!`,
      highlight: "AI matching was incredibly accurate"
    },
    {
      id: 2,
      name: "James Rodriguez",
      role: "Small Business Owner",
      company: "Rodriguez Consulting",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      rating: 5,
      content: `I was skeptical about AI choosing my photographer, but Phlash AI nailed it. The photographer they matched me with specialized in exactly the type of corporate photography I needed. The booking process was transparent, and I felt confident throughout. Will definitely use again for future projects.`,
      highlight: "Phlash AI nailed it"
    },
    {
      id: 3,
      name: "Emily Chen",
      role: "Event Coordinator",
      company: "Premier Events UK",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
      rating: 5,
      content: `The transparency in the matching process gave me confidence in the platform. I could see exactly why each photographer was recommended for our corporate event. The AI understood our need for someone experienced with large groups and formal settings. Perfect match on the first try!`,
      highlight: "Perfect match on the first try"
    },
    {
      id: 4,
      name: "Michael Thompson",
      role: "Startup Founder",
      company: "InnovateLab",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      rating: 5,
      content: `What impressed me most was how the AI understood the nuance in my request. I needed someone who could capture both professional headshots and candid team photos. The photographer they matched me with was perfect for both styles. The booking protection gave me peace of mind as a first-time user.`,
      highlight: "AI understood the nuance in my request"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <section className="py-16 lg:py-24 bg-gradient-to-br from-neutral-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-headline font-bold text-neutral-900 mb-6">
            What Our Clients Say About Our AI
          </h2>
          <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
            Real feedback from clients who've experienced the power of AI-powered photographer matching.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Main Testimonial */}
          <div className="bg-white rounded-xl shadow-xl border border-neutral-200 p-6 lg:p-8 mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-500/10 to-rose-400/10 rounded-full transform translate-x-16 -translate-y-16"></div>
            
            <div className="relative">
              <div className="flex items-start space-x-6 mb-6">
                <div className="relative flex-shrink-0">
                  <Image
                    src={testimonials[activeTestimonial].avatar}
                    alt={testimonials[activeTestimonial].name}
                    className="w-16 h-16 rounded-full object-cover shadow-md"
                  />
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-gradient-to-br from-cyan-600 to-rose-400 rounded-full flex items-center justify-center shadow-md">
                    <Icon name="Quote" size={14} color="white" />
                  </div>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="font-semibold text-neutral-900">
                      {testimonials[activeTestimonial].name}
                    </h3>
                    <div className="flex items-center space-x-1">
                      {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                        <Icon key={i} name="Star" size={14} className="text-yellow-400 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-neutral-600">
                    {testimonials[activeTestimonial].role} at {testimonials[activeTestimonial].company}
                  </p>
                </div>
              </div>

              <blockquote className="text-lg text-neutral-700 leading-relaxed mb-6">
                "{testimonials[activeTestimonial].content}"
              </blockquote>

              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-rose-400 rounded-full"></div>
                <span className="text-sm font-medium text-rose-500">
                  {testimonials[activeTestimonial].highlight}
                </span>
              </div>
            </div>
          </div>

          {/* Testimonial Navigation */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {testimonials.map((testimonial, index) => (
              <button
                key={testimonial.id}
                onClick={() => setActiveTestimonial(index)}
                className={`p-4 rounded-lg text-left transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-opacity-50 ${
                  activeTestimonial === index
                    ? 'bg-white shadow-xl border-2 border-cyan-500 scale-105'
                    : 'bg-white/70 hover:bg-white shadow-lg border border-neutral-200'
                }`}
              >
                <div className="flex items-center space-x-3 mb-2">
                  <Image
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-neutral-900 text-sm truncate">
                      {testimonial.name}
                    </h4>
                    <p className="text-xs text-neutral-500 truncate">
                      {testimonial.company}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Icon key={i} name="Star" size={12} className="text-yellow-400 fill-current" />
                  ))}
                </div>
              </button>
            ))}
          </div>

          {/* Progress Indicators */}
          <div className="flex justify-center space-x-2 mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveTestimonial(index)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 focus:outline-none ${
                  activeTestimonial === index ? 'bg-cyan-500 w-6' : 'bg-neutral-300 hover:bg-neutral-400'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Trust Stats - Reusing similar styling from your design system */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="p-4">
            <div className="text-4xl font-bold text-cyan-600 mb-2">98%</div>
            <div className="text-neutral-600">Match Satisfaction</div>
          </div>
          <div className="p-4">
            <div className="text-4xl font-bold text-cyan-600 mb-2">4.9/5</div>
            <div className="text-neutral-600">Average Rating</div>
          </div>
          <div className="p-4">
            <div className="text-4xl font-bold text-cyan-600 mb-2">10k+</div>
            <div className="text-neutral-600">Happy Clients</div>
          </div>
          <div className="p-4">
            <div className="text-4xl font-bold text-cyan-600 mb-2">500+</div>
            <div className="text-neutral-600">Vetted Photographers</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialSection;
