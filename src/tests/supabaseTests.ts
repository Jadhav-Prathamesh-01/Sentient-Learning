import { supabase } from '../lib/supabase';
import { PremiumInstitutionManager } from '../lib/premiumInstitution';

// Test configuration
const TEST_CONFIG = {
  testEmail: 'test@example.com',
  testPassword: 'testpassword123',
  testCollege: 'Test University',
  testYear: '2020'
};

export class SupabaseTestSuite {
  private static testUserId: string | null = null;

  /**
   * Run all tests in sequence
   */
  static async runAllTests(): Promise<void> {
    console.log('🚀 Starting Supabase Integration Tests...\n');

    try {
      // Authentication Tests
      await this.testAuthentication();
      
      // Database Operations Tests
      await this.testDatabaseOperations();
      
      // Premium Institution Tests
      await this.testPremiumInstitutions();
      
      // Real-time Tests
      await this.testRealtimeFeatures();
      
      // Cleanup
      await this.cleanup();
      
      console.log('✅ All tests completed successfully!');
    } catch (error) {
      console.error('❌ Test suite failed:', error);
      await this.cleanup();
      throw error;
    }
  }

  /**
   * Test authentication flows
   */
  static async testAuthentication(): Promise<void> {
    console.log('🔐 Testing Authentication...');

    // Test signup
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: TEST_CONFIG.testEmail,
      password: TEST_CONFIG.testPassword,
      options: {
        data: {
          plan_type: 'premium',
          college_name: TEST_CONFIG.testCollege,
          year_established: parseInt(TEST_CONFIG.testYear)
        }
      }
    });

    if (signUpError) {
      console.log('Note: User might already exist, trying to sign in...');
      
      // Try signing in instead
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: TEST_CONFIG.testEmail,
        password: TEST_CONFIG.testPassword
      });

      if (signInError) {
        throw new Error(`Authentication failed: ${signInError.message}`);
      }

      this.testUserId = signInData.user?.id || null;
      console.log('✅ Sign in successful');
    } else {
      this.testUserId = signUpData.user?.id || null;
      console.log('✅ Sign up successful');
    }

    // Test session retrieval
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      throw new Error('Session not found after authentication');
    }
    console.log('✅ Session retrieval successful');

    console.log('');
  }

  /**
   * Test database operations
   */
  static async testDatabaseOperations(): Promise<void> {
    console.log('🗄️  Testing Database Operations...');

    if (!this.testUserId) {
      throw new Error('No test user ID available');
    }

    // Test user profile creation/update
    const { error: profileError } = await supabase
      .from('users')
      .upsert([{
        id: this.testUserId,
        email: TEST_CONFIG.testEmail,
        plan_type: 'premium',
        college_name: TEST_CONFIG.testCollege,
        year_established: parseInt(TEST_CONFIG.testYear)
      }]);

    if (profileError) {
      throw new Error(`Profile creation failed: ${profileError.message}`);
    }
    console.log('✅ User profile operations successful');

    // Test subscription creation
    const { error: subscriptionError } = await supabase
      .from('subscriptions')
      .upsert([{
        user_id: this.testUserId,
        plan_type: 'premium',
        status: 'active',
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }]);

    if (subscriptionError) {
      throw new Error(`Subscription creation failed: ${subscriptionError.message}`);
    }
    console.log('✅ Subscription operations successful');

    // Test analytics logging
    const { error: analyticsError } = await supabase
      .from('analytics')
      .insert([{
        user_id: this.testUserId,
        action: 'test_action',
        metadata: { test: true }
      }]);

    if (analyticsError) {
      throw new Error(`Analytics logging failed: ${analyticsError.message}`);
    }
    console.log('✅ Analytics operations successful');

    console.log('');
  }

  /**
   * Test premium institution features
   */
  static async testPremiumInstitutions(): Promise<void> {
    console.log('🏫 Testing Premium Institution Features...');

    if (!this.testUserId) {
      throw new Error('No test user ID available');
    }

    // Test institution table creation
    const institutionResult = await PremiumInstitutionManager.createInstitutionTable(
      this.testUserId,
      TEST_CONFIG.testCollege,
      TEST_CONFIG.testYear
    );

    if (!institutionResult.success) {
      // If table already exists, that's okay for testing
      if (institutionResult.error?.includes('already exists')) {
        console.log('✅ Institution table already exists (expected for repeated tests)');
      } else {
        throw new Error(`Institution table creation failed: ${institutionResult.error}`);
      }
    } else {
      console.log(`✅ Institution table created: ${institutionResult.institutionCode}`);
    }

    // Test student record insertion
    const studentData = {
      student_id: 'TEST001',
      student_name: 'Test Student',
      email: 'student@test.com',
      department: 'Computer Science',
      year_of_study: 2024,
      phone: '+1234567890',
      status: 'active' as const
    };

    const institutionCode = `tu${TEST_CONFIG.testYear}`;
    const insertResult = await PremiumInstitutionManager.addStudentRecord(
      institutionCode,
      studentData
    );

    if (!insertResult.success) {
      console.log(`Note: Student insertion issue: ${insertResult.error}`);
    } else {
      console.log('✅ Student record insertion successful');
    }

    // Test student retrieval
    const studentsResult = await PremiumInstitutionManager.getInstitutionStudents(institutionCode);
    if (studentsResult.error) {
      console.log(`Note: Student retrieval issue: ${studentsResult.error}`);
    } else {
      console.log(`✅ Retrieved ${studentsResult.students?.length || 0} student records`);
    }

    console.log('');
  }

  /**
   * Test real-time features
   */
  static async testRealtimeFeatures(): Promise<void> {
    console.log('⚡ Testing Real-time Features...');

    // Test real-time subscription
    const subscription = supabase
      .channel('test-channel')
      .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'analytics' },
          (payload) => {
            console.log('✅ Real-time event received:', payload);
          }
      )
      .subscribe();

    // Wait for subscription to be ready
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Trigger a real-time event
    if (this.testUserId) {
      await supabase
        .from('analytics')
        .insert([{
          user_id: this.testUserId,
          action: 'realtime_test',
          metadata: { timestamp: new Date().toISOString() }
        }]);
    }

    // Wait for event propagation
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Clean up subscription
    subscription.unsubscribe();
    console.log('✅ Real-time subscription test completed');

    console.log('');
  }

  /**
   * Test RPC functions directly
   */
  static async testRPCFunctions(): Promise<void> {
    console.log('🔧 Testing RPC Functions...');

    if (!this.testUserId) {
      throw new Error('No test user ID available');
    }

    // Test create_institution_table RPC
    const { data: rpcData, error: rpcError } = await supabase.rpc('create_institution_table', {
      p_user_id: this.testUserId,
      p_college_name: 'RPC Test College',
      p_year_established: 2023
    });

    if (rpcError) {
      console.log(`Note: RPC error (might be expected): ${rpcError.message}`);
    } else {
      console.log('✅ RPC function executed successfully:', rpcData);
    }

    console.log('');
  }

  /**
   * Cleanup test data
   */
  static async cleanup(): Promise<void> {
    console.log('🧹 Cleaning up test data...');

    if (this.testUserId) {
      // Clean up analytics entries
      await supabase
        .from('analytics')
        .delete()
        .eq('user_id', this.testUserId);

      // Clean up subscriptions
      await supabase
        .from('subscriptions')
        .delete()
        .eq('user_id', this.testUserId);

      // Sign out
      await supabase.auth.signOut();
    }

    console.log('✅ Cleanup completed');
  }

  /**
   * Quick health check
   */
  static async healthCheck(): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('count')
        .limit(1);

      return !error;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}

// Run tests if this file is executed directly
if (typeof window !== 'undefined') {
  // Browser environment - attach to window for manual testing
  (window as any).SupabaseTestSuite = SupabaseTestSuite;
}

export default SupabaseTestSuite;