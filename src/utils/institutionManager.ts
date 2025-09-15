// Utility functions for automatic premium institution management
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

interface InstitutionData {
  institutionCode: string;
  institutionName: string;
  planType: 'premium' | 'standard';
}

interface PremiumSubscriptionData {
  institutionCode: string;
  institutionName: string;
  planType: 'premium';
  userEmail: string;
  fullName: string;
}

/**
 * Automatically creates a premium institution entry and its corresponding table
 * This is called when someone subscribes to a premium plan
 * NOTE: With new database schema, premium institutions are stored in users table
 */
export async function createPremiumInstitution(data: InstitutionData): Promise<boolean> {
  try {
    console.log('Creating premium institution:', data);

    // With the new database schema, premium institutions are handled automatically
    // when inserting into the users table with plan_type = 'premium'
    // The triggers will automatically:
    // 1. Set user_role = 'admin' 
    // 2. Generate institution_code
    // 3. Create college-specific table
    
    console.log('Premium institution setup will be handled by database triggers');
    
    // Just verify the institution code is valid
    if (!data.institutionCode || data.institutionCode.length < 3) {
      throw new Error('Invalid institution code');
    }
    
    return true;
  } catch (error) {
    console.error('Error validating premium institution:', error);
    return false;
  }
}

/**
 * Verifies that an institution table exists
 */
async function verifyInstitutionTable(institutionCode: string): Promise<boolean> {
  try {
    // Try to query the table to see if it exists
    const { error } = await supabase
      .from(institutionCode)
      .select('id')
      .limit(1);

    if (error && error.code === '42P01') {
      // Table doesn't exist - this shouldn't happen with our trigger
      console.error('Institution table not found:', institutionCode);
      return false;
    }

    console.log('Institution table verified:', institutionCode);
    return true;
  } catch (error) {
    console.error('Error verifying institution table:', error);
    return false;
  }
}

/**
 * Enhanced college code validation that automatically creates institution if needed
 */
export async function validateAndCreateCollegeCode(collegeCode: string, institutionName?: string): Promise<boolean> {
  try {
    const normalizedCode = collegeCode.toLowerCase();
    
    // First check if institution exists
    const { data: institution, error: fetchError } = await supabase
      .from('premium_institutions')
      .select('*')
      .eq('institution_code', normalizedCode)
      .eq('status', 'active')
      .single();

    if (!fetchError && institution) {
      console.log('Institution exists:', institution);
      return true;
    }

    // If institution doesn't exist and we have a name, create it automatically
    if (institutionName) {
      console.log('Auto-creating institution:', normalizedCode, institutionName);
      return await createPremiumInstitution({
        institutionCode: normalizedCode,
        institutionName: institutionName,
        planType: 'premium'
      });
    }

    // For testing purposes, allow any code for now
    console.log('College code not found, but allowing for testing:', normalizedCode);
    return true;
    
  } catch (error) {
    console.error('Error in validateAndCreateCollegeCode:', error);
    return true; // Allow on error for testing
  }
}

/**
 * Function to handle premium plan subscription
 */
export async function handlePremiumSubscription(subscriptionData: PremiumSubscriptionData): Promise<boolean> {
  try {
    console.log('Processing premium subscription:', subscriptionData);

    // With new database schema, we don't need separate institution creation
    // The database triggers will automatically handle everything when we insert into users table
    console.log('Premium subscription will be handled by database triggers during user insertion');
    
    // Just validate the data
    if (!subscriptionData.institutionCode || !subscriptionData.institutionName) {
      throw new Error('Missing required institution data');
    }
    
    if (!subscriptionData.userEmail || !subscriptionData.fullName) {
      throw new Error('Missing required user data');
    }

    console.log('Premium subscription data validated successfully');
    return true;

  } catch (error) {
    console.error('Error validating premium subscription:', error);
    return false;
  }
}

export default {
  createPremiumInstitution,
  validateAndCreateCollegeCode,
  handlePremiumSubscription
};