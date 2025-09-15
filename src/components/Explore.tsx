'use client';

import React, { useState } from 'react';
import RoleSelectionDialog from './RoleSelectionDialog';

const Explore = () => {
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);

  const handleStartExploring = () => {
    setIsRoleDialogOpen(true);
  };

  return (
    <>
      <div id="explore-section" className="w-full min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-100 flex items-center justify-center relative">
        <div className="text-center z-10 px-4">
          <h2 className="text-6xl font-bold text-gray-800 mb-6">AI-Powered Learning</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Revolutionary AI buddies that make learning fun, personalized, and effective for every college student.
          </p>
          <div className="mt-12 flex justify-center">
            <button 
              onClick={handleStartExploring}
              className="flex items-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-full text-gray-700 font-medium shadow-sm hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
            >
              <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Start Exploring
            </button>
          </div>
        </div>
        
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-4 -right-4 w-72 h-72 bg-blue-200 rounded-full opacity-20 blur-3xl"></div>
          <div className="absolute -bottom-4 -left-4 w-96 h-96 bg-indigo-200 rounded-full opacity-20 blur-3xl"></div>
        </div>
      </div>

      {/* Role Selection Dialog */}
      <RoleSelectionDialog 
        isOpen={isRoleDialogOpen}
        onClose={() => setIsRoleDialogOpen(false)}
      />
    </>
  );
};

export default Explore;
