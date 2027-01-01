import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import BreederNavbar from '@/components/BreederNavbar'
import BreederFooter from '@/components/BreederFooter'
import BreederPageHeader from '@/components/BreederPageHeader'
import BreederPageContent from '@/components/BreederPageContent'
import BreederContactSidebar from '@/components/BreederContactSidebar'
import { renderRichText } from '@/lib/richtext'
import { getBreederBySlug, getBreederTabs } from '@/lib/breeder'
import { generateBreederMetadata } from '@/lib/breeder-metadata'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { slug: string; postId: string } }) {
  const post = await prisma.newsPost.findFirst({ where: { id: params.postId, breeder: { is: { subdomain: params.slug } } }, select: { title: true } })
  return generateBreederMetadata(params.slug, `/aktuelles/${params.postId}`, post?.title || 'Aktuelles')
}

export default async function BreederNewsDetailPage({ params }: { params: { slug: string; postId: string } }) {
  const breeder = await getBreederBySlug(params.slug)
  if (!breeder || breeder.isPublished === false) notFound()
  const tabs = await getBreederTabs(breeder.id)
  const post = await prisma.newsPost.findFirst({
    where: { id: params.postId, breederId: breeder.id },
    include: { media: { take: 1, select: { url: true } } },
  })
  if (!post) notFound()

  return (
    <>
      <BreederNavbar />
      <main className="min-h-screen relative">
        <BreederPageHeader breeder={breeder} slug={params.slug} tabs={tabs} active="aktuelles" />
        <BreederPageContent bgColor={breeder.themeBgColor} themeLayout={breeder.themeLayout} sidebar={
          <BreederContactSidebar
            kennelName={breeder.kennelName} displayName={breeder.displayName} slug={params.slug}
            city={breeder.city} state={breeder.state} street={breeder.street} zip={breeder.zip}
            showAddress={breeder.showAddress} phone={breeder.phone} showPhone={breeder.showPhone}
            website={breeder.website} socialInstagram={breeder.socialInstagram} socialFacebook={breeder.socialFacebook}
            socialTiktok={breeder.socialTiktok} socialYoutube={breeder.socialYoutube}
            themeColor={breeder.themeColor} themeAccentColor={breeder.themeAccentColor}
            verband={breeder.verband} verificationLevel={breeder.verificationLevel}
            fullName={breeder.fullName} showFullName={breeder.showFullName}
          />
        }>
          <article className="breeder-news-detail" style={{ '--breeding-text': '#f7f3eb', '--breeding-accent': breeder.themeAccentColor || '#d9b77c' } as React.CSSProperties}>
            <Link className="breeder-news-detail-back" href={`/zuechter/${params.slug}/aktuelles`}>← Zurück zu Aktuelles</Link>
            <time dateTime={post.createdAt.toISOString()}>{post.createdAt.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })}</time>
            <h2>{post.title}</h2>
            {post.media[0]?.url && <img className="breeder-news-detail-cover" src={post.media[0].url} alt={post.title} />}
            <div className="breeder-news-detail-content">{renderRichText(post.content)}</div>
          </article>
        </BreederPageContent>
      </main>
      <BreederFooter
        kennelName={breeder.kennelName} slug={params.slug}
        themeColor={breeder.themeColor} themeAccentColor={breeder.themeAccentColor}
        socialInstagram={breeder.socialInstagram} socialFacebook={breeder.socialFacebook}
        socialTiktok={breeder.socialTiktok} socialYoutube={breeder.socialYoutube} website={breeder.website}
      />
    </>
  )
}
