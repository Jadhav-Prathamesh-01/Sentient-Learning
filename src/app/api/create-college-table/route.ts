import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function POST(request: NextRequest) {
  try {
    const { institutionCode, institutionName } = await request.json();

    if (!institutionCode) {
      return NextResponse.json(
        { error: 'Institution code is required' },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Try to use the database function to create the table
    try {
      const { data, error } = await supabase.rpc('create_college_table_function', {
        institution_code: institutionCode,
        institution_name: institutionName || ''
      });

      if (error) {
        console.log('Database function error:', error);
        throw error;
      }

      if (data === true) {
        // Verify table was created by trying to query it
        const { error: verifyError } = await supabase
          .from(institutionCode)
          .select('count')
          .limit(1);

        if (!verifyError) {
          return NextResponse.json({
            success: true,
            message: `College table "${institutionCode}" created successfully`,
            institutionCode: institutionCode,
            method: 'database_function'
          });
        } else {
          throw new Error(`Table verification failed: ${verifyError.message}`);
        }
      } else {
        throw new Error('Database function returned false');
      }

    } catch (functionError) {
      console.log('Database function not available:', functionError);
      
      // Fallback: Check if table already exists
      const { error: queryError } = await supabase
        .from(institutionCode)
        .select('count')
        .limit(1);

      if (!queryError) {
        return NextResponse.json({
          success: true,
          message: `College table "${institutionCode}" already exists`,
          institutionCode: institutionCode,
          method: 'existing_table'
        });
      }

      // Table doesn't exist and function failed - provide manual setup
      const createTableSQL = `
-- STEP 1: Run this enhanced database setup first (if not done already)
-- Copy the content from enhanced-database-setup.sql and run it in Supabase SQL Editor

-- STEP 2: Then run this to create the specific college table
SELECT create_college_table_function('${institutionCode}', '${institutionName || ''}');

-- STEP 3: Verify table creation
SELECT table_name FROM information_schema.tables WHERE table_name = '${institutionCode}';

-- Alternative manual creation (if function doesn't work):
CREATE TABLE IF NOT EXISTS "${institutionCode}" (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255),
  user_role VARCHAR(20) DEFAULT 'student',
  phone VARCHAR(20),
  student_id VARCHAR(50),
  teacher_id VARCHAR(50),
  course VARCHAR(100),
  year_of_study INTEGER,
  department VARCHAR(100),
  college_code VARCHAR(50) NOT NULL DEFAULT '${institutionCode}',
  institution_name VARCHAR(255) DEFAULT '${institutionName || ''}',
  status VARCHAR(20) DEFAULT 'active',
  registration_date TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_${institutionCode}_email" ON "${institutionCode}"(email);
CREATE INDEX IF NOT EXISTS "idx_${institutionCode}_role" ON "${institutionCode}"(user_role);
CREATE INDEX IF NOT EXISTS "idx_${institutionCode}_college_code" ON "${institutionCode}"(college_code);
CREATE INDEX IF NOT EXISTS "idx_${institutionCode}_status" ON "${institutionCode}"(status);
ALTER TABLE "${institutionCode}" ENABLE ROW LEVEL SECURITY;
      `;

      return NextResponse.json({
        success: false,
        error: 'Table creation requires database function setup',
        institutionCode: institutionCode,
        requiresSetup: true,
        manualSetup: {
          message: 'Database function needs to be set up first',
          steps: [
            '1. Copy content from enhanced-database-setup.sql',
            '2. Run it in Supabase SQL Editor',
            '3. Try premium subscription again',
            '4. Tables should be created automatically'
          ],
          sql: createTableSQL.trim()
        }
      });
    }

  } catch (error) {
    console.error('Error in college table API:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error },
      { status: 500 }
    );
  }
}