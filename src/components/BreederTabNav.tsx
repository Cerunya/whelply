'use client'

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'

type NavItem = { id: string; label: string; href: string }

export default function BreederTabNav({
  navItems,
  active,
  themeColor,
  navColor,
  accentColor,
  themeLayout,
}: {
  navItems: NavItem[]
  active: string
  themeColor: string | null
  navColor: string | null
  accentColor: string | null
  themeLayout: string
}) {
  const [isSticky, setIsSticky] = useState(false)
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(
      ([entry]) => setIsSticky(!entry.isIntersecting && entry.boundingClientRect.top < 40),
      { threshold: 0, rootMargin: '-40px 0px 0px 0px' }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  const bg = (navColor || themeColor || '#2d5a3d') + 'F5'
  const activeHighlight = accentColor || '#e0a72e'

  function renderNav(fixed = false) {
    return (
      <nav
        aria-label="Züchterseite"
        className={`${fixed ? 'shadow-lg' : 'rounded-t-2xl shadow-md'} overflow-hidden`}
        style={{ backgroundColor: bg }}
      >
        <div className={`flex gap-0 overflow-x-auto ${fixed ? 'mx-auto w-[80%] px-4' : 'px-2 sm:px-3'}`}>
          {navItems.map((item) => {
            const isActive = active === item.id
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-12 flex-shrink-0 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-all ${
                  isActive ? 'opacity-100' : 'border-transparent opacity-65 hover:opacity-100'
                }`}
                style={{
                  color: 'white',
                  borderColor: isActive ? activeHighlight : 'transparent',
                }}
              >
                {item.label}
              </Link>
            )
          })}
        </div>
      </nav>
    )
  }

  return (
    <>
      <div ref={sentinelRef} className="h-0 w-full" />
      <div
        className="breeder-nav-shell relative z-30 mx-auto"
        style={{ width: themeLayout === '2a' ? '90%' : '80%', marginTop: themeLayout === '2a' ? 0 : '-3rem' }}
      >
        {renderNav()}
      </div>
      {isSticky && (
        <div className="fixed inset-x-0 top-10 z-40">
          {renderNav(true)}
        </div>
      )}
    </>
  )
}
