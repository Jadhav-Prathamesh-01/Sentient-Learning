'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/supabase'

type UserSubscription = Database['public']['Tables']['subscriptions']['Row']
type Analytics = Database['public']['Tables']['analytics']['Row']

// Real-time subscription data hook
export function useRealtimeSubscriptions(userId?: string) {
  const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    // Initial fetch
    const fetchSubscriptions = async () => {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (data && !error) {
        setSubscriptions(data)
      }
      setLoading(false)
    }

    fetchSubscriptions()

    // Real-time subscription
    const channel = supabase
      .channel('subscriptions-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'subscriptions',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setSubscriptions(prev => [payload.new as UserSubscription, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setSubscriptions(prev => 
              prev.map(sub => 
                sub.id === payload.new.id ? payload.new as UserSubscription : sub
              )
            )
          } else if (payload.eventType === 'DELETE') {
            setSubscriptions(prev => 
              prev.filter(sub => sub.id !== payload.old.id)
            )
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  return { subscriptions, loading }
}

// Real-time analytics hook
export function useRealtimeAnalytics() {
  const [analytics, setAnalytics] = useState<Analytics[]>([])
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeSubscriptions: 0,
    revenue: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Initial fetch
    const fetchAnalytics = async () => {
      const { data, error } = await supabase
        .from('analytics')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(100)

      if (data && !error) {
        setAnalytics(data)
      }

      // Fetch stats
      const { data: users } = await supabase
        .from('users')
        .select('id')

      const { data: activeSubscriptions } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('status', 'active')

      setStats({
        totalUsers: users?.length || 0,
        activeSubscriptions: activeSubscriptions?.length || 0,
        revenue: (activeSubscriptions?.length || 0) * 25 // Average plan price
      })

      setLoading(false)
    }

    fetchAnalytics()

    // Real-time subscription for analytics
    const channel = supabase
      .channel('analytics-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'analytics'
        },
        (payload) => {
          setAnalytics(prev => [payload.new as Analytics, ...prev.slice(0, 99)])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return { analytics, stats, loading }
}

// Generic real-time table hook
export function useRealtimeTable<T>(
  tableName: string,
  filter?: { column: string; value: string | number }
) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Initial fetch
    const fetchData = async () => {
      let query = supabase.from(tableName).select('*')
      
      if (filter) {
        query = query.eq(filter.column, filter.value)
      }

      const { data: result, error } = await query

      if (result && !error) {
        setData(result as T[])
      }
      setLoading(false)
    }

    fetchData()

    // Real-time subscription
    const channelConfig: any = {
      event: '*',
      schema: 'public',
      table: tableName
    }

    if (filter) {
      channelConfig.filter = `${filter.column}=eq.${filter.value}`
    }

    const channel = supabase
      .channel(`${tableName}-changes`)
      .on('postgres_changes', channelConfig, (payload) => {
        if (payload.eventType === 'INSERT') {
          setData(prev => [payload.new as T, ...prev])
        } else if (payload.eventType === 'UPDATE') {
          setData(prev => 
            prev.map(item => 
              (item as any).id === payload.new.id ? payload.new as T : item
            )
          )
        } else if (payload.eventType === 'DELETE') {
          setData(prev => 
            prev.filter(item => (item as any).id !== payload.old.id)
          )
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [tableName, filter?.column, filter?.value])

  return { data, loading }
}