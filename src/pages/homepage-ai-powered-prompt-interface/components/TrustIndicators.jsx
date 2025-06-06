import React, { useState, useEffect } from 'react';
import Icon from 'components/AppIcon';

const TrustIndicators = () => {
  const [bookingCount, setBookingCount] = useState(2847);
  const [photographerCount, setPhotographerCount] = useState(523);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setBookingCount(prev => prev + 1);
      }
      if (Math.random() > 0.9) {
        setPhotographerCount(prev => prev + 1);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const trustMetrics = [
    {
      icon: "Users",
      value: bookingCount.toLocaleString(),
      label: "Successful Bookings",
      color: "primary",
      isLive: true
    },
    {
      icon: "Camera",
      value: photographerCount.toLocaleString(),
      label: "Vetted Photographers",
      color: "accent",
      isLive: true
    },
    {
      icon: "Star",
      value: "4.9",
      label: "Average Rating",
      color: "warning",
      isLive: false
    },
    {
      icon: "MapPin",
      value: "50+",
      label: "UK Cities Covered",
      color: "success",
      isLive: false
    }
  ];

  const trustBadges = [
    {
      icon: "Shield",
      title: "Secure Payments",
      description: "Bank-level encryption and payment protection"
    },
    {
      icon: "UserCheck",
      title: "Vetted Professionals",
      description: "Every photographer verified and background checked"
    },
    {
      icon: "Clock",
      title: "24/7 Support",
      description: "Round-the-clock assistance for your bookings"
    },
    {
      icon: "Award",
      title: "Satisfaction Guarantee",
      description: "100% money-back guarantee if not satisfied"
    }
  ];

  return (
    <section className="py-24 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Live Metrics */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-headline font-light text-neutral-900 tracking-wider mb-4">
            Trusted by Thousands
          </h2>
          <p className="text-xl text-neutral-600 leading-relaxed mb-12 max-w-3xl mx-auto">
            Join the growing community of satisfied clients who found their perfect photographer through Phlash AI
          </p>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {trustMetrics.map((metric, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg border border-neutral-200 transition-all duration-300">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4 ${
                  metric.color === 'primary' ? 'bg-neutral-900' :
                  metric.color === 'accent' ? 'bg-rose-400' :
                  metric.color === 'warning'? 'bg-cyan-600' : 'bg-cyan-600'
                }`}>
                  <Icon 
                    name={metric.icon} 
                    size={24} 
                    color="white" 
                  />
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <div className="text-3xl lg:text-4xl font-bold text-neutral-900">
                      {metric.value}
                    </div>
                    {metric.isLive && (
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-cyan-600 rounded-full animate-pulse"></div>
                        <span className="text-xs text-cyan-700 font-medium">LIVE</span>
                      </div>
                    )}
                  </div>
                  <div className="text-sm text-neutral-600 font-medium">
                    {metric.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trust Badges */}
        <div className="bg-white rounded-xl shadow-lg border border-neutral-200 p-8 lg:p-12">
          <h3 className="text-2xl font-headline font-light text-neutral-900 text-center tracking-wide mb-8">
            Your Trust & Safety is Our Priority
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trustBadges.map((badge, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-br from-cyan-50 to-rose-50 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Icon 
                    name={badge.icon} 
                    size={28} 
                    className="text-cyan-600 group-hover:text-rose-400 transition-colors duration-300" 
                  />
                </div>
                <h4 className="font-semibold text-neutral-900 mb-2">
                  {badge.title}
                </h4>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {badge.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Security Certifications */}
        <div className="mt-12 text-center">
          <p className="text-sm text-neutral-400 mb-6">
            Certified and compliant with industry standards
          </p>
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
            <div className="flex items-center space-x-2">
              <Icon name="Shield" size={20} className="text-neutral-400" />
              <span className="text-sm font-medium text-neutral-400">SSL Secured</span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="Lock" size={20} className="text-neutral-400" />
              <span className="text-sm font-medium text-neutral-400">GDPR Compliant</span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="CreditCard" size={20} className="text-neutral-400" />
              <span className="text-sm font-medium text-neutral-400">PCI DSS</span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="Award" size={20} className="text-neutral-400" />
              <span className="text-sm font-medium text-neutral-400">ISO 27001</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustIndicators;