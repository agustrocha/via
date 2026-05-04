'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchRecentActivity } from '../api/services.api'

export function useRecentActivity(date: Date) {
  return useQuery({
    queryKey: ['services', 'activity', date.toDateString()],
    queryFn:  () => fetchRecentActivity(date),
    staleTime: 30_000,
  })
}
