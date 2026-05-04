'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchIncidents,
  fetchIncidentById,
  createIncident,
  resolveIncident,
  updateIncidentStatus,
} from '@/infrastructure/repositories/incidents.repository'
import type { IncidentFilters } from '@/domain/incidents/incident.types'
import type { IncidentFormValues } from '../schemas/incident.schema'

export const incidentsKeys = {
  all:    ['incidents'] as const,
  list:   (filters: IncidentFilters) => ['incidents', 'list', filters] as const,
  detail: (id: string) => ['incidents', 'detail', id] as const,
}

export function useIncidents(filters: IncidentFilters = {}) {
  return useQuery({
    queryKey: incidentsKeys.list(filters),
    queryFn:  () => fetchIncidents(filters),
  })
}

export function useIncident(id: string) {
  return useQuery({
    queryKey: incidentsKeys.detail(id),
    queryFn:  () => fetchIncidentById(id),
    enabled:  Boolean(id),
  })
}

export function useCreateIncident() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (values: IncidentFormValues) => createIncident(values),
    onSuccess:  () => qc.invalidateQueries({ queryKey: incidentsKeys.all }),
  })
}

export function useResolveIncident() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => resolveIncident(id),
    onSuccess:  (_, id) => {
      qc.invalidateQueries({ queryKey: incidentsKeys.detail(id) })
      qc.invalidateQueries({ queryKey: incidentsKeys.all })
    },
  })
}
