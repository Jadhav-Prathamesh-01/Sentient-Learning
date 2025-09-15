'use client';
import React, { useState, useEffect } from 'react';
import Lottie from 'lottie-react';

const ContactAnimation = () => {
  const [animationData, setAnimationData] = useState(null);

  useEffect(() => {
    fetch('/animations/contact.json')
      .then(response => response.json())
      .then(data => setAnimationData(data))
      .catch(error => console.error('Error loading animation:', error));
  }, []);

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl shadow-xl p-8 text-center transform transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
      <div className="w-full max-w-xs mx-auto mb-6">
        {animationData ? (
          <Lottie 
            animationData={animationData} 
            loop={true}
            autoplay={true}
            style={{ width: '100%', height: '280px' }}
          />
        ) : (
          <div className="w-full h-72 bg-blue-100 rounded-xl flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mb-3">
        Ready to Get Started?
      </h3>
      <p className="text-gray-600 text-lg leading-relaxed">
        Our team is here to help you achieve your educational goals with personalized AI learning solutions.
      </p>
    </div>
  );
};

export default ContactAnimation;