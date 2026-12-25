import Link from 'next/link'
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

const monthLabels = ['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ']

export default function BreederLitterTimeline2A({ litters, breederId, slug }: { litters: TimelineLitter[]; breederId: string; slug: string }) {
  return (
    <div className="breeder-wurf-timeline">
      <div className="breeder-wurf-intro">
        <span>Unsere Zucht</span>
        <h2>Unsere Wurfplanung</h2>
        <p>Ein chronologischer Blick auf aktuelle Würfe und unsere nächsten geplanten Verpaarungen.</p>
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
          const markerDate = litter.bornDate || litter.handoverDate
          const marker = markerDate ? monthLabels[markerDate.getMonth()] : litter.status === 'planned' ? 'Bald' : 'Termin'

          return (
            <article className={`breeder-wurf-event status-${litter.status}`} key={litter.id}>
              <div className="breeder-wurf-marker" aria-hidden="true"><span>{marker}</span><i /></div>
              <div className="breeder-wurf-event-content">
                <div className="breeder-wurf-event-top"><strong>{statusLabel}</strong><span>{litter.breed.nameDe}</span></div>
                <h3><Link href={`/zuechter/${slug}/wuerfe/${litter.id}`}>{title}</Link></h3>
                <p className="breeder-wurf-date">{date}</p>

                <div className="breeder-wurf-event-details">
                  {litter.media[0]?.url && <img src={litter.media[0].url} alt={title} />}
                  <div>
                    {litter.handoverDate && <p>Abgabe ab {litter.handoverDate.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })}</p>}
                    {litter.status === 'available' && available.length > 0 && (
                      <p className="breeder-wurf-available">
                        {availableMales > 0 && `${availableMales} ${availableMales === 1 ? 'Rüde' : 'Rüden'}`}
                        {availableMales > 0 && availableFemales > 0 && ' · '}
                        {availableFemales > 0 && `${availableFemales} ${availableFemales === 1 ? 'Hündin' : 'Hündinnen'}`} verfügbar
                      </p>
                    )}
                    {(litter.dam || litter.sire || litter.sireExternal) && (
                      <div className="breeder-wurf-parents">
                        {litter.dam && <Link href={getDogLink(litter.dam, breederId)}>Mutter: {litter.dam.name}</Link>}
                        {litter.sire ? <Link href={getDogLink(litter.sire, breederId)}>Vater: {litter.sire.name}</Link>
                          : litter.sireExternal && <span>Vater: {litter.sireExternal}</span>}
                      </div>
                    )}
                  </div>
                </div>

                <Link className="breeder-wurf-more" href={`/zuechter/${slug}/wuerfe/${litter.id}`}>Mehr über diesen Wurf <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
