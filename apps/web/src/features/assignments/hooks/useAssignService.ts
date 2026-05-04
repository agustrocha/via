'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createAssignment } from '@/infrastructure/repositories/assignments.repository'
import { updateServiceStatus } from '@/infrastructure/repositories/services.repository'
import { servicesKeys } from '@/features/services/hooks/useServices'
import { useCurrentUser } from '@/shared/hooks/useCurrentUser'
import type { AssignmentFormValues } from '../schemas/assignment.schema'

export function useAssignService() {
  const queryClient = useQueryClient()
  const { user }    = useCurrentUser()

  return useMutation({
    mutationFn: async (values: AssignmentFormValues) => {
      const assignment = await createAssignment(values, user?.id ?? 'system')

      // Avanza el estado si sigue en pending_assignment
      await updateServiceStatus(
        values.serviceId,
        'assigned',
        user?.id ?? 'system',
        'operator',
      )

      return assignment
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: servicesKeys.detail(variables.serviceId) })
      queryClient.invalidateQueries({ queryKey: servicesKeys.all })
    },
  })
}
