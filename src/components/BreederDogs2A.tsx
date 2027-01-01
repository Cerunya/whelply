import Link from 'next/link'
import type { CSSProperties } from 'react'

export type BreedingDog2A = {
  id: string
  slug: string | null
  name: string
  sex: string
  birthDate: Date | null
  color: string | null
  titles: string | null
  description: string | null
  isStud: boolean
  breed: { nameDe: string }
  media: { url: string; purpose: string | null; isPrimary: boolean }[]
}

type DogsStyle = CSSProperties & Record<'--breeding-text' | '--breeding-muted' | '--breeding-accent', string>

function isDark(color: string) {
  const hex = color.replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(hex)) return false
  const r = parseInt(hex.slice(0, 2), 16) / 255
  const g = parseInt(hex.slice(2, 4), 16) / 255
  const b = parseInt(hex.slice(4, 6), 16) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b <= 0.58
}

function cardImage(dog: BreedingDog2A) {
  return dog.media.find((media) => media.purpose === 'primary')?.url
    ?? dog.media.find((media) => media.isPrimary && media.purpose !== 'dog_bg')?.url
    ?? dog.media.find((media) => media.purpose !== 'dog_bg')?.url
    ?? '/images/dog-placeholder.svg'
}

function DogCard({ dog, href }: { dog: BreedingDog2A; href: string }) {
  const sexLabel = dog.sex === 'male' ? 'Rüde' : 'Hündin'
  const roleLabel = dog.isStud ? (dog.sex === 'male' ? 'Deckrüde' : 'Zuchthündin') : sexLabel

  return (
    <Link className={`breeder-breeding-card ${dog.sex}`} href={href} aria-label={`${dog.name}: Profil ansehen`}>
      <span className="breeder-breeding-image"><img src={cardImage(dog)} alt={dog.name} /></span>
      <span className="breeder-breeding-copy">
        <span className="breeder-breeding-top">
          <strong>{roleLabel}</strong>
          <span>{dog.breed.nameDe}</span>
        </span>
        <span className="breeder-breeding-heading">
          <span className="breeder-breeding-name">{dog.name}</span>
          <span className={`breeder-breeding-sex ${dog.sex}`}><span aria-hidden="true">{dog.sex === 'male' ? '♂' : '♀'}</span>{sexLabel}</span>
        </span>
        {(dog.color || dog.titles) && <span className="breeder-breeding-details">{[dog.color, dog.titles].filter(Boolean).join(' · ')}</span>}
        {dog.birthDate && <span className="breeder-breeding-birth">Geboren am {dog.birthDate.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })}</span>}
        {dog.description && <span className="breeder-breeding-description">{dog.description}</span>}
        <span className="breeder-breeding-bottom">Profil ansehen <span aria-hidden="true">→</span></span>
      </span>
    </Link>
  )
}

export default function BreederDogs2A({ females, males, slug, baseUrl, bgColor, accentColor }: {
  females: BreedingDog2A[]
  males: BreedingDog2A[]
  slug: string
  baseUrl: string
  bgColor?: string | null
  accentColor?: string | null
}) {
  const darkPanel = isDark(bgColor || '#FAF8F4')
  const style: DogsStyle = {
    '--breeding-text': darkPanel ? '#fffaf2' : '#26352e',
    '--breeding-muted': darkPanel ? '#e2e4df' : '#666a62',
    '--breeding-accent': darkPanel ? '#efd39f' : accentColor || '#8b6429',
  }

  const dogHref = (dog: BreedingDog2A) => dog.isStud && dog.sex === 'male'
    ? `${baseUrl}/hund/${dog.slug || dog.id}`
    : `/zuechter/${slug}/hund/${dog.slug || dog.id}`

  return (
    <div className="breeder-breeding-2a" style={style}>
      <div className="breeder-breeding-intro">
        <span>Unser Zuchtteam</span>
        <h2>Unsere Zuchthunde</h2>
        <p>Die Hündinnen und Rüden, die unsere Zucht mit ihrem Wesen und ihrer Herkunft prägen.</p>
      </div>

      {females.length === 0 && males.length === 0 ? (
        <div className="breeder-breeding-empty"><p>Noch keine Zuchthunde vorgestellt.</p></div>
      ) : (
        <div className="breeder-breeding-sections">
          {females.length > 0 && (
            <section className="breeder-breeding-section" aria-labelledby="breeder-females">
              <div className="breeder-breeding-section-heading"><h3 id="breeder-females">Unsere Hündinnen</h3><span>{females.length} {females.length === 1 ? 'Hündin' : 'Hündinnen'}</span></div>
              <div className="breeder-breeding-list">{females.map((dog) => <DogCard key={dog.id} dog={dog} href={dogHref(dog)} />)}</div>
            </section>
          )}
          {males.length > 0 && (
            <section className="breeder-breeding-section" aria-labelledby="breeder-males">
              <div className="breeder-breeding-section-heading"><h3 id="breeder-males">Unsere Rüden</h3><span>{males.length} {males.length === 1 ? 'Rüde' : 'Rüden'}</span></div>
              <div className="breeder-breeding-list">{males.map((dog) => <DogCard key={dog.id} dog={dog} href={dogHref(dog)} />)}</div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
