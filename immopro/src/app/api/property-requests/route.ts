import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { resolveAgencyId } from '@/lib/tenant'
import { sendPropertyRequestNotification } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const agencyId = await resolveAgencyId()
    if (!agencyId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })

    const body = await req.json()
    const {
      title, categoryId, transaction, price, priceUnit, city, district, address,
      surface, description, locationUrl,
      ownerName, ownerPhone, ownerWhatsapp, ownerEmail,
      data,
    } = body

    if (!title || !transaction || !city || !ownerName || !ownerPhone || !description || description.trim().length < 20 || !surface) {
      return NextResponse.json({ error: 'Champs requis manquants (description min. 20 caractères, superficie)' }, { status: 400 })
    }

    if (price != null && Number(price) < 0) {
      return NextResponse.json({ error: 'Le prix ne peut pas être négatif' }, { status: 400 })
    }

    const request = await prisma.propertyRequest.create({
      data: {
        agencyId,
        title,
        categoryId: categoryId || null,
        transaction,
        price: price ? Number(price) : null,
        priceUnit: priceUnit || 'DA',
        city,
        district: district || null,
        address: address || null,
        surface: Number(surface),
        description,
        locationUrl,
        ownerName,
        ownerPhone,
        ownerWhatsapp: ownerWhatsapp || null,
        ownerEmail: ownerEmail || null,
        data: data || null,
      },
    })

    await prisma.notification.create({
      data: {
        agencyId,
        type: 'PROPERTY_REQUEST',
        titleFr: 'Nouvelle annonce déposée',
        message: `${ownerName} a déposé une annonce pour "${title}" à ${city}`,
        link: '/admin/property-requests',
      },
    })

    sendPropertyRequestNotification({
      ownerName,
      ownerPhone,
      title,
      city,
      transaction,
      price: price ? Number(price) : undefined,
    }).catch(() => {})

    return NextResponse.json(request, { status: 201 })
  } catch (error) {
    console.error('[property-requests] POST error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')

  const where: any = { agencyId }
  if (status) where.status = status as any

  const [requests, total] = await Promise.all([
    prisma.propertyRequest.findMany({
      where,
      include: { category: true, estate: { select: { slug: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.propertyRequest.count({ where }),
  ])

  return NextResponse.json({ requests, total })
}
