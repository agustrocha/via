'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchServices } from '../api/services.api'
import type { ServiceFilters } from '@/domain/services/service.types'

export const servicesKeys = {
  all:     ['services'] as const,
  list:    (filters: ServiceFilters) => ['services', 'list', filters] as const,
  detail:  (id: string) => ['services', 'detail', id] as const,
}

export function useServices(filters: ServiceFilters = {}) {
  return useQuery({
    queryKey: servicesKeys.list(filters),
    queryFn:  () => fetchServices(filters),
  })
}
