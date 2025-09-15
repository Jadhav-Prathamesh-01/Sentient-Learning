import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

// Database types (you'll update these based on your actual schema)
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: number
          full_name?: string
          email: string
          password?: string
          user_role: string
          phone?: string
          student_id?: string
          student_name?: string
          teacher_id?: string
          teacher_name?: string
          institution_name?: string
          year_established?: number
          plan_type?: 'basic' | 'standard' | 'premium'
          subscription_status?: string
          college_code?: string
          institution_code?: string
          registration_date?: string
          updated_at?: string
        }
        Insert: {
          id?: number
          full_name?: string
          email: string
          password?: string
          user_role?: string
          phone?: string
          student_id?: string
          student_name?: string
          teacher_id?: string
          teacher_name?: string
          institution_name?: string
          year_established?: number
          plan_type?: 'basic' | 'standard' | 'premium'
          subscription_status?: string
          college_code?: string
          institution_code?: string
          registration_date?: string
          updated_at?: string
        }
        Update: {
          id?: number
          full_name?: string
          email?: string
          password?: string
          user_role?: string
          phone?: string
          student_id?: string
          student_name?: string
          teacher_id?: string
          teacher_name?: string
          institution_name?: string
          year_established?: number
          plan_type?: 'basic' | 'standard' | 'premium'
          subscription_status?: string
          college_code?: string
          institution_code?: string
          registration_date?: string
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          plan_type: 'basic' | 'standard' | 'premium'
          status: 'active' | 'cancelled' | 'pending'
          created_at: string
          expires_at: string
        }
        Insert: {
          id?: string
          user_id: string
          plan_type: 'basic' | 'standard' | 'premium'
          status?: 'active' | 'cancelled' | 'pending'
          created_at?: string
          expires_at: string
        }
        Update: {
          id?: string
          user_id?: string
          plan_type?: 'basic' | 'standard' | 'premium'
          status?: 'active' | 'cancelled' | 'pending'
          expires_at?: string
        }
      }
      analytics: {
        Row: {
          id: string
          user_id: string
          action: string
          metadata: Record<string, unknown>
          timestamp: string
        }
        Insert: {
          id?: string
          user_id: string
          action: string
          metadata?: Record<string, unknown>
          timestamp?: string
        }
        Update: {
          id?: string
          user_id?: string
          action?: string
          metadata?: Record<string, unknown>
          timestamp?: string
        }
      }
      chat_groups: {
        Row: {
          id: string
          name: string
          description?: string
          created_by: number
          college_code: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string
          created_by: number
          college_code: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          created_by?: number
          college_code?: string
          is_active?: boolean
          updated_at?: string
        }
      }
      chat_members: {
        Row: {
          id: string
          user_id: number
          group_id: string
          is_admin: boolean
          joined_at: string
        }
        Insert: {
          id?: string
          user_id: number
          group_id: string
          is_admin?: boolean
          joined_at?: string
        }
        Update: {
          id?: string
          user_id?: number
          group_id?: string
          is_admin?: boolean
          joined_at?: string
        }
      }
      chat_messages: {
        Row: {
          id: string
          sender_id: number
          content: string
          group_id: string
          is_group_message: boolean
          message_type: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sender_id: number
          content: string
          group_id: string
          is_group_message?: boolean
          message_type?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          sender_id?: number
          content?: string
          group_id?: string
          is_group_message?: boolean
          message_type?: string
          updated_at?: string
        }
      }
      chat_notifications: {
        Row: {
          id: string
          user_id: number
          message_id: string
          group_id: string
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: number
          message_id: string
          group_id: string
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: number
          message_id?: string
          group_id?: string
          is_read?: boolean
          created_at?: string
        }
      }
    }
  }
}