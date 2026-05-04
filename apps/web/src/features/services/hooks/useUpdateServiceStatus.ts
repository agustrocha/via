'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateServiceStatus } from '../api/services.api'
import { servicesKeys } from './useServices'
import { useCurrentUser } from '@/shared/hooks/useCurrentUser'
import type { ServiceStatus } from '@/domain/services/service.types'

export function useUpdateServiceStatus(serviceId: string) {
  const queryClient = useQueryClient()
  const { user }    = useCurrentUser()

  return useMutation({
    mutationFn: (status: ServiceStatus) =>
      updateServiceStatus(serviceId, status, user?.id ?? 'system', 'operator'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: servicesKeys.detail(serviceId) })
      queryClient.invalidateQueries({ queryKey: servicesKeys.all })
    },
  })
}
