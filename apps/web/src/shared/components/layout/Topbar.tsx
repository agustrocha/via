'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, Search } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { LiveClock } from './LiveClock'

const NAV_ITEMS = [
  { href: '/',           label: 'Hoy',         match: (p: string) => p === '/' },
  { href: '/services',   label: 'Servicios',   match: (p: string) => p.startsWith('/services') },
  { href: '/planning',   label: 'Planning',    match: (p: string) => p.startsWith('/planning') },
  { href: '/vehicles',   label: 'Vehículos',   match: (p: string) => p.startsWith('/vehicles') },
  { href: '/drivers',    label: 'Conductores', match: (p: string) => p.startsWith('/drivers') },
  { href: '/map',        label: 'Mapa',        match: (p: string) => p.startsWith('/map') },
  { href: '/incidents',  label: 'Incidencias', match: (p: string) => p.startsWith('/incidents') },
] as const

interface TopbarProps {
  onOpenSearch?: () => void
}

export function Topbar({ onOpenSearch }: TopbarProps) {
  const pathname = usePathname()

  return (
    <header className="flex h-topbar shrink-0 items-center border-b border-line bg-bg-elev px-3">
      {/* Brand */}
      <Link href="/" className="mr-5 flex shrink-0 items-center gap-2 no-underline">
        <div className="grid h-[22px] w-[22px] place-items-center rounded-[5px] bg-text font-mono text-[11px] font-bold text-bg">
          V
        </div>
        <span className="text-base font-semibold tracking-tight text-text">
          Vía<span className="font-normal text-text-dim"> Operations</span>
        </span>
      </Link>

      {/* Horizontal nav */}
      <nav className="flex items-center gap-px">
        {NAV_ITEMS.map(({ href, label, match }) => {
          const isActive = match(pathname)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center rounded-sm px-2.5 py-1 text-base no-underline transition-colors',
                isActive
                  ? 'bg-bg-hover font-medium text-text'
                  : 'text-text-muted hover:bg-bg-hover hover:text-text',
              )}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="flex-1" />

      {/* Search */}
      <button
        onClick={onOpenSearch}
        className="mr-3 flex items-center gap-2 rounded-sm border border-line bg-bg px-2.5 py-1 text-base text-text-muted transition-colors hover:border-line-strong"
      >
        <Search size={12} />
        <span>Buscar…</span>
        <kbd className="ml-1 rounded-xs border border-line bg-bg-sunken px-1 font-mono text-2xs text-text-dim">
          ⌘K
        </kbd>
      </button>

      {/* Live clock */}
      <LiveClock />

      {/* Bell */}
      <button
        className="relative ml-2 grid h-7 w-7 place-items-center rounded-sm border border-transparent text-text-muted transition-colors hover:border-line hover:bg-bg-hover hover:text-text"
        aria-label="Notificaciones"
      >
        <Bell size={14} />
        <span className="absolute right-[5px] top-[5px] h-1.5 w-1.5 rounded-full bg-crit" />
      </button>

      {/* Avatar */}
      <div className="ml-2 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent font-mono text-[11px] font-semibold text-white">
        CO
      </div>
    </header>
  )
}
