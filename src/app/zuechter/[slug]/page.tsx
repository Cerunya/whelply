import { notFound } from 'next/navigation'
import Link from 'next/link'
import BreederNavbar from '@/components/BreederNavbar'
import BreederFooter from '@/components/BreederFooter'
import BreederPageHeader from '@/components/BreederPageHeader'
import BreederPageContent from '@/components/BreederPageContent'
import { getBreederBySlug, getBreederTabs } from '@/lib/breeder'
import BreederContactSidebar from '@/components/BreederContactSidebar'
import BreederHomeSections from '@/components/BreederHomeSections'
import ReviewSection from '@/components/ReviewSection'
import { auth } from '@/lib/auth'
import { generateBreederMetadata } from '@/lib/breeder-metadata'
import { verbandHref } from '@/lib/verbaende'

function getBioExcerpt(bio: string, maxLength = 400) {
  const plainText = bio
    .replace(/@youtube\[[a-zA-Z0-9_-]{11}\]/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()

  if (plainText.length <= maxLength) return plainText
  const shortened = plainText.slice(0, maxLength + 1)
  return `${shortened.slice(0, shortened.lastIndexOf(' ')).trimEnd()} …`
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  return generateBreederMetadata(params.slug)
}

// Immer dynamisch rendern, damit Aenderungen (Theme, Status, neue Inserate etc.)
// sofort sichtbar sind, ohne dass der Full Route Cache veraltete Daten zeigt.
export const dynamic = 'force-dynamic'

export default async function ZuechterProfilPage({
  params,
}: {
  params: { slug: string }
}) {
  const breeder = await getBreederBySlug(params.slug)
  if (!breeder) notFound()
  if (breeder.isPublished === false) notFound()

  const session = await auth()
  const isLoggedIn = !!session?.user?.id
  const isOwnProfile = session?.user?.id === breeder.userId

  const tabs = await getBreederTabs(breeder.id)
  const bioExcerpt = breeder.bio ? getBioExcerpt(breeder.bio, 500) : ''
  const bioHeadline = bioExcerpt.match(/^(.{10,150}?[.!?])(?:\s|$)/)?.[1] || 'Unsere Zucht'
  const bioTeaser = bioExcerpt.startsWith(bioHeadline) ? bioExcerpt.slice(bioHeadline.length).trim() : bioExcerpt
  const breederDetails = [...(breeder.verband?.split('|').filter(Boolean) ?? []), breeder.state].filter(Boolean) as string[]

  return (
    <>
      <BreederNavbar />
      <main className="min-h-screen relative">
        <BreederPageHeader breeder={breeder} slug={params.slug} tabs={tabs} active="profil" />

        <BreederPageContent bgColor={breeder.themeBgColor} themeLayout={breeder.themeLayout} sidebar={
          <BreederContactSidebar
            kennelName={breeder.kennelName}
            displayName={breeder.displayName}
            slug={params.slug}
            city={breeder.city}
            state={breeder.state}
            street={breeder.street}
            zip={breeder.zip}
            showAddress={breeder.showAddress}
            phone={breeder.phone}
            showPhone={breeder.showPhone}
            website={breeder.website}
            socialInstagram={breeder.socialInstagram}
            socialFacebook={breeder.socialFacebook}
            socialTiktok={breeder.socialTiktok}
            socialYoutube={breeder.socialYoutube}
            themeColor={breeder.themeColor}
            themeAccentColor={breeder.themeAccentColor}
            verband={breeder.verband}
            verificationLevel={breeder.verificationLevel}
            diditStatus={breeder.diditStatus}
            fullName={breeder.fullName}
            showFullName={breeder.showFullName}
            breederId={breeder.id}
            isLoggedIn={isLoggedIn}
            isOwnProfile={isOwnProfile}
            visitPossible={breeder.visitPossible}
          />
        }>
          {/* Kurzer Bio-Einstieg; der vollständige redaktionelle Inhalt liegt auf der eigenen Unterseite. */}
          {breeder.bio && breeder.themeLayout === '2a' && (
            <section className="breeder-about-2a">
              <div className="breeder-about-2a-heading">
                <p className="breeder-about-2a-kicker">Über uns</p>
                <h2>{bioHeadline}</h2>
              </div>
              <div className="breeder-about-2a-copy">
                {bioTeaser && <p>{bioTeaser}</p>}
                <Link href={`/zuechter/${params.slug}/ueber-uns`}>Weiterlesen →</Link>
                {breederDetails.length > 0 && (
                  <div className="breeder-about-2a-details">
                    {breederDetails.map((detail) => (
                      breeder.verband?.split('|').includes(detail)
                        ? <Link key={detail} href={verbandHref(detail)} className="breeder-about-2a-detail">{detail}</Link>
                        : <span key={detail} className="breeder-about-2a-detail">{detail}</span>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {breeder.bio && breeder.themeLayout !== '2a' && (
            <div className="breeder-profile-story bg-white rounded-2xl border border-cream-deep p-7 mb-6">
              <h2 className="breeder-profile-heading font-serif text-4xl font-medium tracking-[-0.03em] text-stone-900">Über uns</h2>
              <div className="breeder-profile-copy text-stone-600">
                <p>{bioExcerpt}</p>
                <Link
                  href={`/zuechter/${params.slug}/ueber-uns`}
                  className="mt-5 inline-block text-sm font-semibold text-forest hover:underline"
                >
                  Weiterlesen →
                </Link>
              </div>
            </div>
          )}

          {!breeder.bio && (
            <div className="text-center py-12 bg-white rounded-2xl border border-cream-deep mb-6">
              <p className="text-stone-400 text-sm">
                {breeder.displayName || breeder.kennelName} hat noch keine Beschreibung hinterlegt.
              </p>
            </div>
          )}

          <BreederHomeSections breederId={breeder.id} slug={params.slug} />

          {/* Übergabe-Infos */}
          {(breeder.handoverLocation || breeder.visitPossible || breeder.damVisitPossible) && (
            <div className="bg-white rounded-2xl border border-cream-deep p-6 mb-6">
              <h2 className="font-serif text-xl font-bold text-stone-900 mb-3">Übergabe & Besuch</h2>
              <div className="space-y-2">
                {breeder.handoverLocation && (
                  <div className="flex items-center gap-2 text-sm text-stone-600">
                    <svg className="w-4 h-4 text-forest flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    <span>Übergabe: {breeder.handoverLocation}</span>
                  </div>
                )}
                {breeder.visitPossible && (
                  <div className="flex items-center gap-2 text-sm text-stone-600">
                    <svg className="w-4 h-4 text-green-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Besuch des Wurfes möglich</span>
                  </div>
                )}
                {breeder.damVisitPossible && (
                  <div className="flex items-center gap-2 text-sm text-stone-600">
                    <svg className="w-4 h-4 text-green-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Besuch des Muttertiers möglich</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bewertungen */}
          <div className="mb-6">
            <ReviewSection breederId={breeder.id} isLoggedIn={isLoggedIn} />
          </div>

        </BreederPageContent>
      </main>
      <BreederFooter
        kennelName={breeder.kennelName}
        slug={params.slug}
        themeColor={breeder.themeColor}
        themeAccentColor={breeder.themeAccentColor}
        socialInstagram={breeder.socialInstagram}
        socialFacebook={breeder.socialFacebook}
        socialTiktok={breeder.socialTiktok}
        socialYoutube={breeder.socialYoutube}
        website={breeder.website}
      />
    </>
  )
}
