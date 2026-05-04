import { formatDateTime, formatRelative } from '@/shared/utils/format'
import type { ServiceEvent } from '@/domain/services/service.types'

const EVENT_LABELS: Record<string, string> = {
  status_changed:    'Cambio de estado',
  assigned:          'Asignación realizada',
  unassigned:        'Asignación retirada',
  driver_notified:   'Conductor notificado',
  delay_reported:    'Retraso reportado',
  note_added:        'Nota añadida',
  incident_created:  'Incidencia registrada',
  incident_resolved: 'Incidencia resuelta',
}

interface ServiceTimelineProps {
  events: ServiceEvent[]
}

export function ServiceTimeline({ events }: ServiceTimelineProps) {
  if (events.length === 0) {
    return (
      <p className="py-6 text-center text-base text-text-dim">
        No hay eventos registrados aún.
      </p>
    )
  }

  return (
    <ol className="relative ml-3 border-l border-line">
      {events.map((event, idx) => (
        <li key={event.id} className="mb-5 ml-4 last:mb-0">
          {/* Punto */}
          <span
            className="absolute -left-[5px] mt-1 h-2.5 w-2.5 rounded-full border border-bg-elev bg-line-strong"
            aria-hidden
          />

          <div className="flex flex-col gap-0.5">
            <p className="text-base font-medium text-text">
              {EVENT_LABELS[event.type] ?? event.type}
            </p>

            {event.metadata &&
              Object.keys(event.metadata).length > 0 &&
              event.type === 'status_changed' && (
                <p className="text-base text-text-muted">
                  → {String(event.metadata['status'] ?? '')}
                </p>
              )}

            <p className="text-xs text-text-dim">
              <time
                dateTime={event.createdAt.toISOString()}
                title={formatDateTime(event.createdAt)}
              >
                {formatRelative(event.createdAt)}
              </time>
              {' · '}
              {event.actorType === 'system' ? 'Sistema' : `${event.actorType} ${event.actorId ?? ''}`}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
