'use client'

import { useEffect, useRef, useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, Clock, User, Bus, ArrowRight } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { fetchServices } from '@/features/services/api/services.api'
import { useDrivers } from '@/features/drivers/hooks/useDrivers'
import { useVehicles } from '@/features/vehicles/hooks/useVehicles'
import { DriverModal } from '@/features/drivers/components/DriverModal'
import { VehicleModal } from '@/features/vehicles/components/VehicleModal'
import { SERVICE_STATUS_CONFIG } from '@/domain/services/service-status'
import { formatTime } from '@/shared/utils/format'
import { driverFullName } from '@/domain/drivers/driver.types'
import type { Service } from '@/domain/services/service.types'
import type { Driver } from '@/domain/drivers/driver.types'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'

type Result =
  | { kind: 'service'; item: Service }
  | { kind: 'driver';  item: Driver  }
  | { kind: 'vehicle'; item: Vehicle }

function normalize(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}
function matches(haystack: string, needle: string) {
  return normalize(haystack).includes(normalize(needle))
}

interface SearchPaletteProps {
  open:         boolean
  onOpenChange: (open: boolean) => void
}

export function SearchPalette({ open, onOpenChange }: SearchPaletteProps) {
  const inputRef  = useRef<HTMLInputElement>(null)
  const listRef   = useRef<HTMLDivElement>(null)

  const [query,       setQuery]       = useState('')
  const [debounced,   setDebounced]   = useState('')
  const [activeIdx,   setActiveIdx]   = useState(0)
  const [editDriver,  setEditDriver]  = useState<Driver  | null>(null)
  const [editVehicle, setEditVehicle] = useState<Vehicle | null>(null)

  // Debounce query — 300 ms
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 300)
    return () => clearTimeout(t)
  }, [query])

  // Focus + reset when opened
  useEffect(() => {
    if (open) {
      setQuery('')
      setDebounced('')
      setActiveIdx(0)
      setTimeout(() => inputRef.current?.focus(), 10)
    }
  }, [open])

  // Server-side search for services (all dates)
  const { data: serviceResults = [] } = useQuery({
    queryKey: ['search', 'services', debounced],
    queryFn:  () => fetchServices({ search: debounced }),
    enabled:  debounced.length >= 2,
    staleTime: 10_000,
  })

  // Client-side filter for drivers and vehicles (small datasets)
  const { data: allDrivers  = [] } = useDrivers()
  const { data: allVehicles = [] } = useVehicles()

  const driverResults = useMemo(() => {
    if (debounced.length < 2) return []
    return (allDrivers as Driver[]).filter(d =>
      matches(driverFullName(d), debounced) ||
      (d.phone && matches(d.phone, debounced))
    ).slice(0, 4)
  }, [debounced, allDrivers])

  const vehicleResults = useMemo(() => {
    if (debounced.length < 2) return []
    return (allVehicles as Vehicle[]).filter(v =>
      matches(v.plate, debounced) || matches(v.name, debounced)
    ).slice(0, 4)
  }, [debounced, allVehicles])

  const results = useMemo((): Result[] => [
    ...serviceResults.slice(0, 6).map(item => ({ kind: 'service' as const, item })),
    ...driverResults.map(item  => ({ kind: 'driver'  as const, item })),
    ...vehicleResults.map(item => ({ kind: 'vehicle' as const, item })),
  ], [serviceResults, driverResults, vehicleResults])

  useEffect(() => { setActiveIdx(0) }, [results.length])

  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${activeIdx}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [activeIdx])

  function select(result: Result) {
    if (result.kind === 'service') {
      onOpenChange(false)
      // navigate via window to avoid importing useRouter in this component
      window.location.href = `/services/${result.item.id}`
    } else if (result.kind === 'driver') {
      setEditDriver(result.item)
    } else {
      setEditVehicle(result.item)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx(i => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      const r = results[activeIdx]
      if (r) select(r)
    } else if (e.key === 'Escape') {
      onOpenChange(false)
    }
  }

  if (!open && !editDriver && !editVehicle) return null

  const groups: { label: string; icon: React.ReactNode; items: Result[] }[] = []
  if (serviceResults.length) groups.push({ label: 'Servicios',   icon: <Clock size={11} />, items: results.filter(r => r.kind === 'service') })
  if (driverResults.length)  groups.push({ label: 'Conductores', icon: <User  size={11} />, items: results.filter(r => r.kind === 'driver')  })
  if (vehicleResults.length) groups.push({ label: 'Vehículos',   icon: <Bus   size={11} />, items: results.filter(r => r.kind === 'vehicle') })

  return (
    <>
      {/* Modales de edición — se montan sobre la paleta */}
      {editDriver && (
        <DriverModal
          open={!!editDriver}
          onOpenChange={(o) => { if (!o) setEditDriver(null) }}
          driver={editDriver}
        />
      )}
      {editVehicle && (
        <VehicleModal
          open={!!editVehicle}
          onOpenChange={(o) => { if (!o) setEditVehicle(null) }}
          vehicle={editVehicle}
        />
      )}

      {open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
            onClick={() => onOpenChange(false)}
          />

          {/* Panel */}
          <div className="fixed left-1/2 top-[15vh] z-50 w-full max-w-[580px] -translate-x-1/2 overflow-hidden rounded-md border border-line bg-bg-elev shadow-2">

            {/* Input */}
            <div className="flex items-center gap-2.5 border-b border-line px-3.5 py-2.5">
              <Search size={15} className="shrink-0 text-text-dim" />
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Buscar servicios, conductores, vehículos…"
                className="flex-1 bg-transparent text-base text-text outline-none placeholder:text-text-dim"
              />
              {query && (
                <button onClick={() => setQuery('')} className="text-xs text-text-dim hover:text-text">
                  Limpiar
                </button>
              )}
            </div>

            {/* Results */}
            <div ref={listRef} className="max-h-[420px] overflow-y-auto">
              {debounced.length < 2 ? (
                <div className="px-4 py-8 text-center text-base text-text-dim">
                  Escribe al menos 2 caracteres…
                </div>
              ) : results.length === 0 ? (
                <div className="px-4 py-8 text-center text-base text-text-dim">
                  Sin resultados para <span className="font-medium text-text">&ldquo;{debounced}&rdquo;</span>
                </div>
              ) : (
                groups.map(group => (
                  <div key={group.label}>
                    <div className="flex items-center gap-1.5 px-3.5 pb-1 pt-3 text-2xs font-semibold uppercase tracking-widest text-text-dim">
                      {group.icon}{group.label}
                    </div>
                    {group.items.map(result => {
                      const idx      = results.indexOf(result)
                      const isActive = idx === activeIdx
                      return (
                        <button
                          key={result.item.id}
                          data-idx={idx}
                          onClick={() => select(result)}
                          onMouseEnter={() => setActiveIdx(idx)}
                          className={cn(
                            'flex w-full items-center gap-3 px-3.5 py-2 text-left transition-colors',
                            isActive ? 'bg-bg-hover' : 'hover:bg-bg-hover',
                          )}
                        >
                          <ResultIcon result={result} />
                          <ResultContent result={result} />
                          <span className={cn(
                            'ml-auto shrink-0 text-2xs text-text-dim transition-opacity',
                            isActive ? 'opacity-100' : 'opacity-0',
                          )}>
                            {result.kind === 'service' ? 'Ver detalle' : 'Editar'}
                            <ArrowRight size={11} className="ml-1 inline" />
                          </span>
                        </button>
                      )
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {results.length > 0 && (
              <div className="flex items-center gap-4 border-t border-line px-3.5 py-2 text-2xs text-text-dim">
                <span><kbd className="rounded-xs border border-line bg-bg-sunken px-1 font-mono">↑↓</kbd> navegar</span>
                <span><kbd className="rounded-xs border border-line bg-bg-sunken px-1 font-mono">↵</kbd> abrir</span>
                <span><kbd className="rounded-xs border border-line bg-bg-sunken px-1 font-mono">Esc</kbd> cerrar</span>
              </div>
            )}
          </div>
        </>
      )}
    </>
  )
}

function ResultIcon({ result }: { result: Result }) {
  const base = 'grid h-8 w-8 shrink-0 place-items-center rounded-sm border border-line bg-bg text-text-muted'
  if (result.kind === 'service') return <div className={base}><Clock size={14} /></div>
  if (result.kind === 'driver')  return <div className={base}><User  size={14} /></div>
  return                                <div className={base}><Bus   size={14} /></div>
}

function ResultContent({ result }: { result: Result }) {
  if (result.kind === 'service') {
    const svc = result.item
    const cfg = SERVICE_STATUS_CONFIG[svc.status]
    return (
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-medium text-text">{svc.code}</span>
          <span className="text-2xs text-text-dim">{cfg.label}</span>
          <span className="font-mono text-2xs text-text-dim tabular-nums">{formatTime(svc.pickupDateTime)}</span>
        </div>
        <div className="truncate text-xs text-text-muted">{svc.origin} → {svc.destination}</div>
      </div>
    )
  }
  if (result.kind === 'driver') {
    const d = result.item
    return (
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-text">{driverFullName(d)}</div>
        {d.phone && <div className="font-mono text-xs text-text-muted">{d.phone}</div>}
      </div>
    )
  }
  const v = result.item
  return (
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs font-medium text-text">{v.plate}</span>
        <span className="text-xs text-text-muted">{v.name}</span>
      </div>
      <div className="text-xs text-text-dim">{v.capacity} plazas</div>
    </div>
  )
}
