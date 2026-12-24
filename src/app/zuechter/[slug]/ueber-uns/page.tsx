import { notFound } from 'next/navigation'
import BreederNavbar from '@/components/BreederNavbar'
import BreederFooter from '@/components/BreederFooter'
import BreederPageHeader from '@/components/BreederPageHeader'
import BreederPageContent from '@/components/BreederPageContent'
import BreederContactSidebar from '@/components/BreederContactSidebar'
import { renderRichText } from '@/lib/richtext'
import { getBreederBySlug, getBreederTabs } from '@/lib/breeder'
import { generateBreederMetadata } from '@/lib/breeder-metadata'
import { auth } from '@/lib/auth'

export async function generateMetadata({ params }: { params: { slug: string } }) {
  return generateBreederMetadata(params.slug, '/ueber-uns', 'Über uns')
}

export const dynamic = 'force-dynamic'

export default async function UeberUnsPage({ params }: { params: { slug: string } }) {
  const breeder = await getBreederBySlug(params.slug)
  if (!breeder || breeder.isPublished === false) notFound()

  const [tabs, session] = await Promise.all([getBreederTabs(breeder.id), auth()])

  return (
    <>
      <BreederNavbar />
      <main className="relative min-h-screen">
        <BreederPageHeader breeder={breeder} slug={params.slug} tabs={tabs} active="ueber-uns" />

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
            isLoggedIn={!!session?.user?.id}
            isOwnProfile={session?.user?.id === breeder.userId}
          />
        }>
          <div className="breeder-profile-story bg-white rounded-2xl border border-cream-deep p-7">
            <h2 className="breeder-profile-heading font-serif text-4xl font-medium tracking-[-0.03em] text-stone-900">Über uns</h2>
            {breeder.bio ? (
              <div className="breeder-profile-copy text-stone-600">{renderRichText(breeder.bio)}</div>
            ) : (
              <p className="text-sm text-stone-500">
                {breeder.displayName || breeder.kennelName} hat noch keine Beschreibung hinterlegt.
              </p>
            )}
            {breeder.website && (
              <a
                href={breeder.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-block text-sm font-semibold text-forest hover:underline"
              >
                Webseite besuchen →
              </a>
            )}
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
