'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchServiceById } from '../api/services.api'
import { servicesKeys } from './useServices'

export function useService(serviceId: string) {
  return useQuery({
    queryKey: servicesKeys.detail(serviceId),
    queryFn:  () => fetchServiceById(serviceId),
    enabled:  Boolean(serviceId),
  })
}
