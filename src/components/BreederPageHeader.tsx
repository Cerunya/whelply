import BreederTabNav from './BreederTabNav'
import type { BreederTabFlags } from '@/lib/breeder'
import { verbandHref } from '@/lib/verbaende'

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
  themeLayout: string
  media: { url: string; purpose: string | null }[]
  dogs?: { breed: { nameDe: string } }[]
}

type TabId = 'profil' | 'ueber-uns' | 'zuchthunde' | 'wuerfe' | 'hunde' | 'aktuelles' | 'galerie' | 'kontakt'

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
  const backgroundImage = breeder.media.find((m) => m.purpose === 'background')?.url
  const logoImage = breeder.media.find((m) => m.purpose === 'logo')?.url
  const themeColor = breeder.themeColor || '#173f2c'
  const accentColor = breeder.themeAccentColor || '#e0a72e'
  const navColor = breeder.themeNavColor || themeColor
  const font = breeder.themeFont || null
  const align = (breeder.themeAlign as 'left' | 'center' | 'right' | null) || 'left'

  const alignClass = align === 'center' ? 'text-center items-center' : align === 'right' ? 'text-right items-end' : 'text-left items-start'
  const breedNames = (breeder.dogs ?? []).map((d) => d.breed.nameDe)
  const uniqueBreeds = Array.from(new Set(breedNames))
  const location = [breeder.city, breeder.state].filter(Boolean).join(', ')
  const associations = breeder.verband?.split('|').filter(Boolean) ?? []

  const navItems = [
    { id: 'profil', label: 'Profil', href: `/zuechter/${slug}`, show: true },
    { id: 'ueber-uns', label: 'Über uns', href: `/zuechter/${slug}/ueber-uns`, show: true },
    { id: 'wuerfe', label: 'Würfe & Planung', href: `/zuechter/${slug}/wuerfe`, show: tabs.wuerfe },
    { id: 'hunde', label: 'Hunde suchen ein Zuhause', href: `/zuechter/${slug}/hunde`, show: tabs.erwachseneHunde },
    { id: 'zuchthunde', label: 'Unsere Hunde', href: `/zuechter/${slug}/zuchthunde`, show: tabs.zuchthunde },
    { id: 'aktuelles', label: 'Aktuelles', href: `/zuechter/${slug}/aktuelles`, show: tabs.aktuelles },
    { id: 'galerie', label: 'Galerie', href: `/zuechter/${slug}/galerie`, show: tabs.galerie },
    { id: 'kontakt', label: 'Kontakt', href: `/zuechter/${slug}/kontakt`, show: true },
  ].filter((item) => item.show)

  return (
    <>
      <style>{`body:has(.breeder-header-2a) { --breeder-primary: ${themeColor}; --breeder-accent: ${accentColor}; }`}</style>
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
        <div
          className="fixed inset-0 -z-10"
          style={{ background: breeder.themeLayout === '2a' ? `color-mix(in srgb, ${themeColor} 72%, #101312)` : breeder.themeBgColor || '#FAF8F4' }}
        />
      )}

      {/* 2D nutzt den freien Seitenhintergrund, 2A eine dunkle Panorama-Bühne. */}
      <section className={`breeder-page-header relative isolate flex overflow-hidden ${breeder.themeLayout === '2a' ? 'breeder-header-2a h-[520px] items-end sm:h-[580px] md:h-[620px]' : 'h-[500px] items-center sm:h-[540px] md:h-[570px]'}`}>
        {!backgroundImage && (
          <div
            className="absolute inset-0 -z-20"
            style={{ background: `linear-gradient(135deg, ${themeColor}, color-mix(in srgb, ${themeColor} 58%, #101312))` }}
          />
        )}
        {breeder.themeLayout === '2a' && (
          <div
            className="absolute inset-0 -z-10"
            style={{ background: `linear-gradient(90deg, ${themeColor}80 0%, ${themeColor}26 48%, transparent 82%), linear-gradient(0deg, ${themeColor}59, transparent 60%)` }}
          />
        )}
        <div className={`relative mx-auto flex w-[80%] flex-col gap-4 px-0 pb-16 pt-12 ${alignClass}`}>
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

          {breeder.themeLayout !== '2a' && (
            <div className={`flex flex-col gap-1 text-sm text-white/85 sm:flex-row sm:items-center sm:gap-3 ${align === 'center' ? 'sm:justify-center' : align === 'right' ? 'sm:justify-end' : ''}`}>
              {associations.map((association, index) => (
                <span key={association}>
                  {index > 0 && ' · '}
                  <a href={verbandHref(association)} className="hover:underline">{association}</a>
                </span>
              ))}
              {associations.length > 0 && location && <span aria-hidden="true" className="hidden sm:inline">·</span>}
              {location && <span>{location}</span>}
            </div>
          )}
        </div>

      </section>

      <BreederTabNav
        navItems={navItems}
        active={active}
        themeColor={themeColor}
        navColor={navColor}
        accentColor={accentColor}
        themeLayout={breeder.themeLayout}
      />
    </>
  )
}
