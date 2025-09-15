'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { handlePremiumSubscription } from '../utils/institutionManager';

// Utility function to generate institution code
function generateInstitutionCode(collegeName: string, yearEstablished: string): string {
  // Split college name into words and get first letter of each word
  const words = collegeName.toLowerCase().split(' ');
  let initials = '';
  
  for (const word of words) {
    // Skip common words and get first letter of meaningful words
    if (!['of', 'and', 'the', 'for', 'in', 'at', 'by', 'with'].includes(word) && word.length > 0) {
      initials += word.charAt(0);
    }
  }
  
  // If no initials found, fallback to first 4 characters
  if (initials.length === 0) {
    initials = collegeName.replace(/[^a-zA-Z]/g, '').toLowerCase().substring(0, 4);
  }
  
  return initials + yearEstablished;
}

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

interface PlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: Plan | null;
}

interface BasicFormData {
  // Personal Information (for individual student)
  fullName: string;
  email: string;
  password: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  
  // Educational Information
  studentId: string;
  currentEducation: string;
  yearOfStudy: number;
  institution: string;
  department: string;
  
  // Additional Details
  interests: string;
  learningGoals: string;
}

interface StandardFormData {
  // Personal Information (for individual teacher)
  fullName: string;
  email: string;
  password: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  
  // Professional Information
  teacherId: string;
  institutionName: string;
  department: string;
  subjects: string;
  qualification: string;
  teachingExperience: string;
  
  // Additional Details
  specialization: string;
  teachingPreferences: string;
}

interface PremiumFormData {
  // Institution Information
  collegeName: string;
  institutionType: string;
  yearEstablished: string;
  accreditation: string;
  website: string;
  collegeAddress: string;
  
  // Contact Information
  principalName: string;
  principalEmail: string;
  principalPassword: string;
  principalPhone: string;
  
  // Institution Details
  totalStudents: string;
  totalTeachers: string;
  departments: string;
  facilities: string;
  
  // Additional Information
  aboutInstitution: string;
  specialPrograms: string;
}

const PlanModal: React.FC<PlanModalProps> = ({ isOpen, onClose, plan }) => {
  const [basicFormData, setBasicFormData] = useState<BasicFormData>({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    studentId: '',
    currentEducation: '',
    yearOfStudy: 1,
    institution: '',
    department: '',
    interests: '',
    learningGoals: ''
  });

  const [standardFormData, setStandardFormData] = useState<StandardFormData>({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    teacherId: '',
    institutionName: '',
    department: '',
    subjects: '',
    qualification: '',
    teachingExperience: '',
    specialization: '',
    teachingPreferences: ''
  });

  const [premiumFormData, setPremiumFormData] = useState<PremiumFormData>({
    collegeName: '',
    institutionType: '',
    yearEstablished: '',
    accreditation: '',
    website: '',
    collegeAddress: '',
    principalName: '',
    principalEmail: '',
    principalPassword: '',
    principalPhone: '',
    totalStudents: '',
    totalTeachers: '',
    departments: '',
    facilities: '',
    aboutInstitution: '',
    specialPrograms: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !plan) return null;

  const handleBasicInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setBasicFormData(prev => ({
      ...prev,
      [name]: name === 'yearOfStudy' ? parseInt(value) || 1 : value
    }));
    setError(null);
  };

  const handleStandardInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setStandardFormData(prev => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handlePremiumInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setPremiumFormData(prev => ({ ...prev, [name]: value }));
    setError(null);
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const generateInstitutionCode = (collegeName: string, yearEstablished: string) => {
    const words = collegeName.toLowerCase().split(' ');
    const initials = words.map(word => word.charAt(0)).join('');
    return `${initials}${yearEstablished}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (plan.id === 'basic') {
        // Validate required fields for Basic (Student) Plan
        if (!basicFormData.fullName || !basicFormData.email || !basicFormData.studentId) {
          throw new Error('Please fill in all required fields');
        }

        if (!validateEmail(basicFormData.email)) {
          throw new Error('Please enter a valid email address');
        }

        const userData = {
          full_name: basicFormData.fullName,
          email: basicFormData.email,
          password: basicFormData.password,
          phone: basicFormData.phone,
          plan_type: 'basic' as const,
          student_id: basicFormData.studentId,
          institution_name: basicFormData.institution,
          address: basicFormData.address,
          subscription_status: 'active',
          subscription_start_date: new Date().toISOString(),
          subscription_end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        };

        // Insert into users table
        const { data: newUser, error: dbError } = await supabase
          .from('users')
          .insert([userData])
          .select()
          .single();

        if (dbError) {
          throw dbError;
        }

        console.log('✅ Basic plan user created successfully:', newUser);

      } else if (plan.id === 'standard') {
        // Validate required fields for Standard (Teacher) Plan
        if (!standardFormData.fullName || !standardFormData.email || !standardFormData.teacherId) {
          throw new Error('Please fill in all required fields');
        }

        if (!validateEmail(standardFormData.email)) {
          throw new Error('Please enter a valid email address');
        }

        const userData = {
          full_name: standardFormData.fullName,
          email: standardFormData.email,
          password: standardFormData.password,
          phone: standardFormData.phone,
          plan_type: 'standard' as const,
          institution_name: standardFormData.institutionName,
          student_id: standardFormData.teacherId,
          address: standardFormData.address,
          subscription_status: 'active',
          subscription_start_date: new Date().toISOString(),
          subscription_end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
        };

        // Insert into users table
        const { data: newUser, error: dbError } = await supabase
          .from('users')
          .insert([userData])
          .select()
          .single();

        if (dbError) {
          throw dbError;
        }

        console.log('✅ Standard plan user created successfully:', newUser);

      } else if (plan.id === 'premium') {
        // Validate required fields for Premium (Institution) Plan
        if (!premiumFormData.collegeName || !premiumFormData.principalEmail || !premiumFormData.yearEstablished || !premiumFormData.principalName) {
          throw new Error('Please fill in all required fields');
        }

        if (!validateEmail(premiumFormData.principalEmail)) {
          throw new Error('Please enter a valid email address');
        }

        // Insert directly into users table - triggers will handle everything automatically
        const userData = {
          full_name: premiumFormData.principalName,
          email: premiumFormData.principalEmail,
          password: premiumFormData.principalPassword,
          phone: premiumFormData.principalPhone,
          plan_type: 'premium' as const,
          institution_name: premiumFormData.collegeName,
          institution_type: premiumFormData.institutionType,
          year_established: parseInt(premiumFormData.yearEstablished),
          accreditation: premiumFormData.accreditation,
          website: premiumFormData.website,
          college_address: premiumFormData.collegeAddress,
          principal_name: premiumFormData.principalName,
          principal_email: premiumFormData.principalEmail,
          principal_phone: premiumFormData.principalPhone,
          total_students: premiumFormData.totalStudents ? parseInt(premiumFormData.totalStudents) : null,
          total_teachers: premiumFormData.totalTeachers ? parseInt(premiumFormData.totalTeachers) : null,
          departments: premiumFormData.departments,
          facilities: premiumFormData.facilities,
          about_institution: premiumFormData.aboutInstitution,
          special_programs: premiumFormData.specialPrograms,
          subscription_status: 'active',
          subscription_start_date: new Date().toISOString(),
          subscription_end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
        };

        // Insert into users table - database triggers will automatically:
        // 1. Set user_role = 'admin'
        // 2. Generate institution_code 
        // 3. Create college table (e.g., mit1861)
        const { data: newUser, error: dbError } = await supabase
          .from('users')
          .insert([userData])
          .select()
          .single();

        if (dbError) {
          throw dbError;
        }

        const institutionCode = generateInstitutionCode(premiumFormData.collegeName, premiumFormData.yearEstablished);
        console.log('✅ Premium plan user created successfully:', newUser);
        console.log('✅ Institution code generated:', institutionCode);

        // Create college table for premium plan
        if (newUser.institution_code) {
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
              console.log('� SQL to run in Supabase SQL Editor:');
              console.log(result.manualSetup?.sql);
            }
          } catch (tableError) {
            console.log('⚠️ Error calling table creation API:', tableError);
          }
        }

        console.log('✅ Premium subscription completed');
      }

      setSubmitSuccess(true);

      // Reset form data after success
      if (plan.id === 'basic') {
        setBasicFormData({
          fullName: '',
          email: '',
          password: '',
          phone: '',
          dateOfBirth: '',
          gender: '',
          address: '',
          studentId: '',
          currentEducation: '',
          yearOfStudy: 1,
          institution: '',
          department: '',
          interests: '',
          learningGoals: ''
        });
      } else if (plan.id === 'standard') {
        setStandardFormData({
          fullName: '',
          email: '',
          password: '',
          phone: '',
          dateOfBirth: '',
          gender: '',
          address: '',
          teacherId: '',
          institutionName: '',
          department: '',
          subjects: '',
          qualification: '',
          teachingExperience: '',
          specialization: '',
          teachingPreferences: ''
        });
      } else {
        setPremiumFormData({
          collegeName: '',
          institutionType: '',
          yearEstablished: '',
          accreditation: '',
          website: '',
          collegeAddress: '',
          principalName: '',
          principalEmail: '',
          principalPassword: '',
          principalPhone: '',
          totalStudents: '',
          totalTeachers: '',
          departments: '',
          facilities: '',
          aboutInstitution: '',
          specialPrograms: ''
        });
      }

      // Auto close after 3 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
        onClose();
      }, 3000);

    } catch (error: unknown) {
      console.error('Subscription error:', error);
      setError(error instanceof Error ? error.message : 'An error occurred while processing your request');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success message content
  if (submitSuccess) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            🎉 Success!
          </h3>
          <p className="text-gray-600 mb-6">
            Your {plan.name} subscription has been created successfully!
          </p>
          
          {plan.id === 'premium' && (
            <div className="bg-blue-50 p-4 rounded-lg mb-4 text-left">
              <h4 className="font-semibold text-blue-800 mb-2">Institution Details:</h4>
              <p className="text-sm text-blue-700">
                <strong>Institution Code:</strong> {generateInstitutionCode(premiumFormData.collegeName, premiumFormData.yearEstablished)}<br/>
                <strong>College Name:</strong> {premiumFormData.collegeName}<br/>
                <strong>Status:</strong> Active & Ready for registrations
              </p>
            </div>
          )}

          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h4 className="font-semibold text-gray-800 mb-2">What's Next?</h4>
            <ul className="text-sm text-gray-600 text-left space-y-1">
              {plan.id === 'basic' && (
                <>
                  <li>• Access your student dashboard</li>
                  <li>• Start learning with AI-powered tools</li>
                  <li>• Use student login for authentication</li>
                </>
              )}
              {plan.id === 'premium' && (
                <>
                  <li>• Students/teachers can register with your institution code</li>
                  <li>• Access premium institution dashboard</li>
                  <li>• Manage institutional analytics</li>
                </>
              )}
            </ul>
          </div>

          <p className="text-sm text-gray-500">
            This window will close automatically in a few seconds...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Subscribe to {plan.name}
              </h2>
              <p className="text-gray-600">{plan.description}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6">
          {plan.id === 'basic' && (
            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <h4 className="font-semibold text-blue-800 mb-2">📚 Basic Plan - Individual Student</h4>
                <p className="text-sm text-blue-700">Perfect for individual students looking to enhance their learning with AI-powered tools.</p>
              </div>

              {/* Personal Information */}
              <div>
                <h5 className="text-lg font-semibold text-gray-800 mb-3">Personal Information</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={basicFormData.fullName}
                      onChange={handleBasicInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={basicFormData.email}
                      onChange={handleBasicInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="Enter your email address"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password *
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={basicFormData.password}
                      onChange={handleBasicInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="Create a password"
                      minLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={basicFormData.phone}
                      onChange={handleBasicInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="Enter your phone number"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={basicFormData.gender}
                      onChange={handleBasicInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Student ID *
                    </label>
                    <input
                      type="text"
                      name="studentId"
                      value={basicFormData.studentId}
                      onChange={handleBasicInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="Enter your student ID"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <textarea
                    name="address"
                    value={basicFormData.address}
                    onChange={handleBasicInputChange}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    placeholder="Enter your address"
                  />
                </div>
              </div>

              {/* Educational Information */}
              <div>
                <h5 className="text-lg font-semibold text-gray-800 mb-3">Educational Information</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Education Level
                    </label>
                    <select
                      name="currentEducation"
                      value={basicFormData.currentEducation}
                      onChange={handleBasicInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    >
                      <option value="">Select Education Level</option>
                      <option value="high-school">High School</option>
                      <option value="undergraduate">Undergraduate</option>
                      <option value="graduate">Graduate</option>
                      <option value="postgraduate">Postgraduate</option>
                      <option value="phd">PhD</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Year of Study
                    </label>
                    <select
                      name="yearOfStudy"
                      value={basicFormData.yearOfStudy}
                      onChange={handleBasicInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    >
                      <option value={1}>1st Year</option>
                      <option value={2}>2nd Year</option>
                      <option value={3}>3rd Year</option>
                      <option value={4}>4th Year</option>
                      <option value={5}>5th Year</option>
                      <option value={6}>6th Year+</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Institution/College
                    </label>
                    <input
                      type="text"
                      name="institution"
                      value={basicFormData.institution}
                      onChange={handleBasicInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="Enter your institution name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Department/Major
                    </label>
                    <input
                      type="text"
                      name="department"
                      value={basicFormData.department}
                      onChange={handleBasicInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="Enter your department or major"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div>
                <h5 className="text-lg font-semibold text-gray-800 mb-3">Additional Information</h5>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Interests & Subjects
                    </label>
                    <textarea
                      name="interests"
                      value={basicFormData.interests}
                      onChange={handleBasicInputChange}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="Tell us about your academic interests and favorite subjects"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Learning Goals
                    </label>
                    <textarea
                      name="learningGoals"
                      value={basicFormData.learningGoals}
                      onChange={handleBasicInputChange}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="What do you hope to achieve with our AI-powered learning tools?"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {plan.id === 'standard' && (
            <div className="space-y-6">
              <div className="bg-green-50 p-4 rounded-lg mb-6">
                <h4 className="font-semibold text-green-800 mb-2">🍎 Standard Plan - Individual Teacher</h4>
                <p className="text-sm text-green-700">Designed for dedicated educators looking to enhance their teaching with AI-powered tools.</p>
              </div>

              {/* Personal Information */}
              <div>
                <h5 className="text-lg font-semibold text-gray-800 mb-3">Personal Information</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={standardFormData.fullName}
                      onChange={handleStandardInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={standardFormData.email}
                      onChange={handleStandardInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      placeholder="Enter your email address"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password *
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={standardFormData.password}
                      onChange={handleStandardInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      placeholder="Create a password"
                      minLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={standardFormData.phone}
                      onChange={handleStandardInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      placeholder="Enter your phone number"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={standardFormData.dateOfBirth}
                      onChange={handleStandardInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={standardFormData.gender}
                      onChange={handleStandardInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teacher ID *
                    </label>
                    <input
                      type="text"
                      name="teacherId"
                      value={standardFormData.teacherId}
                      onChange={handleStandardInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      placeholder="Enter your teacher ID"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <textarea
                    name="address"
                    value={standardFormData.address}
                    onChange={handleStandardInputChange}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    placeholder="Enter your address"
                  />
                </div>
              </div>

              {/* Professional Information */}
              <div>
                <h5 className="text-lg font-semibold text-gray-800 mb-3">Professional Information</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Institution/School *
                    </label>
                    <input
                      type="text"
                      name="institutionName"
                      value={standardFormData.institutionName}
                      onChange={handleStandardInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      placeholder="Enter your institution name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Department *
                    </label>
                    <input
                      type="text"
                      name="department"
                      value={standardFormData.department}
                      onChange={handleStandardInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      placeholder="Enter your department"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subjects Taught *
                    </label>
                    <input
                      type="text"
                      name="subjects"
                      value={standardFormData.subjects}
                      onChange={handleStandardInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      placeholder="e.g., Mathematics, Science"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teaching Experience
                    </label>
                    <select
                      name="teachingExperience"
                      value={standardFormData.teachingExperience}
                      onChange={handleStandardInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    >
                      <option value="">Select Experience</option>
                      <option value="0-1">0-1 years</option>
                      <option value="2-5">2-5 years</option>
                      <option value="6-10">6-10 years</option>
                      <option value="11-20">11-20 years</option>
                      <option value="20+">20+ years</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Highest Qualification
                    </label>
                    <select
                      name="qualification"
                      value={standardFormData.qualification}
                      onChange={handleStandardInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    >
                      <option value="">Select Qualification</option>
                      <option value="bachelors">Bachelor's Degree</option>
                      <option value="masters">Master's Degree</option>
                      <option value="phd">PhD</option>
                      <option value="postdoc">Post-Doctorate</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Specialization
                    </label>
                    <input
                      type="text"
                      name="specialization"
                      value={standardFormData.specialization}
                      onChange={handleStandardInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      placeholder="Your area of specialization"
                    />
                  </div>
                </div>
              </div>

              {/* Teaching Information */}
              <div>
                <h5 className="text-lg font-semibold text-gray-800 mb-3">Teaching Preferences</h5>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teaching Preferences & Goals
                    </label>
                    <textarea
                      name="teachingPreferences"
                      value={standardFormData.teachingPreferences}
                      onChange={handleStandardInputChange}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      placeholder="Tell us about your teaching style, preferences, and how you plan to use our AI tools to enhance your teaching"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {plan.id === 'premium' && (
            <div className="space-y-6">
              <div className="bg-purple-50 p-4 rounded-lg mb-6">
                <h4 className="font-semibold text-purple-800 mb-2">🏛️ Premium Plan - Complete Institution</h4>
                <p className="text-sm text-purple-700">Comprehensive solution for educational institutions with complete management capabilities.</p>
              </div>

              {/* Institution Information */}
              <div>
                <h5 className="text-lg font-semibold text-gray-800 mb-3">Institution Information</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      College/Institution Name *
                    </label>
                    <input
                      type="text"
                      name="collegeName"
                      value={premiumFormData.collegeName}
                      onChange={handlePremiumInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="Enter college name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Institution Type *
                    </label>
                    <select
                      name="institutionType"
                      value={premiumFormData.institutionType}
                      onChange={handlePremiumInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                    >
                      <option value="">Select Type</option>
                      <option value="university">University</option>
                      <option value="college">College</option>
                      <option value="institute">Institute</option>
                      <option value="academy">Academy</option>
                      <option value="school">School</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Year Established *
                    </label>
                    <input
                      type="number"
                      name="yearEstablished"
                      value={premiumFormData.yearEstablished}
                      onChange={handlePremiumInputChange}
                      required
                      min="1800"
                      max={new Date().getFullYear()}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="e.g., 2020"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Accreditation Status
                    </label>
                    <select
                      name="accreditation"
                      value={premiumFormData.accreditation}
                      onChange={handlePremiumInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                    >
                      <option value="">Select Accreditation</option>
                      <option value="naac-a++">NAAC A++</option>
                      <option value="naac-a+">NAAC A+</option>
                      <option value="naac-a">NAAC A</option>
                      <option value="naac-b++">NAAC B++</option>
                      <option value="naac-b+">NAAC B+</option>
                      <option value="ugc">UGC Approved</option>
                      <option value="aicte">AICTE Approved</option>
                      <option value="other">Other</option>
                      <option value="pending">Pending</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Official Website
                    </label>
                    <input
                      type="url"
                      name="website"
                      value={premiumFormData.website}
                      onChange={handlePremiumInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="https://www.college.edu"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Total Students
                    </label>
                    <input
                      type="number"
                      name="totalStudents"
                      value={premiumFormData.totalStudents}
                      onChange={handlePremiumInputChange}
                      min="1"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="Number of students"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Total Teachers/Faculty
                    </label>
                    <input
                      type="number"
                      name="totalTeachers"
                      value={premiumFormData.totalTeachers}
                      onChange={handlePremiumInputChange}
                      min="1"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="Number of teachers"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Main Departments
                    </label>
                    <input
                      type="text"
                      name="departments"
                      value={premiumFormData.departments}
                      onChange={handlePremiumInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="e.g., Engineering, Science, Arts"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Institution Address *
                  </label>
                  <textarea
                    name="collegeAddress"
                    value={premiumFormData.collegeAddress}
                    onChange={handlePremiumInputChange}
                    required
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                    placeholder="Enter complete address with city, state, postal code"
                  />
                </div>
              </div>

              {/* Principal/Administrator Information */}
              <div>
                <h5 className="text-lg font-semibold text-gray-800 mb-3">Principal/Administrator Information</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Principal/Administrator Name *
                    </label>
                    <input
                      type="text"
                      name="principalName"
                      value={premiumFormData.principalName}
                      onChange={handlePremiumInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="Enter principal's name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Principal Email *
                    </label>
                    <input
                      type="email"
                      name="principalEmail"
                      value={premiumFormData.principalEmail}
                      onChange={handlePremiumInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="principal@college.edu"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Principal Password *
                    </label>
                    <input
                      type="password"
                      name="principalPassword"
                      value={premiumFormData.principalPassword}
                      onChange={handlePremiumInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="Create password for principal"
                      minLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Principal Phone *
                    </label>
                    <input
                      type="tel"
                      name="principalPhone"
                      value={premiumFormData.principalPhone}
                      onChange={handlePremiumInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="Principal's phone number"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div>
                <h5 className="text-lg font-semibold text-gray-800 mb-3">Additional Information</h5>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Facilities & Infrastructure
                    </label>
                    <textarea
                      name="facilities"
                      value={premiumFormData.facilities}
                      onChange={handlePremiumInputChange}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="Describe your institution's facilities (labs, library, sports, hostels, etc.)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      About Institution
                    </label>
                    <textarea
                      name="aboutInstitution"
                      value={premiumFormData.aboutInstitution}
                      onChange={handlePremiumInputChange}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="Brief description of your institution, vision, mission, and achievements"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Special Programs & Courses
                    </label>
                    <textarea
                      name="specialPrograms"
                      value={premiumFormData.specialPrograms}
                      onChange={handlePremiumInputChange}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-black"
                      placeholder="List any special programs, certifications, or unique courses offered"
                    />
                  </div>
                </div>
              </div>

              {/* Auto-generation Preview */}
              {premiumFormData.collegeName && premiumFormData.yearEstablished && (
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-purple-800 mb-2">🎯 Automatic Setup Preview:</h4>
                  <p className="text-sm text-purple-700">
                    <strong>Institution Code:</strong> {generateInstitutionCode(premiumFormData.collegeName, premiumFormData.yearEstablished)}<br/>
                    <strong>What happens:</strong> Your institution will be automatically set up with this code. Students and teachers can use this code to register under your institution.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-8 flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold disabled:opacity-50"
            >
              {isSubmitting ? 'Processing...' : `Subscribe to ${plan.name}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PlanModal;