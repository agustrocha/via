'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { ServiceTable } from '@/features/services/components/ServiceTable'
import { QuickAssignModal } from '@/features/assignments/components/QuickAssignModal'
import { BulkAssignModal } from '@/features/assignments/components/BulkAssignModal'
import { ConfirmDialog } from '@/shared/components/feedback/ConfirmDialog'
import { useServices, servicesKeys } from '@/features/services/hooks/useServices'
import { useDrivers } from '@/features/drivers/hooks/useDrivers'
import { useVehicles } from '@/features/vehicles/hooks/useVehicles'
import { useCurrentUser } from '@/shared/hooks/useCurrentUser'
import { getServiceRiskLevel } from '@/domain/services/service-rules'
import { cancelService } from '@/features/services/api/services.api'
import { SERVICE_STATUSES } from '@/domain/services/service.types'
import { SERVICE_STATUS_CONFIG } from '@/domain/services/service-status'
import { Button } from '@/shared/components/ui/Button'
import {
  Plus, Layers, List, Filter, ArrowUpDown, Calendar, X, Check, ChevronDown,
  ChevronLeft, ChevronRight, Clock,
} from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import type { Service, ServiceType, ServiceStatus } from '@/domain/services/service.types'
import type { Driver } from '@/domain/drivers/driver.types'
import type { Vehicle } from '@/domain/vehicles/vehicle.types'
import type { SortColumn, SortDirection } from '@/features/services/components/ServiceTable'

type SavedView = 'all' | 'active' | 'unassigned' | 'incidents'

const ACTIVE_STATUSES = ['on_the_way', 'arrived_pickup', 'passenger_on_board'] as const

const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  airport_transfer: 'Transfer aeropuerto',
  private_transfer: 'Transfer privado',
  shuttle:          'Shuttle',
  excursion:        'Excursión',
  school_transport: 'Escolar',
  other:            'Otro',
}

const SAVED_VIEWS: Array<{ key: SavedView; label: string }> = [
  { key: 'all',        label: 'Todos los servicios' },
  { key: 'active',     label: 'En curso ahora' },
  { key: 'unassigned', label: 'Sin asignar' },
  { key: 'incidents',  label: 'Atención requerida' },
]

const dropdownContent =
  'z-50 min-w-[160px] overflow-hidden rounded-sm border border-line bg-bg-elev shadow-2 ' +
  'data-[state=open]:animate-fade-in'

const dropdownItem =
  'flex cursor-pointer items-center gap-2 px-3 py-1.5 text-base text-text outline-none ' +
  'transition-colors hover:bg-bg-hover data-[highlighted]:bg-bg-hover'

export default function ServicesPage() {
  const router       = useRouter()
  const queryClient  = useQueryClient()
  const { user }     = useCurrentUser()
  const [selectedDate,     setSelectedDate]     = useState<Date>(new Date())
  const [activeView,       setActiveView]        = useState<SavedView>('all')
  const [activeType,       setActiveType]        = useState<ServiceType | null>(null)
  const [activeAgency,     setActiveAgency]      = useState<string | null>(null)
  const [filterStatus,     setFilterStatus]      = useState<ServiceStatus | null>(null)
  const [filterType,       setFilterType]        = useState<ServiceType | null>(null)
  const [sortColumn,       setSortColumn]        = useState<SortColumn | null>('time')
  const [sortDirection,    setSortDirection]     = useState<SortDirection>('asc')
  const [selected,         setSelected]          = useState<Set<string>>(new Set())
  const [assignTarget,     setAssignTarget]      = useState<Service | null>(null)
  const [showBulkAssign,   setShowBulkAssign]    = useState(false)
  const [showCancelConfirm,setShowCancelConfirm] = useState(false)
  const [isCancelling,     setIsCancelling]      = useState(false)

  const { data: allServices = [], isPending } = useServices({ date: selectedDate })
  const { data: drivers  = [] }               = useDrivers()
  const { data: vehicles = [] }               = useVehicles()

  const now = useMemo(() => new Date(), [])

  const driverMap = useMemo(
    () => Object.fromEntries((drivers as Driver[]).map((d) => [d.id, d])),
    [drivers],
  )
  const vehicleMap = useMemo(
    () => Object.fromEntries((vehicles as Vehicle[]).map((v) => [v.id, v])),
    [vehicles],
  )

  const counts = useMemo(() => ({
    all:        allServices.length,
    active:     allServices.filter(s => (ACTIVE_STATUSES as readonly string[]).includes(s.status)).length,
    unassigned: allServices.filter(s => s.status === 'pending_assignment').length,
    incidents:  allServices.filter(s =>
      s.status === 'incident' || getServiceRiskLevel(s, now) !== 'none',
    ).length,
  }), [allServices, now])

  const agencyCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of allServices) {
      const name = s.agencyName
      if (name) map.set(name, (map.get(name) ?? 0) + 1)
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [allServices])

  const typeCounts = useMemo(() => {
    const map = new Map<ServiceType, number>()
    for (const s of allServices) map.set(s.type, (map.get(s.type) ?? 0) + 1)
    return [...map.entries()] as [ServiceType, number][]
  }, [allServices])

  const services = useMemo(() => {
    let list = [...allServices]

    // Filtros de vista (sidebar)
    if (activeView === 'active')
      list = list.filter(s => (ACTIVE_STATUSES as readonly string[]).includes(s.status))
    else if (activeView === 'unassigned')
      list = list.filter(s => s.status === 'pending_assignment')
    else if (activeView === 'incidents')
      list = list.filter(s => s.status === 'incident' || getServiceRiskLevel(s, now) !== 'none')

    // Filtros del sidebar (tipo / agencia)
    if (activeType)   list = list.filter(s => s.type === activeType)
    if (activeAgency) list = list.filter(s => s.agencyName === activeAgency)

    // Filtros del toolbar
    if (filterStatus) list = list.filter(s => s.status === filterStatus)
    if (filterType)   list = list.filter(s => s.type === filterType)

    // Ordenación
    if (sortColumn === 'time') {
      list.sort((a, b) => {
        const diff = a.pickupDateTime.getTime() - b.pickupDateTime.getTime()
        return sortDirection === 'asc' ? diff : -diff
      })
    }

    return list
  }, [allServices, activeView, activeType, activeAgency, filterStatus, filterType, sortColumn, sortDirection, now])

  function handleViewChange(view: SavedView) {
    setActiveView(view)
    setActiveType(null)
    setActiveAgency(null)
    setFilterStatus(null)
    setFilterType(null)
    setSelected(new Set())
  }

  function handleToggleRow(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function handleToggleAll() {
    setSelected(prev =>
      prev.size === services.length ? new Set() : new Set(services.map(s => s.id)),
    )
  }

  function handleSort(column: SortColumn) {
    if (sortColumn === column) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('asc')
    }
  }

  function openAssignModal(serviceId: string) {
    const svc = allServices.find(s => s.id === serviceId)
    if (svc) setAssignTarget(svc)
  }

  async function handleBulkCancel() {
    setIsCancelling(true)
    try {
      await Promise.all(
        [...selected].map(id => cancelService(id, user?.id ?? 'system')),
      )
      queryClient.invalidateQueries({ queryKey: servicesKeys.all })
      setSelected(new Set())
    } finally {
      setIsCancelling(false)
      setShowCancelConfirm(false)
    }
  }

  const selectedServices = useMemo(
    () => allServices.filter(s => selected.has(s.id)),
    [allServices, selected],
  )

  const isToday = selectedDate.toDateString() === new Date().toDateString()

  const dateLabel = selectedDate.toLocaleDateString('es-ES', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })

  function goDay(delta: number) {
    setSelectedDate(prev => {
      const d = new Date(prev)
      d.setDate(d.getDate() + delta)
      return d
    })
    setSelected(new Set())
  }

  const hasToolbarFilters = filterStatus || filterType

  return (
    <div className="flex flex-1 overflow-hidden">

      {/* ── Sidebar ─────────────────────────────────────────── */}
      <aside className="flex w-[200px] shrink-0 flex-col overflow-y-auto overflow-x-hidden border-r border-line bg-bg-elev">

        <div className="px-3 pb-1 pt-3">
          <p className="mb-1 px-1.5 text-2xs font-semibold uppercase tracking-widest text-text-dim">
            Vistas
          </p>
          {SAVED_VIEWS.map(({ key, label }) => {
            const isActive = activeView === key && !activeType && !activeAgency
            return (
              <button
                key={key}
                onClick={() => handleViewChange(key)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-xs px-1.5 py-[5px] text-left text-base transition-colors',
                  isActive
                    ? 'bg-accent-soft font-medium text-accent-text'
                    : 'text-text-muted hover:bg-bg-hover hover:text-text',
                )}
              >
                <List size={12} className="shrink-0" />
                <span className="flex-1 truncate">{label}</span>
                <span className={cn(
                  'font-mono text-2xs tabular-nums',
                  isActive ? 'text-accent-text' : 'text-text-dim',
                )}>
                  {counts[key]}
                </span>
              </button>
            )
          })}
        </div>

        {agencyCounts.length > 0 && (
          <div className="mt-3 px-3 pb-1">
            <p className="mb-1 px-1.5 text-2xs font-semibold uppercase tracking-widest text-text-dim">
              Por cliente
            </p>
            {agencyCounts.map(([agency, count]) => {
              const isActive = activeAgency === agency
              return (
                <button
                  key={agency}
                  onClick={() => {
                    setActiveAgency(isActive ? null : agency)
                    setActiveType(null)
                  }}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-xs px-1.5 py-[5px] text-left text-base transition-colors',
                    isActive
                      ? 'bg-accent-soft font-medium text-accent-text'
                      : 'text-text-muted hover:bg-bg-hover hover:text-text',
                  )}
                >
                  <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-accent-soft text-[9px] font-bold text-accent-text">
                    {(agency[0] ?? '?').toUpperCase()}
                  </span>
                  <span className="flex-1 truncate">{agency}</span>
                  <span className="font-mono text-2xs tabular-nums text-text-dim">{count}</span>
                </button>
              )
            })}
          </div>
        )}

        {typeCounts.length > 0 && (
          <div className="mt-3 px-3 pb-3">
            <p className="mb-1 px-1.5 text-2xs font-semibold uppercase tracking-widest text-text-dim">
              Por tipo
            </p>
            {typeCounts.map(([type, count]) => {
              const isActive = activeType === type
              return (
                <button
                  key={type}
                  onClick={() => {
                    setActiveType(isActive ? null : type)
                    setActiveAgency(null)
                  }}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-xs px-1.5 py-[5px] text-left text-base transition-colors',
                    isActive
                      ? 'bg-accent-soft font-medium text-accent-text'
                      : 'text-text-muted hover:bg-bg-hover hover:text-text',
                  )}
                >
                  <span className="w-4 shrink-0 text-right font-mono text-2xs tabular-nums text-text-dim">
                    {count}
                  </span>
                  <span className="flex-1 truncate">{SERVICE_TYPE_LABELS[type]}</span>
                </button>
              )
            })}
          </div>
        )}
      </aside>

      {/* ── Área principal ──────────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden">

        {/* Toolbar */}
        <div className="flex h-11 shrink-0 items-center gap-2 border-b border-line bg-bg-elev px-4">
          <span className="text-md font-semibold text-text">Servicios</span>
          <span className="font-mono text-xs text-text-dim tabular-nums">{services.length}</span>
          <span className="mx-1 h-4 w-px shrink-0 bg-line" />

          {/* Selector de fecha */}
          <button
            onClick={() => goDay(-1)}
            className="grid h-[26px] w-[26px] place-items-center rounded-xs border border-line bg-bg-elev text-text-muted transition-colors hover:bg-bg-hover hover:text-text"
          >
            <ChevronLeft size={13} />
          </button>

          <label
            className={cn(
              'inline-flex h-[26px] cursor-pointer items-center gap-1.5 rounded-sm border px-2 text-xs transition-colors',
              isToday
                ? 'border-accent bg-accent-soft font-medium text-accent-text'
                : 'border-line bg-bg-elev text-text hover:bg-bg-hover',
            )}
          >
            <Calendar size={11} />
            {dateLabel}
            <input
              type="date"
              value={selectedDate.toISOString().split('T')[0]}
              onChange={(e) => {
                if (e.target.value) {
                  const parts = e.target.value.split('-')
                  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
                  setSelectedDate(date)
                  setSelected(new Set())
                }
              }}
              className="sr-only"
            />
          </label>

          <button
            onClick={() => goDay(1)}
            className="grid h-[26px] w-[26px] place-items-center rounded-xs border border-line bg-bg-elev text-text-muted transition-colors hover:bg-bg-hover hover:text-text"
          >
            <ChevronRight size={13} />
          </button>

          {!isToday && (
            <button
              onClick={() => { setSelectedDate(new Date()); setSelected(new Set()) }}
              className="inline-flex h-[26px] items-center gap-1 rounded-xs border border-transparent px-2 text-xs text-text-muted transition-colors hover:bg-bg-hover hover:text-text"
            >
              <Clock size={11} />
              Hoy
            </button>
          )}

          {selected.size > 0 ? (
            /* ── Bulk actions ── */
            <>
              <span className="text-xs text-text-muted">{selected.size} seleccionados</span>
              <Button size="sm" onClick={() => setShowBulkAssign(true)}>Asignar lote</Button>
              <Button size="sm" variant="danger" onClick={() => setShowCancelConfirm(true)}>
                Cancelar
              </Button>
              <div className="flex-1" />
              <button
                onClick={() => setSelected(new Set())}
                className="grid h-6 w-6 place-items-center rounded-xs border border-transparent text-text-dim transition-colors hover:border-line hover:bg-bg-hover hover:text-text"
                title="Limpiar selección"
              >
                <X size={12} />
              </button>
            </>
          ) : (
            /* ── Acciones normales ── */
            <>
              {/* Dropdown Estado */}
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className={cn(
                    'inline-flex h-[26px] items-center gap-1 rounded-sm border px-2 text-xs transition-colors',
                    filterStatus
                      ? 'border-accent bg-accent-soft font-medium text-accent-text'
                      : 'border-transparent text-text-muted hover:bg-bg-hover hover:text-text',
                  )}>
                    <Filter size={11} />
                    {filterStatus ? SERVICE_STATUS_CONFIG[filterStatus].label : 'Estado'}
                    <ChevronDown size={9} className="opacity-60" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content className={dropdownContent} sideOffset={4} align="start">
                    <DropdownMenu.Item
                      className={dropdownItem}
                      onSelect={() => setFilterStatus(null)}
                    >
                      <span className="w-3.5" />
                      Todos los estados
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className="my-1 h-px bg-line" />
                    {SERVICE_STATUSES.map((s) => (
                      <DropdownMenu.Item
                        key={s}
                        className={dropdownItem}
                        onSelect={() => setFilterStatus(s)}
                      >
                        <Check
                          size={11}
                          className={filterStatus === s ? 'text-accent-text' : 'opacity-0'}
                        />
                        {SERVICE_STATUS_CONFIG[s].label}
                      </DropdownMenu.Item>
                    ))}
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>

              {/* Dropdown Tipo */}
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className={cn(
                    'inline-flex h-[26px] items-center gap-1 rounded-sm border px-2 text-xs transition-colors',
                    filterType
                      ? 'border-accent bg-accent-soft font-medium text-accent-text'
                      : 'border-transparent text-text-muted hover:bg-bg-hover hover:text-text',
                  )}>
                    <Filter size={11} />
                    {filterType ? SERVICE_TYPE_LABELS[filterType] : 'Tipo'}
                    <ChevronDown size={9} className="opacity-60" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content className={dropdownContent} sideOffset={4} align="start">
                    <DropdownMenu.Item
                      className={dropdownItem}
                      onSelect={() => setFilterType(null)}
                    >
                      <span className="w-3.5" />
                      Todos los tipos
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className="my-1 h-px bg-line" />
                    {(Object.entries(SERVICE_TYPE_LABELS) as [ServiceType, string][]).map(([type, label]) => (
                      <DropdownMenu.Item
                        key={type}
                        className={dropdownItem}
                        onSelect={() => setFilterType(type)}
                      >
                        <Check
                          size={11}
                          className={filterType === type ? 'text-accent-text' : 'opacity-0'}
                        />
                        {label}
                      </DropdownMenu.Item>
                    ))}
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>

              {/* Sort hora */}
              <button
                onClick={() => handleSort('time')}
                className={cn(
                  'inline-flex h-[26px] items-center gap-1.5 rounded-sm border px-2 text-xs transition-colors',
                  sortColumn === 'time'
                    ? 'border-accent bg-accent-soft font-medium text-accent-text'
                    : 'border-transparent text-text-muted hover:bg-bg-hover hover:text-text',
                )}
              >
                <ArrowUpDown size={11} />
                Hora {sortColumn === 'time' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
              </button>

              {/* Limpiar filtros del toolbar */}
              {hasToolbarFilters && (
                <button
                  onClick={() => { setFilterStatus(null); setFilterType(null) }}
                  className="inline-flex h-[26px] items-center gap-1 rounded-sm border border-transparent px-2 text-xs text-text-muted transition-colors hover:bg-bg-hover hover:text-text"
                  title="Limpiar filtros"
                >
                  <X size={11} />
                </button>
              )}

              <div className="flex-1" />
              <button className="grid h-[26px] w-[26px] place-items-center rounded-sm border border-transparent text-text-muted transition-colors hover:bg-bg-hover hover:text-text">
                <Layers size={14} />
              </button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => router.push('/services/new')}
              >
                <Plus size={11} />
                Nuevo servicio
              </Button>
            </>
          )}
        </div>

        {/* Tabla */}
        <div className="flex-1 overflow-auto">
          <ServiceTable
            services={services}
            loading={isPending}
            driverMap={driverMap}
            vehicleMap={vehicleMap}
            selected={selected}
            onToggleRow={handleToggleRow}
            onToggleAll={handleToggleAll}
            onAssignDriver={openAssignModal}
            onAssignVehicle={openAssignModal}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
            onSort={handleSort}
          />
        </div>
      </div>

      {/* Modales */}
      {assignTarget && (
        <QuickAssignModal
          open={!!assignTarget}
          onOpenChange={(open) => { if (!open) setAssignTarget(null) }}
          service={assignTarget}
        />
      )}

      <BulkAssignModal
        open={showBulkAssign}
        onOpenChange={setShowBulkAssign}
        services={selectedServices}
        onDone={() => setSelected(new Set())}
      />

      <ConfirmDialog
        open={showCancelConfirm}
        onOpenChange={setShowCancelConfirm}
        title={`Cancelar ${selected.size} servicio${selected.size !== 1 ? 's' : ''}`}
        description={`¿Confirmas la cancelación de los ${selected.size} servicios seleccionados? Esta acción no se puede deshacer.`}
        confirmLabel="Cancelar servicios"
        cancelLabel="Volver"
        variant="danger"
        onConfirm={handleBulkCancel}
        loading={isCancelling}
      />
    </div>
  )
}
