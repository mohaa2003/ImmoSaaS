// src/app/api/estates/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { resolveAgencyId } from '@/lib/tenant'
import { generateSlug } from '@/lib/utils'
import { z } from 'zod'

const estateInclude = {
  category: true,
  images: { orderBy: [{ isPrimary: 'desc' as const }, { order: 'asc' as const }] },
}

export async function GET(req: NextRequest) {
  try {
    const agencyId = await resolveAgencyId()
    if (!agencyId) {
      return NextResponse.json({ estates: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } })
    }
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10')))
    const skip = (page - 1) * limit
    const categorySlug = searchParams.get('categorySlug')
    const transactionType = searchParams.get('transactionType') as 'RENT' | 'SALE' | null
    const search = searchParams.get('search')
    const sortBy = searchParams.get('sortBy') || 'newest'
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
    const city = searchParams.get('city')
    const statusFilter = searchParams.get('status')

    const where: any = { agencyId }

    // By default, show only available estates on public pages
    if (!statusFilter) {
      where.status = 'AVAILABLE'
    } else {
      where.status = statusFilter
    }

    if (categorySlug && categorySlug !== 'all') {
      where.category = { slug: categorySlug }
    }
    if (transactionType && (transactionType as string) !== 'ALL') {
      where.transaction = transactionType
    }
    if (city) {
      where.city = { contains: city, mode: 'insensitive' }
    }
    if (minPrice || maxPrice) {
      where.price = {
        ...(minPrice && { gte: parseFloat(minPrice) }),
        ...(maxPrice && { lte: parseFloat(maxPrice) }),
      }
    }
    if (search) {
      where.OR = [
        { titleFr: { contains: search, mode: 'insensitive' } },
        { titleAr: { contains: search, mode: 'insensitive' } },
        { titleEn: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
        { district: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
        { descriptionFr: { contains: search, mode: 'insensitive' } },
      ]
    }

    const orderBy: any =
      sortBy === 'oldest' ? { createdAt: 'asc' }
      : sortBy === 'price_asc' ? { price: 'asc' }
      : sortBy === 'price_desc' ? { price: 'desc' }
      : { createdAt: 'desc' }

    const [estates, total] = await Promise.all([
      prisma.estate.findMany({
        where,
        include: estateInclude,
        orderBy: [{ featured: 'desc' }, orderBy],
        skip,
        take: limit,
      }),
      prisma.estate.count({ where }),
    ])

    return NextResponse.json({
      estates,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('[GET /api/estates]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

// Schema matches exactly what EstateForm.tsx sends
const estateSchema = z.object({
  titleFr: z.string().min(2, 'Le titre français est requis'),
  titleAr: z.string().optional().default(''),
  titleEn: z.string().optional().default(''),
  descriptionFr: z.string().min(20, 'La description française est requise (min. 20 caractères)'),
  descriptionAr: z.string().optional().default(''),
  descriptionEn: z.string().optional().default(''),
  categoryId: z.string().min(1, 'La catégorie est requise'),
  ownerId: z.string().optional().nullable(),
  transaction: z.enum(['RENT', 'SALE']),
  status: z.enum(['AVAILABLE', 'RENTED', 'SOLD', 'UNAVAILABLE']).optional().default('AVAILABLE'),
  price: z.number().positive('Le prix doit être positif').optional().nullable(),
  priceUnit: z.enum(['DA', 'M', 'MD']).optional().default('DA'),
  city: z.string().min(1, 'La ville est requise'),
  district: z.string().optional().nullable(),
  address: z.string().optional().default(''),
  locationUrl: z.string().optional().nullable(),
  videoUrl: z.string().optional().nullable(),
  surface: z.number().positive('La superficie est requise'),
  featured: z.boolean().optional().default(false),
  showCommission: z.boolean().optional().default(false),
  images: z.array(z.object({
    url: z.string(),
    isMain: z.boolean().optional().default(false),
  })).optional().default([]),
  propertyTypeIds: z.array(z.string()).optional().default([]),
  propertyValues: z.record(z.string(), z.string()).optional().default({}),
  equipmentTypeIds: z.array(z.string()).optional().default([]),
  functionalityTypeIds: z.array(z.string()).optional().default([]),
  nearbyTypeIds: z.array(z.string()).optional().default([]),
  legalPaperTypeIds: z.array(z.string()).optional().default([]),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await req.json()
    const data = estateSchema.parse(body)

    const slug = await generateSlug(data.titleFr)

    const estate = await prisma.estate.create({
      data: {
        agencyId,
        titleFr: data.titleFr,
        titleAr: data.titleAr || '',
        titleEn: data.titleEn || '',
        descriptionFr: data.descriptionFr || '',
        descriptionAr: data.descriptionAr || '',
        descriptionEn: data.descriptionEn || '',
        slug,
        categoryId: data.categoryId,
        ownerId: data.ownerId || null,
        transaction: data.transaction,
        status: data.status,
        price: data.price ?? null,
        priceUnit: data.priceUnit,
        city: data.city,
        district: data.district || null,
        address: data.address || '',
        locationUrl: data.locationUrl || null,
        videoUrl: data.videoUrl || null,
        surface: data.surface,
        featured: data.featured,
        showCommission: data.showCommission,
        images: {
          create: data.images.map((img, i) => ({
            url: img.url,
            isPrimary: img.isMain || i === 0,
            order: i,
          }))
        },
        properties: {
          create: (data.propertyTypeIds.length > 0 ? data.propertyTypeIds : Object.keys(data.propertyValues)).map((id) => ({
            propertyTypeId: id,
            value: data.propertyValues[id] || '',
          }))
        },
        equipments: {
          create: data.equipmentTypeIds.map((id) => ({ equipmentTypeId: id }))
        },
        functionalities: {
          create: data.functionalityTypeIds.map((id) => ({ functionalityTypeId: id }))
        },
        nearbyPlaces: {
          create: data.nearbyTypeIds.map((id) => ({ nearbyTypeId: id }))
        },
        legalPapers: {
          create: data.legalPaperTypeIds.map((id) => ({ legalPaperTypeId: id }))
        },
      },
      include: estateInclude,
    })

    // Fire-and-forget notification
    prisma.notification.create({
      data: {
        agencyId,
        type: 'NEW_ORDER',
        titleFr: 'Nouveau bien ajouté',
        message: `Le bien "${data.titleFr}" a été ajouté.`,
        link: `/admin/estates`,
      },
    }).catch(() => {})

    return NextResponse.json(estate, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors.map((e: any) => e.message).join(", ") }, { status: 400 })
    }
    console.error('[POST /api/estates]', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
