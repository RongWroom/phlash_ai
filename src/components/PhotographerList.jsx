// src/components/PhotographerList.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, MapPin, CheckCircle, XCircle, Clock, Award } from 'lucide-react';

const PhotographerList = ({ photographers, onSelectPhotographer, onContactPhotographer, userContext }) => {
  const [selectedPhotographer, setSelectedPhotographer] = useState(null);
  const [showFullProfile, setShowFullProfile] = useState(false);

  const handlePhotographerSelect = (photographer) => {
    setSelectedPhotographer(photographer);
    setShowFullProfile(true);
    onSelectPhotographer(photographer);
  };

  const formatPrice = (amount, currency = userContext?.preferredCurrency || { symbol: '£', code: 'GBP' }) => {
    return `${currency.symbol}${amount.toLocaleString()}`;
  };

  const getMatchScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-blue-600 bg-blue-50';
    return 'text-orange-600 bg-orange-50';
  };

  if (!photographers || photographers.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <div className="text-gray-400 mb-4">
          <Award className="w-16 h-16 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No Perfect Matches Found</h3>
          <p className="text-gray-500 max-w-md mx-auto">
            We're searching for the best photographers for your needs. Let me adjust the criteria or expand the search area.
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Curated Photographer Matches</h2>
        <p className="text-gray-600">
          I've found {photographers.length} excellent {photographers.length === 1 ? 'photographer' : 'photographers'} that match your requirements
        </p>
      </motion.div>

      {/* Photographer Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
        {photographers.map((photographer, index) => (
          <motion.div
            key={photographer.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300"
          >
            <div className="p-6">
              {/* Header with Match Score */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{photographer.name}</h3>
                    {photographer.verified && (
                      <div className="flex items-center text-green-600">
                        <CheckCircle className="w-5 h-5" />
                        <span className="text-sm font-medium ml-1">Verified</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center text-gray-600 mb-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="text-sm">{photographer.location}</span>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${getMatchScoreColor(photographer.matchScore)}`}>
                  {photographer.matchScore}% Match
                </div>
              </div>

              {/* Rating and Reviews */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center">
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                  <span className="text-lg font-semibold ml-1">{photographer.rating}</span>
                  <span className="text-gray-500 text-sm ml-1">({photographer.reviewCount} reviews)</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Clock className="w-4 h-4 mr-1" />
                  <span className="text-sm">Responds in {photographer.responseTime}h</span>
                </div>
              </div>

              {/* Bio */}
              <p className="text-gray-700 mb-4 line-clamp-2">{photographer.bio}</p>

              {/* Specialties */}
              <div className="mb-4">
                <div className="flex flex-wrap gap-2">
                  {photographer.specialties.slice(0, 3).map((specialty) => (
                    <span
                      key={specialty}
                      className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full capitalize"
                    >
                      {specialty}
                    </span>
                  ))}
                  {photographer.specialties.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                      +{photographer.specialties.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              {/* Match Details */}
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Why this match:</h4>
                <div className="flex flex-wrap gap-2">
                  {photographer.matchDetails.specialtyMatch && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      ✓ Specialty Match
                    </span>
                  )}
                  {photographer.matchDetails.locationMatch && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      ✓ Location Match
                    </span>
                  )}
                  {photographer.matchDetails.budgetMatch && (
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                      ✓ Budget Match
                    </span>
                  )}
                  {photographer.matchDetails.styleMatch && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
                      ✓ Style Match
                    </span>
                  )}
                </div>
              </div>

              {/* Pricing Preview */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Starting Prices:</h4>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(photographer.pricing).slice(0, 2).map(([type, price]) => (
                    <div key={type} className="text-sm">
                      <span className="text-gray-600 capitalize">{type.replace('_', ' ')}: </span>
                      <span className="font-medium">{formatPrice(price)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => handlePhotographerSelect(photographer)}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  View Profile
                </button>
                <button
                  onClick={() => onContactPhotographer(photographer)}
                  className="flex-1 border border-blue-600 text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                >
                  Contact Now
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Full Profile Modal */}
      <AnimatePresence>
        {showFullProfile && selectedPhotographer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowFullProfile(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{selectedPhotographer.name}</h2>
                    <p className="text-gray-600 flex items-center mt-1">
                      <MapPin className="w-4 h-4 mr-1" />
                      {selectedPhotographer.location}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowFullProfile(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                {/* Detailed Profile Content */}
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div>
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold mb-3">About</h3>
                      <p className="text-gray-700">{selectedPhotographer.bio}</p>
                    </div>

                    <div className="mb-6">
                      <h3 className="text-lg font-semibold mb-3">Specialties</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedPhotographer.specialties.map((specialty) => (
                          <span
                            key={specialty}
                            className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium capitalize"
                          >
                            {specialty}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mb-6">
                      <h3 className="text-lg font-semibold mb-3">Styles</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedPhotographer.styles.map((style) => (
                          <span
                            key={style}
                            className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium capitalize"
                          >
                            {style}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div>
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold mb-3">Pricing</h3>
                      <div className="space-y-2">
                        {Object.entries(selectedPhotographer.pricing).map(([type, price]) => (
                          <div key={type} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                            <span className="text-gray-700 capitalize">{type.replace('_', ' ')}</span>
                            <span className="font-semibold text-lg">{formatPrice(price)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mb-6">
                      <h3 className="text-lg font-semibold mb-3">Equipment & Languages</h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Equipment:</p>
                          <p className="text-sm text-gray-800">{selectedPhotographer.equipment.join(', ')}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Languages:</p>
                          <p className="text-sm text-gray-800">{selectedPhotographer.languages.join(', ')}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => {
                      setShowFullProfile(false);
                      onContactPhotographer(selectedPhotographer);
                    }}
                    className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    Start Conversation
                  </button>
                  <button
                    onClick={() => setShowFullProfile(false)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PhotographerList;
