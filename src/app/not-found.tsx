'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import Lottie to avoid SSR issues
const Lottie = dynamic(() => import('lottie-react'), { ssr: false });

const NotFound = () => {
  const [animationData, setAnimationData] = useState(null);

  useEffect(() => {
    // Load the error404 animation
    const loadAnimation = async () => {
      try {
        const response = await fetch('/animations/error404.json');
        const data = await response.json();
        setAnimationData(data);
      } catch (error) {
        console.error('Failed to load 404 animation:', error);
      }
    };

    loadAnimation();
  }, []);

  return (
    <div className="fixed inset-0 bg-white flex items-center justify-center overflow-hidden">
      {animationData && Lottie && (
        <Lottie 
          animationData={animationData}
          loop={true}
          autoplay={true}
          style={{ 
            width: '100vw', 
            height: '100vh',
            maxWidth: '100%',
            maxHeight: '100%'
          }}
          className="w-full h-full object-contain"
        />
      )}
    </div>
  );
};

export default NotFound;
