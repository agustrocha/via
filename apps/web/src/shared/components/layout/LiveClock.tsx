'use client'

import { useEffect, useState } from 'react'
import { formatTime } from '@/shared/utils/format'

export function LiveClock() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="flex items-center gap-2 rounded-sm border border-line bg-bg-sunken
      px-2.5 py-1 font-mono text-xs text-text">
      <span className="live-dot" aria-hidden />
      <time dateTime={now.toISOString()}>{formatTime(now)}</time>
    </div>
  )
}
