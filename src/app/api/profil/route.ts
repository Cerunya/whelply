import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { validateSubdomain } from '@/lib/subdomain'
import { z } from 'zod'

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/

const schema = z.object({
  displayName: z.string().max(80).optional(),
  fullName: z.string().max(120).optional(),
  showFullName: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  isActive: z.boolean().optional(),
  handoverLocation: z.string().max(200).optional(),
  visitPossible: z.boolean().optional(),
  damVisitPossible: z.boolean().optional(),
  bio: z.string().max(2000).optional(),
  website: z.string().url().or(z.literal('')).optional(),
  socialInstagram: z.string().url().or(z.literal('')).nullable().optional(),
  socialFacebook: z.string().url().or(z.literal('')).nullable().optional(),
  socialTiktok: z.string().url().or(z.literal('')).nullable().optional(),
  socialYoutube: z.string().url().or(z.literal('')).nullable().optional(),
  verband: z.string().max(50).optional(),
  mitgliedsnummer: z.string().max(50).optional(),
  memberships: z.array(z.object({
    verband: z.string().min(1).max(50),
    mitgliedsnummer: z.string().max(50).nullable().optional(),
  })).max(20).optional(),
  phone: z.string().max(20).optional(),
  street: z.string().max(120).optional(),
  zip: z.string().max(5).optional(),
  city: z.string().max(80).optional(),
  state: z.string().max(50).optional(),
  showPhone: z.boolean().optional(),
  showAddress: z.boolean().optional(),
  subdomain: z.string().max(30).optional(),
  themeColor: z.string().regex(HEX_COLOR).or(z.literal('')).optional(),
  themeAccentColor: z.string().regex(HEX_COLOR).or(z.literal('')).optional(),
  themeBgColor: z.string().regex(HEX_COLOR).or(z.literal('')).nullable().optional(),
  themeNavColor: z.string().regex(HEX_COLOR).or(z.literal('')).nullable().optional(),
  themeFont: z.string().max(80).nullable().optional(),
  themeAlign: z.enum(['left', 'center', 'right']).nullable().optional(),
  themeBgFixed: z.boolean().optional(),
  themeBgOverlay: z.string().nullable().optional(),
  themeLayout: z.enum(['2d', '2a']).optional(),
})

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Nicht eingeloggt' }, { status: 401 })

  const breeder = await prisma.breederProfile.findUnique({ where: { userId: session.user.id } })
  if (!breeder) return NextResponse.json({ error: 'Nicht gefunden' }, { status: 404 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
  }

  // Subdomain validieren + Eindeutigkeit prüfen, falls geändert
  if (parsed.data.subdomain !== undefined && parsed.data.subdomain !== '') {
    const sub = parsed.data.subdomain.toLowerCase()
    const error = validateSubdomain(sub)
    if (error) {
      return NextResponse.json({ error }, { status: 400 })
    }
    if (sub !== breeder.subdomain) {
      const existing = await prisma.breederProfile.findUnique({ where: { subdomain: sub } })
      if (existing) {
        return NextResponse.json({ error: 'Diese Subdomain ist bereits vergeben.' }, { status: 409 })
      }
    }
    parsed.data.subdomain = sub
  }

  const { memberships, ...profileValues } = parsed.data
  const normalizedMemberships = memberships
    ? Array.from(new Map(memberships.map((membership) => [membership.verband, membership])).values())
    : undefined

  // Leere Strings als null speichern (Booleans unverändert lassen)
  const data = Object.fromEntries(
    Object.entries(profileValues).map(([key, value]) => [
      key,
      typeof value === 'string' && value === '' ? null : value,
    ])
  )

  // Wenn Profil inaktiv → Seite automatisch ausschalten
  if (data.isActive === false) {
    data.isPublished = false
  }

  await prisma.$transaction(async (tx) => {
    await tx.breederProfile.update({
      where: { userId: session.user.id },
      data: {
        ...data,
        ...(normalizedMemberships ? {
          verband: normalizedMemberships[0]?.verband ?? null,
          mitgliedsnummer: normalizedMemberships[0]?.mitgliedsnummer || null,
        } : {}),
      },
    })

    if (normalizedMemberships) {
      await tx.breederMembership.deleteMany({ where: { breederId: breeder.id } })
      if (normalizedMemberships.length > 0) {
        await tx.breederMembership.createMany({
          data: normalizedMemberships.map((membership) => ({
            breederId: breeder.id,
            verband: membership.verband,
            mitgliedsnummer: membership.mitgliedsnummer || null,
          })),
        })
      }
    }
  })

  // Koordinaten aktualisieren wenn Adresse geändert wurde
  if (data.zip || data.city || data.state || data.street) {
    const breeder = await prisma.breederProfile.findUnique({
      where: { userId: session.user.id },
      select: { zip: true, city: true, state: true, street: true },
    })
    if (breeder) {
      const { geocodeAddress } = await import('@/lib/geocode')
      const coords = await geocodeAddress(breeder)
      if (coords) {
        await prisma.breederProfile.update({
          where: { userId: session.user.id },
          data: { latitude: coords.lat, longitude: coords.lng },
        })
      }
    }
  }

  return NextResponse.json({ ok: true })
}
