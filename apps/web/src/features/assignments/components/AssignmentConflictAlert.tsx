import { AlertTriangle } from 'lucide-react'
import { formatConflict } from '@/domain/assignments/assignment-rules'
import type { AssignmentConflict } from '@/domain/assignments/assignment-rules'

interface AssignmentConflictAlertProps {
  conflicts: AssignmentConflict[]
}

export function AssignmentConflictAlert({ conflicts }: AssignmentConflictAlertProps) {
  if (conflicts.length === 0) return null

  return (
    <div className="flex flex-col gap-2 rounded-sm border border-l-[3px] border-warn border-l-warn
      bg-warn-soft/60 px-3 py-2.5 text-base">
      <div className="flex items-center gap-2 font-medium text-warn-text">
        <AlertTriangle size={14} />
        Conflictos detectados
      </div>
      <ul className="flex flex-col gap-1 text-warn-text">
        {conflicts.map((conflict, idx) => (
          <li key={idx} className="flex items-start gap-1.5">
            <span className="mt-0.5 shrink-0 text-xs">·</span>
            <span>{formatConflict(conflict)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
