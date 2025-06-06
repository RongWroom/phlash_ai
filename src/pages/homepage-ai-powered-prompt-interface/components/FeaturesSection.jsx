// src/pages/homepage-ai-powered-prompt-interface/components/FeaturesSection.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from 'components/AppIcon';

const processSteps = [
  {
    id: 'describe',
    icon: 'MessageCircle',
    stepLabel: 'Step 1',
    title: 'Describe',
    subtitle: 'Your Vision',
    description: 'Tell us about your photography needs in natural language. Our AI understands context, style preferences, and specific requirements.',
    detailedTitle: 'Describe: Your Vision',
    detailedDescription: 'Tell us about your photography needs in natural language. Our AI understands context, style preferences, and specific requirements.',
    features: [
      { text: 'Natural language processing', icon: 'CheckCircle' },
      { text: 'Context understanding', icon: 'CheckCircle' },
      { text: 'Style recognition', icon: 'CheckCircle' },
    ],
    imagePlaceholder: {
      title: 'You describe your needs',
      example: '"I need headshots for LinkedIn that make me look approachable but professional"',
      status: 'AI analyzing your request...'
    }
  },
  {
    id: 'match',
    icon: 'Zap',
    stepLabel: 'Step 2',
    title: 'Match',
    subtitle: 'AI Processing',
    description: 'Our intelligent algorithm analyzes your prompt against our database of vetted photographers, considering location, specialty, and availability.',
    detailedTitle: 'Match: AI Processing',
    detailedDescription: 'Our intelligent algorithm analyzes your prompt against our database of vetted photographers, considering location, specialty, and availability.',
    features: [
      { text: 'Advanced algorithm', icon: 'CheckCircle' },
      { text: 'Vetted photographers', icon: 'CheckCircle' },
      { text: 'Personalized matches', icon: 'CheckCircle' },
    ],
    imagePlaceholder: {
      title: 'Phlash AI finds matches',
      example: 'Matching photographers based on style, location, and availability...',
      status: 'Presenting top candidates...'
    }
  },
  {
    id: 'book',
    icon: 'CalendarCheck2',
    stepLabel: 'Step 3',
    title: 'Book',
    subtitle: 'Perfect Photographer',
    description: 'Review your personalized matches, compare portfolios, and book directly through our platform with confidence and protection.',
    detailedTitle: 'Book: Perfect Photographer',
    detailedDescription: 'Review your personalized matches, compare portfolios, and book directly through our platform with confidence and protection.',
    features: [
      { text: 'Instant booking', icon: 'CheckCircle' },
      { text: 'Secure payments', icon: 'CheckCircle' },
      { text: 'Satisfaction guarantee', icon: 'CheckCircle' },
    ],
    imagePlaceholder: {
      title: 'Book with confidence',
      example: 'Sarah Chen - Corporate Headshots, London - 98% Match',
      status: 'Booking confirmed!'
    }
  },
];

const FeaturesSection = () => {
  const [activeStep, setActiveStep] = useState(processSteps[0].id);

  const currentStepData = processSteps.find(step => step.id === activeStep);

  const cardVariants = {
    inactive: { 
      backgroundColor: 'rgba(245, 245, 245, 0.8)', // neutral-100 with opacity
      borderColor: '#e5e5e5', // neutral-200
      scale: 1,
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' 
    },
    active: {
      backgroundColor: 'rgba(207, 250, 254, 0.3)', // light cyan-50/cyan-100 mix with opacity
      borderColor: '#0891b2', // cyan-600
      scale: 1.05,
      boxShadow: '0 10px 15px -3px rgba(8, 145, 178, 0.1), 0 4px 6px -2px rgba(8, 145, 178, 0.05)'
    }
  };

  const sectionAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };
  
  const detailedContentAnimation = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeInOut" } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.3, ease: "easeInOut" } }
  };

  return (
    <section className="py-20 md:py-28 bg-neutral-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div 
          className="text-center mb-16 md:mb-20"
          variants={sectionAnimation}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <h2 className="text-3xl md:text-4xl font-light tracking-tight text-neutral-900">
            How Phlash AI Works
          </h2>
          <p className="mt-4 text-lg text-neutral-600 max-w-3xl mx-auto">
            Three simple steps powered by advanced AI to connect you with the perfect photographer
          </p>
          <a href="#detailed-process" className="mt-6 inline-flex items-center text-cyan-600 hover:text-cyan-700 group">
            See detailed process
            <Icon name="ArrowRight" size={16} className="ml-1.5 transition-transform duration-200 ease-in-out group-hover:translate-x-1" />
          </a>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 mb-16 md:mb-20">
          {processSteps.map((step) => (
            <motion.div
              key={step.id}
              className={`p-6 lg:p-8 rounded-xl border cursor-pointer h-full flex flex-col`}
              variants={cardVariants}
              animate={activeStep === step.id ? 'active' : 'inactive'}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              onClick={() => setActiveStep(step.id)}
              layout
            >
              <div className="flex items-center mb-4">
                <Icon name={step.icon} size={24} className={`${activeStep === step.id ? 'text-cyan-600' : 'text-neutral-500'} mr-3`} />
                <span className={`text-xs font-semibold uppercase tracking-wider ${activeStep === step.id ? 'text-cyan-700' : 'text-neutral-600'}`}>{step.stepLabel}</span>
              </div>
              <h3 className="text-xl font-light text-neutral-900 mb-1">{step.title}</h3>
              <p className={`text-sm font-medium ${activeStep === step.id ? 'text-cyan-700' : 'text-neutral-500'} mb-3`}>{step.subtitle}</p>
              <p className="text-neutral-600 text-sm leading-relaxed flex-grow">{step.description}</p>
            </motion.div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {currentStepData && (
            <motion.div 
              key={currentStepData.id} 
              id="detailed-process"
              className="bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-neutral-200"
              variants={detailedContentAnimation}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
                <div>
                  <h3 className="text-2xl font-light text-neutral-900 mb-3">{currentStepData.detailedTitle}</h3>
                  <p className="text-neutral-600 mb-6 leading-relaxed">{currentStepData.detailedDescription}</p>
                  <ul className="space-y-3">
                    {currentStepData.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center">
                        <Icon name={feature.icon} size={20} className="text-emerald-500 mr-3 flex-shrink-0" />
                        <span className="text-neutral-700">{feature.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-neutral-100 p-6 rounded-xl border border-neutral-200 aspect-[4/3] flex flex-col justify-center items-center text-center">
                  <Icon name={currentStepData.icon} size={32} className="text-cyan-600 mb-4" />
                  <p className="text-sm text-neutral-700 font-medium mb-2">{currentStepData.imagePlaceholder.title}</p>
                  <p className="text-xs text-neutral-500 italic mb-3 px-4">{currentStepData.imagePlaceholder.example}</p>
                  <div className="mt-auto w-full">
                    <div className="h-2 bg-cyan-200 rounded-full w-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-cyan-500"
                        initial={{ width: '0%' }}
                        animate={{ width: '60%' }} // Example progress
                        transition={{ duration: 1, ease: 'easeInOut', delay: 0.5 }}
                      />
                    </div>
                    <p className="text-xs text-cyan-700 mt-1.5">{currentStepData.imagePlaceholder.status}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default FeaturesSection;

