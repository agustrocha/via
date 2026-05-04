'use client'

import { useState } from 'react'
import { PageHeader } from '@/shared/components/layout/PageHeader'
import { Badge } from '@/shared/components/ui/Badge'
import { Button } from '@/shared/components/ui/Button'
import { EmptyState } from '@/shared/components/layout/EmptyState'
import { IncidentFormModal } from '@/features/incidents/components/IncidentFormModal'
import { useIncidents, useResolveIncident } from '@/features/incidents/hooks/useIncidents'
import { formatRelative } from '@/shared/utils/format'
import { AlertTriangle, Plus } from 'lucide-react'
import type { IncidentSeverity, IncidentStatus } from '@/domain/incidents/incident.types'
import type { Tone } from '@/shared/types/common.types'

const SEVERITY_TONE: Record<IncidentSeverity, Tone> = {
  low:      'neutral',
  medium:   'warn',
  high:     'crit',
  critical: 'crit',
}

const SEVERITY_LABEL: Record<IncidentSeverity, string> = {
  low:      'Baja',
  medium:   'Media',
  high:     'Alta',
  critical: 'Crítica',
}

const STATUS_TONE: Record<IncidentStatus, Tone> = {
  open:      'crit',
  in_review: 'warn',
  resolved:  'ok',
  closed:    'neutral',
}

const STATUS_LABEL: Record<IncidentStatus, string> = {
  open:      'Abierta',
  in_review: 'En revisión',
  resolved:  'Resuelta',
  closed:    'Cerrada',
}

const INCIDENT_TYPE_LABEL: Record<string, string> = {
  no_show:   'No-show',
  accident:  'Accidente',
  breakdown: 'Avería',
  delay:     'Retraso',
  complaint: 'Reclamación',
  other:     'Otro',
}

export default function IncidentsPage() {
  const { data: incidents = [], isPending } = useIncidents()
  const resolveMutation                     = useResolveIncident()
  const [formOpen, setFormOpen]             = useState(false)

  if (isPending) {
    return <div className="flex h-full items-center justify-center"><p className="text-text-muted text-base">Cargando…</p></div>
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <PageHeader
        title="Incidencias"
        description={`${incidents.filter((i) => i.status === 'open').length} abiertas`}
        actions={
          <Button variant="danger" size="sm" onClick={() => setFormOpen(true)}>
            <Plus size={13} />
            Nueva incidencia
          </Button>
        }
      />

      <div className="flex-1 overflow-auto">
        {incidents.length === 0 ? (
          <EmptyState
            icon={<AlertTriangle size={40} />}
            title="No hay incidencias"
            description="No se han registrado incidencias."
          />
        ) : (
          <table className="w-full border-collapse text-base">
            <thead>
              <tr>
                {['Servicio', 'Tipo', 'Severidad', 'Estado', 'Descripción', 'Registrada', 'Acciones'].map((h) => (
                  <th key={h} className="border-b border-line bg-bg-sunken px-3 py-1.5 text-left text-xs font-medium uppercase tracking-widest text-text-muted">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {incidents.map((inc) => (
                <tr
                  key={inc.id}
                  className={`border-b border-line hover:bg-bg-hover ${
                    inc.status === 'open' ? 'row-accent-crit' : ''
                  }`}
                >
                  <td className="px-3 h-row font-mono text-xs text-accent-text">
                    {inc.serviceId.slice(0, 8)}…
                  </td>
                  <td className="px-3 h-row text-text">
                    {INCIDENT_TYPE_LABEL[inc.type] ?? inc.type}
                  </td>
                  <td className="px-3 h-row">
                    <Badge tone={SEVERITY_TONE[inc.severity]}>{SEVERITY_LABEL[inc.severity]}</Badge>
                  </td>
                  <td className="px-3 h-row">
                    <Badge tone={STATUS_TONE[inc.status]} dot>{STATUS_LABEL[inc.status]}</Badge>
                  </td>
                  <td className="max-w-[220px] px-3 h-row">
                    <p className="truncate text-text-muted">{inc.description}</p>
                  </td>
                  <td className="px-3 h-row text-text-dim whitespace-nowrap">
                    {formatRelative(inc.createdAt)}
                  </td>
                  <td className="px-3 h-row">
                    {inc.status === 'open' && (
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => resolveMutation.mutate(inc.id)}
                        disabled={resolveMutation.isPending}
                      >
                        Resolver
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <IncidentFormModal open={formOpen} onOpenChange={setFormOpen} />
    </div>
  )
}
