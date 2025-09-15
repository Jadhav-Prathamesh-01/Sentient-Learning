'use client';

import React from 'react';

interface Plan {
  id: 'basic' | 'standard' | 'premium';
  name: string;
  type: string;
  price: string;
  duration: string;
  description: string;
  features: string[];
  aiAccess: string;
  tools: string[];
  specialFeatures: string[];
  popular?: boolean;
}

interface PlanCardProps {
  plan: Plan;
  onChoose: () => void;
}

const PlanCard: React.FC<PlanCardProps> = ({ plan, onChoose }) => {
  const getCardStyle = () => {
    switch (plan.id) {
      case 'basic':
        return 'border-blue-200 hover:border-blue-300 bg-white hover:shadow-blue-100/50';
      case 'standard':
        return 'border-purple-200 hover:border-purple-300 ring-2 ring-purple-100 bg-white hover:shadow-purple-100/50 transform scale-105';
      case 'premium':
        return 'border-green-200 hover:border-green-300 bg-white hover:shadow-green-100/50';
      default:
        return 'border-gray-200 hover:border-gray-300 bg-white';
    }
  };

  const getButtonStyle = () => {
    switch (plan.id) {
      case 'basic':
        return 'bg-blue-600 hover:bg-blue-700';
      case 'standard':
        return 'bg-purple-600 hover:bg-purple-700';
      case 'premium':
        return 'bg-green-600 hover:bg-green-700';
      default:
        return 'bg-gray-600 hover:bg-gray-700';
    }
  };

  return (
    <div className={`relative rounded-2xl shadow-lg p-8 transform transition-all duration-300 hover:scale-105 border-2 ${getCardStyle()}`}>
      {plan.popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
          <div className="bg-purple-600 text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
            MOST POPULAR
          </div>
        </div>
      )}

      {/* Plan Type Badge */}
      <div className="absolute top-6 right-6">
        <div className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${
          plan.id === 'basic' ? 'bg-blue-600' :
          plan.id === 'standard' ? 'bg-purple-600' :
          'bg-green-600'
        }`}>
          {plan.type}
        </div>
      </div>

      {/* Header */}
      <div className="text-center mb-8 pt-4">
        <div className="mb-6">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
        </div>
        <div className="flex items-baseline justify-center mb-6">
          <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
          <span className="text-lg text-gray-600 ml-2">{plan.duration}</span>
        </div>
        <p className="text-gray-600 text-sm leading-relaxed max-w-sm mx-auto">{plan.description}</p>
      </div>

      {/* AI Access Highlight */}
      <div className="mb-8">
        <div className={`${
          plan.id === 'basic' ? 'bg-blue-50 border-blue-200' :
          plan.id === 'standard' ? 'bg-purple-50 border-purple-200' :
          'bg-green-50 border-green-200'
        } border rounded-lg p-4 text-center`}>
          <h4 className="font-semibold text-base text-gray-900 mb-2">AI Intelligence Access</h4>
          <p className={`font-medium text-sm ${
            plan.id === 'basic' ? 'text-blue-700' :
            plan.id === 'standard' ? 'text-purple-700' :
            'text-green-700'
          }`}>{plan.aiAccess}</p>
        </div>
      </div>

      {/* Features */}
      <div className="mb-8">
        <h4 className="font-semibold text-lg text-gray-900 mb-4">Core Features</h4>
        <ul className="space-y-3">
          {plan.features.slice(0, 4).map((feature, index) => (
            <li key={index} className="flex items-center text-sm text-gray-700">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0"></div>
              <span>{feature}</span>
            </li>
          ))}
          {plan.features.length > 4 && (
            <li className="text-sm text-gray-500 italic text-center pt-2">
              + {plan.features.length - 4} additional features
            </li>
          )}
        </ul>
      </div>

      {/* Tools */}
      <div className="mb-8">
        <h4 className="font-semibold text-lg text-gray-900 mb-4">AI-Powered Tools</h4>
        <ul className="space-y-3">
          {plan.tools.slice(0, 3).map((tool, index) => (
            <li key={index} className="flex items-center text-sm text-gray-700">
              <div className={`w-2 h-2 rounded-full mr-3 flex-shrink-0 ${
                plan.id === 'basic' ? 'bg-blue-500' :
                plan.id === 'standard' ? 'bg-purple-500' :
                'bg-green-500'
              }`}></div>
              <span>{tool}</span>
            </li>
          ))}
          {plan.tools.length > 3 && (
            <li className="text-sm text-gray-500 italic text-center pt-2">
              + {plan.tools.length - 3} additional tools
            </li>
          )}
        </ul>
      </div>

      {/* Special Features */}
      <div className="mb-8">
        <h4 className="font-semibold text-lg text-gray-900 mb-4">Premium Benefits</h4>
        <ul className="space-y-3">
          {plan.specialFeatures.slice(0, 3).map((feature, index) => (
            <li key={index} className="flex items-center text-sm text-gray-700">
              <div className="w-2 h-2 bg-amber-500 rounded-full mr-3 flex-shrink-0"></div>
              <span>{feature}</span>
            </li>
          ))}
          {plan.specialFeatures.length > 3 && (
            <li className="text-sm text-gray-500 italic text-center pt-2">
              + {plan.specialFeatures.length - 3} exclusive benefits
            </li>
          )}
        </ul>
      </div>

      {/* Choose Button */}
      <button
        onClick={onChoose}
        className={`w-full text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 hover:shadow-lg ${getButtonStyle()}`}
      >
        Get Started
      </button>
    </div>
  );
};

export default PlanCard;