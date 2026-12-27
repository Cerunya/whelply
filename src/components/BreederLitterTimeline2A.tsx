import Link from 'next/link'
import type { CSSProperties } from 'react'
import { getDogLink, type DogLinkTarget } from '@/lib/subdomain'

type TimelineDog = DogLinkTarget & { name: string }
type TimelineLitter = {
  id: string
  name: string | null
  status: string
  bornDate: Date | null
  expectedDate: string | null
  handoverDate: Date | null
  sireExternal: string | null
  breed: { nameDe: string }
  media: { url: string }[]
  dam: TimelineDog | null
  sire: TimelineDog | null
  listings: { status: string; sex: string | null }[]
}
type TimelineStyle = CSSProperties & Record<'--wurf-text' | '--wurf-muted' | '--wurf-marker' | '--wurf-line' | '--wurf-accent', string>

const monthLabels = ['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ']

function isDark(color: string) {
  const hex = color.replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(hex)) return false
  const r = parseInt(hex.slice(0, 2), 16) / 255
  const g = parseInt(hex.slice(2, 4), 16) / 255
  const b = parseInt(hex.slice(4, 6), 16) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b <= 0.58
}

export default function BreederLitterTimeline2A({ litters, breederId, slug, bgColor, accentColor }: {
  litters: TimelineLitter[]
  breederId: string
  slug: string
  bgColor?: string | null
  accentColor?: string | null
}) {
  const darkPanel = isDark(bgColor || '#FAF8F4')
  const style: TimelineStyle = {
    '--wurf-text': darkPanel ? '#fffaf2' : '#26352e',
    '--wurf-muted': darkPanel ? '#e2e4df' : '#666a62',
    '--wurf-marker': bgColor || '#FAF8F4',
    '--wurf-line': darkPanel ? 'rgba(255,255,255,.28)' : '#d5cbb9',
    '--wurf-accent': darkPanel ? '#efd39f' : accentColor || '#a57428',
  }

  return (
    <div className="breeder-wurf-timeline" style={style}>
      <div className="breeder-wurf-intro">
        <span>Unsere Zucht</span>
        <h2>Würfe im Verlauf</h2>
        <p>Aktuelle Würfe und unsere nächsten geplanten Verpaarungen.</p>
      </div>

      <div className="breeder-wurf-timeline-list">
        {litters.map((litter) => {
          const title = litter.name || litter.breed.nameDe
          const available = litter.listings.filter((listing) => listing.status === 'available')
          const availableMales = available.filter((listing) => listing.sex === 'male').length
          const availableFemales = available.filter((listing) => listing.sex === 'female').length
          const statusLabel = litter.status === 'available' ? 'Welpen verfügbar'
            : litter.status === 'sold_out' ? 'Alle Welpen vergeben'
            : litter.status === 'born' ? 'Geboren'
            : litter.status === 'pregnant' ? 'Trächtig'
            : 'In Planung'
          const date = litter.bornDate
            ? `Geboren am ${litter.bornDate.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })}`
            : litter.expectedDate || 'Zeitraum wird noch bekannt gegeben'
          const marker = litter.bornDate
            ? `${monthLabels[litter.bornDate.getMonth()]} ${litter.bornDate.getFullYear()}`
            : litter.expectedDate || (litter.status === 'planned' ? 'Bald' : 'Termin')

          return (
            <article className={`breeder-wurf-event status-${litter.status}`} key={litter.id}>
              <div className="breeder-wurf-marker" aria-hidden="true"><span>{marker}</span><i /></div>
              <div className="breeder-wurf-event-content">
                <Link className="breeder-wurf-card-image" href={`/zuechter/${slug}/wuerfe/${litter.id}`}>
                  {litter.media[0]?.url
                    ? <img src={litter.media[0].url} alt={title} />
                    : <img src="/images/dog-placeholder.svg" alt={`Noch kein Foto für ${title}`} />}
                </Link>
                <div className="breeder-wurf-card-body">
                  <div className="breeder-wurf-event-top"><strong>{statusLabel}</strong><span>{litter.breed.nameDe}</span></div>
                  <h3><Link href={`/zuechter/${slug}/wuerfe/${litter.id}`}>{title}</Link></h3>
                  <p className="breeder-wurf-date">{date}</p>
                  {litter.handoverDate && <p className="breeder-wurf-handover">Abgabe ab {litter.handoverDate.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })}</p>}
                  {litter.status === 'available' && available.length > 0 && (
                    <p className="breeder-wurf-available">
                      {availableMales > 0 && `${availableMales} ${availableMales === 1 ? 'Rüde' : 'Rüden'}`}
                      {availableMales > 0 && availableFemales > 0 && ' · '}
                      {availableFemales > 0 && `${availableFemales} ${availableFemales === 1 ? 'Hündin' : 'Hündinnen'}`} verfügbar
                    </p>
                  )}
                  {(litter.dam || litter.sire || litter.sireExternal) && (
                    <div className="breeder-wurf-parents">
                      {litter.dam && <Link className="breeder-wurf-parent" href={getDogLink(litter.dam, breederId)}><span className="breeder-wurf-parent-symbol" aria-hidden="true">♀</span>Mutter: {litter.dam.name}</Link>}
                      {litter.sire ? <Link className="breeder-wurf-parent" href={getDogLink(litter.sire, breederId)}><span className="breeder-wurf-parent-symbol" aria-hidden="true">♂</span>Vater: {litter.sire.name}</Link>
                        : litter.sireExternal && <span className="breeder-wurf-parent"><span className="breeder-wurf-parent-symbol" aria-hidden="true">♂</span>Vater: {litter.sireExternal}</span>}
                    </div>
                  )}
                  <Link className="breeder-wurf-more" href={`/zuechter/${slug}/wuerfe/${litter.id}`}>Zum Wurf <span aria-hidden="true">→</span></Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
