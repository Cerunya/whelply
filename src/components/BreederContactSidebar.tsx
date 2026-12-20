'use client'

import NachrichtButton from './NachrichtButton'

type BreederContactSidebarProps = {
  kennelName: string
  displayName: string | null
  fullName?: string | null
  showFullName?: boolean
  slug: string
  city: string | null
  state: string | null
  street: string | null
  zip: string | null
  showAddress: boolean
  phone: string | null
  showPhone: boolean
  website: string | null
  socialInstagram: string | null
  socialFacebook: string | null
  socialTiktok: string | null
  socialYoutube: string | null
  themeColor: string | null
  themeAccentColor: string | null
  verband?: string | null
  verbaende?: string[]
  verificationLevel?: string
  diditStatus?: string | null
  breederId?: string
  isLoggedIn?: boolean
  isOwnProfile?: boolean
}

export default function BreederContactSidebar({
  kennelName, displayName, fullName, showFullName,
  city, state, street, zip, showAddress,
  phone, showPhone, website,
  socialInstagram, socialFacebook, socialTiktok, socialYoutube,
  verband, verbaende = [], verificationLevel, diditStatus, themeAccentColor,
  breederId, isLoggedIn = false, isOwnProfile = false,
}: BreederContactSidebarProps) {
  const shownName = displayName || kennelName
  const shownVerbaende = verbaende.length > 0 ? verbaende : (verband ? verband.split('|') : [])
  const hasVerification = diditStatus === 'approved' || verificationLevel === 'doc_verified'

  return (
    <aside className="sticky top-24 border-t-2 pt-5" style={{ borderTopColor: themeAccentColor || '#C8861A' }}>
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: themeAccentColor || '#C8861A' }}>Kontakt</p>
      <h2 className="mb-4 font-serif text-[25px] font-medium leading-tight text-stone-900">{shownName}</h2>
      {showFullName && fullName && <p className="-mt-2 mb-4 text-sm text-stone-500">{fullName}</p>}

      <div className="mb-6 space-y-3 text-sm leading-relaxed text-stone-600">
        {showAddress && (street || city) && (
          <div className="flex items-start gap-2.5">
            <svg className="mt-1 h-4 w-4 flex-shrink-0 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p>{street && <>{street}<br /></>}{[zip, city].filter(Boolean).join(' ')}{state && <><br />{state}</>}</p>
          </div>
        )}
        {showPhone && phone && (
          <a href={`tel:${phone}`} className="flex items-center gap-2.5 transition-colors hover:text-forest">
            <svg className="h-4 w-4 flex-shrink-0 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
            {phone}
          </a>
        )}
        {website && (
          <a href={website.startsWith('http') ? website : `https://${website}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-forest hover:underline">
            <svg className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" /></svg>
            <span className="max-w-[205px] truncate">{website.replace(/^https?:\/\//, '')}</span>
          </a>
        )}
      </div>

      {breederId && (
        <NachrichtButton breederId={breederId} kennelName={kennelName} isLoggedIn={isLoggedIn} isOwnProfile={isOwnProfile} variant="editorial" />
      )}

      {(socialInstagram || socialFacebook || socialTiktok || socialYoutube) && (
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-stone-600">
          {socialInstagram && <a href={`https://instagram.com/${socialInstagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="hover:text-forest hover:underline">Instagram ↗</a>}
          {socialFacebook && <a href={`https://facebook.com/${socialFacebook}`} target="_blank" rel="noopener noreferrer" className="hover:text-forest hover:underline">Facebook ↗</a>}
          {socialYoutube && <a href={`https://youtube.com/@${socialYoutube}`} target="_blank" rel="noopener noreferrer" className="hover:text-forest hover:underline">YouTube ↗</a>}
          {socialTiktok && <a href={`https://tiktok.com/@${socialTiktok}`} target="_blank" rel="noopener noreferrer" className="hover:text-forest hover:underline">TikTok ↗</a>}
        </div>
      )}

      {(shownVerbaende.length > 0 || hasVerification) && (
        <div className="mt-6 space-y-3 border-t border-cream-deep pt-4">
          {shownVerbaende.length > 0 && <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">{shownVerbaende.join(' · ')}</p>}
          {diditStatus === 'approved' && <a href="/badges#id-geprueft" className="block text-xs text-stone-500 transition-colors hover:text-green-700">✓ Identität geprüft</a>}
          {verificationLevel === 'doc_verified' && <a href="/badges#zucht-verifiziert" className="block text-xs text-stone-500 transition-colors hover:text-green-700">✓ Zucht verifiziert</a>}
        </div>
      )}
    </aside>
  )
}
