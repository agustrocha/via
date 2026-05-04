'use client'

import { useEffect, useState } from 'react'
import { Topbar } from './Topbar'
import { SearchPalette } from '../search/SearchPalette'

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(prev => !prev)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-bg font-ui text-text">
      <Topbar onOpenSearch={() => setSearchOpen(true)} />
      <main className="flex min-w-0 flex-1 flex-col overflow-auto">
        {children}
      </main>
      <SearchPalette open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}
