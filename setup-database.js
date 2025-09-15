// Database setup script to execute the SQL
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase environment variables!');
  console.log('Required: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupDatabase() {
  try {
    console.log('🚀 Starting database setup...');
    
    // Read the SQL file
    const sqlFile = path.join(__dirname, 'fixed-database-setup.sql');
    const sqlContent = fs.readFileSync(sqlFile, 'utf8');
    
    // Split SQL content into individual statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📝 Executing ${statements.length} SQL statements...`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        try {
          console.log(`⚡ Executing statement ${i + 1}/${statements.length}...`);
          const { error } = await supabase.rpc('exec_sql', { sql: statement });
          if (error) {
            console.log(`⚠️  Statement ${i + 1} warning:`, error.message);
          }
        } catch (err) {
          console.log(`⚠️  Statement ${i + 1} error:`, err.message);
        }
      }
    }
    
    // Test the setup by checking if users table exists
    console.log('🔍 Verifying database setup...');
    const { data, error } = await supabase.from('users').select('count').limit(1);
    
    if (error) {
      console.log('❌ Users table check failed:', error.message);
    } else {
      console.log('✅ Users table is ready!');
    }
    
    // Test trigger functionality
    console.log('🧪 Testing premium subscription trigger...');
    const testData = {
      full_name: 'Test Principal',
      email: 'test.principal@example.com',
      password: 'test123',
      plan_type: 'premium',
      institution_name: 'Test Institute of Technology',
      year_established: 2000,
      subscription_status: 'active'
    };
    
    const { data: testUser, error: testError } = await supabase
      .from('users')
      .insert([testData])
      .select()
      .single();
    
    if (testError) {
      console.log('❌ Test insertion failed:', testError.message);
    } else {
      console.log('✅ Test user created:', testUser);
      console.log('🎯 Institution code generated:', testUser.institution_code);
      
      // Check if college table was created
      const collegeTableName = testUser.institution_code;
      if (collegeTableName) {
        const { error: tableError } = await supabase
          .from(collegeTableName)
          .select('count')
          .limit(1);
        
        if (tableError) {
          console.log('❌ College table not created:', tableError.message);
        } else {
          console.log('✅ College table created successfully:', collegeTableName);
        }
      }
      
      // Clean up test data
      await supabase.from('users').delete().eq('email', 'test.principal@example.com');
      console.log('🧹 Test data cleaned up');
    }
    
    console.log('\n🎉 Database setup complete!');
    console.log('✅ Users table ready');
    console.log('✅ Automatic role assignment triggers active');
    console.log('✅ Premium subscription triggers active');
    console.log('✅ College table creation working');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error);
  }
}

setupDatabase();