import { supabase } from './lib/supabase';

// Quick database test script
async function testDatabase() {
  console.log('🔍 Testing Supabase Database Connection...');
  
  try {
    // Test 1: Check if we can connect to the database
    const { data: tables, error: tableError } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (tableError) {
      console.error('❌ Database connection failed:', tableError);
      return;
    }
    
    console.log('✅ Database connection successful');
    
    // Test 2: Check existing data
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('*')
      .limit(10);
    
    if (usersError) {
      console.error('❌ Failed to fetch users:', usersError);
      return;
    }
    
    console.log(`✅ Found ${users?.length || 0} existing users in database`);
    
    // Test 3: Check RPC functions exist
    const { data: rpcTest, error: rpcError } = await supabase.rpc('get_analytics_dashboard');
    
    if (rpcError) {
      console.warn('⚠️ RPC functions might not be set up:', rpcError.message);
    } else {
      console.log('✅ RPC functions are working');
      console.log('📊 Dashboard data:', rpcTest);
    }
    
    // Test 4: Check real-time subscriptions
    const channel = supabase
      .channel('test-channel')
      .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'users' },
          (payload) => {
            console.log('✅ Real-time event received:', payload);
          }
      )
      .subscribe();
    
    console.log('✅ Real-time subscription created');
    
    // Clean up after 2 seconds
    setTimeout(() => {
      channel.unsubscribe();
      console.log('🧹 Real-time subscription cleaned up');
    }, 2000);
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
  }
}

// Run the test if this file is executed directly
if (typeof window !== 'undefined') {
  testDatabase();
  (window as any).testDatabase = testDatabase;
}

export default testDatabase;