import Link from 'next/link'
import type { CSSProperties } from 'react'
import { getDogLink, type DogLinkTarget } from '@/lib/subdomain'

type ParentDog = DogLinkTarget & { name: string; titles: string | null; media: { url: string }[] }
type PuppyListing = {
  id: string
  slug: string | null
  title: string | null
  description: string | null
  sex: string | null
  status: string
  priceCents: number | null
  hasPedigree: boolean
  isVaccinated: boolean
  isDewormed: boolean
  isChipped: boolean
  breed: { nameDe: string }
  media: { url: string }[]
}
type LitterDetail = {
  name: string | null
  status: string
  bornDate: Date | null
  expectedDate: string | null
  handoverDate: Date | null
  notes: string | null
  sireExternal: string | null
  breed: { nameDe: string }
  media: { url: string }[]
  dam: ParentDog | null
  sire: ParentDog | null
  listings: PuppyListing[]
}
type DetailStyle = CSSProperties & Record<'--litter-text' | '--litter-muted' | '--litter-accent', string>

function isDark(color: string) {
  const hex = color.replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(hex)) return false
  const r = parseInt(hex.slice(0, 2), 16) / 255
  const g = parseInt(hex.slice(2, 4), 16) / 255
  const b = parseInt(hex.slice(4, 6), 16) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b <= 0.58
}
function formatDate(date: Date) {
  return date.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })
}
function Sex({ sex }: { sex: string }) {
  return <span className={`breeder-puppy-sex ${sex}`}><span aria-hidden="true">{sex === 'male' ? '♂' : '♀'}</span>{sex === 'male' ? 'Rüde' : 'Hündin'}</span>
}
function ParentCard({ dog, breederId, role }: { dog: ParentDog; breederId: string; role: 'Mutter' | 'Vater' }) {
  return <Link className="breeder-parent-card-2a" href={getDogLink(dog, breederId)}>
    <img src={dog.media[0]?.url || '/images/dog-placeholder.svg'} alt={dog.name} />
    <span><small><span aria-hidden="true">{role === 'Mutter' ? '♀' : '♂'}</span>{role}</small><strong>{dog.name}</strong>{dog.titles && <em>{dog.titles}</em>}</span>
    <span className="breeder-parent-arrow" aria-hidden="true">→</span>
  </Link>
}

export default function BreederLitterDetail2A({ litter, breederId, slug, bgColor, accentColor }: {
  litter: LitterDetail
  breederId: string
  slug: string
  bgColor?: string | null
  accentColor?: string | null
}) {
  const darkPanel = isDark(bgColor || '#FAF8F4')
  const style: DetailStyle = {
    '--litter-text': darkPanel ? '#fffaf2' : '#26352e',
    '--litter-muted': darkPanel ? '#e2e4df' : '#666a62',
    '--litter-accent': darkPanel ? '#efd39f' : accentColor || '#8b6429',
  }
  const title = litter.name || litter.breed.nameDe
  const males = litter.listings.filter(listing => listing.sex === 'male')
  const females = litter.listings.filter(listing => listing.sex === 'female')
  const availableMales = males.filter(listing => listing.status === 'available').length
  const availableFemales = females.filter(listing => listing.status === 'available').length
  const statusLabel = litter.status === 'planned' ? 'Geplant'
    : litter.status === 'pregnant' ? 'Trächtig'
    : litter.status === 'born' ? 'Geboren'
    : litter.status === 'available' ? 'Welpen verfügbar'
    : litter.status === 'sold_out' ? 'Alle Welpen vergeben'
    : 'Wurf'

  return <div className="breeder-litter-detail-2a" style={style}>
    <Link className="breeder-litter-back" href={`/zuechter/${slug}/wuerfe`}><span aria-hidden="true">←</span>Würfe & Planung</Link>
    <header className="breeder-litter-summary">
      <div className="breeder-litter-photo"><img src={litter.media[0]?.url || '/images/dog-placeholder.svg'} alt={title} /></div>
      <div className="breeder-litter-copy">
        <span className="breeder-litter-eyebrow">{litter.breed.nameDe} · {statusLabel}</span>
        <h1>{title}</h1>
        <p className="breeder-litter-date"><svg className="breeder-calendar-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>{litter.bornDate ? `Geboren am ${formatDate(litter.bornDate)}` : litter.expectedDate ? `Erwartet ${litter.expectedDate}` : 'Zeitraum wird noch bekannt gegeben'}</p>
        {litter.handoverDate && <p>Abgabebereit ab {formatDate(litter.handoverDate)}</p>}
        {litter.listings.length > 0 && <div className="breeder-litter-counts">
          <strong>{males.length} {males.length === 1 ? 'Rüde' : 'Rüden'}, {females.length} {females.length === 1 ? 'Hündin' : 'Hündinnen'} gesamt</strong>
          {(availableMales > 0 || availableFemales > 0) && <span>· {availableMales} {availableMales === 1 ? 'Rüde' : 'Rüden'} / {availableFemales} {availableFemales === 1 ? 'Hündin' : 'Hündinnen'} noch frei</span>}
        </div>}
        {litter.notes && <p className="breeder-litter-notes">{litter.notes}</p>}
      </div>
    </header>

    <div className="breeder-puppy-heading"><h2>Welpen aus diesem Wurf</h2>{litter.listings.length > 0 && <span>{litter.listings.length} {litter.listings.length === 1 ? 'Welpe' : 'Welpen'}</span>}</div>
    {litter.listings.length === 0 ? <div className="breeder-puppies-empty"><p>Noch keine Welpen eingetragen.</p></div> : <div className="breeder-puppy-list">
      {litter.listings.map(listing => {
        const puppyTitle = listing.title || listing.breed.nameDe
        const href = `/welpen/${listing.slug || listing.id}`
        const puppyStatus = listing.status === 'sold' ? 'Verkauft' : listing.status === 'reserved' ? 'Reserviert' : 'Verfügbar'
        const price = listing.priceCents ? `${(listing.priceCents / 100).toLocaleString('de-DE')} €` : 'Auf Anfrage'
        const health = [
          listing.hasPedigree && { label: 'Ahnentafel', id: 'ahnentafel' },
          listing.isVaccinated && { label: 'Geimpft', id: 'geimpft' },
          listing.isDewormed && { label: 'Entwurmt', id: 'entwurmt' },
          listing.isChipped && { label: 'Gechipt', id: 'gechipt' },
        ].filter(Boolean) as { label: string; id: string }[]
        return <article className={`breeder-puppy-card status-${listing.status}`} key={listing.id}>
          <Link className="breeder-puppy-card-hitbox" href={href} aria-label={`${puppyTitle} ansehen`} />
          <span className="breeder-puppy-image"><img src={listing.media[0]?.url || '/images/dog-placeholder.svg'} alt={puppyTitle} /></span>
          <div className="breeder-puppy-copy">
            <div className="breeder-puppy-title"><div><h3>{puppyTitle}</h3>{listing.sex && <Sex sex={listing.sex} />}</div><strong className="breeder-puppy-status">{puppyStatus}</strong></div>
            {listing.description && <p className="breeder-puppy-description">{listing.description}</p>}
            {health.length > 0 && <div className="breeder-puppy-health">{health.map(item => <Link key={item.id} href={`/badges#${item.id}`} aria-label={`${item.label}: Bedeutung erfahren`}><span aria-hidden="true">✓</span>{item.label}</Link>)}</div>}
            <div className="breeder-puppy-bottom"><strong className="breeder-puppy-price">{price}</strong><span className="breeder-puppy-link">Zum Welpen <span aria-hidden="true">→</span></span></div>
          </div>
        </article>
      })}
    </div>}

    {(litter.dam || litter.sire || litter.sireExternal) && <section className="breeder-parents-2a"><h2>Die Eltern</h2><div className="breeder-parent-grid">
      {litter.dam && <ParentCard dog={litter.dam} breederId={breederId} role="Mutter" />}
      {litter.sire ? <ParentCard dog={litter.sire} breederId={breederId} role="Vater" /> : litter.sireExternal && <div className="breeder-parent-card-2a external"><img src="/images/dog-placeholder.svg" alt="" /><span><small><span aria-hidden="true">♂</span>Vater</small><strong>{litter.sireExternal}</strong><em>Externer Deckrüde</em></span></div>}
    </div></section>}
  </div>
}
