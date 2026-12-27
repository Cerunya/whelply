import Link from 'next/link'
import type { CSSProperties } from 'react'

type Listing2A = {
  id: string
  slug: string | null
  title: string | null
  description: string | null
  sex: string | null
  status: string
  priceCents: number | null
  breed: { nameDe: string }
  media: { url: string }[]
}

type ListingStyle = CSSProperties & Record<'--dogs-text' | '--dogs-muted' | '--dogs-accent', string>

function isDark(color: string) {
  const hex = color.replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(hex)) return false
  const r = parseInt(hex.slice(0, 2), 16) / 255
  const g = parseInt(hex.slice(2, 4), 16) / 255
  const b = parseInt(hex.slice(4, 6), 16) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b <= 0.58
}

export default function BreederDogListings2A({ listings, bgColor, accentColor }: {
  listings: Listing2A[]
  bgColor?: string | null
  accentColor?: string | null
}) {
  const darkPanel = isDark(bgColor || '#FAF8F4')
  const style: ListingStyle = {
    '--dogs-text': darkPanel ? '#fffaf2' : '#26352e',
    '--dogs-muted': darkPanel ? '#e2e4df' : '#666a62',
    '--dogs-accent': darkPanel ? '#efd39f' : accentColor || '#8b6429',
  }

  return (
    <div className="breeder-dogs-2a" style={style}>
      <div className="breeder-dogs-intro">
        <span>Ein neues Kapitel</span>
        <h2>Hunde suchen ein Zuhause</h2>
        <p>Junghunde und erwachsene Hunde aus unserer Zucht, die ein passendes Zuhause suchen.</p>
      </div>

      {listings.length === 0 ? (
        <div className="breeder-dogs-empty"><p>Aktuell suchen keine Hunde ein neues Zuhause.</p></div>
      ) : (
        <div className="breeder-dogs-list">
          {listings.map((listing) => {
            const title = listing.title || listing.breed.nameDe
            const href = `/inserate/${listing.slug || listing.id}`
            const statusLabel = listing.status === 'sold' ? 'Verkauft' : listing.status === 'reserved' ? 'Reserviert' : 'Verfügbar'
            const price = listing.priceCents
              ? `${(listing.priceCents / 100).toLocaleString('de-DE')} €`
              : 'Auf Anfrage'

            return (
              <article className={`breeder-dog-card status-${listing.status}`} key={listing.id}>
                <Link className="breeder-dog-image" href={href} aria-label={`${title} ansehen`}>
                  <img src={listing.media[0]?.url || '/images/dog-placeholder.svg'} alt={title} />
                </Link>
                <div className="breeder-dog-copy">
                  <div className="breeder-dog-top">
                    <strong className="breeder-dog-status">{statusLabel}</strong>
                    <span>{listing.breed.nameDe}</span>
                  </div>
                  <h3><Link href={href}>{title}</Link></h3>
                  {listing.sex && (
                    <p className="breeder-dog-sex">
                      <span aria-hidden="true">{listing.sex === 'male' ? '♂' : '♀'}</span>
                      {listing.sex === 'male' ? 'Rüde' : 'Hündin'}
                    </p>
                  )}
                  {listing.description && <p className="breeder-dog-description">{listing.description}</p>}
                  <div className="breeder-dog-bottom">
                    <strong className="breeder-dog-price">{price}</strong>
                    <Link className="breeder-dog-link" href={href}>Zum Inserat <span aria-hidden="true">→</span></Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
