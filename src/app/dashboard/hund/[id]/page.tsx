import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect, notFound } from 'next/navigation'
import HundEditForm from '@/components/HundEditForm'

export const dynamic = 'force-dynamic'

export default async function HundBearbeitenPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const breeder = await prisma.breederProfile.findUnique({
    where: { userId: session.user.id },
  })
  if (!breeder) redirect('/login')

  const dog = await prisma.dog.findUnique({
    where: { id: params.id },
    include: {
      media: { orderBy: { sortOrder: 'asc' }, select: { id: true, url: true, isPrimary: true, sortOrder: true, purpose: true } },
    },
  })

  if (!dog || dog.breederId !== breeder.id) notFound()

  const breeds = await prisma.breed.findMany({
    orderBy: { nameDe: 'asc' },
    select: { id: true, nameDe: true, slug: true },
  })

  // Alle Hunde aller Züchter für Elterntier-Auswahl (Stammbaum kann züchterübergreifend sein)
  // Nur Zuchthunde (isStud=true) als Elterntier-Auswahl — keine Welpen
  const allDogs = await prisma.dog.findMany({
    where: { isStud: true },
    select: { id: true, name: true, sex: true },
    orderBy: { name: 'asc' },
  })

  return (
    <HundEditForm
      dog={{
        id: dog.id,
        name: dog.name,
        slug: dog.slug,
        kennelName: breeder.kennelName,
        breedId: dog.breedId,
        sex: dog.sex,
        birthDate: dog.birthDate?.toISOString().slice(0, 10) ?? null,
        color: dog.color,
        pedigreeNumber: dog.pedigreeNumber,
        titles: dog.titles,
        isStud: dog.isStud,
        isRetired: dog.isRetired,
        description: dog.description,
        imageUrl: dog.media[0]?.url ?? null,
        bgUrl: dog.media.find((m: any) => m.purpose === 'dog_bg')?.url ?? null,
        media: dog.media.filter((m: any) => m.purpose !== 'dog_bg'),
        healthInfo: dog.healthInfo,
        parentSireId: dog.parentSireId,
        parentDamId: dog.parentDamId,
        pageCardColor: dog.pageCardColor,
        pageTextColor: dog.pageTextColor,
        pageHeadingColor: dog.pageHeadingColor,
        pageBgColor: dog.pageBgColor,
        pageBgFixed: dog.pageBgFixed ?? true,
      }}
      breeds={breeds}
      allDogs={allDogs}
    />
  )
}
