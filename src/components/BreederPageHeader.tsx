import BreederTabNav from './BreederTabNav'
import type { BreederTabFlags } from '@/lib/breeder'

type BreederHeaderData = {
  displayName: string | null
  kennelName: string
  city: string | null
  state: string | null
  verband: string | null
  verificationLevel: string
  diditStatus?: string | null
  themeColor: string | null
  themeAccentColor: string | null
  themeBgColor: string | null
  themeNavColor: string | null
  themeFont: string | null
  themeAlign: string | null
  themeBgFixed: boolean
  themeBgOverlay: string | null
  media: { url: string; purpose: string | null }[]
  dogs?: { breed: { nameDe: string } }[]
}

type TabId = 'profil' | 'zuchthunde' | 'wuerfe' | 'hunde' | 'aktuelles' | 'galerie' | 'kontakt'

export default function BreederPageHeader({
  breeder,
  slug,
  tabs,
  active,
}: {
  breeder: BreederHeaderData
  slug: string
  tabs: BreederTabFlags
  active: TabId
}) {
  const displayName = breeder.displayName || breeder.kennelName
  const headerImage = breeder.media.find((m) => m.purpose === 'header')?.url
  const backgroundImage = breeder.media.find((m) => m.purpose === 'background')?.url
  const logoImage = breeder.media.find((m) => m.purpose === 'logo')?.url
  const heroImage = headerImage || backgroundImage
  const themeColor = breeder.themeColor || '#173f2c'
  const accentColor = breeder.themeAccentColor || '#e0a72e'
  const navColor = breeder.themeNavColor || themeColor
  const font = breeder.themeFont || null
  const align = (breeder.themeAlign as 'left' | 'center' | 'right' | null) || 'left'
  const isVerified = breeder.verificationLevel === 'doc_verified' || breeder.diditStatus === 'approved'

  const alignClass = align === 'center' ? 'text-center items-center' : align === 'right' ? 'text-right items-end' : 'text-left items-start'
  const breedNames = (breeder.dogs ?? []).map((d) => d.breed.nameDe)
  const uniqueBreeds = Array.from(new Set(breedNames))
  const location = [breeder.city, breeder.state].filter(Boolean).join(', ')
  const associations = breeder.verband?.split('|').filter(Boolean) ?? []

  const navItems = [
    { id: 'profil', label: 'Profil', href: `/zuechter/${slug}`, show: true },
    { id: 'wuerfe', label: 'Würfe & Planung', href: `/zuechter/${slug}/wuerfe`, show: tabs.wuerfe },
    { id: 'hunde', label: 'Hunde zu vergeben', href: `/zuechter/${slug}/hunde`, show: tabs.erwachseneHunde },
    { id: 'zuchthunde', label: 'Unsere Hunde', href: `/zuechter/${slug}/zuchthunde`, show: tabs.zuchthunde },
    { id: 'aktuelles', label: 'Aktuelles', href: `/zuechter/${slug}/aktuelles`, show: tabs.aktuelles },
    { id: 'galerie', label: 'Galerie', href: `/zuechter/${slug}/galerie`, show: tabs.galerie },
    { id: 'kontakt', label: 'Kontakt', href: `/zuechter/${slug}/kontakt`, show: true },
  ].filter((item) => item.show)

  return (
    <>
      {font && (
        <link
          rel="stylesheet"
          href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(font)}:wght@400;700&display=swap`}
        />
      )}

      {/* Individueller Hintergrund bleibt hinter Panorama und Inhaltsrahmen sichtbar. */}
      {backgroundImage && (
        <style>{`body { background-color: ${breeder.themeBgOverlay ?? '#1e293b'} !important; }`}</style>
      )}
      {backgroundImage ? (
        <>
          <div
            className={`${breeder.themeBgFixed !== false ? 'fixed' : 'absolute'} inset-x-0 top-0 -z-20`}
            style={{ height: '100vh', backgroundImage: `url(${backgroundImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
          />
          <div
            className={`${breeder.themeBgFixed !== false ? 'fixed' : 'absolute'} inset-x-0 top-0 -z-10`}
            style={{ height: '100vh', background: `linear-gradient(to bottom, transparent 0px, transparent 85vh, ${breeder.themeBgOverlay ?? '#1e293b'}90 95vh, ${breeder.themeBgOverlay ?? '#1e293b'} 100vh)` }}
          />
        </>
      ) : (
        <div className="fixed inset-0 -z-10" style={{ backgroundColor: breeder.themeBgColor || '#FAF8F4' }} />
      )}

      {/* 2D: große Panorama-Bühne mit individueller Farbe, Bild und Logo. */}
      <section className="relative isolate flex h-[500px] items-center overflow-hidden sm:h-[540px] md:h-[570px]">
        {heroImage ? (
          <img src={heroImage} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        ) : (
          <div className="absolute inset-0 -z-20" style={{ background: `linear-gradient(135deg, ${themeColor}, #17231d)` }} />
        )}
        <div
          className="absolute inset-0 -z-10"
          style={{
            background: `linear-gradient(90deg, ${themeColor}F2 0%, ${themeColor}A6 48%, ${themeColor}24 84%), linear-gradient(0deg, ${themeColor}A6 0%, transparent 58%)`,
          }}
        />

        <div className={`relative mx-auto flex w-full max-w-5xl flex-col gap-4 px-5 pb-16 pt-12 sm:px-8 ${alignClass}`}>
          {uniqueBreeds.length > 0 && (
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/90 sm:text-xs">
              {uniqueBreeds.join(' · ')}
            </p>
          )}

          {logoImage ? (
            <h1 className="w-full">
              <img src={logoImage} alt={displayName} className="h-auto max-h-32 w-auto max-w-full object-contain drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] md:max-h-40" />
            </h1>
          ) : (
            <h1
              className="max-w-4xl text-5xl font-bold leading-[1.04] tracking-[-0.035em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)] sm:text-6xl md:text-7xl"
              style={{ fontFamily: font ? `'${font}', serif` : 'Georgia, serif' }}
            >
              {displayName}
            </h1>
          )}

          <div className={`flex flex-col gap-1 text-sm text-white/85 sm:flex-row sm:items-center sm:gap-3 ${align === 'center' ? 'sm:justify-center' : align === 'right' ? 'sm:justify-end' : ''}`}>
            {associations.length > 0 && <span>{associations.join(' · ')}</span>}
            {associations.length > 0 && location && <span aria-hidden="true" className="hidden sm:inline">·</span>}
            {location && <span>{location}</span>}
          </div>
        </div>

        {isVerified && (
          <a
            href={breeder.verificationLevel === 'doc_verified' ? '/badges#zucht-verifiziert' : '/badges#id-geprueft'}
            className="absolute bottom-20 right-5 rounded-full border border-white/25 bg-black/15 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-black/25 sm:right-8 sm:text-[11px]"
          >
            ✓ {breeder.verificationLevel === 'doc_verified' ? 'Zucht und Identität geprüft' : 'Identität geprüft'}
          </a>
        )}
      </section>

      <BreederTabNav
        navItems={navItems}
        active={active}
        themeColor={themeColor}
        navColor={navColor}
        accentColor={accentColor}
      />
    </>
  )
}
