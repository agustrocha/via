'use client'

import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getSupabaseClient } from '@/infrastructure/supabase/client'
import { servicesKeys } from '@/features/services/hooks/useServices'

export type RealtimeStatus = 'connecting' | 'connected' | 'disconnected'

export interface RealtimeState {
  status:      RealtimeStatus
  lastUpdate:  Date | null
  updateCount: number
}

export function useRealtimeDashboard(date: Date): RealtimeState {
  const queryClient  = useQueryClient()
  const dateStr      = date.toDateString()
  const [state, setState] = useState<RealtimeState>({
    status:      'connecting',
    lastUpdate:  null,
    updateCount: 0,
  })

  // Guardamos la ref para no re-crear el canal si dateStr cambia
  const dateStrRef = useRef(dateStr)
  dateStrRef.current = dateStr

  useEffect(() => {
    const supabase = getSupabaseClient()

    function handleChange() {
      // Invalida servicios del día y actividad
      queryClient.invalidateQueries({ queryKey: servicesKeys.all })
      queryClient.invalidateQueries({
        queryKey: ['services', 'activity', dateStrRef.current],
      })
      setState(prev => ({
        status:      'connected',
        lastUpdate:  new Date(),
        updateCount: prev.updateCount + 1,
      }))
    }

    const channel = supabase
      .channel('dashboard-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'services' },       handleChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'service_events' }, handleChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assignments' },    handleChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'incidents' },      handleChange)
      .subscribe((status) => {
        if (status === 'SUBSCRIBED')  setState(prev => ({ ...prev, status: 'connected' }))
        if (status === 'CLOSED')      setState(prev => ({ ...prev, status: 'disconnected' }))
        if (status === 'CHANNEL_ERROR') setState(prev => ({ ...prev, status: 'disconnected' }))
      })

    return () => {
      supabase.removeChannel(channel)
    }
  // Solo mount/unmount — el canal vive toda la sesión del dashboard
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient])

  return state
}
