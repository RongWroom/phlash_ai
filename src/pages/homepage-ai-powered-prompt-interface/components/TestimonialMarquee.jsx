import React, { useState, useEffect } from 'react';
import Icon from 'components/AppIcon';
import Image from 'components/AppImage';

const TestimonialMarquee = () => {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const testimonials = [
    {
      id: 1,
      name: "Sarah Mitchell",
      role: "Marketing Director",
      company: "TechStart London",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face",
      content: `Phlash AI completely transformed how we book photography. Instead of spending hours researching photographers, I just described what we needed and got perfect matches instantly. The photographer they matched us with understood our brand perfectly.`,
      rating: 5,
      projectType: "Corporate Headshots",
      location: "London"
    },
    {
      id: 2,
      name: "James Rodriguez",
      role: "Event Manager",
      company: "Premier Events",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
      content: `The AI matching is incredible. I described our need for candid event photography and got matched with someone who specialized exactly in that style. The results exceeded our expectations and our client was thrilled.`,
      rating: 5,
      projectType: "Event Photography",
      location: "Manchester"
    },
    {
      id: 3,
      name: "Emma Thompson",
      role: "Small Business Owner",
      company: "Artisan Bakery",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
      content: `As a small business owner, I was worried about finding affordable quality photography. Phlash AI not only found me the perfect photographer but also helped me understand exactly what I needed for my brand.`,
      rating: 5,
      projectType: "Product Photography",
      location: "Birmingham"
    },
    {
      id: 4,
      name: "Michael Chen",
      role: "HR Director",
      company: "Global Finance Corp",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
      content: `We needed headshots for 50+ employees and Phlash AI made it seamless. The photographer they matched us with had experience with large corporate shoots and delivered consistent, professional results for everyone.`,
      rating: 5,
      projectType: "Corporate Photography",
      location: "Edinburgh"
    },
    {
      id: 5,
      name: "Lisa Parker",
      role: "Creative Director",
      company: "Design Studio",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face",
      content: `The AI understood our creative vision better than we expected. We described our need for artistic product shots and got matched with a photographer whose style was exactly what we had in mind but couldn't articulate.`,
      rating: 5,
      projectType: "Creative Photography",
      location: "Bristol"
    },
    {
      id: 6,
      name: "David Wilson",
      role: "Startup Founder",
      company: "InnovateTech",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face",
      content: `Booking photography used to be such a hassle. Phlash AI made it as easy as having a conversation. The photographer they found captured our company culture perfectly and the whole process was stress-free.`,
      rating: 5,
      projectType: "Startup Photography",
      location: "Cambridge"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const currentData = testimonials[currentTestimonial];

  return (
    <section className="py-24 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-headline font-light text-neutral-900 tracking-normal mb-4">
            What Our Clients Say
          </h2>
          <p className="text-xl text-neutral-600 leading-relaxed max-w-3xl mx-auto">
            Real stories from real clients who found their perfect photographer through Phlash AI
          </p>
        </div>

        {/* Main Testimonial Display */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl p-8 lg:p-12 relative border border-neutral-200 shadow-lg">
            {/* Navigation Arrows */}
            <button
              onClick={prevTestimonial}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md hover:shadow-lg border border-neutral-200 flex items-center justify-center transition-all duration-200 hover:scale-110"
            >
              <Icon name="ChevronLeft" size={20} className="text-cyan-600" />
            </button>
            
            <button
              onClick={nextTestimonial}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md hover:shadow-lg border border-neutral-200 flex items-center justify-center transition-all duration-200 hover:scale-110"
            >
              <Icon name="ChevronRight" size={20} className="text-cyan-600" />
            </button>

            <div className="text-center">
              {/* Quote Icon */}
              <div className="w-16 h-16 bg-cyan-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Icon name="Quote" size={32} color="white" />
              </div>

              {/* Testimonial Content */}
              <blockquote className="text-lg lg:text-xl text-neutral-700 leading-relaxed mb-8 max-w-3xl mx-auto">
                "{currentData.content}"
              </blockquote>

              {/* Rating */}
              <div className="flex justify-center space-x-1 mb-6">
                {[...Array(currentData.rating)].map((_, i) => (
                  <Icon key={i} name="Star" size={20} className="text-rose-400 fill-current" />
                ))}
              </div>

              {/* Client Info */}
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shadow-md border border-neutral-200">
                    <Image
                      src={currentData.avatar}
                      alt={currentData.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-neutral-900 text-lg">
                      {currentData.name}
                    </div>
                    <div className="text-neutral-600">
                      {currentData.role}
                    </div>
                    <div className="text-neutral-400 text-sm">
                      {currentData.company}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4 text-sm">
                  <div className="flex items-center space-x-2 bg-white rounded-full px-3 py-1 shadow-sm border border-neutral-200">
                    <Icon name="Camera" size={14} className="text-cyan-600" />
                    <span className="text-neutral-700">{currentData.projectType}</span>
                  </div>
                  <div className="flex items-center space-x-2 bg-white rounded-full px-3 py-1 shadow-sm border border-neutral-200">
                    <Icon name="MapPin" size={14} className="text-cyan-600" />
                    <span className="text-neutral-700">{currentData.location}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Testimonial Indicators */}
          <div className="flex justify-center space-x-2 mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentTestimonial(index)}
                className={`w-3 h-3 rounded-full transition-all duration-200 ${
                  index === currentTestimonial 
                    ? 'bg-cyan-600 scale-125' :'bg-neutral-300 hover:bg-neutral-400'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Quick Stats from Testimonials */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="text-center p-6 bg-white rounded-xl border border-neutral-200 shadow-md">
            <div className="text-3xl font-bold text-cyan-600 mb-2">100%</div>
            <div className="text-neutral-600">Client Satisfaction</div>
          </div>
          <div className="text-center p-6 bg-white rounded-xl border border-neutral-200 shadow-md">
            <div className="text-3xl font-bold text-cyan-600 mb-2">4.9★</div>
            <div className="text-neutral-600">Average Rating</div>
          </div>
          <div className="text-center p-6 bg-white rounded-xl border border-neutral-200 shadow-md">
            <div className="text-3xl font-bold text-cyan-600 mb-2">24h</div>
            <div className="text-neutral-600">Average Booking Time</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialMarquee;