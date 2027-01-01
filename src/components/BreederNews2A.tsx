import Link from 'next/link'

export type NewsCardPost = {
  id: string
  title: string
  content: string
  createdAt: Date
  media: { url: string }[]
}

export function newsExcerpt(content: string, maxLength = 230) {
  const text = content
    .replace(/^@youtube\[[a-zA-Z0-9_-]{11}\]$/gm, '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\*\*|\*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= maxLength) return text
  const shortened = text.slice(0, maxLength + 1)
  return `${shortened.slice(0, shortened.lastIndexOf(' ')).trimEnd()} …`
}

export default function BreederNews2A({ posts, slug, bgColor, accentColor }: {
  posts: NewsCardPost[]
  slug: string
  bgColor?: string | null
  accentColor?: string | null
}) {
  const darkPanel = isDark(bgColor || '#FAF8F4')
  const style = {
    '--breeding-text': darkPanel ? '#fffaf2' : '#26352e',
    '--breeding-muted': darkPanel ? '#e2e4df' : '#666a62',
    '--breeding-accent': darkPanel ? '#efd39f' : accentColor || '#8b6429',
  } as React.CSSProperties

  return (
    <div className="breeder-news-2a" style={style}>
      <div className="breeder-breeding-intro">
        <span>Neuigkeiten aus unserer Zucht</span>
        <h2>Aktuelles</h2>
        <p>Was uns gerade bewegt: Einblicke in den Zuchtalltag, Entwicklungen unserer Hunde und besondere Momente.</p>
      </div>
      <div className="breeder-news-list">
        {posts.map((post) => {
          const dateParts = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: 'long', year: 'numeric' }).formatToParts(post.createdAt)
          const part = (type: Intl.DateTimeFormatPartTypes) => dateParts.find((item) => item.type === type)?.value || ''
          return (
            <Link className="breeder-news-card" href={`/zuechter/${slug}/aktuelles/${post.id}`} key={post.id} aria-label={`${post.title}: Beitrag vollständig lesen`}>
              <time dateTime={post.createdAt.toISOString()}><strong>{part('day')}</strong><span>{part('month')} {part('year')}</span></time>
              <span className="breeder-news-thumb"><img src={post.media[0]?.url || '/images/dog-placeholder.svg'} alt={post.media[0] ? post.title : 'Noch kein Artikelbild vorhanden'} /></span>
              <span className="breeder-news-copy">
                <h3>{post.title}</h3>
                <p>{newsExcerpt(post.content)}</p>
                <span className="breeder-news-more">Beitrag lesen <span aria-hidden="true">→</span></span>
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function isDark(color: string) {
  const hex = color.replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(hex)) return false
  const r = parseInt(hex.slice(0, 2), 16) / 255
  const g = parseInt(hex.slice(2, 4), 16) / 255
  const b = parseInt(hex.slice(4, 6), 16) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b <= 0.58
}
