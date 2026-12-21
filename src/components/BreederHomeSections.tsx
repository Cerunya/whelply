import Link from 'next/link'
import { prisma } from '@/lib/prisma'

export default async function BreederHomeSections({ breederId, slug }: { breederId: string; slug: string }) {
  const [dogs, litters, posts] = await Promise.all([
    prisma.dog.findMany({
      where: { breederId, listings: { none: { type: 'puppy' } } },
      include: {
        breed: { select: { nameDe: true } },
        media: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], select: { url: true, purpose: true, isPrimary: true } },
      },
      orderBy: { name: 'asc' },
      take: 3,
    }),
    prisma.litter.findMany({
      where: { breederId },
      include: {
        breed: { select: { nameDe: true } },
        media: { take: 1, select: { url: true } },
        listings: { where: { type: 'puppy' }, select: { status: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 1,
    }),
    prisma.newsPost.findMany({
      where: { breederId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, content: true, createdAt: true },
      take: 2,
    }),
  ])

  if (dogs.length === 0 && litters.length === 0 && posts.length === 0) return null

  return (
    <div className="breeder-home-sections">
      {litters.map((litter) => {
        const available = litter.listings.filter((listing) => listing.status === 'available').length
        const title = litter.name || litter.breed.nameDe
        const status = litter.status === 'available' ? 'Welpen verfügbar' : litter.status === 'sold_out' ? 'Alle Welpen vermittelt' : litter.status === 'born' ? 'Wurf geboren' : litter.status === 'pregnant' ? 'Wurf erwartet' : 'Wurf geplant'
        return (
          <section className="breeder-home-litter" key={litter.id}>
            {litter.media[0]?.url && <img src={litter.media[0].url} alt={title} />}
            <div>
              <p className="breeder-home-kicker">{status}</p>
              <h2>{title}</h2>
              <p>
                {litter.bornDate ? `Geboren am ${litter.bornDate.toLocaleDateString('de-DE')}` : litter.expectedDate ? `Erwartet: ${litter.expectedDate}` : litter.breed.nameDe}
                {available > 0 && ` · ${available} ${available === 1 ? 'Welpe' : 'Welpen'} verfügbar`}
              </p>
              <Link href={`/zuechter/${slug}/wuerfe/${litter.id}`}>Zum Wurf <span aria-hidden="true">→</span></Link>
            </div>
          </section>
        )
      })}

      {dogs.length > 0 && (
        <section className="breeder-home-dogs">
          <div className="breeder-home-section-heading">
            <div><p className="breeder-home-kicker">Unsere Hunde</p><h2>Die Persönlichkeiten hinter unserer Zucht</h2></div>
            <Link href={`/zuechter/${slug}/zuchthunde`}>Alle Hunde ansehen →</Link>
          </div>
          <div className="breeder-home-dog-grid">
            {dogs.map((dog) => {
              const image = dog.media.find((media) => media.purpose === 'primary')?.url
                ?? dog.media.find((media) => media.isPrimary && media.purpose !== 'dog_bg')?.url
                ?? dog.media.find((media) => media.purpose !== 'dog_bg')?.url
              return (
                <Link key={dog.id} href={`/zuechter/${slug}/hund/${dog.slug || dog.id}`} className="breeder-home-dog-card">
                  {image ? <img src={image} alt={dog.name} /> : <div className="breeder-home-dog-placeholder" aria-hidden="true">{dog.name.slice(0, 1)}</div>}
                  <h3>{dog.name}</h3>
                  <p>{dog.breed.nameDe}</p>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section className="breeder-home-news">
          <div className="breeder-home-section-heading">
            <div><p className="breeder-home-kicker">Aktuelles</p><h2>Neues aus unserer Zucht</h2></div>
            <Link href={`/zuechter/${slug}/aktuelles`}>Alle Neuigkeiten →</Link>
          </div>
          <div className="breeder-home-news-list">
            {posts.map((post) => (
              <article key={post.id}>
                <time dateTime={post.createdAt.toISOString()}>{post.createdAt.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })}</time>
                <h3>{post.title}</h3>
                <p>{post.content.replace(/!\[[^\]]*\]\([^)]+\)|@youtube\[[a-zA-Z0-9_-]{11}\]|[*]/g, '').slice(0, 180)}{post.content.length > 180 ? ' …' : ''}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
