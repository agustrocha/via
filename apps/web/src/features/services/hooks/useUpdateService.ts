'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateService } from '../api/services.api'
import { servicesKeys } from './useServices'
import type { ServiceFormValues } from '../schemas/service.schema'

export function useUpdateService(serviceId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (values: Partial<ServiceFormValues>) => updateService(serviceId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: servicesKeys.detail(serviceId) })
      queryClient.invalidateQueries({ queryKey: servicesKeys.all })
    },
  })
}
