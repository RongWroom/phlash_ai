import React, { useState, useEffect } from 'react';
import Icon from 'components/AppIcon';
import Image from 'components/AppImage';

const PortfolioLightbox = ({ images, photographer, isOpen, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goToPrevious();
      if (e.key === 'ArrowRight') goToNext();
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, currentIndex]);

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToImage = (index) => {
    setCurrentIndex(index);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/50 to-transparent p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full overflow-hidden">
              <Image
                src={photographer.heroImage}
                alt={photographer.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="text-white font-headline font-semibold text-lg">
                {photographer.name}
              </h3>
              <p className="text-white/80 text-sm">
                Portfolio ({currentIndex + 1} of {images.length})
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all duration-200"
          >
            <Icon name="X" size={20} color="white" />
          </button>
        </div>
      </div>

      {/* Main Image */}
      <div className="flex items-center justify-center h-full px-4 py-20">
        <div className="relative max-w-4xl max-h-full">
          <Image
            src={images[currentIndex]}
            alt={`Portfolio image ${currentIndex + 1}`}
            className="max-w-full max-h-full object-contain rounded-lg"
          />
          
          {/* Navigation Arrows */}
          {images.length > 1 && (
            <>
              <button
                onClick={goToPrevious}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center transition-all duration-200"
              >
                <Icon name="ChevronLeft" size={24} color="white" />
              </button>
              
              <button
                onClick={goToNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center transition-all duration-200"
              >
                <Icon name="ChevronRight" size={24} color="white" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Thumbnail Strip */}
      {images.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-6">
          <div className="flex justify-center space-x-2 overflow-x-auto">
            {images.map((image, index) => (
              <button
                key={index}
                onClick={() => goToImage(index)}
                className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                  index === currentIndex
                    ? 'border-white' :'border-transparent opacity-60 hover:opacity-80'
                }`}
              >
                <Image
                  src={image}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Image Counter */}
      <div className="absolute bottom-6 right-6 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
        {currentIndex + 1} / {images.length}
      </div>

      {/* Booking CTA */}
      <div className="absolute top-1/2 right-6 -translate-y-1/2">
        <div className="bg-white rounded-lg p-4 shadow-lg max-w-xs">
          <h4 className="font-headline font-semibold text-text-primary mb-2">
            Like what you see?
          </h4>
          <p className="text-sm text-text-secondary mb-4">
            Book {photographer.name} through Phlash AI for your next shoot.
          </p>
          <button
            onClick={onClose}
            className="btn-primary w-full flex items-center justify-center space-x-2"
          >
            <Icon name="Calendar" size={16} color="white" />
            <span>Book Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PortfolioLightbox;