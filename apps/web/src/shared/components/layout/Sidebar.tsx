'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  CalendarClock,
  GanttChart,
  Bus,
  Users,
  AlertTriangle,
  Map,
} from 'lucide-react'
import { cn } from '@/shared/utils/cn'

const NAV_ITEMS = [
  { href: '/',          label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/services',  label: 'Servicios',   icon: CalendarClock   },
  { href: '/planning',  label: 'Planning',    icon: GanttChart      },
  { href: '/vehicles',  label: 'Vehículos',   icon: Bus             },
  { href: '/drivers',   label: 'Conductores', icon: Users           },
  { href: '/incidents', label: 'Incidencias', icon: AlertTriangle   },
  { href: '/map',       label: 'Mapa',        icon: Map             },
] as const

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex w-sidebar shrink-0 flex-col overflow-hidden border-r border-line bg-bg-elev">
      <p className="px-3 pb-1 pt-4 text-2xs font-semibold uppercase tracking-widest text-text-dim">
        Operaciones
      </p>

      <nav className="flex flex-col gap-px px-1.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2 rounded-sm border-l-2 px-2.5 py-1.5 text-base transition-colors',
                isActive
                  ? 'border-accent bg-bg-hover font-medium text-text'
                  : 'border-transparent text-text-muted hover:bg-bg-hover hover:text-text',
              )}
            >
              <Icon size={14} aria-hidden />
              {label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
