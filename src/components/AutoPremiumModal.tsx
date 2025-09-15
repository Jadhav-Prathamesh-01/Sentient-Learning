import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';

interface AutoPremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  planType: 'premium' | 'standard';
}

const AutoPremiumModal: React.FC<AutoPremiumModalProps> = ({ isOpen, onClose, planType }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    institutionCode: '',
    institutionName: '',
    phone: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      // Validate required fields
      if (!formData.fullName || !formData.email || !formData.institutionCode || !formData.institutionName) {
        throw new Error('Please fill in all required fields');
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        throw new Error('Please enter a valid email address');
      }

      // Create user data for the subscription
      const userData = {
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone || null,
        plan_type: planType,
        institution_code: formData.institutionCode.toLowerCase(),
        institution_name: formData.institutionName,
        subscription_status: 'active',
        subscription_start_date: new Date().toISOString(),
        subscription_end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
      };

      // Insert into users table - triggers will handle role assignment and table creation
      const { data: newUser, error: dbError } = await supabase
        .from('users')
        .insert([userData])
        .select()
        .single();

      if (dbError) {
        throw dbError;
      }

      console.log('✅ Subscription successful:', newUser);

      // If premium plan, create college table
      if (planType === 'premium' && newUser.institution_code) {
        console.log('🏫 Creating college table:', newUser.institution_code);
        
        try {
          const response = await fetch('/api/create-college-table/', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              institutionCode: newUser.institution_code,
              institutionName: newUser.institution_name
            })
          });

          const result = await response.json();
          
          if (result.success) {
            console.log('✅ College table ready:', result.institutionCode);
          } else {
            console.log('⚠️ College table needs manual setup');
            console.log('📝 Instructions:', result.manualSetup?.instructions);
            console.log('📋 SQL to run:', result.manualSetup?.sql);
            
            // Show user-friendly message about manual setup
            setMessage(`🎉 ${planType.toUpperCase()} subscription successful! Your institution "${formData.institutionName}" has been set up. 

⚠️ Manual Step Required: Please contact your administrator to create the college table "${newUser.institution_code}" for student/teacher registrations.`);
          }
        } catch (tableError) {
          console.log('⚠️ Error calling table creation API:', tableError);
        }
      }
      
      setMessage(`🎉 ${planType.toUpperCase()} subscription successful! Your institution "${formData.institutionName}" has been automatically set up. You can now use "${formData.institutionCode}" as a college code for registrations.`);
      setMessageType('success');
      
      // Reset form after 3 seconds
      setTimeout(() => {
        setFormData({
          fullName: '',
          email: '',
          institutionCode: '',
          institutionName: '',
          phone: ''
        });
        onClose();
      }, 3000);
    } catch (error) {
      console.error('Subscription error:', error);
      setMessage('Subscription failed. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {planType.charAt(0).toUpperCase() + planType.slice(1)} Plan Subscription
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl font-bold"
          >
            ×
          </button>
        </div>

        {message && (
          <div className={`mb-4 p-3 rounded-lg text-sm ${
            messageType === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-300' 
              : 'bg-red-100 text-red-800 border border-red-300'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name *
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Institution Name *
            </label>
            <input
              type="text"
              name="institutionName"
              value={formData.institutionName}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              placeholder="Enter your institution name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Institution Code *
            </label>
            <input
              type="text"
              name="institutionCode"
              value={formData.institutionCode}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              placeholder="Create a unique code (e.g., 'myuni2024')"
            />
            <p className="text-xs text-gray-500 mt-1">
              This will be the college code that your students/teachers use for registration
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              placeholder="Enter your phone number"
            />
          </div>

          <div className="bg-blue-50 p-4 rounded-lg mb-4">
            <h3 className="font-semibold text-blue-800 mb-2">What happens next:</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Your institution will be automatically set up</li>
              <li>• Students/teachers can register using your institution code</li>
              <li>• You get access to {planType} plan features</li>
              <li>• Dedicated dashboard for your institution</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold disabled:opacity-50"
          >
            {isLoading ? 'Setting up...' : `Subscribe to ${planType.charAt(0).toUpperCase() + planType.slice(1)} Plan`}
          </button>
        </form>

        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            By subscribing, you agree to our terms of service and privacy policy.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AutoPremiumModal;