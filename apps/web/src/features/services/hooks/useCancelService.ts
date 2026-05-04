'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cancelService } from '../api/services.api'
import { servicesKeys } from './useServices'
import { useCurrentUser } from '@/shared/hooks/useCurrentUser'

export function useCancelService(serviceId: string) {
  const queryClient = useQueryClient()
  const { user }    = useCurrentUser()

  return useMutation({
    mutationFn: () => cancelService(serviceId, user?.id ?? 'system'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: servicesKeys.detail(serviceId) })
      queryClient.invalidateQueries({ queryKey: servicesKeys.all })
    },
  })
}
