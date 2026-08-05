import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateSlug } from '@/lib/utils'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { status, notes } = body

    const existing = await prisma.propertyRequest.findFirst({
      where: { id: params.id, agencyId },
    })
    if (!existing) {
      return NextResponse.json({ error: 'Demande introuvable' }, { status: 404 })
    }

    if (status === 'ACCEPTED' && existing.status !== 'ACCEPTED') {
      if (existing.estateId) {
        const updated = await prisma.propertyRequest.update({
          where: { id: params.id },
          data: { ...(status && { status }), ...(notes !== undefined && { notes }) },
          include: { category: true, estate: true },
        })
        return NextResponse.json(updated)
      }

      const owner = await findOrCreateOwner({
        name: existing.ownerName,
        phone: existing.ownerPhone,
        whatsapp: existing.ownerWhatsapp,
        email: existing.ownerEmail,
        agencyId,
      })

      const slug = generateSlug(existing.title)

      const extraData = existing.data as Record<string, any> | null
      const videoUrl = extraData?.videoUrl || null
      const images = extraData?.images as Array<{ url: string; publicId: string; width: number; height: number }> | undefined
      const propertyTypeIds = extraData?.propertyTypeIds as string[] | undefined
      const propertyValues = extraData?.propertyValues as Record<string, string> | undefined
      const equipmentTypeIds = extraData?.equipmentTypeIds as string[] | undefined
      const functionalityTypeIds = extraData?.functionalityTypeIds as string[] | undefined
      const nearbyTypeIds = extraData?.nearbyTypeIds as string[] | undefined
      const legalPaperTypeIds = extraData?.legalPaperTypeIds as string[] | undefined

      const estate = await prisma.estate.create({
        data: {
          agencyId,
          titleFr: existing.title,
          titleAr: existing.title,
          titleEn: existing.title,
          descriptionFr: existing.description,
          descriptionAr: existing.description,
          descriptionEn: existing.description,
          slug,
          categoryId: existing.categoryId!,
          ownerId: owner.id,
          transaction: existing.transaction,
          price: existing.price ?? null,
          priceUnit: existing.priceUnit || 'DA',
          city: existing.city,
          district: existing.district,
          address: existing.address,
          locationUrl: existing.locationUrl,
          surface: existing.surface,
          rooms: existing.rooms,
          bedrooms: existing.bedrooms,
          bathrooms: existing.bathrooms,
          videoUrl,
          images: images && images.length > 0 ? {
            create: images.map((img, idx) => ({
              url: img.url,
              publicId: img.publicId,
              width: img.width,
              height: img.height,
              order: idx,
            })),
          } : undefined,
          properties: propertyTypeIds && propertyTypeIds.length > 0 ? {
            create: propertyTypeIds.map((typeId) => ({
              propertyTypeId: typeId,
              value: (propertyValues || {})[typeId] || '',
            })),
          } : undefined,
          equipments: equipmentTypeIds && equipmentTypeIds.length > 0 ? {
            create: equipmentTypeIds.map((typeId) => ({
              equipmentTypeId: typeId,
            })),
          } : undefined,
          functionalities: functionalityTypeIds && functionalityTypeIds.length > 0 ? {
            create: functionalityTypeIds.map((typeId) => ({
              functionalityTypeId: typeId,
            })),
          } : undefined,
          nearbyPlaces: nearbyTypeIds && nearbyTypeIds.length > 0 ? {
            create: nearbyTypeIds.map((typeId) => ({
              nearbyTypeId: typeId,
            })),
          } : undefined,
          legalPapers: legalPaperTypeIds && legalPaperTypeIds.length > 0 ? {
            create: legalPaperTypeIds.map((typeId) => ({
              legalPaperTypeId: typeId,
            })),
          } : undefined,
        },
      })

    console.log(`[property-requests] Estate ${estate.id} created from request ${params.id}`)

    const updated = await prisma.propertyRequest.update({
      where: { id: params.id },
      data: {
        status: 'ACCEPTED',
        estateId: estate.id,
        ...(notes !== undefined && { notes }),
      },
      include: { category: true, estate: true },
    })

    return NextResponse.json(updated)
  }

  const updated = await prisma.propertyRequest.update({
    where: { id: params.id },
    data: {
      ...(status && { status }),
      ...(notes !== undefined && { notes }),
    },
    include: { category: true, estate: true },
  })

  return NextResponse.json(updated)
}

async function findOrCreateOwner(data: {
  name: string
  phone: string
  whatsapp?: string | null
  email?: string | null
  agencyId: string
}) {
  const existing = await prisma.owner.findFirst({
    where: { phone: data.phone, agencyId: data.agencyId },
  })
  if (existing) return existing

  return prisma.owner.create({
    data: {
      name: data.name,
      phone: data.phone,
      whatsapp: data.whatsapp || null,
      email: data.email || null,
      agencyId: data.agencyId,
    },
  })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const result = await prisma.propertyRequest.deleteMany({ where: { id: params.id, agencyId } })
  if (result.count === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({ success: true })
}
