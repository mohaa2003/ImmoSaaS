// src/app/api/estates/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { z } from 'zod'

const fullInclude = {
  category: true,
  owner: true,
  images: { orderBy: [{ isPrimary: 'desc' as const }, { order: 'asc' as const }] },
  properties: { include: { propertyType: true } },
  equipments: { include: { equipmentType: true } },
  functionalities: { include: { functionalityType: true } },
  nearbyPlaces: { include: { nearbyType: true } },
  legalPapers: { include: { legalPaperType: true } },
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const estate = await prisma.estate.findUnique({
      where: { id: params.id },
      include: fullInclude,
    })
    if (!estate) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(estate)
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

const updateSchema = z.object({
  titleFr: z.string().min(2).optional(),
  titleAr: z.string().optional(),
  titleEn: z.string().optional(),
  descriptionFr: z.string().optional(),
  descriptionAr: z.string().optional(),
  descriptionEn: z.string().optional(),
  categoryId: z.string().optional(),
  ownerId: z.string().nullable().optional(),
  transaction: z.enum(['RENT', 'SALE']).optional(),
  status: z.enum(['AVAILABLE', 'RENTED', 'SOLD', 'RESERVED', 'UNAVAILABLE']).optional(),
  price: z.number().positive().optional(),
  city: z.string().optional(),
  district: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  surface: z.number().optional().nullable(),
  rooms: z.number().int().optional().nullable(),
  bedrooms: z.number().int().optional().nullable(),
  bathrooms: z.number().int().optional().nullable(),
  floors: z.number().int().optional().nullable(),
  floor: z.number().int().optional().nullable(),
  yearBuilt: z.number().int().optional().nullable(),
  featured: z.boolean().optional(),
}).partial()

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const data = updateSchema.parse(body)

    // Clean nullable fields — empty string → null to avoid FK violations
    const cleanData: Record<string, unknown> = { ...data }
    if (cleanData.ownerId === '' || cleanData.ownerId === undefined) cleanData.ownerId = null
    
    // Handle relations separately — don't pass arrays directly to update
    const { images, propertyTypeIds, equipmentTypeIds, functionalityTypeIds, nearbyTypeIds, legalPaperTypeIds, ...scalarData } = cleanData as any

    const estate = await prisma.estate.update({
      where: { id: params.id },
      data: scalarData,
      include: fullInclude,
    })

    return NextResponse.json(estate)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    await prisma.estate.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
