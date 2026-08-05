import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { resolveAgencyId } from '@/lib/tenant'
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
    const agencyId = await resolveAgencyId()
    if (!agencyId) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const estate = await prisma.estate.findFirst({ where: { id: params.id, agencyId }, include: fullInclude })
    if (!estate) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(estate)
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

const updateSchema = z.object({
  titleFr: z.string().min(2).optional(),
  titleAr: z.string().optional(),
  titleEn: z.string().optional(),
  descriptionFr: z.string().min(20).optional(),
  descriptionAr: z.string().optional(),
  descriptionEn: z.string().optional(),
  categoryId: z.string().optional(),
  ownerId: z.string().nullable().optional(),
  transaction: z.enum(['RENT', 'SALE']).optional(),
  status: z.enum(['AVAILABLE', 'RENTED', 'SOLD', 'UNAVAILABLE']).optional(),
  price: z.number().positive().optional().nullable(),
  priceUnit: z.enum(['DA', 'M', 'MD']).optional(),
  city: z.string().optional(),
  district: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  locationUrl: z.string().nullable().optional(),
  videoUrl: z.string().optional().nullable(),
  surface: z.number().positive().optional(),
  featured: z.boolean().optional(),
  showCommission: z.boolean().optional(),
  // Relations — arrays of IDs
  images: z.array(z.object({ url: z.string(), isMain: z.boolean().optional() })).optional(),
  propertyTypeIds: z.array(z.string()).optional(),
  propertyValues: z.record(z.string(), z.string()).optional(),
  equipmentTypeIds: z.array(z.string()).optional(),
  functionalityTypeIds: z.array(z.string()).optional(),
  nearbyTypeIds: z.array(z.string()).optional(),
  legalPaperTypeIds: z.array(z.string()).optional(),
}).partial()

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await req.json()
    const data = updateSchema.parse(body)
    const id = params.id

    // Separate scalar fields from relation arrays
    const {
      images, propertyTypeIds, propertyValues, equipmentTypeIds,
      functionalityTypeIds, nearbyTypeIds, legalPaperTypeIds,
      ownerId, ...scalarFields
    } = data

    // Build scalar update data
    const updateData: Record<string, unknown> = { ...scalarFields }
    // Fix empty ownerId → null
    updateData.ownerId = (ownerId === '' || ownerId === undefined) ? null : ownerId

    // Verify ownership before mutating
    const existing = await prisma.estate.findFirst({ where: { id, agencyId }, select: { id: true } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // Update scalar fields
    await prisma.estate.update({ where: { id }, data: updateData })

    // Update images if provided
    if (images !== undefined) {
      await prisma.estateImage.deleteMany({ where: { estateId: id } })
      if (images.length > 0) {
        await prisma.estateImage.createMany({
          data: images.map((img, i) => ({
            estateId: id,
            url: img.url,
            isPrimary: img.isMain || i === 0,
            order: i,
          })),
        })
      }
    }

    // Update properties if provided
    if (propertyTypeIds !== undefined || propertyValues !== undefined) {
      await prisma.estateProperty.deleteMany({ where: { estateId: id } })
      const typeIds = propertyTypeIds || Object.keys(propertyValues || {})
      if (typeIds.length > 0) {
        await prisma.estateProperty.createMany({
          data: typeIds.map((pid) => ({ estateId: id, propertyTypeId: pid, value: (propertyValues || {})[pid] || '' })),
        })
      }
    }

    // Update equipment if provided
    if (equipmentTypeIds !== undefined) {
      await prisma.estateEquipment.deleteMany({ where: { estateId: id } })
      if (equipmentTypeIds.length > 0) {
        await prisma.estateEquipment.createMany({
          data: equipmentTypeIds.map((eid) => ({ estateId: id, equipmentTypeId: eid })),
        })
      }
    }

    // Update functionalities if provided
    if (functionalityTypeIds !== undefined) {
      await prisma.estateFunctionality.deleteMany({ where: { estateId: id } })
      if (functionalityTypeIds.length > 0) {
        await prisma.estateFunctionality.createMany({
          data: functionalityTypeIds.map((fid) => ({ estateId: id, functionalityTypeId: fid })),
        })
      }
    }

    // Update nearby if provided
    if (nearbyTypeIds !== undefined) {
      await prisma.estateNearby.deleteMany({ where: { estateId: id } })
      if (nearbyTypeIds.length > 0) {
        await prisma.estateNearby.createMany({
          data: nearbyTypeIds.map((nid) => ({ estateId: id, nearbyTypeId: nid })),
        })
      }
    }

    // Update legal papers if provided
    if (legalPaperTypeIds !== undefined) {
      await prisma.estateLegalPaper.deleteMany({ where: { estateId: id } })
      if (legalPaperTypeIds.length > 0) {
        await prisma.estateLegalPaper.createMany({
          data: legalPaperTypeIds.map((lid) => ({ estateId: id, legalPaperTypeId: lid })),
        })
      }
    }

    // Return full updated estate
    const estate = await prisma.estate.findUnique({ where: { id }, include: fullInclude })
    return NextResponse.json(estate)

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors.map((e: any) => e.message).join(', ') }, { status: 400 })
    }
    console.error('[PATCH /api/estates/id]', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const id = params.id
    const existing = await prisma.estate.findFirst({ where: { id, agencyId }, select: { id: true } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    // Delete records that don't have cascade configured
    await prisma.sale.deleteMany({ where: { estateId: id } })
    await prisma.order.deleteMany({ where: { estateId: id } })
    await prisma.estate.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[DELETE /api/estates/id]', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
