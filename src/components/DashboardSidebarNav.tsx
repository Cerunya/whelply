'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import DashboardIcon from './DashboardIcon'

type Props = {
  unreadCount: number
  overviewPage?: boolean
  publicPath?: string
}

const breederPages = [
  { label: 'Profil', href: '/dashboard/profil', icon: 'user' as const },
  { label: 'Über uns', href: '/dashboard/ueber-uns', icon: 'listing' as const },
  { label: 'Branding', href: '/dashboard/theme', icon: 'palette' as const },
  { label: 'Aktuelles', href: '/dashboard/news', icon: 'news' as const },
  { label: 'Galerie', href: '/dashboard/galerie', icon: 'gallery' as const },
]

export default function DashboardSidebarNav({ unreadCount, overviewPage = false, publicPath }: Props) {
  const pathname = usePathname()
  const breederActive = breederPages.some((page) => pathname.startsWith(page.href))
  const [breederOpen, setBreederOpen] = useState(breederActive)

  useEffect(() => {
    if (breederActive) setBreederOpen(true)
  }, [breederActive])

  const items = [
    { label: 'Übersicht', href: overviewPage ? '#uebersicht' : '/dashboard', icon: 'overview' as const, active: overviewPage },
    { label: 'Würfe', href: overviewPage ? '#wuerfe' : '/dashboard#wuerfe', icon: 'litter' as const, active: !overviewPage && pathname.includes('/wurf') },
    { label: 'Meine Hunde', href: overviewPage ? '#hunde' : '/dashboard#hunde', icon: 'dog' as const, active: !overviewPage && (pathname.includes('/hund') || pathname.includes('/ruede')) },
    { label: 'Inserate', href: overviewPage ? '#inserate' : '/dashboard#inserate', icon: 'listing' as const, active: !overviewPage && (pathname.includes('/inserat') || pathname.includes('/boost') || pathname.includes('/upgrade')) },
  ]

  return (
    <nav className="space-y-1.5" aria-label="Dashboard-Navigation">
      {items.map((item) => (
        <Link key={item.label} href={item.href} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${item.active ? 'bg-cream text-forest' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
          <DashboardIcon name={item.icon} className="h-[19px] w-[19px]" />{item.label}
        </Link>
      ))}
      <div>
        <button
          type="button"
          aria-expanded={breederOpen}
          aria-controls="breeder-page-navigation"
          onClick={() => setBreederOpen((open) => !open)}
          className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${breederActive ? 'bg-cream text-forest' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
        >
          <DashboardIcon name="profile" className="h-[19px] w-[19px]" />
          <span className="flex-1">Züchterseite</span>
          <DashboardIcon name="arrow" className={`h-3.5 w-3.5 transition-transform ${breederOpen ? 'rotate-90' : ''}`} />
        </button>
        {breederOpen && (
          <div id="breeder-page-navigation" className="ml-[22px] mt-1 space-y-0.5 border-l border-white/15 pl-3">
            {publicPath && (
              <Link href={publicPath} target="_blank" rel="noopener noreferrer" className="mb-1 flex min-h-9 items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-honey-light transition-colors hover:bg-white/10">
                <DashboardIcon name="website" className="h-4 w-4" />Züchterseite ansehen
              </Link>
            )}
            {breederPages.map((page) => {
              const active = pathname.startsWith(page.href)
              return (
                <Link key={page.label} href={page.href} className={`flex min-h-9 items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${active ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
                  <DashboardIcon name={page.icon} className="h-4 w-4" />{page.label}
                </Link>
              )
            })}
          </div>
        )}
      </div>
      <Link href="/dashboard/nachrichten" className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${pathname.includes('/nachrichten') ? 'bg-cream text-forest' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
        <DashboardIcon name="messages" className="h-[19px] w-[19px]" /><span className="flex-1">Nachrichten</span>
        {unreadCount > 0 && <span className="rounded-full bg-honey px-2 py-0.5 text-[10px] font-bold text-forest-dark">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </Link>
    </nav>
  )
}
