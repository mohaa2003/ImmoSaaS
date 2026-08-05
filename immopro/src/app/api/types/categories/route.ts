import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { resolveAgencyId } from '@/lib/tenant'

export async function GET() {
  const agencyId = await resolveAgencyId()
  if (!agencyId) return NextResponse.json([])
  const categories = await prisma.typeCategory.findMany({
    where: { agencyId },
    orderBy: { order: 'asc' },
    include: {
      subCategories: {
        orderBy: { order: 'asc' },
        include: {
          properties: {
            orderBy: { nameFr: 'asc' },
            include: { estateCategories: { include: { category: true } } },
          },
          equipmentTypes: { orderBy: { nameFr: 'asc' } },
          functionalityTypes: { orderBy: { nameFr: 'asc' } },
          nearbyTypes: { orderBy: { nameFr: 'asc' } },
          legalPaperTypes: { orderBy: { nameFr: 'asc' } },
        },
      },
      properties: {
        orderBy: { nameFr: 'asc' },
        include: {
          estateCategories: {
            include: { category: true },
          },
        },
      },
      equipmentTypes: { orderBy: { nameFr: 'asc' } },
      functionalityTypes: { orderBy: { nameFr: 'asc' } },
      nearbyTypes: { orderBy: { nameFr: 'asc' } },
      legalPaperTypes: { orderBy: { nameFr: 'asc' } },
    },
  })
  return NextResponse.json(categories)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { nameFr, nameAr, nameEn } = await req.json()
  if (!nameFr) return NextResponse.json({ error: 'nameFr requis' }, { status: 400 })

  const slug = nameFr.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Math.random().toString(36).slice(2, 6)

  const maxOrder = await prisma.typeCategory.aggregate({ _max: { order: true }, where: { agencyId } })

  const category = await prisma.typeCategory.create({
    data: {
      agencyId,
      nameFr,
      nameAr: nameAr || '',
      nameEn: nameEn || '',
      slug,
      order: (maxOrder._max.order ?? -1) + 1,
    },
  })
  return NextResponse.json(category, { status: 201 })
}
