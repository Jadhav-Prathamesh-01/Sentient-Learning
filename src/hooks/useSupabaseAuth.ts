'use client'

import { useEffect, useState } from 'react'

interface CustomUser {
  id: number
  email: string
  full_name?: string
  user_role: string
  college_code?: string
  institution_code?: string
  student_id?: string
  teacher_id?: string
  phone?: string
  department?: string
  student_name?: string
  teacher_name?: string
  plan_type?: string
  login_source?: string
}

export function useSupabaseAuth() {
  const [user, setUser] = useState<CustomUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check localStorage for user data
    const checkAuth = () => {
      try {
        const userData = localStorage.getItem('user')
        if (userData) {
          const parsedUser = JSON.parse(userData)
          setUser(parsedUser)
        } else {
          setUser(null)
        }
      } catch (error) {
        console.error('Error parsing user data:', error)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()

    // Listen for storage changes (when user logs in/out in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user') {
        checkAuth()
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const signUp = async (email: string, password: string, metadata?: Record<string, unknown>) => {
    // This would be handled by the signup form directly
    return { data: null, error: null }
  }

  const signIn = async (email: string, password: string) => {
    // This would be handled by the login form directly
    return { data: null, error: null }
  }

  const signOut = async () => {
    try {
      localStorage.removeItem('user')
      setUser(null)
      return { error: null }
    } catch (error) {
      return { error: error as Error }
    }
  }

  const resetPassword = async (email: string) => {
    // Password reset would need to be implemented
    return { data: null, error: new Error('Password reset not implemented') }
  }

  return {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword
  }
}