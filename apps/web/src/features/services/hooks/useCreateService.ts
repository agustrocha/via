'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createService } from '../api/services.api'
import { servicesKeys } from './useServices'
import type { ServiceFormValues } from '../schemas/service.schema'

export function useCreateService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (values: ServiceFormValues) => createService(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: servicesKeys.all })
    },
  })
}
