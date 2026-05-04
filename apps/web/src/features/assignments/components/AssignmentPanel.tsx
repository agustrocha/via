'use client'

import { useState } from 'react'
import { Button } from '@/shared/components/ui/Button'
import { QuickAssignModal } from './QuickAssignModal'
import type { Service } from '@/domain/services/service.types'
import type { Assignment } from '@/domain/assignments/assignment.types'
import { formatDateTime } from '@/shared/utils/format'
import { UserCheck } from 'lucide-react'

interface AssignmentPanelProps {
  service:    Service
  assignment: Assignment | null | undefined
}

export function AssignmentPanel({ service, assignment }: AssignmentPanelProps) {
  const [modalOpen, setModalOpen] = useState(false)

  const canAssign = !['completed', 'cancelled', 'no_show'].includes(service.status)

  return (
    <div className="flex flex-col gap-3">
      {assignment ? (
        <dl className="flex flex-col gap-2 text-base">
          <div>
            <dt className="text-2xs uppercase tracking-wider text-text-dim mb-0.5">Conductor</dt>
            <dd className="flex items-center gap-2 text-text">
              <span className="font-mono text-xs">{assignment.driver?.firstName ?? assignment.driverId}</span>
            </dd>
          </div>
          <div>
            <dt className="text-2xs uppercase tracking-wider text-text-dim mb-0.5">Vehículo</dt>
            <dd className="font-mono text-xs text-text">
              {assignment.vehicle?.plate ?? assignment.vehicleId}
            </dd>
          </div>
          <div>
            <dt className="text-2xs uppercase tracking-wider text-text-dim mb-0.5">Asignado</dt>
            <dd className="text-text-muted">{formatDateTime(assignment.assignedAt)}</dd>
          </div>
        </dl>
      ) : (
        <p className="text-base text-text-dim">Sin asignar</p>
      )}

      {canAssign && (
        <Button variant="default" size="sm" onClick={() => setModalOpen(true)}>
          <UserCheck size={13} />
          {assignment ? 'Reasignar' : 'Asignar'}
        </Button>
      )}

      <QuickAssignModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        service={service}
      />
    </div>
  )
}
