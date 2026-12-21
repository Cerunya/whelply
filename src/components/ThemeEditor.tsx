'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import BreederImageUploader from './BreederImageUploader'
import SaveToast from './SaveToast'
import { getBreederCanonicalUrl } from '@/lib/subdomain'

type BreederTheme = {
  subdomain: string | null
  themeColor: string | null
  themeAccentColor: string | null
  themeBgColor: string | null
  themeNavColor: string | null
  themeFont: string | null
  themeAlign: string | null
  themeBgFixed: boolean
  themeBgOverlay: string | null
  themeLayout: '2d' | '2a'
  kennelName: string
  headerImageUrl: string | null
  backgroundImageUrl: string | null
  logoImageUrl: string | null
  zuechterSlug: string
}

const COLOR_PRESETS = [
  { label: 'Waldgrün', value: '#2d5a3d' },
  { label: 'Terracotta', value: '#b5552b' },
  { label: 'Nachtblau', value: '#1f3a5f' },
  { label: 'Bordeaux', value: '#7a2233' },
  { label: 'Taubenblau', value: '#4a6b7c' },
  { label: 'Senfgelb', value: '#c08a1e' },
  { label: 'Anthrazit', value: '#2c2c2c' },
  { label: 'Lavendel', value: '#5b5ea6' },
]

const ACCENT_PRESETS = [
  { label: 'Honig', value: '#e0a72e' },
  { label: 'Salbei', value: '#8aa68a' },
  { label: 'Koralle', value: '#e08a6e' },
  { label: 'Gold', value: '#d4af37' },
  { label: 'Himmelblau', value: '#7fb3d5' },
  { label: 'Rose', value: '#d99aa6' },
  { label: 'Mint', value: '#6dbf9e' },
  { label: 'Kupfer', value: '#b87333' },
]

const BG_PRESETS = [
  { label: 'Creme', value: '#FAF8F4' },
  { label: 'Weiss', value: '#FFFFFF' },
  { label: 'Hellgrau', value: '#F3F4F6' },
  { label: 'Warmbeige', value: '#F5F0E8' },
  { label: 'Salbei', value: '#EFF4EF' },
  { label: 'Lavendel', value: '#F3F2F8' },
]

const FONT_OPTIONS = [
  { label: 'Georgia (Standard)', value: '' },
  { label: 'Playfair Display', value: 'Playfair Display' },
  { label: 'Cormorant Garamond', value: 'Cormorant Garamond' },
  { label: 'Josefin Sans', value: 'Josefin Sans' },
  { label: 'Raleway', value: 'Raleway' },
  { label: 'Montserrat', value: 'Montserrat' },
  { label: 'Lora', value: 'Lora' },
  { label: 'Cinzel', value: 'Cinzel' },
  { label: 'Dancing Script', value: 'Dancing Script' },
  { label: 'Great Vibes', value: 'Great Vibes' },
]

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/

export default function ThemeEditor({ breeder }: { breeder: BreederTheme }) {
  const [subdomain, setSubdomain] = useState(breeder.subdomain ?? '')
  const [subdomainStatus, setSubdomainStatus] = useState<'idle'|'checking'|'available'|'taken'|'invalid'|'unchanged'>('idle')
  const [subdomainError, setSubdomainError] = useState('')
  const checkTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [themeColor, setThemeColor] = useState(breeder.themeColor ?? '#2d5a3d')
  const [themeAccentColor, setThemeAccentColor] = useState(breeder.themeAccentColor ?? '#e0a72e')
  const [themeBgColor, setThemeBgColor] = useState(breeder.themeBgColor ?? '#FAF8F4')
  const [themeNavColor, setThemeNavColor] = useState(breeder.themeNavColor ?? '')
  const [themeFont, setThemeFont] = useState(breeder.themeFont ?? '')
  const [themeAlign, setThemeAlign] = useState(breeder.themeAlign ?? 'left')
  const [themeBgFixed, setThemeBgFixed] = useState(breeder.themeBgFixed ?? true)
  const [themeBgOverlay, setThemeBgOverlay] = useState(breeder.themeBgOverlay ?? '#1e293b')
  const [themeLayout, setThemeLayout] = useState<'2d' | '2a'>(breeder.themeLayout ?? '2d')
  const [logoMode, setLogoMode] = useState<'text' | 'image'>(breeder.logoImageUrl ? 'image' : 'text')
  const [logoImageUrl, setLogoImageUrl] = useState(breeder.logoImageUrl)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  function validateSubdomain(s: string) {
    if (s.length < 3) return 'Mindestens 3 Zeichen.'
    if (s.length > 30) return 'Maximal 30 Zeichen.'
    if (!/^[a-z0-9-]+$/.test(s)) return 'Nur Kleinbuchstaben, Ziffern und Bindestriche.'
    if (s.startsWith('-') || s.endsWith('-')) return 'Darf nicht mit einem Bindestrich beginnen oder enden.'
    return null
  }

  useEffect(() => {
    if (subdomain === (breeder.subdomain ?? '')) {
      setSubdomainStatus('unchanged')
      return
    }
    if (subdomain === '') { setSubdomainStatus('idle'); return }
    const err = validateSubdomain(subdomain)
    if (err) { setSubdomainStatus('invalid'); setSubdomainError(err); return }
    setSubdomainStatus('checking')
    if (checkTimer.current) clearTimeout(checkTimer.current)
    checkTimer.current = setTimeout(async () => {
      const res = await fetch(`/api/profil/check-subdomain?subdomain=${subdomain}`).catch(() => null)
      if (!res) return
      const data = await res.json().catch(() => ({}))
      setSubdomainStatus(data.available ? 'available' : 'taken')
      setSubdomainError(data.available ? '' : 'Diese Subdomain ist bereits vergeben.')
    }, 600)
  }, [subdomain, breeder.subdomain])

  async function selectLogoMode(mode: 'text' | 'image') {
    setError('')
    if (mode === 'text') {
      const res = await fetch('/api/upload?purpose=logo', { method: 'DELETE' }).catch(() => null)
      if (!res?.ok) {
        setError('Das Bildlogo konnte nicht entfernt werden. Bitte versuche es erneut.')
        return
      }
      setLogoImageUrl(null)
    }
    setLogoMode(mode)
  }

  async function handleSave() {
    setError('')
    setSuccess(false)
    if (subdomainStatus === 'taken' || subdomainStatus === 'invalid') {
      setError(subdomainError || 'Bitte korrigiere die Subdomain.')
      return
    }
    const colorsToCheck = [themeColor, themeAccentColor]
    if (themeBgColor) colorsToCheck.push(themeBgColor)
    if (themeNavColor) colorsToCheck.push(themeNavColor)
    if (colorsToCheck.some((c) => !HEX_REGEX.test(c))) {
      setError('Bitte gueltige Hex-Farbwerte verwenden (z.B. #2d5a3d).')
      return
    }
    setLoading(true)
    const res = await fetch('/api/profil', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subdomain: subdomain.trim().toLowerCase(),
        themeColor,
        themeAccentColor,
        themeBgColor: themeBgColor || null,
        themeNavColor: themeNavColor || null,
        themeFont: themeFont || null,
        themeAlign: themeAlign || null,
        themeBgFixed: themeBgFixed,
        themeBgOverlay: themeBgOverlay || null,
        themeLayout,
      }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error ?? 'Fehler beim Speichern.')
      setLoading(false)
      return
    }
    setSuccess(true)
    setLoading(false)
  }

  async function handleReset() {
    setError('')
    setSuccess(false)
    setLoading(true)
    setThemeColor('#2d5a3d')
    setThemeAccentColor('#e0a72e')
    setThemeBgColor('#FAF8F4')
    setThemeNavColor('')
    setThemeFont('')
    setThemeAlign('left')
    const res = await fetch('/api/profil', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ themeColor: '', themeAccentColor: '', themeBgColor: null, themeNavColor: null, themeFont: null, themeAlign: null, themeBgFixed: true, themeBgOverlay: null }),
    })
    if (res.ok) {
      setSuccess(true)
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Fehler beim Zuruecksetzen.')
    }
    setLoading(false)
  }

  const labelClass = 'block text-sm font-semibold text-stone-700 mb-1.5'
  const inputClass = 'w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest transition-colors'

  // Oeffentliche Zuechterseite: gespeicherte Subdomain oder Fallback auf den Kennelname-Slug
  const publicPath = getBreederCanonicalUrl(breeder.subdomain, breeder.zuechterSlug)
  const previewFonts = Array.from(new Set([...FONT_OPTIONS.map((font) => font.value), themeFont].filter(Boolean)))
  const previewFontUrl = `https://fonts.googleapis.com/css2?${previewFonts.map((font) => `family=${encodeURIComponent(font)}:wght@400;700`).join('&')}&display=swap`

  return (
    <div className="min-h-screen bg-cream font-sans">
      <link rel="stylesheet" href={previewFontUrl} />
      <main className="max-w-7xl mx-auto px-4 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-serif text-2xl font-bold text-stone-900">Theme &amp; Branding</h1>
          <Link href={publicPath} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-forest-light">
            Züchterseite ansehen
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
          </Link>
        </div>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-5 py-4">
            {error}
          </div>
        )}

        {/* Subdomain */}
        <div className="bg-white rounded-2xl border border-cream-deep p-6">
          <h2 className="font-serif text-lg font-bold text-stone-900 mb-1">Subdomain</h2>
          <p className="text-sm text-stone-400 mb-4">
            Reserviere eine eigene Adresse wie <span className="font-mono text-stone-600">deinzwinger.whelply.de</span>
          </p>
          <div className="flex items-center gap-0 overflow-hidden rounded-xl border border-stone-200">
            <input
              type="text"
              value={subdomain}
              onChange={(e) => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="dein-zwinger"
              aria-label="Wunschname für deine Subdomain"
              className="min-w-0 flex-1 bg-white px-3 py-2.5 text-sm focus:outline-none"
              maxLength={30}
            />
            <span className="whitespace-nowrap border-l border-stone-200 bg-cream px-3 py-2.5 text-sm text-stone-400">.whelply.de</span>
          </div>
          {subdomainStatus === 'checking' && <p className="text-xs text-stone-400 mt-1.5">Wird geprueft...</p>}
          {subdomainStatus === 'available' && <p className="text-xs text-green-600 mt-1.5">Verfuegbar!</p>}
          {subdomainStatus === 'taken' && <p className="text-xs text-red-500 mt-1.5">{subdomainError}</p>}
          {subdomainStatus === 'invalid' && <p className="text-xs text-red-500 mt-1.5">{subdomainError}</p>}
          {subdomainStatus === 'unchanged' && breeder.subdomain && <p className="text-xs text-stone-400 mt-1.5">Aktuell reserviert fuer dich.</p>}
        </div>

        {/* Seitendesign */}
        <div className="bg-white rounded-2xl border border-cream-deep p-6">
          <h2 className="font-serif text-lg font-bold text-stone-900 mb-1">Seitendesign</h2>
          <p className="text-sm text-stone-400 mb-5">Wähle den Grundlook deiner Züchterseite. Inhalte und Farben bleiben beim Wechsel erhalten.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {([
              { value: '2d', title: '2D · Bildrahmen', text: 'Helle Inhaltsfläche über deinem eigenen Seitenhintergrund.' },
              { value: '2a', title: '2A · Panorama', text: 'Dunkler, großzügiger Auftritt mit fotografischem Header.' },
            ] as const).map((design) => (
              <button
                key={design.value}
                type="button"
                aria-pressed={themeLayout === design.value}
                onClick={() => { setThemeLayout(design.value); setSuccess(false) }}
                className={`rounded-2xl border-2 p-4 text-left transition-colors ${themeLayout === design.value ? 'border-forest bg-cream' : 'border-stone-200 hover:border-stone-300'}`}
              >
                <div className={`mb-4 h-32 overflow-hidden rounded-xl ${design.value === '2a' ? 'bg-[#17251f]' : 'bg-[#dfe8df]'}`}>
                  <div className={`flex h-16 items-end p-3 ${design.value === '2a' ? 'bg-gradient-to-r from-black/80 to-stone-500' : 'bg-stone-500'}`}>
                    <span className="font-serif text-lg text-white">{breeder.kennelName}</span>
                  </div>
                  <div className={`mx-auto flex h-20 w-[88%] gap-2 p-2 ${design.value === '2a' ? 'bg-[#24332c]' : '-mt-2 bg-white shadow-sm'}`}>
                    <div className="flex-1 space-y-2 pt-2"><div className="h-2 w-2/3 rounded bg-stone-300" /><div className="h-2 w-full rounded bg-stone-200" /><div className="h-2 w-5/6 rounded bg-stone-200" /></div>
                    <div className={`w-1/4 rounded-sm ${design.value === '2a' ? 'bg-[#3d5046]' : 'bg-forest'}`} />
                  </div>
                </div>
                <span className="block text-sm font-bold text-stone-800">{design.title}</span>
                <span className="mt-1 block text-xs leading-relaxed text-stone-500">{design.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Farben - alle zusammen */}
        <div className="bg-white rounded-2xl border border-cream-deep p-6 space-y-8">
          <h2 className="font-serif text-lg font-bold text-stone-900">Farben</h2>

          {/* Primaer + Akzent */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>Primaerfarbe (Hero + Tab-Nav)</label>
              <div className="flex items-center gap-3 mb-3">
                <input type="color" value={themeColor}
                  onChange={(e) => { setThemeColor(e.target.value); setSuccess(false) }}
                  className="w-12 h-10 rounded-lg border border-stone-200 cursor-pointer" />
                <input type="text" value={themeColor}
                  onChange={(e) => { setThemeColor(e.target.value); setSuccess(false) }}
                  className={inputClass + ' flex-1 font-mono'} maxLength={7} />
              </div>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((p) => (
                  <button key={p.value} type="button"
                    onClick={() => { setThemeColor(p.value); setSuccess(false) }}
                    title={p.label}
                    className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${themeColor.toLowerCase() === p.value ? 'border-stone-900' : 'border-white'}`}
                    style={{ backgroundColor: p.value }} />
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass}>Akzentfarbe (Badges, Buttons)</label>
              <div className="flex items-center gap-3 mb-3">
                <input type="color" value={themeAccentColor}
                  onChange={(e) => { setThemeAccentColor(e.target.value); setSuccess(false) }}
                  className="w-12 h-10 rounded-lg border border-stone-200 cursor-pointer" />
                <input type="text" value={themeAccentColor}
                  onChange={(e) => { setThemeAccentColor(e.target.value); setSuccess(false) }}
                  className={inputClass + ' flex-1 font-mono'} maxLength={7} />
              </div>
              <div className="flex flex-wrap gap-2">
                {ACCENT_PRESETS.map((p) => (
                  <button key={p.value} type="button"
                    onClick={() => { setThemeAccentColor(p.value); setSuccess(false) }}
                    title={p.label}
                    className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${themeAccentColor.toLowerCase() === p.value ? 'border-stone-900' : 'border-white'}`}
                    style={{ backgroundColor: p.value }} />
                ))}
              </div>
            </div>
          </div>

          {/* Tab-Navigationsfarbe */}
          <div>
            <label className={labelClass}>Tab-Navigationsfarbe</label>
            <p className="text-xs text-stone-400 mb-3">
              Leer lassen = Primaerfarbe wird verwendet.
            </p>
            <div className="flex items-center gap-3">
              <input type="color" value={themeNavColor || themeColor || '#2d5a3d'}
                onChange={(e) => setThemeNavColor(e.target.value)}
                className="w-10 h-10 rounded-lg border border-stone-200 cursor-pointer" />
              <input type="text" value={themeNavColor}
                onChange={(e) => setThemeNavColor(e.target.value)}
                placeholder="Leer = Primaerfarbe"
                className={inputClass + ' flex-1'} maxLength={7} />
              {themeNavColor && (
                <button type="button" onClick={() => setThemeNavColor('')}
                  className="text-xs text-stone-400 hover:text-stone-700 whitespace-nowrap">
                  Zuruecksetzen
                </button>
              )}
            </div>
          </div>

          {/* Hintergrundfarbe */}
          <div>
            <label className={labelClass}>Hintergrundfarbe (Inhalts-Panels)</label>
            <p className="text-xs text-stone-400 mb-3">
              Farbe der halbtransparenten Panels -- besonders sichtbar mit Hintergrundbild.
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {BG_PRESETS.map((p) => (
                <button key={p.value} type="button"
                  onClick={() => setThemeBgColor(p.value)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs border-2 transition-colors ${themeBgColor === p.value ? 'border-forest' : 'border-stone-200'}`}>
                  <span className="w-4 h-4 rounded-full border border-stone-300 inline-block" style={{ backgroundColor: p.value }} />
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <input type="color" value={themeBgColor || '#FAF8F4'}
                onChange={(e) => setThemeBgColor(e.target.value)}
                className="w-10 h-10 rounded-lg border border-stone-200 cursor-pointer" />
              <input type="text" value={themeBgColor}
                onChange={(e) => setThemeBgColor(e.target.value)}
                placeholder="#FAF8F4" className={inputClass + ' flex-1'} maxLength={7} />
            </div>
          </div>


        </div>

        {/* Hintergrundbild-Optionen */}
        <div className="bg-white rounded-2xl border border-cream-deep p-6">
          <h2 className="font-serif text-lg font-bold text-stone-900 mb-1">Hintergrundbild-Verhalten</h2>
          <p className="text-xs text-stone-400 mb-3">Bestimmt wie das Hintergrundbild und die Seitenfarbe dargestellt werden.</p>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div>
              <label className="block text-xs text-stone-500 mb-1">Verhalten</label>
              <select value={themeBgFixed ? 'fixed' : 'scroll'} onChange={(e) => setThemeBgFixed(e.target.value === 'fixed')}
                className="w-full h-10 rounded-lg border border-stone-200 px-2 text-sm">
                <option value="fixed">Fixiert</option>
                <option value="scroll">Scrollt mit</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-1">Seitenfarbe</label>
              <input type="color" value={themeBgOverlay} onChange={(e) => setThemeBgOverlay(e.target.value)}
                className="w-full h-10 rounded-lg border border-stone-200 cursor-pointer" />
            </div>
            <div className="flex items-end">
              <p className="text-[10px] text-stone-400">Farbe hinter dem Bild und als Gradient-Übergang</p>
            </div>
          </div>
        </div>

        {/* Ausrichtung */}
        <div className="bg-white rounded-2xl border border-cream-deep p-6">
          <h2 className="font-serif text-lg font-bold text-stone-900 mb-1">Textausrichtung (Header)</h2>
          <p className="text-sm text-stone-400 mb-4">
            Wie sollen Zuechternamen und Infos im Hero-Bereich angeordnet sein?
          </p>
          <div className="flex gap-3">
            {[
              { value: 'left', label: 'Links' },
              { value: 'center', label: 'Mitte' },
              { value: 'right', label: 'Rechts' },
            ].map((opt) => (
              <button key={opt.value} type="button"
                onClick={() => setThemeAlign(opt.value)}
                className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-colors ${themeAlign === opt.value ? 'border-forest bg-cream text-forest' : 'border-stone-200 text-stone-500 hover:border-stone-300'}`}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Schriftart */}
        <div className="bg-white rounded-2xl border border-cream-deep p-6">
          <h2 className="font-serif text-lg font-bold text-stone-900 mb-1">Logo &amp; Schriftart (Zuchtname)</h2>
          <p className="text-sm text-stone-400 mb-4">Wähle ein Textlogo mit eigener Schriftart oder lade stattdessen ein Bildlogo hoch.</p>
          <div className="mb-5 grid grid-cols-2 gap-3 sm:max-w-md">
            {([
              { value: 'text', label: 'Textlogo' },
              { value: 'image', label: 'Bildlogo' },
            ] as const).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => selectLogoMode(option.value)}
                aria-pressed={logoMode === option.value}
                className={`rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${logoMode === option.value ? 'border-forest bg-cream text-forest' : 'border-stone-200 text-stone-500 hover:border-stone-300'}`}
              >
                {option.label}
              </button>
            ))}
          </div>
          {logoMode === 'text' ? (
            <>
              <p className="text-xs text-stone-400 mb-4">
                Weitere Schriften auf{' '}
                <a href="https://fonts.google.com" target="_blank" rel="noopener noreferrer" className="text-forest underline">fonts.google.com</a>
                {' '}– Namen unten eintragen.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                {FONT_OPTIONS.map((f) => (
                  <button key={f.value} type="button"
                    onClick={() => setThemeFont(f.value)}
                    className={`px-3 py-2 rounded-xl text-sm border-2 transition-colors text-left ${themeFont === f.value ? 'border-forest bg-cream' : 'border-stone-200 hover:border-stone-300'}`}
                    style={{ fontFamily: f.value ? `'${f.value}', serif` : 'Georgia, serif' }}>
                    {f.label}
                  </button>
                ))}
              </div>
              <input type="text" value={themeFont}
                onChange={(e) => setThemeFont(e.target.value)}
                placeholder="Eigener Google-Font-Name"
                className={inputClass} />
              <p className="mt-4 text-2xl font-bold text-stone-700" style={{ fontFamily: themeFont ? `'${themeFont}', serif` : 'Georgia, serif' }}>
                {breeder.kennelName} Vorschau
              </p>
            </>
          ) : (
            <div className="max-w-md">
              <BreederImageUploader
                purpose="logo"
                initialUrl={logoImageUrl}
                label="Bildlogo"
                hint="PNG oder WebP mit transparentem Hintergrund eignet sich besonders gut."
                aspect="aspect-[3/1]"
              />
            </div>
          )}
        </div>

        {/* Hintergrundbild */}
        <div className="bg-white rounded-2xl border border-cream-deep p-6">
          <h2 className="font-serif text-lg font-bold text-stone-900 mb-1">Hintergrundbild</h2>
          <p className="text-sm text-stone-400 mb-4">
            Erscheint hinter dem gesamten Inhalt deiner Zuechterseite. Wird sofort gespeichert.
          </p>
          <BreederImageUploader
            purpose="background"
            initialUrl={breeder.backgroundImageUrl}
            label="Hintergrundbild"
            hint="Empfohlen: ca. 1600x1200px, ruhiges Motiv"
            aspect="aspect-video"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleSave} disabled={loading}
            className="bg-forest text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-forest-light transition-colors disabled:opacity-40">
            {loading ? 'Wird gespeichert...' : 'Speichern'}
          </button>
          <button type="button" onClick={handleReset} disabled={loading}
            className="text-sm text-stone-400 hover:text-stone-700 transition-colors disabled:opacity-40">
            Farben zuruecksetzen
          </button>
        </div>
      </main>

      {success && <SaveToast show={success} />}
    </div>
  )
}
