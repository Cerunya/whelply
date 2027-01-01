'use client'

import Link from 'next/link'
import { useState, type CSSProperties } from 'react'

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
  isRetired: boolean
  breed: { nameDe: string }
  media: { url: string; purpose: string | null; isPrimary: boolean }[]
  listings: { id: string }[]
}

type Filter = 'all' | 'females' | 'males' | 'studs' | 'retired'
type GroupFilter = Exclude<Filter, 'all'>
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

function DogCard({ dog, href, retired = false }: { dog: BreedingDog2A; href: string; retired?: boolean }) {
  const sexLabel = dog.sex === 'male' ? 'Rüde' : 'Hündin'
  const roleLabel = retired ? 'In Zuchtrente' : dog.isStud ? (dog.sex === 'male' ? 'Deckrüde' : 'Zuchthündin') : sexLabel

  return (
    <Link className={`breeder-breeding-card ${dog.sex}`} href={href} aria-label={`${dog.name}: Profil ansehen`}>
      <span className="breeder-breeding-image"><img src={cardImage(dog)} alt={dog.name} /></span>
      <span className="breeder-breeding-copy">
        <span className="breeder-breeding-top"><strong>{roleLabel}</strong><span>{dog.breed.nameDe}</span></span>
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

export default function BreederDogs2A({ dogs, slug, baseUrl, bgColor, accentColor }: {
  dogs: BreedingDog2A[]
  slug: string
  baseUrl: string
  bgColor?: string | null
  accentColor?: string | null
}) {
  const [filter, setFilter] = useState<Filter>('all')
  const darkPanel = isDark(bgColor || '#FAF8F4')
  const style: DogsStyle = {
    '--breeding-text': darkPanel ? '#fffaf2' : '#26352e',
    '--breeding-muted': darkPanel ? '#e2e4df' : '#666a62',
    '--breeding-accent': darkPanel ? '#efd39f' : accentColor || '#8b6429',
  }

  const activeDogs = dogs.filter((dog) => !dog.isRetired)
  const availableStuds = activeDogs.filter((dog) => dog.sex === 'male' && dog.isStud)
  const groups: Record<GroupFilter, BreedingDog2A[]> = {
    females: activeDogs.filter((dog) => dog.sex === 'female'),
    males: activeDogs.filter((dog) => dog.sex === 'male'),
    studs: availableStuds,
    retired: dogs.filter((dog) => dog.isRetired),
  }
  // Bewahrt die bestehende Funktion: isStud kennzeichnet verfügbare Deckrüden.
  const allGroups: Record<GroupFilter, BreedingDog2A[]> = {
    ...groups,
    males: activeDogs.filter((dog) => dog.sex === 'male' && !dog.isStud),
  }
  const filters: { id: Filter; label: string; heading: string }[] = [
    { id: 'all', label: 'Alle Zuchthunde', heading: 'Alle Zuchthunde' },
    { id: 'females', label: 'Aktuelle Zuchthündinnen', heading: 'Unsere aktuellen Zuchthündinnen' },
    { id: 'males', label: 'Rüden', heading: 'Unsere Rüden' },
    { id: 'studs', label: 'Verfügbare Deckrüden', heading: 'Verfügbare Deckrüden' },
    { id: 'retired', label: 'Zuchtrente', heading: 'Unsere Hunde in Zuchtrente' },
  ]
  const counts: Record<Filter, number> = { ...Object.fromEntries(Object.entries(groups).map(([key, value]) => [key, value.length])), all: dogs.length } as Record<Filter, number>
  const current = filters.find((item) => item.id === filter)!
  const visibleDogs = filter === 'all' ? dogs : groups[filter]
  const dogHref = (dog: BreedingDog2A) => dog.isStud && dog.sex === 'male'
    ? `${baseUrl}/hund/${dog.slug || dog.id}`
    : `/zuechter/${slug}/hund/${dog.slug || dog.id}`
  const renderSection = (item: { id: GroupFilter; heading: string }, items: BreedingDog2A[]) => (
    <section className="breeder-breeding-group" key={item.id} aria-labelledby={`breeder-group-${item.id}`}>
      <div className="breeder-breeding-section-heading"><h3 id={`breeder-group-${item.id}`}>{item.heading}</h3><span>{items.length} {items.length === 1 ? 'Hund' : 'Hunde'}</span></div>
      <div className="breeder-breeding-list">{items.map((dog) => <DogCard key={dog.id} dog={dog} href={dogHref(dog)} retired={item.id === 'retired'} />)}</div>
    </section>
  )

  return (
    <div className="breeder-breeding-2a" style={style}>
      <div className="breeder-breeding-intro">
        <span>Unser Zuchtteam</span>
        <h2>Unsere Zuchthunde</h2>
        <p>Die Hündinnen und Rüden, die unsere Zucht mit ihrem Wesen und ihrer Herkunft prägen — heute aktiv und in Zuchtrente.</p>
      </div>

      <div className="breeder-breeding-filters" role="tablist" aria-label="Zuchthunde filtern">
        {filters.map((item) => (
          <button
            type="button"
            role="tab"
            id={`breeder-filter-${item.id}`}
            aria-selected={filter === item.id}
            aria-controls="breeder-dog-results"
            className={filter === item.id ? 'active' : ''}
            key={item.id}
            onClick={() => setFilter(item.id)}
          >
            <span>{item.label}</span><strong>{counts[item.id]}</strong>
          </button>
        ))}
      </div>

      <div id="breeder-dog-results" role="tabpanel" aria-labelledby={`breeder-filter-${filter}`}>
        {filter === 'all' ? (
          <div className="breeder-breeding-sections">
            {filters.filter((item): item is { id: GroupFilter; label: string; heading: string } => item.id !== 'all' && allGroups[item.id].length > 0).map((item) => renderSection(item, allGroups[item.id]))}
            {dogs.length === 0 && <div className="breeder-breeding-empty"><p>Es sind noch keine Zuchthunde eingetragen.</p></div>}
          </div>
        ) : (
          <section aria-label={current.heading}>
            <div className="breeder-breeding-section-heading"><h3>{current.heading}</h3><span>{visibleDogs.length} {visibleDogs.length === 1 ? 'Hund' : 'Hunde'}</span></div>
            {visibleDogs.length === 0 ? (
              <div className="breeder-breeding-empty"><p>{filter === 'retired' ? 'Noch keine Hunde in Zuchtrente.' : filter === 'studs' ? 'Aktuell sind keine Deckrüden verfügbar.' : 'In dieser Kategorie sind noch keine Hunde eingetragen.'}</p></div>
            ) : (
              <div className="breeder-breeding-list">{visibleDogs.map((dog) => <DogCard key={dog.id} dog={dog} href={dogHref(dog)} retired={filter === 'retired'} />)}</div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
