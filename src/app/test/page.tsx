'use client';

import { useState } from 'react';
import { SupabaseTestSuite } from '@/tests/supabaseTests';

export default function TestPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [isHealthy, setIsHealthy] = useState<boolean | null>(null);

  const addResult = (message: string) => {
    setResults(prev => [...prev, message]);
  };

  const runTests = async () => {
    setIsRunning(true);
    setResults([]);
    
    // Override console.log to capture test output
    const originalLog = console.log;
    console.log = (...args) => {
      addResult(args.join(' '));
      originalLog(...args);
    };

    try {
      await SupabaseTestSuite.runAllTests();
      addResult('🎉 All tests completed successfully!');
    } catch (error) {
      addResult(`❌ Tests failed: ${error}`);
      console.error(error);
    } finally {
      console.log = originalLog;
      setIsRunning(false);
    }
  };

  const checkHealth = async () => {
    const healthy = await SupabaseTestSuite.healthCheck();
    setIsHealthy(healthy);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Supabase Integration Tests
          </h1>
          
          <div className="space-y-4">
            {/* Health Check */}
            <div className="flex items-center gap-4">
              <button
                onClick={checkHealth}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
              >
                Health Check
              </button>
              {isHealthy !== null && (
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isHealthy 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {isHealthy ? '✅ Healthy' : '❌ Connection Failed'}
                </span>
              )}
            </div>

            {/* Run All Tests */}
            <div>
              <button
                onClick={runTests}
                disabled={isRunning}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  isRunning
                    ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
                    : 'bg-green-500 text-white hover:bg-green-600'
                }`}
              >
                {isRunning ? 'Running Tests...' : 'Run All Tests'}
              </button>
            </div>

            {/* Test Results */}
            {results.length > 0 && (
              <div className="mt-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-3">
                  Test Results:
                </h2>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg max-h-96 overflow-y-auto">
                  <pre className="text-sm">
                    {results.map((result, index) => (
                      <div key={index} className="mb-1">
                        {result}
                      </div>
                    ))}
                  </pre>
                </div>
              </div>
            )}

            {/* Test Information */}
            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                What these tests cover:
              </h3>
              <ul className="text-blue-800 space-y-1">
                <li>• Authentication (signup/signin)</li>
                <li>• Database operations (users, subscriptions, analytics)</li>
                <li>• Premium institution features</li>
                <li>• Real-time data synchronization</li>
                <li>• RPC function execution</li>
              </ul>
            </div>

            {/* Prerequisites */}
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h3 className="text-lg font-semibold text-yellow-900 mb-2">
                Prerequisites:
              </h3>
              <ul className="text-yellow-800 space-y-1">
                <li>• Supabase project must be created</li>
                <li>• Environment variables must be set</li>
                <li>• Database schema must be deployed</li>
                <li>• RPC functions must be created</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}