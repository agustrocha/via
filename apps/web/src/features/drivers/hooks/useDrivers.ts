'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchDrivers,
  fetchDriverById,
  createDriver,
  updateDriver,
  deleteDriver,
} from '@/infrastructure/repositories/drivers.repository'
import type { DriverFilters } from '@/domain/drivers/driver.types'
import type { DriverFormValues } from '../schemas/driver.schema'

export const driversKeys = {
  all:    ['drivers'] as const,
  list:   (filters: DriverFilters) => ['drivers', 'list', filters] as const,
  detail: (id: string) => ['drivers', 'detail', id] as const,
}

export function useDrivers(filters: DriverFilters = {}) {
  return useQuery({
    queryKey: driversKeys.list(filters),
    queryFn:  () => fetchDrivers(filters),
  })
}

export function useDriver(id: string) {
  return useQuery({
    queryKey: driversKeys.detail(id),
    queryFn:  () => fetchDriverById(id),
    enabled:  Boolean(id),
  })
}

export function useCreateDriver() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (values: DriverFormValues) => createDriver(values),
    onSuccess:  () => qc.invalidateQueries({ queryKey: driversKeys.all }),
  })
}

export function useUpdateDriver(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (values: Partial<DriverFormValues>) => updateDriver(id, values),
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: driversKeys.detail(id) })
      qc.invalidateQueries({ queryKey: driversKeys.all })
    },
  })
}

export function useDeleteDriver() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteDriver(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: driversKeys.all }),
  })
}
