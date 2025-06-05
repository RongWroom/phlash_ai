import React from 'react';
import { Link } from 'react-router-dom';
import Icon from 'components/AppIcon';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <div className="w-24 h-24 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-6">
            <Icon name="Camera" size={48} color="white" strokeWidth={2} />
          </div>
          <h1 className="text-6xl font-headline font-bold text-primary mb-4">404</h1>
          <h2 className="text-2xl font-headline font-semibold text-text-primary mb-4">
            Page Not Found
          </h2>
          <p className="text-text-secondary mb-8">
            The page you're looking for doesn't exist. Let's get you back to finding the perfect photographer.
          </p>
        </div>
        
        <div className="space-y-4">
          <Link
            to="/homepage-ai-powered-prompt-interface"
            className="btn-primary w-full flex items-center justify-center space-x-2"
          >
            <Icon name="Home" size={20} color="white" />
            <span>Back to Homepage</span>
          </Link>
          
          <Link
            to="/how-it-works-ai-process-transparency"
            className="btn-secondary w-full flex items-center justify-center space-x-2"
          >
            <Icon name="Lightbulb" size={20} color="white" />
            <span>How It Works</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;