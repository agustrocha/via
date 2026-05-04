'use client'

import { Input } from '@/shared/components/ui/Input'
import { Button } from '@/shared/components/ui/Button'
import { SERVICE_STATUSES } from '@/domain/services/service.types'
import { SERVICE_STATUS_CONFIG } from '@/domain/services/service-status'
import { X } from 'lucide-react'
import type { ServiceFilters } from '@/domain/services/service.types'

interface ServiceFiltersBarProps {
  filters:        ServiceFilters
  onFiltersChange: (filters: ServiceFilters) => void
}

export function ServiceFiltersBar({ filters, onFiltersChange }: ServiceFiltersBarProps) {
  const hasActiveFilters = Boolean(
    filters.search || filters.status || filters.agencyName ||
    filters.unassignedOnly || filters.date,
  )

  function clear() {
    onFiltersChange({})
  }

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line bg-bg-elev px-4 py-2">
      {/* Búsqueda */}
      <Input
        placeholder="Buscar código, origen, destino…"
        value={filters.search ?? ''}
        onChange={(e) => {
          const { search: _search, ...rest } = filters
          onFiltersChange(e.target.value ? { ...rest, search: e.target.value } : rest)
        }}
        className="w-56"
      />

      {/* Fecha */}
      <Input
        type="date"
        value={filters.date ? filters.date.toISOString().split('T')[0] : ''}
        onChange={(e) => {
          const { date: _date, ...rest } = filters
          onFiltersChange(e.target.value ? { ...rest, date: new Date(e.target.value) } : rest)
        }}
        className="w-36"
      />

      {/* Estado */}
      <select
        value={filters.status ?? ''}
        onChange={(e) => {
          const { status: _status, ...rest } = filters
          onFiltersChange(e.target.value ? { ...rest, status: e.target.value as NonNullable<ServiceFilters['status']> } : rest)
        }}
        className="h-[30px] rounded-sm border border-line bg-bg-elev px-2 text-base text-text
          focus:outline-none focus:ring-2 focus:ring-accent"
      >
        <option value="">Todos los estados</option>
        {SERVICE_STATUSES.map((s) => (
          <option key={s} value={s}>{SERVICE_STATUS_CONFIG[s].label}</option>
        ))}
      </select>

      {/* Sin asignar */}
      <label className="flex cursor-pointer items-center gap-1.5 text-base text-text-muted select-none">
        <input
          type="checkbox"
          checked={filters.unassignedOnly ?? false}
          onChange={(e) => {
            const { unassignedOnly: _unassigned, ...rest } = filters
            onFiltersChange(e.target.checked ? { ...rest, unassignedOnly: true } : rest)
          }}
          className="h-3.5 w-3.5 accent-accent"
        />
        Sin asignar
      </label>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clear}>
          <X size={12} />
          Limpiar
        </Button>
      )}
    </div>
  )
}
