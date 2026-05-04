'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchVehicles,
  fetchVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from '@/infrastructure/repositories/vehicles.repository'
import type { VehicleFilters } from '@/domain/vehicles/vehicle.types'
import type { VehicleFormValues } from '../schemas/vehicle.schema'

export const vehiclesKeys = {
  all:    ['vehicles'] as const,
  list:   (filters: VehicleFilters) => ['vehicles', 'list', filters] as const,
  detail: (id: string) => ['vehicles', 'detail', id] as const,
}

export function useVehicles(filters: VehicleFilters = {}) {
  return useQuery({
    queryKey: vehiclesKeys.list(filters),
    queryFn:  () => fetchVehicles(filters),
  })
}

export function useVehicle(id: string) {
  return useQuery({
    queryKey: vehiclesKeys.detail(id),
    queryFn:  () => fetchVehicleById(id),
    enabled:  Boolean(id),
  })
}

export function useCreateVehicle() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (values: VehicleFormValues) => createVehicle(values),
    onSuccess:  () => qc.invalidateQueries({ queryKey: vehiclesKeys.all }),
  })
}

export function useUpdateVehicle(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (values: Partial<VehicleFormValues>) => updateVehicle(id, values),
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: vehiclesKeys.detail(id) })
      qc.invalidateQueries({ queryKey: vehiclesKeys.all })
    },
  })
}

export function useDeleteVehicle() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteVehicle(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: vehiclesKeys.all }),
  })
}
