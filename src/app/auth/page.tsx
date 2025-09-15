'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { generateCollegeCode, validateCollegeCode as validateCode } from '@/utils/collegeCodeGenerator';

// Dynamically import Lottie to avoid SSR issues
const Lottie = dynamic(() => import('lottie-react'), { ssr: false });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

interface LoginFormData {
  username: string;
  password: string;
}

interface StudentSignupFormData {
  username: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  email: string;
  phone: string;
  collegeCode: string;
  studentId: string;
  address: string;
  dateOfBirth: string;
  gender: string;
  department: string;
  yearOfStudy: number;
}

interface TeacherSignupFormData {
  username: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  email: string;
  phone: string;
  collegeCode: string;
  institutionName: string;
  yearEstablished: string;
  address: string;
  subjects: string;
  experience: string;
  qualification: string;
  teachingExperience: string;
  department: string;
}

const AuthPageContent = () => {
  const searchParams = useSearchParams();
  const role = searchParams.get('role') as 'student' | 'teacher' || 'student';
  
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
  const [loginAnimation, setLoginAnimation] = useState(null);

  const [loginData, setLoginData] = useState<LoginFormData>({
    username: '',
    password: ''
  });

  const [studentSignupData, setStudentSignupData] = useState<StudentSignupFormData>({
    username: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    email: '',
    phone: '',
    collegeCode: '',
    studentId: '',
    address: '',
    dateOfBirth: '',
    gender: '',
    department: '',
    yearOfStudy: 1
  });

  const [teacherSignupData, setTeacherSignupData] = useState<TeacherSignupFormData>({
    username: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    email: '',
    phone: '',
    collegeCode: '',
    institutionName: '',
    yearEstablished: '',
    address: '',
    subjects: '',
    experience: '',
    qualification: '',
    teachingExperience: '',
    department: ''
  });

  // Load animation
  useEffect(() => {
    const loadAnimation = async () => {
      try {
        const response = await fetch('/animations/login.json');
        const animationData = await response.json();
        setLoginAnimation(animationData);
      } catch (error) {
        console.error('Failed to load animation:', error);
      }
    };
    loadAnimation();
  }, []);

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleStudentSignupChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setStudentSignupData(prev => ({
      ...prev,
      [name]: name === 'yearOfStudy' ? parseInt(value) : value
    }));
  };

  const handleTeacherSignupChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newData = {
      ...teacherSignupData,
      [e.target.name]: e.target.value
    };
    
    setTeacherSignupData(newData);
    
    // Auto-generate college code when institution name and year are entered
    if (e.target.name === 'institutionName' || e.target.name === 'yearEstablished') {
      const generatedCode = generateCollegeCodeFromInstitution(
        e.target.name === 'institutionName' ? e.target.value : newData.institutionName,
        e.target.name === 'yearEstablished' ? e.target.value : newData.yearEstablished
      );
      
      if (generatedCode) {
        setTeacherSignupData(prev => ({
          ...prev,
          collegeCode: generatedCode
        }));
      }
    }
  };

  const generateCollegeCodeFromInstitution = (institutionName: string, yearEstablished: string): string => {
    try {
      if (!institutionName || !yearEstablished) {
        return '';
      }
      return generateCollegeCode(institutionName, yearEstablished);
    } catch (error) {
      console.error('Error generating college code:', error);
      return '';
    }
  };

  const cleanTableName = (tableName: string): string => {
    // Remove 'public.' prefix if present and ensure lowercase
    return tableName.replace(/^public\./, '').toLowerCase();
  };

  const validateCollegeCode = async (collegeCode: string): Promise<boolean> => {
    try {
      console.log('Validating college code:', collegeCode.toLowerCase());
      
      // First check if institution exists
      const { data: institution, error: fetchError } = await supabase
        .from('premium_institutions')
        .select('*')
        .eq('institution_code', collegeCode.toLowerCase())
        .eq('status', 'active')
        .single();

      if (!fetchError && institution) {
        console.log('Valid institution found:', institution);
        return true;
      }

      // If table doesn't exist or institution not found, check if table exists at all
      const { data: allInstitutions, error: tableError } = await supabase
        .from('premium_institutions')
        .select('institution_code')
        .limit(1);

      if (tableError) {
        console.log('Premium institutions table not found, allowing any college code');
        return true;
      }

      if (!allInstitutions || allInstitutions.length === 0) {
        console.log('No institutions in database, allowing any college code');
        return true;
      }

      // Institution not found but table exists
      console.log('Institution not found:', collegeCode.toLowerCase());
      return false;
      
    } catch (error) {
      console.error('College code validation error:', error);
      return true; // Allow on error for testing
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      // Get the selected role from URL params
      const expectedRole = role; // 'student' or 'teacher'
      let userData = null;
      let loginSource = '';

      console.log('=== LOGIN DEBUG START ===');
      console.log('Expected role:', expectedRole);
      console.log('Login credentials:', { username: loginData.username, password: loginData.password });

      // First, try to find user in main users table
      console.log('Checking main users table...');
      const { data: mainUserData, error: mainUserError } = await supabase
        .from('users')
        .select('*')
        .or(`email.eq.${loginData.username},full_name.eq.${loginData.username}`)
        .single();

      console.log('Main table query result:', { mainUserData, mainUserError });

      if (!mainUserError && mainUserData) {
        console.log('User found in main table:', {
          email: mainUserData.email,
          full_name: mainUserData.full_name,
          user_role: mainUserData.user_role,
          password_match: mainUserData.password === loginData.password
        });

        // Check if the user's role matches the expected role (admin can login as teacher)
        const validRoles = expectedRole === 'teacher' ? ['teacher', 'admin'] : [expectedRole];
        console.log('Valid roles for this login:', validRoles);
        console.log('User role matches valid roles:', validRoles.includes(mainUserData.user_role));
        
        if (validRoles.includes(mainUserData.user_role)) {
          // Check password
          console.log('Password check:', { 
            stored_password: mainUserData.password, 
            entered_password: loginData.password,
            match: mainUserData.password === loginData.password
          });
          
          if (mainUserData.password === loginData.password) {
            // Generate college_code for admin users from institution_name and year_established
            if (mainUserData.user_role === 'admin' && mainUserData.institution_name && mainUserData.year_established) {
              try {
                const generatedCollegeCode = generateCollegeCode(mainUserData.institution_name, mainUserData.year_established);
                userData = {
                  ...mainUserData,
                  college_code: generatedCollegeCode
                };
              } catch (error) {
                // If college code generation fails, use the user data as is
                userData = mainUserData;
              }
            } else {
              userData = mainUserData;
            }
            loginSource = 'main_table';
          } else {
            // Password mismatch in main table
          }
        } else {
          console.log('Role mismatch in main table');
        }
      } else {
        console.log('User not found in main table or error:', mainUserError);
      }

      // If not found in main table or wrong role, try college tables
      if (!userData) {
        // Method 1: Get all possible college tables from users table
        const { data: allUsers } = await supabase
          .from('users')
          .select('college_code, institution_code')
          .or('college_code.not.is.null,institution_code.not.is.null');

        const collegeTables = new Set();
        allUsers?.forEach(user => {
          if (user.college_code) collegeTables.add(user.college_code);
          if (user.institution_code) collegeTables.add(user.institution_code);
        });

        console.log('Found college tables from users:', Array.from(collegeTables));

        // Method 2: If no tables found, try common college table patterns
        if (collegeTables.size === 0) {
          const commonPatterns = [
            'mit_students', 'mit_teachers',
            'stanford_students', 'stanford_teachers',
            'harvard_students', 'harvard_teachers',
            'test_students', 'test_teachers',
            'demo_students', 'demo_teachers'
          ];
          commonPatterns.forEach(pattern => collegeTables.add(pattern));
          console.log('Using fallback college table patterns:', Array.from(collegeTables));
        }

        // Try each college table
        for (const tableName of collegeTables) {
          try {
            const cleanTable = cleanTableName(tableName as string);
            console.log(`Checking college table: ${tableName} -> ${cleanTable}`);
            const { data: collegeUserData, error: collegeError } = await supabase
              .from(cleanTable)
              .select('*')
              .or(`email.eq.${loginData.username},full_name.eq.${loginData.username}`)
              .single();

            console.log(`College table ${cleanTable} result:`, collegeUserData, collegeError);

            if (!collegeError && collegeUserData) {
              // Check if the user's role matches the expected role (admin can login as teacher)
              const validRoles = expectedRole === 'teacher' ? ['teacher', 'admin'] : [expectedRole];
              if (validRoles.includes(collegeUserData.user_role)) {
                // Check password
                if (collegeUserData.password === loginData.password) {
                  // Extract college code from table name (e.g., "test_students" -> "test")
                  const collegeCode = (tableName as string).replace('_students', '').replace('_teachers', '');
                  
                  // Add college_code to userData if it doesn't exist
                  userData = {
                    ...collegeUserData,
                    college_code: collegeUserData.college_code || collegeCode
                  };
                  
                  loginSource = `college_table_${tableName}`;
                  console.log(`Login successful from college table: ${tableName}`);
                  console.log(`Extracted college code: ${collegeCode}`);
                  break;
                }
              }
            }
          } catch (collegeTableError) {
            console.log(`Error checking college table ${tableName}:`, collegeTableError);
            // Continue to next table if this one fails
            continue;
          }
        }
      }

      // If still no user found, return error
      if (!userData) {
        console.log('=== LOGIN FAILED ===');
        console.log('No user found in any table with matching credentials and role');
        setMessage('Invalid credentials. Please check your email and password.');
        setMessageType('error');
        return;
      }

      console.log('=== LOGIN SUCCESS ===');
      console.log('User data:', userData);
      console.log('Login source:', loginSource);

      // Prepare user data for storage
      const userToStore = {
        id: userData.id || Date.now(), // Use existing ID or generate one
        email: userData.email,
        full_name: userData.full_name,
        user_role: userData.user_role,
        college_code: userData.college_code,
        institution_code: userData.institution_code,
        student_id: userData.student_id,
        teacher_id: userData.teacher_id,
        phone: userData.phone,
        department: userData.department,
        plan_type: userData.plan_type || 'basic',
        login_source: loginSource
      };

      // Store user data in localStorage for session management
      localStorage.setItem('user', JSON.stringify(userToStore));

      setMessage('Login successful! Redirecting to home page...');
      setMessageType('success');
      
      // Redirect to home page after successful login
      setTimeout(() => {
        window.location.href = '/';
      }, 1500);

    } catch (error) {
      console.error('Login error:', error);
      setMessage('Login failed. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const testDatabaseConnection = async () => {
    console.log('=== TESTING DATABASE CONNECTION ===');
    
    try {
      // Test 1: Check if users table exists and has data
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('id, email, full_name, user_role, password')
        .limit(5);
      
      console.log('Users table test:', { usersData, usersError });
      
      // Test 2: Check for college codes
      const { data: collegeData, error: collegeError } = await supabase
        .from('users')
        .select('college_code, institution_code')
        .not('college_code', 'is', null)
        .limit(10);
      
      console.log('College codes test:', { collegeData, collegeError });
      
      // Test 3: Try to find any user with the entered username
      if (loginData.username) {
        const { data: searchData, error: searchError } = await supabase
          .from('users')
          .select('*')
          .ilike('email', `%${loginData.username}%`);
        
        console.log('Username search test:', { searchData, searchError });
      }
      
    } catch (error) {
      console.error('Database test error:', error);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    const currentData = role === 'student' ? studentSignupData : teacherSignupData;

    // Validate form
    if (currentData.password !== currentData.confirmPassword) {
      setMessage('Passwords do not match.');
      setMessageType('error');
      setIsLoading(false);
      return;
    }

    try {
      // Validate college code
      const isValidCollege = await validateCollegeCode(currentData.collegeCode);
      if (!isValidCollege) {
        setMessage('Enter a valid college code.');
        setMessageType('error');
        setIsLoading(false);
        return;
      }

      if (role === 'student') {
        const data = currentData as StudentSignupFormData;
        
        // STUDENT SIGNUP: Save ONLY to college-specific table (NOT to users table)
        // Students registering with college code are institution-based, not plan subscribers
        const { data: collegeResult, error: collegeError } = await supabase
          .from(cleanTableName(data.collegeCode))
          .insert([{
            student_id: data.studentId || data.username,
            student_name: data.fullName,
            email: data.email,
            user_role: 'student', // Set role explicitly for students
            department: data.department || 'General',
            year_of_study: data.yearOfStudy,
            phone: data.phone,
            address: data.address,
            status: 'active',
            password: data.password, // Store password for college-based authentication
            registration_date: new Date().toISOString()
          }])
          .select()
          .single();

        if (collegeError) {
          throw new Error(`Failed to create student account: ${collegeError.message}`);
        }

        setMessage('Student account created successfully! You can now log in using Student Login.');
        setMessageType('success');
        setIsLogin(true);
        
      } else {
        const data = currentData as TeacherSignupFormData;
        
        // TEACHER SIGNUP: Save ONLY to college-specific table (NOT to users table)
        // Teachers registering with college code are institution-based, not plan subscribers
        const { data: collegeResult, error: collegeError } = await supabase
          .from(cleanTableName(data.collegeCode))
          .insert([{
            teacher_id: data.username,
            teacher_name: data.fullName,
            email: data.email,
            user_role: 'teacher', // Set role explicitly for teachers
            department: data.department || 'General',
            institution_name: data.institutionName,
            phone: data.phone,
            address: data.address,
            status: 'active',
            password: data.password, // Store password for college-based authentication
            registration_date: new Date().toISOString()
          }])
          .select()
          .single();

        if (collegeError) {
          throw new Error(`Failed to create teacher account: ${collegeError.message}`);
        }

        setMessage('Teacher account created successfully! You can now log in using Teacher Login.');
        setMessageType('success');
        setIsLogin(true);
      }

    } catch (error) {
      console.error('Signup error:', error);
      setMessage(error instanceof Error ? error.message : 'Account creation failed. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full flex overflow-hidden">
        {/* Animation Section */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 items-center justify-center p-8">
          <div className="text-center">
            {loginAnimation && Lottie && (
              <div className="w-80 h-80 mx-auto mb-6">
                <Lottie 
                  animationData={loginAnimation} 
                  loop={true}
                  autoplay={true}
                />
              </div>
            )}
            <h2 className="text-3xl font-bold text-white mb-4">
              Welcome to Sentient Learning
            </h2>
            <p className="text-blue-100 text-lg">
              {role === 'student' 
                ? 'Enhance your learning journey with AI-powered tools designed for students.'
                : 'Empower your teaching with advanced AI assistance and analytics.'
              }
            </p>
          </div>
        </div>

        {/* Form Section */}
        <div className="w-full lg:w-1/2 p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center space-x-2 mb-6">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Sentient Learning</span>
            </Link>
            
            <div className="flex items-center justify-center mb-4">
              <Image
                src={role === 'student' ? '/icon-backpack.svg' : '/icon-briefcase.svg'}
                alt={role}
                width={48}
                height={48}
                className="mr-3"
              />
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900 capitalize">
                  {role} {isLogin ? 'Login' : 'Sign Up'}
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  {role === 'student' 
                    ? 'Basic Plan Subscribers Only' 
                    : 'Standard & Premium Plan Subscribers Only'
                  }
                </p>
              </div>
            </div>
            
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
                  isLogin 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
                  !isLogin 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          {/* Message */}
          {message && (
            <div className={`mb-6 p-4 rounded-lg ${
              messageType === 'success' 
                ? 'bg-green-50 border border-green-200 text-green-800' 
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              {message}
            </div>
          )}

          {/* Form Container */}
          <div className="formContainer max-h-96 overflow-y-auto">
            {isLogin ? (
              /* Login Form */
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="mb-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800 font-medium">
                      Logging in as: <span className="capitalize">{role}</span>
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      {role === 'student' 
                        ? 'Basic subscribers from main table OR students registered with college codes'
                        : 'Standard/Premium subscribers from main table OR teachers/admins registered with college codes'
                      }
                    </p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Username/Email
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={loginData.username}
                    onChange={handleLoginChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                    placeholder="Enter your username or email"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                    placeholder="Enter your password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3 px-6 rounded-lg font-medium text-white transition-all duration-200 ${
                    isLoading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 active:transform active:scale-98 shadow-lg hover:shadow-xl'
                  }`}
                >
                  {isLoading ? 'Logging in...' : 'Login'}
                </button>

                <button
                  type="button"
                  onClick={testDatabaseConnection}
                  className="w-full py-2 px-4 rounded-lg font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all duration-200 text-sm"
                >
                  Test Database Connection
                </button>
              </form>
            ) : (
              /* Sign Up Form */
              <form onSubmit={handleSignup} className="space-y-4">
                {role === 'student' ? (
                  /* Student Sign Up Form - Based on Basic Plan */
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          value={studentSignupData.fullName}
                          onChange={handleStudentSignupChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="Your full name"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Username *
                        </label>
                        <input
                          type="text"
                          name="username"
                          value={studentSignupData.username}
                          onChange={handleStudentSignupChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="Choose a username"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={studentSignupData.email}
                        onChange={handleStudentSignupChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                        placeholder="your.email@example.com"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={studentSignupData.phone}
                          onChange={handleStudentSignupChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Student ID *
                        </label>
                        <input
                          type="text"
                          name="studentId"
                          value={studentSignupData.studentId}
                          onChange={handleStudentSignupChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="Your student ID"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          College Code *
                        </label>
                        <input
                          type="text"
                          name="collegeCode"
                          value={studentSignupData.collegeCode}
                          onChange={handleStudentSignupChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="harvard, mit, stanford"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Department
                        </label>
                        <input
                          type="text"
                          name="department"
                          value={studentSignupData.department}
                          onChange={handleStudentSignupChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="Computer Science"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Year of Study
                        </label>
                        <select
                          name="yearOfStudy"
                          value={studentSignupData.yearOfStudy}
                          onChange={handleStudentSignupChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                        >
                          <option value={1}>1st Year</option>
                          <option value={2}>2nd Year</option>
                          <option value={3}>3rd Year</option>
                          <option value={4}>4th Year</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Gender
                        </label>
                        <select
                          name="gender"
                          value={studentSignupData.gender}
                          onChange={handleStudentSignupChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                        >
                          <option value="">Select Gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Date of Birth
                        </label>
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={studentSignupData.dateOfBirth}
                          onChange={handleStudentSignupChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Address
                      </label>
                      <textarea
                        name="address"
                        value={studentSignupData.address}
                        onChange={handleStudentSignupChange}
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                        placeholder="Your current address"
                      />
                    </div>
                  </>
                ) : (
                  /* Teacher Sign Up Form - Based on Standard Plan */
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          value={teacherSignupData.fullName}
                          onChange={handleTeacherSignupChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="Your full name"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Username *
                        </label>
                        <input
                          type="text"
                          name="username"
                          value={teacherSignupData.username}
                          onChange={handleTeacherSignupChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="Choose a username"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={teacherSignupData.email}
                        onChange={handleTeacherSignupChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                        placeholder="your.email@example.com"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={teacherSignupData.phone}
                          onChange={handleTeacherSignupChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          College Code * (Auto-generated)
                        </label>
                        <input
                          type="text"
                          name="collegeCode"
                          value={teacherSignupData.collegeCode}
                          readOnly
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                          placeholder="Will be generated from institution name and year"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Generated from: {teacherSignupData.institutionName && teacherSignupData.yearEstablished 
                            ? `${teacherSignupData.institutionName} (${teacherSignupData.yearEstablished})` 
                            : 'Enter institution name and year above'}
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Institution Name *
                      </label>
                      <input
                        type="text"
                        name="institutionName"
                        value={teacherSignupData.institutionName}
                        onChange={handleTeacherSignupChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                        placeholder="Your school/university name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Year Established *
                      </label>
                      <input
                        type="number"
                        name="yearEstablished"
                        value={teacherSignupData.yearEstablished}
                        onChange={handleTeacherSignupChange}
                        required
                        min="1800"
                        max="2024"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                        placeholder="e.g., 1855"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Teaching Experience *
                        </label>
                        <input
                          type="text"
                          name="teachingExperience"
                          value={teacherSignupData.teachingExperience}
                          onChange={handleTeacherSignupChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="5 years"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Subjects Teaching *
                        </label>
                        <input
                          type="text"
                          name="subjects"
                          value={teacherSignupData.subjects}
                          onChange={handleTeacherSignupChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="Math, Science, English"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Qualification *
                        </label>
                        <input
                          type="text"
                          name="qualification"
                          value={teacherSignupData.qualification}
                          onChange={handleTeacherSignupChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="M.Ed, Ph.D, B.Tech"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Department
                        </label>
                        <input
                          type="text"
                          name="department"
                          value={teacherSignupData.department}
                          onChange={handleTeacherSignupChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                          placeholder="Mathematics Department"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Address
                      </label>
                      <textarea
                        name="address"
                        value={teacherSignupData.address}
                        onChange={handleTeacherSignupChange}
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                        placeholder="Your current address"
                      />
                    </div>
                  </>
                )}

                {/* Password Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password *
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={role === 'student' ? studentSignupData.password : teacherSignupData.password}
                      onChange={role === 'student' ? handleStudentSignupChange : handleTeacherSignupChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                      placeholder="Choose a password"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={role === 'student' ? studentSignupData.confirmPassword : teacherSignupData.confirmPassword}
                      onChange={role === 'student' ? handleStudentSignupChange : handleTeacherSignupChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                      placeholder="Confirm your password"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3 px-6 rounded-lg font-medium text-white transition-all duration-200 ${
                    isLoading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 active:transform active:scale-98 shadow-lg hover:shadow-xl'
                  }`}
                >
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const AuthPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <AuthPageContent />
    </Suspense>
  );
};

export default AuthPage;