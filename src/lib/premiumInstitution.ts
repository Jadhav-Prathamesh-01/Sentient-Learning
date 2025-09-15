'use client';

import { supabase } from '@/lib/supabase';

export interface PremiumInstitution {
  id: string;
  user_id: string;
  institution_code: string;
  table_name: string;
  created_at: string;
}

export interface StudentRecord {
  id?: string;
  student_id: string;
  student_name: string;
  department: string;
  year_of_study: number;
  email: string;
  phone?: string;
  address?: string;
  enrollment_date?: string;
  status?: 'active' | 'graduated' | 'dropped' | 'suspended';
  gpa?: number;
  created_at?: string;
  updated_at?: string;
}

export class PremiumInstitutionManager {
  
  /**
   * Generate institution code from college name and year
   * Example: "Rajarambapu Institute of Technology" + 1845 = "rit1845"
   */
  static generateInstitutionCode(collegeName: string, yearEstablished: string): string {
    const words = collegeName.toLowerCase().split(' ');
    const initials = words
      .filter(word => word.length > 2) // Skip small words like "of", "the", etc.
      .map(word => word.charAt(0))
      .join('');
    
    return `${initials}${yearEstablished}`;
  }

  /**
   * Create a new premium institution table
   */
  static async createInstitutionTable(
    userId: string,
    collegeName: string,
    yearEstablished: string
  ): Promise<{ success: boolean; institutionCode?: string; error?: string }> {
    try {
      const institutionCode = this.generateInstitutionCode(collegeName, yearEstablished);
      const tableName = `${institutionCode}_data`;

      // First, insert into premium_institutions table
      const { error: insertError } = await supabase
        .from('premium_institutions')
        .insert([{
          user_id: userId,
          institution_code: institutionCode,
          table_name: tableName
        }]);

      if (insertError) {
        throw insertError;
      }

      // Create the dynamic table using RPC (we'll need to create this function in Supabase)
      const { error: rpcError } = await supabase.rpc('create_institution_table', {
        table_name: tableName,
        user_id: userId
      });

      if (rpcError) {
        // If RPC fails, we can still continue - table will be created manually
        console.warn('RPC function not found, table will need to be created manually:', rpcError);
      }

      return { success: true, institutionCode };
    } catch (error: any) {
      console.error('Error creating institution table:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get institution details for a user
   */
  static async getInstitutionDetails(userId: string): Promise<PremiumInstitution | null> {
    try {
      const { data, error } = await supabase
        .from('premium_institutions')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error || !data) {
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error fetching institution details:', error);
      return null;
    }
  }

  /**
   * Add a student record to institution table
   */
  static async addStudentRecord(
    institutionCode: string,
    studentData: Omit<StudentRecord, 'id' | 'created_at' | 'updated_at'>
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const tableName = `${institutionCode}_data`;
      
      // Since we can't dynamically insert into custom tables directly,
      // we'll use a generic approach or RPC function
      const { error } = await supabase.rpc('insert_student_record', {
        table_name: tableName,
        student_data: studentData
      });

      if (error) {
        throw error;
      }

      return { success: true };
    } catch (error: any) {
      console.error('Error adding student record:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get all students for an institution
   */
  static async getInstitutionStudents(
    institutionCode: string
  ): Promise<{ students: StudentRecord[]; error?: string }> {
    try {
      const tableName = `${institutionCode}_data`;
      
      const { data, error } = await supabase.rpc('get_institution_students', {
        table_name: tableName
      });

      if (error) {
        throw error;
      }

      return { students: data || [] };
    } catch (error: any) {
      console.error('Error fetching students:', error);
      return { students: [], error: error.message };
    }
  }

  /**
   * Get real-time subscription for institution data
   */
  static subscribeToInstitutionChanges(
    institutionCode: string,
    callback: (payload: any) => void
  ) {
    const tableName = `${institutionCode}_data`;
    
    const channel = supabase
      .channel(`${tableName}-changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: tableName
        },
        callback
      )
      .subscribe();

    return channel;
  }
}