import React, { useState } from 'react';
import Icon from 'components/AppIcon';

const TrustSection = () => {
  const [activeTab, setActiveTab] = useState(0);

  const trustFactors = [
    {
      title: "AI Accuracy",
      icon: "Target",
      content: {
        headline: "98% Match Satisfaction Rate",
        description: `Our AI has been trained on thousands of successful photography bookings, learning from client feedback and photographer performance data. The system continuously improves its matching accuracy through machine learning algorithms that analyze style preferences, communication patterns, and project outcomes.`,
        stats: [
          { label: "Successful Matches", value: "10,000+" },
          { label: "Accuracy Rate", value: "98%" },
          { label: "Repeat Bookings", value: "75%" }
        ]
      }
    },
    {
      title: "Photographer Quality",
      icon: "Shield",
      content: {
        headline: "Rigorous 5-Step Vetting Process",
        description: `Every photographer undergoes comprehensive screening including portfolio review, client reference checks, technical skill assessment, and personality evaluation. We verify credentials, insurance, and professional standing before approval. Only the top 15% of applicants join our network.`,
        stats: [
          { label: "Application Rate", value: "15%" },
          { label: "Average Experience", value: "8+ years" },
          { label: "Client Rating", value: "4.8/5" }
        ]
      }
    },
    {
      title: "Booking Protection",
      icon: "Lock",
      content: {
        headline: "100% Satisfaction Guarantee",
        description: `Your booking is protected from start to finish. We offer secure payment processing, clear contracts, and comprehensive insurance coverage. If you're not satisfied with your photographer match or session results, we'll make it right with a full refund or rebooking at no extra cost.`,
        stats: [
          { label: "Refund Rate", value: "<2%" },
          { label: "Dispute Resolution", value: "24 hours" },
          { label: "Insurance Coverage", value: "£2M" }
        ]
      }
    }
  ];

  const securityFeatures = [
    {
      icon: "CreditCard",
      title: "Secure Payments",
      description: "Bank-level encryption and PCI compliance"
    },
    {
      icon: "FileText",
      title: "Clear Contracts",
      description: "Transparent terms and conditions for every booking"
    },
    {
      icon: "Headphones",
      title: "24/7 Support",
      description: "Human support team available around the clock"
    },
    {
      icon: "Award",
      title: "Quality Assurance",
      description: "Continuous monitoring and feedback collection"
    }
  ];

  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-headline font-bold text-text-primary mb-6">
            Built on Trust & Transparency
          </h2>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto">
            We believe in complete transparency about how our AI works and how we ensure quality matches every time.
          </p>
        </div>

        {/* Trust Tabs */}
        <div className="mb-16">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Tab Navigation */}
            <div className="lg:w-1/3">
              <div className="space-y-2">
                {trustFactors.map((factor, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveTab(index)}
                    className={`w-full text-left p-4 rounded-lg transition-all duration-300 ${
                      activeTab === index
                        ? 'bg-primary text-white shadow-brand'
                        : 'bg-surface hover:bg-primary-50 text-text-primary'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        activeTab === index ? 'bg-white/20' : 'bg-primary-100'
                      }`}>
                        <Icon 
                          name={factor.icon} 
                          size={20} 
                          color={activeTab === index ? 'white' : '#1a365d'} 
                        />
                      </div>
                      <span className="font-semibold">{factor.title}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div className="lg:w-2/3">
              <div className="card h-full">
                <div className="mb-6">
                  <h3 className="text-2xl font-headline font-bold text-text-primary mb-4">
                    {trustFactors[activeTab].content.headline}
                  </h3>
                  <p className="text-text-secondary leading-relaxed">
                    {trustFactors[activeTab].content.description}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-6">
                  {trustFactors[activeTab].content.stats.map((stat, index) => (
                    <div key={index} className="text-center">
                      <div className="text-2xl lg:text-3xl font-bold text-primary mb-2">
                        {stat.value}
                      </div>
                      <div className="text-sm text-text-secondary">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Security Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {securityFeatures.map((feature, index) => (
            <div key={index} className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center mx-auto mb-4 transform group-hover:scale-110 transition-transform duration-300">
                <Icon name={feature.icon} size={24} color="white" strokeWidth={2} />
              </div>
              <h3 className="font-semibold text-text-primary mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-text-secondary">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustSection;