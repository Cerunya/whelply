'use client'

import type { CSSProperties } from 'react'
import Link from 'next/link'
import NachrichtButton from './NachrichtButton'
import { verbandHref } from '@/lib/verbaende'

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
  visitPossible?: boolean
}

function readableText(color: string) {
  const hex = color.replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(hex)) return '#fffaf2'
  const [r, g, b] = [0, 2, 4].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255)
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance > 0.58 ? '#26372e' : '#fffaf2'
}

export default function BreederContactSidebar({
  kennelName, displayName, fullName, showFullName,
  city, state, street, zip, showAddress,
  phone, showPhone, website,
  socialInstagram, socialFacebook, socialTiktok, socialYoutube,
  verband, verbaende = [], verificationLevel, diditStatus,
  themeColor, themeAccentColor,
  breederId, isLoggedIn = false, isOwnProfile = false, visitPossible = false,
}: BreederContactSidebarProps) {
  const shownName = displayName || kennelName
  const shownVerbaende = verbaende.length > 0 ? verbaende : (verband ? verband.split('|').filter(Boolean) : [])
  const hasVerification = diditStatus === 'approved' || verificationLevel === 'doc_verified'
  const background = themeColor || '#243d31'
  const foreground = readableText(background)
  const accent = themeAccentColor || '#d6aa5e'
  const accentText = readableText(accent)
  const muted = foreground === '#26372e' ? '#526158' : '#d2dad3'
  const contactStyle = {
    '--contact-bg': background,
    '--contact-fg': foreground,
    '--contact-muted': muted,
    '--contact-accent': accent,
  } as CSSProperties

  return (
    <aside className="breeder-contact-v3" style={contactStyle}>
      <p className="contact-kicker">Direkter Draht</p>
      <h2 className="contact-name">{shownName}</h2>
      <p className="contact-intro">Persönlicher Kontakt zu unserer Zucht.</p>

      <div className="contact-details">
        {showFullName && fullName && <p className="contact-person">{fullName}</p>}
        {showAddress && (street || city) && (
          <div className="contact-row">
            <svg className="contact-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            <p>{street && <>{street}<br /></>}{[zip, city].filter(Boolean).join(' ')}{state && <><br />{state}</>}</p>
          </div>
        )}
        {showPhone && phone && (
          <a href={`tel:${phone}`} className="contact-row contact-link">
            <svg className="contact-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
            <span className="break-words">{phone}</span>
          </a>
        )}
        {website && (
          <a href={website.startsWith('http') ? website : `https://${website}`} target="_blank" rel="noopener noreferrer" className="contact-row contact-link">
            <svg className="contact-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" /></svg>
            <span className="contact-url">{website.replace(/^https?:\/\//, '')}</span>
          </a>
        )}
        {visitPossible && (
          <div className="contact-row contact-visit">
            <svg className="contact-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3M3 11h18M5 5h14a2 2 0 012 2v14H3V7a2 2 0 012-2z" /></svg>
            <span>Besuch nach Absprache möglich</span>
          </div>
        )}
      </div>

      {breederId && (
        <NachrichtButton breederId={breederId} kennelName={kennelName} isLoggedIn={isLoggedIn} isOwnProfile={isOwnProfile} variant="editorial" accentColor={accent} accentTextColor={accentText} />
      )}

      {(socialInstagram || socialFacebook || socialTiktok || socialYoutube) && (
        <div className="contact-socials">
          {socialInstagram && <a href={`https://instagram.com/${socialInstagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer">Instagram ↗</a>}
          {socialFacebook && <a href={`https://facebook.com/${socialFacebook}`} target="_blank" rel="noopener noreferrer">Facebook ↗</a>}
          {socialYoutube && <a href={`https://youtube.com/@${socialYoutube}`} target="_blank" rel="noopener noreferrer">YouTube ↗</a>}
          {socialTiktok && <a href={`https://tiktok.com/@${socialTiktok}`} target="_blank" rel="noopener noreferrer">TikTok ↗</a>}
        </div>
      )}

      {(shownVerbaende.length > 0 || hasVerification) && (
        <div className="contact-meta">
          {shownVerbaende.length > 0 && (
            <div className="contact-clubs" aria-label="Zuchtvereine">
              {shownVerbaende.map((club) => (
                <p key={club}><Link href={verbandHref(club)} className="contact-club-link" aria-label={`${club}: Zuchtverband ansehen`}>{club}<span aria-hidden="true"> ↗</span></Link></p>
              ))}
            </div>
          )}
          {diditStatus === 'approved' && <a href="/badges#id-geprueft" className="contact-verification">✓ <span><b>Identität geprüft</b><small>Identitätsnachweis geprüft</small></span></a>}
          {verificationLevel === 'doc_verified' && <a href="/badges#zucht-verifiziert" className="contact-verification">✓ <span><b>Zucht verifiziert</b><small>Identität und Zuchtnachweise geprüft</small></span></a>}
        </div>
      )}
    </aside>
  )
}
